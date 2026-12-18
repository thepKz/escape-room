import { esc, key, options, signed, valid } from '../controls.js';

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
    clue: `Tháp ${startTower}, đỏ ${signed(results.T6.offset)} phút. Cộng ${results.T7.pulse.join(', ')} giây.`,
    reference: `<div class="paper"><b>15/11 / Tháp ${esc(startTower)}</b><p>Đỏ ${esc(signed(results.T6.offset))} phút / Khoảng giây ${esc(results.T7.pulse.join(' / '))}</p>Đầu vào ${esc(firstHole)} / Cuối ra ${esc(lastHole)}</div>
      <p>Chọn giờ đỏ để lọc khung. Chạm lại kẹp đang chọn để tháo khung.</p>`,
    render({ time, slot, frames: ids }) {
      const timescale = options(times.map(value => [value, value]), time);
      const holesText = holes => holes.join(' ra ');
      const tiles = film.filter(frame => frame.red === time).map(({ id, red, holes }) => key(`frame:${id}`, `${id}\n${holesText(holes)}`, ids.includes(id), `Khung ${id}, ${red}, vào ${holes[0]}, ra ${holes[1]}`, { 'data-drag': id })).join('');
      const clips = ids.map((id, index) => {
        const frame = lookup(id);
        const caption = `Kẹp ${index + 1}\n${id ? `${id}\n${holesText(frame.holes)}` : 'Trống'}`;
        return key(`slot:${index}`, caption, index === slot, index === slot && frame ? `Tháo ${caption}` : caption, { 'data-drop': index });
      }).join('');
      return `<div class="reader"><label class="row">Giờ đỏ<select data-field="time">${timescale}</select></label>
        <div class="film">${tiles}</div><div class="clips">${clips}</div></div>`;
    },
    act(state, action, argument, value) {
      if (action === 'time') state.time = value;
      if (action === 'slot') {
        if (state.slot === Number(argument)) state.frames[state.slot] = null;
        state.slot = Number(argument);
      }
      if (action === 'frame' || action === 'drop') {
        state.time = lookup(argument).red;
        return insert(state, action === 'frame' ? state.slot : Number(value), argument);
      }
    },
    status: ({ slot }) => `Kẹp ${slot + 1} đang mở. Chọn giờ rồi chọn khung. So các lỗ vào và ra.`,
    summary: ({ slot }) => `Kẹp ${slot + 1}`,
    read: state => ({ frames: state.frames }),
  };
}
