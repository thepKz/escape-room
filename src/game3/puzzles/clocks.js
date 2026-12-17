import { clamp, key, signed, slider, stepper, times, valid } from '../controls.js';
import { clock, seconds } from './rules.js';

export function clocks({ input }) {
  const { tower, red, current, offsetRange: [low, high] } = input;
  const labels = { bell: 'Chuông', silence: 'Im', call: 'Gọi', curtain: 'Màn' };
  const events = ['silence', 'call', 'curtain'];
  const width = 24;
  const start = seconds(tower.bell) / 60 - 3;
  const minutes = value => seconds(value) / 60 - start;
  const items = row => Object.entries(row).map(([event, value]) => `${labels[event]} ${value}`).join(' · ');
  const marks = (row, offset) => Object.entries(row).map(([event, value]) => {
    const minute = minutes(value) - offset;
    const marker = row === tower || event === 'bell' ? `${labels[event]} ${value}` : labels[event];
    return `<span class="${event} ${minute < 0 || minute > width ? 'beyond' : ''}" style="--pos:${clamp(minute, 0, width) * 100 / width}%">${marker}</span>`;
  }).join('');
  return {
    initial: { offset: 0, silence: '', call: '', curtain: '', gap: '' },
    valid: state => valid(state.offset, low, high) && events.every(event => typeof state[event] === 'string' && /^([0-9]{2}:[0-9]{2})?$/.test(state[event])) &&
      (state.gap === '' || valid(state.gap, 0, width)),
    reference: `<div class="paper"><b>Giờ tháp</b><p>${items(tower)}</p><b>Giấy đỏ</b><p>${items(red)}</p></div>`,
    render(state) {
      const { offset } = state;
      const redStrip = slider('offset', 'Độ lệch giấy đỏ', offset, low, high, marks(red, offset), 'class="red-strip"');
      return `<div class="chrono">
        <div class="axes"><div class="fixed-axis">${marks(tower, 0)}</div>${redStrip}</div>
        <div class="current"><span>Dòng</span>${current.map(level => `<b>${level}</b>`).join('')}</div>
        ${stepper('offset', 'độ lệch', `<output>Đỏ − tháp: ${signed(offset)} phút</output>`)}
        <div class="stamps">${events.map(event => `<div>
          ${key(`stamp:${event}`, `${labels[event]} ${red[event]}`, undefined, `Đóng dấu ${labels[event]}`)}
          <label>${labels[event]} · tháp<input type="time" data-field="time:${event}" value="${state[event]}"></label></div>`).join('')}
          <label>Im đến màn<select data-field="gap"><option value="">Phút</option>${times(width + 1, minute => `<option value="${minute}" ${minute === state.gap ? 'selected' : ''}>${minute} phút</option>`)}</select></label>
        </div></div>`;
    },
    drag: ({ rect, across, down }) => ['offset', Math.round(-width * (rect.width > rect.height ? across / rect.width : down / rect.height))],
    act(state, action, argument, value) {
      if (action === 'offset') state.offset = clamp(state.offset + Number(argument), low, high);
      if (action === 'stamp') state[argument] = clock(red[argument], -60 * state.offset);
      if (action === 'gap') state.gap = value === '' ? '' : Number(value);
      if (action === 'time') state[argument] = value;
    },
    status: ({ offset }) => {
      const outside = Object.keys(red).filter(event => !valid(minutes(red[event]) - offset, 0, width));
      return outside.length ? `Ngoài cửa 24 phút: ${outside.map(event => labels[event]).join(', ')}. Trượt giấy đỏ để xem.` : 'Kéo giấy đỏ để khớp chuông và màn. Chạm từng giờ đỏ để đóng dấu giờ tháp.';
    },
    read: state => state,
  };
}
