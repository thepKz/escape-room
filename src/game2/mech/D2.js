import { art, instrument, key, place, socket } from './instrument.js';

const rubbing = [1, 0, 1, 1, 0, 1, 1, 1, 0];
const cam = (name) => `<span class="cam">${name}</span>`;

export default instrument({
  initial: { pinned: false, slots: ['', '', ''] },
  move(state, action, target) {
    if (target === 'drum' && action !== 'pin') return state;
    if (action === 'pin') return { ...state, pinned: !state.pinned };
    return { ...state, slots: place(state.slots, action, target) };
  },
  view({ pinned, slots }) {
    const offset = pinned ? 5 : 0;
    return `<div class="rubbing" data-drop="drum">${rubbing.map((_, index) => {
      const tooth = (index + offset) % rubbing.length;
      return `<div class="${tooth === 5 ? 'start' : ''}">${tooth + 1}<b aria-label="${rubbing[tooth] ? 'Chớp' : 'Nghỉ'}">${rubbing[tooth] ? '•' : '−'}</b></div>`;
    }).join('')}</div>${key('pin', `${art('chot-dau')}${pinned ? 'Nhấc chốt' : 'Gài chốt đầu vòng'}`, 'class="pin" data-drag')}
      <div class="rack bearings">${slots.map((name, index) => socket(index, name ? cam(name) : '…', `Chỗ đặt số ${index + 1} ${name}`)).join('')}</div>
      <div class="rack">${['1', '2', '3'].map((name) => key(name, cam(name), `aria-label="Miếng số ${name}" data-drag ${slots.includes(name) ? 'disabled' : ''}`)).join('')}</div>
      <small>Chạm lại để nhấc miếng số.</small>`;
  },
  encode: ({ pinned, slots }) => pinned && slots.every(Boolean) ? slots.join('') : null,
  submit: 'Thử vòng quay', miss: ({ slots }) => slots[0] !== '3' ? 'Đếm chấm từ ô 6 đến gạch đầu.' : 'Sau ô 9, vòng về ô 1 rồi đếm tiếp.',
});
