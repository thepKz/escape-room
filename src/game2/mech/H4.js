import { instrument, key, place, socket } from './instrument.js';

const mass = { A: 2, B: 3, C: 5, D: 6, '': 0 };
const weight = (name) => `<strong class="weight">${name} / ${mass[name]}</strong>`;

export default instrument({
  initial: ['', ''], move: place,
  view(slots) {
    const [left, right] = slots.map((name) => mass[name]);
    return `<div class="balance" style="--tilt:${(right - left) * 1.5}deg">
      ${slots.map((name, index) => {
        const pan = index ? 'Đĩa phải' : 'Đĩa trái';
        return socket(index, name ? weight(name) : pan, name ? `${pan}, nhấc ${name}` : pan);
      }).join('')}</div><output>Tổng ${left + right} / Chênh ${Math.abs(left - right)}</output>
      <div class="rack">${['A', 'B', 'C', 'D'].map((name) => key(name, weight(name), `data-drag ${slots.includes(name) ? 'disabled' : ''}`)).join('')}</div>
      <small>Chạm lại để nhấc quả cân.</small>`;
  },
  encode: (slots) => slots.every(Boolean) ? slots.join('') : null,
  submit: 'Thử chốt tải', miss: ([left, right]) => mass[left] + mass[right] !== 8
    ? 'Tổng chưa bằng 8. Đổi một quả nhé.' : mass[left] > mass[right]
      ? 'Quả nhẹ phải bên trái.' : 'Hai đĩa chênh quá 2.',
});
