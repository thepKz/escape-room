import { instrument, key, pressed } from './instrument.js';

const sizes = [8,5,3];
const jars = ['Lớn', 'Vừa', 'Bé'];

export const W3 = instrument({
  initial: { levels: [8,0,0], source: -1 },
  move({ levels, source }, action) {
    const to = Number(action);
    if (source === -1) return { levels, source: levels[to] ? to : -1 };
    const next = levels.slice();
    const water = Math.min(levels[source], sizes[to] - levels[to]);
    next[to] += water;
    next[source] -= water;
    return { levels: next, source: -1 };
  },
  view({ levels, source }) {
    const row = levels.map((level, index) => key(index, `<span class="glass" style="--water:${100 * level / sizes[index]}%"><b></b></span>
      ${jars[index]}<strong>${level} trên ${sizes[index]}</strong>`, pressed(index === source))).join('');
    return `<div class="rack water-jars">${row}</div><output>${source === -1 ? 'Chọn bình cho' : 'Chọn bình nhận'}</output>`;
  },
  encode: ({ levels }) => levels.join(''), submit: 'Kiểm tra bình', miss: ({ levels }) => levels[2] ? 'Bình Bé vẫn còn nước.' : `Bình ${levels[0] > levels[1] ? 'Lớn' : 'Vừa'} còn quá nửa.`,
});

const advance = period => (state, action) => state.map((value, index) => index === Number(action) ? (value + 1) % period : value);
export const valveLevels = state => state.map((value, index) => value + 2 * state[(index + 3) % 4]);
export const valveTarget = [6,5,5,8];

export const W4 = instrument({
  initial: [0,0,0,0], move: advance(4),
  view(state) {
    const levels = valveLevels(state);
    return `<div class="rack water-jars">${state.map((value, index) => key(index, `
      <span class="valve-wheel" style="--angle:${90 * value}deg">${value}</span>
      <span class="glass" style="--water:${100 * levels[index] / 9}%;--salt:${100 * valveTarget[index] / 9}%"><b></b><i></i></span>
      ${levels[index]} cần ${valveTarget[index]}`, `aria-label="Van ${index + 1}, nấc ${value}, mực ${levels[index]} trên ${valveTarget[index]}"`)).join('')}</div>
      <small>Thêm một ở đây, hai bên phải. Van cuối cấp cho cột đầu. Sau 3 về 0.</small>`;
  },
  encode: state => state.join(''), submit: 'Kiểm tra nước', miss: state => discrepancy(valveLevels(state), valveTarget),
});

const rows = ['11000','10100','10011','10110'];
const pattern = shifts => rows.map((row, index) => Array.from(row, (_, column) => Number(row[(column + 5 - shifts[index]) % 5])));
export const stampTarget = [1,1,4,1,3];
export function stampCounts(state) {
  const grid = pattern(state);
  return stampTarget.map((_, column) => grid.reduce((sum, row) => sum + row[column], 0));
}

export const W6 = instrument({
  initial: [0,0,0,0], move: advance(5),
  view(state) {
    const counts = stampCounts(state);
    const strips = pattern(state).map((row, index) => key(index, row.map(bit => `<i class="${bit ? 'raised' : ''}"></i>`).join(''),
      `aria-label="Dịch hàng ${index + 1}, dấu tại cột ${row.flatMap((bit, slot) => bit ? [slot + 1] : []).join(', ')}"`));
    return `<div class="wax-print">${strips.join('')}<output>${counts.map((value, index) => `<b>${value} cần ${stampTarget[index]}</b>`).join('')}</output></div>
      <small>Dấu cuối về đầu hàng.</small>`;
  },
  encode: state => state.join(''), submit: 'In thử', miss: state => discrepancy(stampCounts(state), stampTarget),
});

function discrepancy(values, targets) {
  const index = values.findIndex((value, column) => value !== targets[column]);
  const delta = values[index] - targets[index];
  return `Cột ${index + 1} còn ${delta < 0 ? 'thiếu' : 'thừa'} ${Math.abs(delta)}.`;
}
