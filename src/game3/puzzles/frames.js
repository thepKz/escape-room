import { key, signed, valid } from '../controls.js';

export function frames({ input, results }) {
  const { startTower, frames: film, firstHole, lastHole } = input;
  const times = [...new Set(film.map(frame => frame.red))].sort();
  const lookup = id => film.find(frame => frame.id === id);
  const slots = results.T7.pulse.length + 1;
  function insert(state, index, id) {
    if (state.frames.includes(id) && state.frames[index] !== id) return `Khung ${id} đã gài vào kẹp ${state.frames.indexOf(id) + 1}.`;
    state.frames[index] = state.frames[index] === id ? null : id;
    const next = state.frames.indexOf(null);
    if (next !== -1) state.slot = next;
  }
  return {
    initial: { slot: 0, time: times[0], frames: Array(slots).fill(null) },
    valid: ({ slot, time, frames: ids }) => valid(slot, 0, slots - 1) && times.includes(time) &&
      Array.isArray(ids) && ids.length === slots && ids.every(id => id === null || lookup(id)),
    reference: `<div class="paper"><b>15/11 · Tháp ${startTower}</b><p>Đỏ ${signed(results.T6.offset)} phút · Khoảng giây ${results.T7.pulse.join(' / ')}</p>Đầu vào ${firstHole} · Cuối ra ${lastHole}</div>`,
    render({ time, slot, frames: ids }) {
      const timescale = times.map((value, index) => key(`time:${index}`, value.slice(3), time === value, `Giờ đỏ ${value}`)).join('');
      const tiles = film.map(({ id, red, holes }) => key(`frame:${id}`, `<b>${id}</b><span>${red}</span>${holes.join(' → ')}`, ids.includes(id), `Khung ${id}, ${red}, vào ${holes[0]}, ra ${holes[1]}`, `class="${time === red ? 'under' : 'outside'}" data-drag="${id}"`)).join('');
      const clips = ids.map((id, index) => {
        const frame = lookup(id);
        return key(`slot:${index}`, `Kẹp ${index + 1}<b>${id ?? '·'}</b>${frame ? frame.holes.join(' → ') : 'Trống'}`, index === slot, '', `data-drop="${index}"`);
      }).join('');
      return `<div class="reader"><output class="reading">Giờ đỏ ${time} · Chọn phút : giây</output>
        <div class="timescale">${timescale}</div><div class="film">${tiles}</div>
        <div class="clips">${clips}</div><div class="row">${key('unset', `Tháo kẹp ${slot + 1}`)}</div></div>`;
    },
    act(state, action, argument, value) {
      if (action === 'time') state.time = times[Number(argument)];
      if (action === 'slot') state.slot = Number(argument);
      if (action === 'unset') state.frames[state.slot] = null;
      if (action === 'frame' || action === 'drop') {
        state.time = lookup(argument).red;
        return insert(state, action === 'frame' ? state.slot : Number(value), argument);
      }
    },
    status: ({ slot }) => `Kẹp ${slot + 1} đang mở. Chọn giờ rồi chọn khung. So các lỗ vào và ra.`,
    read: state => ({ frames: state.frames }),
  };
}
