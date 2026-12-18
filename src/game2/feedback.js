import { audio } from '../shared/audio.js';
import { prefs } from '../shared/prefs.js';

const patterns = {
  ok: { notes:[523, 659], pulse:12 },
  wrong: { notes:[247, 196], pulse:[9, 32, 9] },
  item: { notes:[659, 784, 988], pulse:[14, 40, 7] },
};

export function feedback(kind, withTone = true) {
  if (prefs.get().quiet) return;
  const { notes, pulse } = patterns[kind];
  if (audio.on && withTone) {
    notes.forEach((frequency,index) => audio.tone(frequency, .105, 'sine', .06, index * .065));
  }
  try { globalThis.navigator?.vibrate?.(pulse); } catch {}
}

export function muteIfQuiet() {
  if (prefs.get().quiet && audio.on) audio.hush();
}
