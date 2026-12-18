import { instrument, key, pressed, series } from './instrument.js';

export default instrument({
  initial: 0,
  move: (state, action) => Number(action),
  view: (length) => `<div class="rack">${[2, 4, 7].map((size) =>
    key(size, `<span class="hook" style="--length:${size}"></span>${size} đoạn`, `data-drag ${pressed(size === length)}`)).join('')}</div>
    <div class="oil" data-drop="oil"><div class="well">${series(6, (index) => `<span>${index + 1}</span>`)}
      ${length ? `<div class="rod" style="--depth:${length - 1}"></div>` : ''}
      <div class="steel"></div></div></div>
    <output>${length ? `Móc tới số ${length - 1}` : 'Chạm móc để thử.'}</output>`,
  encode: (length) => length ? String(length) : null,
  submit: 'Thử móc', miss: length => `Móc chỉ tới số ${length - 1}, còn thiếu ${7 - length} đoạn.`,
});
