const timers = new WeakMap();
const examples = new WeakMap();

export function sample(line, example) {
  const previous = examples.get(line);
  if (previous) clearTimeout(previous.timer);
  const original = previous && previous.text === line.textContent ? previous.original : line.textContent;
  const text = `Ví dụ: ${example}`;
  line.textContent = text;
  const timer = setTimeout(() => {
    if (line.textContent === text) line.textContent = original;
    examples.delete(line);
  }, 4000);
  examples.set(line, { original, text, timer });
}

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
