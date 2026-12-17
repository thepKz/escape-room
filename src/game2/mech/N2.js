import { instrument, slide, two } from './instrument.js';

const labels = ['Tàu im', 'Màn xuống'];

export default instrument({
  initial: [47, 51],
  move: (state, action, minute) => state.map((value, index) => action === String(index) ? minute : value),
  view: (state) => `<div class="clocks">${state.map((minute, index) => `<div>
    <div data-reading><div class="clock" style="--minute:${minute * 6}deg;--hour:${330 + minute / 2}deg"></div>
    <output>23:${two(minute)}</output></div>
    ${slide(index, labels[index], minute, 0, 59)}</div>`).join('')}</div>`,
  encode: (state) => state.map((minute) => `23${two(minute)}`).join(''),
  submit: 'Khớp hai mặt', miss: 'Máy đỏ không chạy theo giờ tháp. Dùng tiếng chuông làm mốc.',
});
