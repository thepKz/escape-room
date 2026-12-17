import { audio } from '../shared/audio.js';
import { prefs, reducedMotion } from '../shared/prefs.js';

export const mutedRoom = () => prefs.get().quiet || reducedMotion() || document.hidden;

export function roomEffect() {
  let active;
  let stopSound;
  function clear() {
    active?.remove();
    active = null;
    stopSound?.();
    stopSound = null;
  }

  function play(photo, { kind, rect, sound, duration = 3800 }) {
    clear();
    if (mutedRoom()) return;
    const { x: left, y: top, w: width, h: height } = rect;
    photo.style.setProperty('--source-x', `${left + width / 2}%`);
    const frame = document.createElement('div');
    frame.className = 'room-fx';
    frame.dataset.fx = kind;
    frame.setAttribute('aria-hidden', 'true');
    Object.assign(frame.style, {
      left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`,
      animationDuration: `${duration}ms`,
    });
    const detail = document.createElement('div');
    detail.style.backgroundSize = `${10000 / width}% ${10000 / height}%`;
    detail.style.backgroundPosition = `${100 * left / (100 - width)}% ${100 * top / (100 - height)}%`;
    frame.append(detail);
    frame.onanimationend = event => { if (event.target === frame && frame === active) clear(); };
    active = frame;
    photo.append(frame);
    if (sound && audio.on) stopSound = sound();
    return detail;
  }
  return { play, clear };
}
