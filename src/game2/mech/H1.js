import { instrument, key } from './instrument.js';
import { gauges } from '../../../data/game2/tasks.js';

function wheel(value, index) {
  const { label } = gauges[index];
  return `<div class="wheel"><strong>${label}</strong>
    ${key(`up${index}`, '+', `aria-label="Tăng ${label}"`)}
    <output data-act="turn${index}" data-drag data-swipe aria-label="${label}">${value}</output>
    ${key(`down${index}`, '−', `aria-label="Giảm ${label}"`)}</div>`;
}

export default instrument({
  initial: [0, 0, 0],
  move(state, action, target, swipe) {
    const delta = swipe ? Math.sign(-swipe.dy) * Math.max(1, Math.round(Math.abs(swipe.dy) / 28)) : action.startsWith('down') ? -1 : 1;
    return state.map((value, index) => index === Number(action.at(-1)) ? ((value + delta) % 10 + 10) % 10 : value);
  },
  view: (state) => `<div class="tubes">${gauges.map(({ label, salt, water }) =>
    `<div><strong>${label}</strong><div class="glass" style="--salt:${salt * 10}%;--water:${water * 10}%"><b>Nước ${water}</b><i>Muối ${salt}</i></div></div>`).join('')}</div>
    <div class="wheels">${state.map(wheel).join('')}</div>`,
  encode: (state) => state.join(''),
  submit: 'Kéo cửa tủ',
  miss(state) {
    const index = gauges.findIndex(({ water, salt }, slot) => state[slot] !== water - salt);
    const { label, water, salt } = gauges[index];
    if (state[index] === water) return `${label}: bạn chọn mực nước, còn phải trừ muối.`;
    if (state[index] === salt) return `${label}: đó là vệt muối, hãy tính phần dâng.`;
    return `${label}: thử lấy ${water} trừ ${salt} nhé.`;
  },
});
