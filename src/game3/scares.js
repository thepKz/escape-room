import data from '../../data/shared/scares.json' with { type: 'json' };
import { createScareManager } from '../shared/scare.js';
import { audio } from '../shared/audio.js';
import { prefs, reducedMotion } from '../shared/prefs.js';
import { load, save } from '../shared/storage.js';
import { roomRhythm, trackHands } from '../game2/room-rhythm.js';
import { mutedRoom, roomEffect } from '../game2/room-fx.js';

const glint = (xPos, yPos, width, height) => ({
  kind: 'glint', rect: { x: xPos, y: yPos, w: width, h: height }, duration: 4300,
  sound: () => audio.tone(810, .73, 'sine', .009),
});
const shadow = (xPos, yPos, width, height) => ({
  kind: 'shadow', rect: { x: xPos, y: yPos, w: width, h: height }, level: 'L1', duration: 2900,
});
const dial = (xPos, yPos, radius) => ({
  kind: 'dial', rect: { x: xPos - radius, y: yPos - 1.5 * radius, w: radius * 2, h: radius * 3 },
  sound: () => audio.tone(165, .2, 'triangle', .026),
});
const pilot = (xPos, yPos) => ({
  kind: 'pilot', rect: { x: xPos - 3, y: yPos - 4.5, w: 6, h: 9 }, level: 'L1', duration: 3400,
});

export const radioObjects = {
  'g3-may-thu.jpg': [dial(82.7, 74, 4), glint(36, 25, 53, 25)],
  'g3-desk-v1.webp': [shadow(1, 1, 40, 56), dial(59.5, 57, 2.45), glint(50, 40, 17, 12)],
  'g3-desk-v2.webp': [pilot(54.6, 54), dial(36, 53, 2.5), glint(3, 14, 48, 27)],
  'g3-desk-v3.webp': [shadow(8, 0, 20, 45), glint(39, 11, 40, 26), pilot(6.8, 51)],
  'g3-desk-v4.webp': [glint(37, 14, 48, 48), shadow(37, 14, 48, 48)],
  'g3-may-ghi-am.jpg': [dial(41.5, 68, 1.7), glint(38, 60, 22, 10)],
  'g3-cua-so-bao.jpg': [glint(21, 0, 79, 81), shadow(21, 4, 70, 67)],
  'g3-bang-noi-mach.jpg': [pilot(40.4, 33.7), pilot(76.8, 36.5), glint(30, 21, 62, 11)],
  'g3-dai-vo-tuyen.jpg': [shadow(59, 0, 34, 47), glint(58, 0, 36, 49), dial(24.8, 52.5, 2.4)],
};

export function radioScares(playMinutes, onScare) {
  const manager = createScareManager({ game: 3, data, playMinutes, onScare });
  const moments = data.moments.filter(moment => moment.game === 3);
  let pending;
  function queue(event, payload) {
    const moment = moments.find(item => item.trigger.event === event);
    if (!moment || playMinutes() < moment.minPlayMin || manager.state().fired.includes(moment.id)) return;
    if (Object.entries(moment.trigger).some(([key, value]) => key !== 'event' && payload[key] !== value)) return;
    pending = { event, payload, at: playMinutes() };
  }
  function tick(busy, disabled) {
    if (!pending) return;
    const age = (playMinutes() - pending.at) * 60;
    if (disabled || age > data.timing.maxBusySec) pending = null;
    if (!pending || busy || playMinutes() - manager.state().lastL3 < data.timing.afterL3Min) return;
    const { event, payload } = pending;
    pending = null;
    return manager.emit(event, payload);
  }
  return {
    queue, tick, state: manager.state,
    cancel() { pending = null; },
    reset() { pending = null; manager.reset(); },
  };
}

const moments = {
  M12: { ...glint(35, 22, 39, 23), kind: 'rewind' },
  M13: { ...pilot(58.7, 46.7), kind: 'echo', duration: 6100 },
  M14: { ...glint(56, 0, 39, 52), duration: 5400 },
  M15: { kind: 'glint', rect: { x: 2, y: 9, w: 96, h: 49 }, duration: 10000 },
};

export function radioRoom(shell, signal) {
  const field = document.createElement('div');
  field.className = 'g3-field';
  field.setAttribute('aria-hidden', 'true');
  const photo = document.createElement('div');
  field.append(photo);
  shell.root.prepend(field);
  const effect = roomEffect();
  const rhythm = roomRhythm(3);
  let objects, lastTime;
  let seconds = Number(load('game3:playsec', 0)) || 0;
  const sounds = new Set();
  function clear() {
    sounds.forEach(clearTimeout);
    sounds.clear();
    effect.clear();
  }
  const handsBusy = trackHands(signal, clear);
  const story = radioScares(() => seconds / 60, ({ id }, { quiet }) => {
    if (quiet || mutedRoom()) return;
    clear();
    effect.play(photo, moments[id]);
    if (id === 'M13' && audio.on) {
      for (const delay of [4000, 4510, 5020]) sounds.add(setTimeout(() => {
        if (!mutedRoom() && audio.on) audio.tone(620, .16, 'sine', .08);
      }, delay));
    }
  });
  function stop() {
    story.cancel();
    clear();
  }
  function sync() {
    const now = performance.now();
    if (lastTime != null) {
      seconds += (now - lastTime) / 1000;
      save('game3:playsec', seconds);
    }
    const running = shell.awake && !document.hidden && !document.querySelector('dialog[open]');
    lastTime = running ? now : null;
    if (!running || mutedRoom()) clear();
    return running;
  }
  const timer = setInterval(() => {
    if (!sync()) return;
    const busy = handsBusy() || shell.track.playing;
    if (story.tick(busy, mutedRoom())) return;
    const choice = rhythm.tick(seconds, objects, story.state(), {
      busy, quiet: prefs.get().quiet, reduced: reducedMotion(), joltPending: !shell.game.done('T2'),
    });
    if (choice) effect.play(photo, choice);
  }, 1000);
  signal.addEventListener('abort', () => { clearInterval(timer); stop(); });
  return {
    sync, stop,
    room(file) {
      stop();
      const name = file.split('/').pop();
      objects = radioObjects[name];
      photo.style.setProperty('--ratio', name === 'g3-cua-so-bao.jpg' ? 1600 / 1061 : name === 'g3-desk-v1.webp' ? 1536 / 1026 : 1.5);
    },
    cue(event, payload) { if (!mutedRoom()) story.queue(event, payload); },
    reset() {
      stop();
      seconds = 0;
      lastTime = null;
      save('game3:playsec', 0);
      story.reset();
      rhythm.reset();
    },
  };
}
