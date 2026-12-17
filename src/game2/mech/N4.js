import { instrument, key, art, place, socket, two } from './instrument.js';

const seals = { I: ['im', '23:43'], M: ['man', '23:47'], N: ['nhan', '22:16'], T: ['troi', '22:03'] };

export default instrument({
  initial: { slots: ['', '', '', ''], gaps: [null, null, null] },
  move(state, action, target) {
    if (action.startsWith('gap')) {
      const gaps = state.gaps.slice();
      gaps[Number(action.at(-1))] = target;
      return { ...state, gaps };
    }
    return { ...state, slots: place(state.slots, action, target) };
  },
  view({ slots, gaps }) {
    return `<div class="rack stamps">${Object.entries(seals).map(([name, [item, hour]]) =>
      key(name, `${art(`dau-${item}`)}${name}<br>${hour}`, `data-drag ${slots.includes(name) ? 'disabled' : ''}`)).join('')}</div>
      <small>Chạm theo thứ tự từ gáy ra hoặc kéo từng dấu. Chạm lại để nhấc.</small>
      <div class="ledger"><div class="rack">${slots.map((name, index) => socket(index, name || '…', `Vị trí ${index + 1} ${name}`)).join('')}</div>
      <div class="rack gaps">${gaps.map((value, index) => `<label><input type="number" data-act="gap${index}" inputmode="numeric" min="0" max="99" value="${value ?? ''}" aria-label="Khoảng phút ${index + 1}">phút</label>`).join('')}</div></div>`;
  },
  encode: ({ slots, gaps }) => slots.every(Boolean) && gaps.every((gap) => Number.isInteger(gap) && gap >= 0 && gap < 100)
    ? slots.join('') + gaps.map(two).join('') : null,
  submit: 'Đóng dấu', miss: 'Gáy sổ chưa nhả. Kiểm tra thứ tự và khoảng phút qua mốc 23 giờ.',
});
