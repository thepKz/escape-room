import { instrument, key, art, pressed, series } from './instrument.js';

const receipts = { '05': [1, 4], '06': [5, 8], '09': [4, 8] };
const holes = (pair) => `<span class="holes">${series(8, (index) => `<i class="${pair.includes(index + 1) ? 'pierced' : ''}">${index + 1}</i>`)}</span>`;

export default instrument({
  initial: { mirror: false, slip: '' },
  move: (state, action) => action === 'mirror' ? { ...state, mirror: !state.mirror } : { ...state, slip: action },
  view({ mirror, slip }) {
    const pair = mirror ? [1, 4].map((hole) => 9 - hole).reverse() : [1, 4];
    return `<div class="trace" data-drop="paper">
      <div class="carbon ${mirror ? 'reflected' : ''}"><strong>GIỮ TIN</strong>${holes(pair)}</div>
      ${key('mirror', `${art('guong')}${mirror ? 'Cất gương' : 'Soi gương'}`, `data-drag ${pressed(mirror)}`)}</div>
      <output>${mirror ? 'Ảnh trong gương' : 'Tờ than'} · Lỗ ${pair.join(' và ')}</output>
      <div class="slips">${Object.entries(receipts).map(([id, marks]) =>
        key(id, `Liên ${id}${holes(marks)}`, `${pressed(id === slip)} aria-label="Liên ${id}, lỗ ${marks.join(' và ')}" data-drag`)).join('')}</div>
      <small>Liên vừa kẹp sẽ nhả chìa cơ trên giá để mở hộc.</small>`;
  },
  encode: ({ slip }) => slip || null,
  submit: 'Kẹp liên, lấy chìa', miss: 'Kẹp lệch lỗ. Kiểm tra từ mép trái của ảnh trong gương.',
});
