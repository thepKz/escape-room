import { createScareManager } from '../shared/scare.js';
import { playScareFx } from '../shared/scare-fx.js';
import { audio } from '../shared/audio.js';
import { load, save } from '../shared/storage.js';

const rooms = { 'ham-may': 'basement', 'thang-xoan': 'stairs', 'phong-nhat-ky': 'logbook', 'buong-den': 'lamp' };
const quietKey = 'game2:quiet';

export function matchesTrigger(trigger, scene, payload) {
  const room = rooms[scene];
  return Object.entries(trigger).every(([key, value]) => {
    if (key === 'event') return true;
    if (key === 'rooms') return value.includes(room);
    if (key === 'room') return value === room;
    if (key === 'stormMin') return payload.stormMin >= value;
    if (Array.isArray(value)) return value.length === payload[key]?.length && value.every((item, index) => item === payload[key][index]);
    return payload[key] === value;
  });
}

export function createScares({ data, playMinutes, onScare, reduced = () => false }) {
  const moments = data.moments.filter(({ game }) => game === 2);
  const triggerFor = (event) => moments.find((moment) => moment.trigger.event === event)?.trigger;
  const lamp = triggerFor('lamp:sweep');
  const surge = triggerFor('storm:surge');
  let quiet = load(quietKey, false);
  let sweepStart = null;
  const manager = createScareManager({ data, game: 2, playMinutes, quiet,
    onScare: (moment, options) => onScare(moment, { quiet: options.quiet || reduced() }),
  });

  function emit(scene, event, payload = {}) {
    const trigger = triggerFor(event);
    if (!trigger || !matchesTrigger(trigger, scene, payload)) return null;
    return manager.emit(event, { room: rooms[scene], ...payload });
  }

  return {
    emit,
    get quiet() { return quiet; },
    setQuiet(value) {
      quiet = !!value;
      save(quietKey, quiet);
      manager.setQuiet(quiet);
    },
    reset() { sweepStart = null; manager.reset(); },
    afterSolve(scene, id, flags) {
      if (id === 'H3') return emit(scene, 'generator:started', { unit: 'auxiliary', first: true });
      if (['S1', 'S2'].includes(id) && flags['done:S1'] && flags['done:S2']) {
        return emit(scene, 'stairs:ascended', { step: 60, total: 117 });
      }
      if (id === 'N1') return emit(scene, 'item:taken', { item: 'mechanicalKey', from: 'shelf' });
    },
    tick({ scene, flags }, stormMin, busy) {
      const now = playMinutes();
      const { fired, lastL2, lastL3, lastL1 } = manager.state();
      if (scene !== 'buong-den' || !flags['done:D1'] || !flags['done:D2']) sweepStart = null;
      else if (!fired.includes('M10') && now >= moments.find(({ id }) => id === 'M10').minPlayMin
        && now - lastL2 >= data.timing.beforeL3Min && now - lastL1 >= data.timing.l1BeforeL3Sec / 60) {
        if (sweepStart == null) sweepStart = now;
        if (!busy && (now - sweepStart) * 60 >= lamp.periodSec * lamp.sweep) {
          emit(scene, lamp.event, { lensInstalled: true, firstRun: true, sweep: lamp.sweep, periodSec: lamp.periodSec });
        }
        return;
      }
      if (!busy && !fired.includes('M11') && now - lastL3 >= data.timing.afterL3Min) {
        emit(scene, surge.event, { stormMin });
      }
    },
  };
}

const text = {
  M06: ['Máy phụ ngừng bặt. Lửa nghiêng về cửa sắt. Từng giọt nước rơi.', 'Một giọt nước rơi. Ngọn lửa nghiêng rồi đứng lại.'],
  M07: ['Bậc 60 trên 117. Mình đã dừng. Vẫn có thêm hai bước chân.', 'Tiếng chân vọng quanh trục thang.'],
  M08: ['Nhấc chìa cơ trên giá. Chiếc võng đay kẽo kẹt dù cửa đã đóng.', 'Chiếc võng khẽ đưa khi mình nhấc chìa trên giá.'],
  M09: ['Bốn nén hương. Chén vừa cạn lại đầy nước.'],
  M10: ['Một hơi thở sát kính. Vòng sau chỉ còn vệt sương.', 'Bóng áo mưa hiện dần ngoài ban công, rồi mờ đi.'],
  M11: ['Loa nội bộ: “Có ai trên đó không… Minh ơi.”'],
};

export function createScareStage(stage, caption) {
  const timers = new Set();
  let speaking = false;
  function after(ms, action) {
    const timer = setTimeout(() => { timers.delete(timer); action(); }, ms);
    timers.add(timer);
  }
  function clear() {
    timers.forEach(clearTimeout);
    timers.clear();
    if (speaking) window.speechSynthesis?.cancel();
    speaking = false;
    delete stage.dataset.moment;
    stage.classList.remove('gentle', 'still');
    caption.hidden = true;
    caption.replaceChildren();
  }
  function voice(line, pitch) {
    if (!audio.on) return;
    const synth = window.speechSynthesis;
    const local = synth?.getVoices().find((item) => item.localService && item.lang.startsWith('vi'));
    if (!local) { audio.tone(190 + pitch * 80, 0.45, 'triangle', 0.08); return; }
    const reading = new SpeechSynthesisUtterance(line);
    reading.voice = local;
    reading.volume = audio.vol * .45;
    reading.pitch = pitch;
    speaking = true;
    synth.speak(reading);
  }
  function intercom() {
    const call = 'Có ai trên đó không… Minh ơi.';
    for (const [index, pitch] of [0.85, 1.15, 1].entries()) after(index * 7000, () => {
      voice(call, pitch);
      caption.firstChild.textContent = `Loa nội bộ (${index + 1}/3): “${call}”`;
    });
    const reply = document.createElement('button');
    reply.textContent = 'Thưa qua ống loa';
    reply.onclick = () => {
      clear();
      caption.hidden = false;
      caption.textContent = 'Chỉ có tiếng gió…';
      after(5000, () => {
        caption.textContent = '“Không phải ông.”';
        voice('Không phải ông.', .8);
      });
      after(9500, clear);
    };
    caption.append(reply);
  }
  function play(moment, { quiet }) {
    clear();
    const { id } = moment;
    stage.dataset.moment = id;
    stage.classList.toggle('gentle', quiet);
    caption.hidden = false;
    caption.textContent = text[id][Number(quiet)] || text[id][0];
    playScareFx(moment, { quiet, handlers: {
      M06() {
        if (!quiet && audio.on) audio.ambience('quiet');
        for (const delay of quiet ? [600] : [600, 2300]) after(delay, () => audio.tone(782, .1, 'sine', .045));
        if (!quiet) after(4000, () => { if (audio.on) audio.ambience('radio'); });
      },
      M07() {
        if (!quiet) for (const delay of [350, 4100, 4750]) after(delay, () => audio.tone(84, .25, 'triangle', .15));
      },
      M09() {
        if (!quiet) for (const delay of [0, 280, 500, 970, 1320]) after(delay, () => audio.tone(700 - delay / 5, .14, 'sine', .04));
      },
      M10() {
        if (!quiet) after(300, () => audio.tone(105, .4, 'triangle', .15));
      },
      M11() { if (!quiet) intercom(); },
    } });
    after(({ M09: 10500, M10: 15100, M11: quiet ? 6500 : 19500 })[id] || 6800, clear);
  }
  return { play, clear };
}
