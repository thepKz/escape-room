import { instrument, slide, series, two, art } from './instrument.js';

export default instrument({
  initial: 0,
  move: (state, action, target) => target,
  view: (offset) => `<div class="drum" data-reading>${art('but')}
    <div class="teeth">${series(11, (index) => `<i class="${[1, 4, 9, 11].includes(index + 1) ? 'hole' : ''}">${index + 1}</i>`)}</div>
    <div class="paper" style="--shift:${offset}">${series(6, (index) => `<i class="${[0, 5].includes(index) ? 'mark' : ''}"></i>`)}</div>
    <output>Dấu dưới ${2 + offset} và ${7 + offset}</output></div>${slide('paper', 'Trượt giấy', offset, -1, 4)}`,
  encode: (offset) => two(2 + offset) + two(7 + offset),
  submit: 'In dấu', miss: offset => offset === -1 ? 'Dấu ở 6 chưa vào lỗ. Trượt sang phải.'
    : offset === 4 ? 'Dấu ở 6 chưa vào lỗ. Trượt sang trái.' : 'Hai dấu chưa vào lỗ. Nhìn các số có khoanh nhé.',
});
