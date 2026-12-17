import { timing } from '../../data/shared/scares.json';
import { prefs, reducedMotion } from '../shared/prefs.js';
import { createScareManager } from '../shared/scare.js';
import { load, save } from '../shared/storage.js';

export function roomPacing(game, { active, moments = [], objects = [], onScare } = {}) {
  const key = `${game}:playSeconds`;
  const saved = load(key, 0);
  let seconds = Number.isSafeInteger(saved) && saved >= 0 ? saved : 0;
  const playing = () => !document.hidden && !document.querySelector('dialog[open]') && active();
  const muted = () => prefs.get().quiet || reducedMotion();
  const pointers = new Set();
  let zoomUntil = 0, pending, current;
  const busy = () => pointers.size || performance.now() < zoomUntil ||
    document.querySelector('.g4-hints:not(:empty), .g4-picker[open], #voyage[open], #hints:focus-within');
  const manager = createScareManager({
    game, playMinutes: () => seconds / 60,
    data: { timing, moments: [...moments, ...objects.map(id => ({
      id, game, level: 'L1', minPlayMin: timing.openingMin, trigger: { event: id },
    }))] },
    onScare(moment, settings) {
      if (settings.quiet) return;
      persist();
      if (!objects.includes(moment.id)) onScare?.(moment, settings);
    },
  });

  function persist() { save(key, seconds); }
  setInterval(() => {
    if (!playing()) return;
    seconds++;
    if (seconds % 15 === 0) persist();
  }, 1000);
  function cancel() {
    clearTimeout(pending);
    current?.removeAttribute('data-haunt');
    current = null;
  }
  function interrupt() {
    cancel();
    pointers.clear();
    persist();
  }
  window.addEventListener('pagehide', interrupt);
  window.addEventListener('blur', interrupt);
  document.addEventListener('visibilitychange', interrupt);
  document.addEventListener('safety:change', cancel);
  prefs.onChange(cancel);
  document.addEventListener('pointerdown', event => pointers.add(event.pointerId), true);
  for (const name of ['pointerup', 'pointercancel']) {
    document.addEventListener(name, event => pointers.delete(event.pointerId), true);
  }
  document.addEventListener('wheel', () => { zoomUntil = performance.now() + 400; }, { passive:true });

  function emit(id) {
    if (muted() || !playing() || busy() || current?.isConnected) return null;
    return manager.emit(id);
  }
  function cue(id, target) {
    if (muted() || !playing() || seconds < timing.openingMin * 60 || manager.state().fired.includes(id)) return;
    clearTimeout(pending);
    const deadline = performance.now() + timing.maxBusySec * 1000;
    function tryPlay() {
      const node = target();
      if (!node?.isConnected || muted() || !playing() || performance.now() > deadline) return;
      if (busy()) {
        pending = setTimeout(tryPlay, 250);
        return;
      }
      if (!node.getClientRects().length || !emit(id)) return;
      current = node;
      node.dataset.haunt = id;
      node.addEventListener('animationend', () => {
        node.removeAttribute('data-haunt');
        if (current === node) current = null;
      }, { once:true });
    }
    pending = setTimeout(tryPlay, 120);
  }
  function reset() {
    seconds = 0;
    interrupt();
    manager.reset();
  }
  return { emit, cue, reset, cancel };
}
