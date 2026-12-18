import { instrument, slide, series } from './instrument.js';

const blocked = [[], [0, 1], [0], [0, 2]];

export default instrument({
  initial: 0,
  move: (position, action, value) => value,
  view: (position) => `<div data-reading><div class="shutter">
    ${['Đèn cao', 'Kho', 'Bậc'].map((label, index) => {
      const covered = blocked[position].includes(index);
      return `<div class="${covered ? 'covered' : ''}">${label}<i></i>${covered ? 'Chắn' : 'Thông'}</div>`;
    }).join('')}</div><div class="seaward" aria-hidden="true"><i></i>${position === 0 ? '<i></i>' : ''}</div>
    <output>Nấc ${position} / Từ tàu: ${position ? 'chỉ còn phao' : 'hai chấm trắng'}</output></div>
    ${slide('handle', 'Tay kéo', position, 0, 3)}
    <div class="ticks">${series(4, (index) => `<span>${index}</span>`)}</div>`,
  encode: (position) => String(position),
  submit: 'Gài lẫy màn', miss: position => position === 0 ? 'Đèn cao vẫn thông.' : position === 1 ? 'Màn che mất kho.' : 'Màn chắn cả đường bậc.',
});
