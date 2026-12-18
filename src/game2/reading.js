const timers = new WeakMap();

export function illuminate(root, selector) {
  const targets = root.querySelectorAll(selector);
  for (const target of targets) {
    clearTimeout(timers.get(target));
    target.classList.add('reading15');
    timers.set(target, setTimeout(() => {
      target.classList.remove('reading15');
      timers.delete(target);
    }, 2000));
  }
  const first = targets[0];
  if (!first) return;
  const box = first.getBoundingClientRect();
  if (box.top < 0 || box.bottom > innerHeight) first.scrollIntoView({ block:'center' });
}
