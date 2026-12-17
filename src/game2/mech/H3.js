import { instrument, slide, series, two, art } from './instrument.js';

export default instrument({
  initial: 0,
  move: (state, action, target) => target,
  view: (offset) => `<div class="drum" data-reading>${art('but')}
    <div class="teeth">${series(11, (index) => `<i class="${[1, 4, 9, 11].includes(index + 1) ? 'hole' : ''}">${index + 1}</i>`)}</div>
    <div class="paper" style="--shift:${offset}">${series(7, (index) => `<i class="${[1, 6].includes(index) ? 'mark' : ''}"></i>`)}</div>
    <output>Dấu nối dưới răng ${2 + offset} và ${7 + offset}</output></div>${slide('paper', 'Trượt phôi', offset, -1, 4)}`,
  encode: (offset) => two(2 + offset) + two(7 + offset),
  submit: 'Bật máy phụ, hạ bút', miss: 'Ngòi trượt khỏi lỗ. Căn cả hai dấu trên cùng một phôi.',
});
