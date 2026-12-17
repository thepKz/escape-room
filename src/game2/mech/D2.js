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
      <div class="rack bearings">${slots.map((name, index) => socket(index, name ? cam(name) : '…', `Ổ cam ${index + 1} ${name}`)).join('')}</div>
      <div class="rack">${['1', '2', '3'].map((name) => key(name, cam(name), `aria-label="Cam ${name}" data-drag ${slots.includes(name) ? 'disabled' : ''}`)).join('')}</div>
      <small>Gài chốt, đặt cam từ trái qua phải. Chạm cam đã đặt để nhấc.</small>`;
  },
  encode: ({ pinned, slots }) => pinned && slots.every(Boolean) ? slots.join('') : null,
  submit: 'Chốt trống', miss: 'Nhịp lệch đầu vòng. Đếm lại từ chốt, không từ mép tờ dập.',
});
