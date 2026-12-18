import { instrument, key, pressed } from './instrument.js';

const times = ['Trước màn', '23:47', '23:48'];
const levers = ['Nguồn', 'Màn', 'Đèn thấp'];

function frame(settings, index) {
  const [power, closed, low] = settings;
  const high = power && !closed;
  const lit = power && low;
  const status = `${high ? 'Hai chấm' : 'Một chấm'}${lit ? ', nhịp 3, 1, 2' : ''}`;
  return `<div><strong>${times[index]}</strong>
    <div class="seaward" role="img" aria-label="${status}"><i></i>${high ? '<i></i>' : ''}${lit ? '<b>3 / 1 / 2</b>' : ''}</div>
    <output>Kim ${power ? '8' : '0'}</output>
    ${settings.map((active, lever) => {
      const label = lever === 1 ? (active ? 'Kín' : 'Mở') : (active ? 'Bật' : 'Tắt');
      return key(`${index}:${lever}`, `<i></i><span>${levers[lever]}<br><b>${label}</b></span>`,
        `data-drag data-swipe ${pressed(active)} aria-label="${times[index]}, ${levers[lever]}: ${label}"`);
    }).join('')}</div>`;
}

export default instrument({
  initial: times.map(() => [false, false, false]),
  move(state, action, target, swipe) {
    const [time, lever] = action.split(':').map(Number);
    const next = state.map((row) => row.slice());
    next[time][lever] = swipe ? swipe.dy < 0 : !state[time][lever];
    return next;
  },
  view: (state) => `<div class="trial">${state.map(frame).join('')}</div>`,
  encode: (state) => state.map(([power, closed, low]) => `${+power}${closed ? 'K' : 'M'}${+low}`).join(''),
  submit: 'Chạy thử',
  miss(state) {
    const index = state.findIndex(([power]) => !power);
    if (index >= 0) return `${times[index]}: kim về 0.`;
    if (state.some(([,closed], frame) => closed !== (frame > 0))) return 'Màn phải khép từ 23:47.';
    return 'Đèn thấp bật sau màn một phút.';
  },
});
