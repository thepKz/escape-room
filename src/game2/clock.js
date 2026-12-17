import { load, save } from '../shared/storage.js';

function previousTime() {
  try { return Number(localStorage.getItem('game2:playsec')) || 0; } catch { return 0; }
}

export function playClock(now = () => performance.now()) {
  let startedAt = null;
  let elapsed = Number(load('game2:playsec', previousTime())) || 0;
  let storm = Number(load('game2:stormsec', elapsed)) || 0;
  let timeless = load('game2:timeless', false);
  function flush() {
    if (startedAt == null) return;
    const current = now();
    const delta = (current - startedAt) / 1000;
    elapsed += delta;
    if (!timeless) storm += delta;
    startedAt = current;
    save('game2:playsec', elapsed);
    save('game2:stormsec', storm);
  }
  return {
    get seconds() { return elapsed; },
    get stormMinutes() { return timeless ? 0 : storm / 60; },
    get timeless() { return timeless; },
    get running() { return startedAt != null; },
    flush,
    run(active) {
      if (active) startedAt ??= now();
      else { flush(); startedAt = null; }
    },
    setTimeless(value) {
      flush();
      timeless = value;
      save('game2:timeless', value);
    },
    reset() {
      elapsed = storm = 0;
      startedAt = null;
      save('game2:playsec', 0);
      save('game2:stormsec', 0);
    },
  };
}
