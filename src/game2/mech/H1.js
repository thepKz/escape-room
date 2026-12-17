import { instrument, key, series } from './instrument.js';

const tubes = [['Giọt', 2, 7], ['Neo', 4, 7], ['Cá', 5, 6]];
const order = ['Neo', 'Cá', 'Giọt'];

function wheel(value, index) {
  const label = order[index];
  return `<div class="wheel"><strong>${label}</strong>
    ${key(`up${index}`, '+', `aria-label="Tăng ${label}"`)}
    ${key(`turn${index}`, value, `data-drag data-swipe aria-label="${label}: ${value}, xoay lên"`)}
    ${key(`down${index}`, '−', `aria-label="Giảm ${label}"`)}</div>`;
}

export default instrument({
  initial: [0, 0, 0],
  move(state, action, target, swipe) {
    const delta = swipe ? Math.sign(-swipe.dy) * Math.max(1, Math.round(Math.abs(swipe.dy) / 28)) : action.startsWith('down') ? -1 : 1;
    return state.map((value, index) => index === Number(action.at(-1)) ? ((value + delta) % 10 + 10) % 10 : value);
  },
  view: (state) => `<div class="tubes">${tubes.map(([name, salt, level]) =>
    `<div><div class="glass" style="--salt:${salt * 10}%;--water:${level * 10}%"><b>${level}</b><i>${salt}</i></div>${name}</div>`).join('')}</div>
    <div class="wheels">${series(3, (index) => wheel(state[index], index))}</div>`,
  encode: (state) => state.join(''),
  submit: 'Kéo cửa tủ', miss: 'Tủ chưa mở. Kiểm tra vệt muối và thứ tự trên nắp.',
});
