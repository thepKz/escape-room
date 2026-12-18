import { shiftChar } from './logic.js';
import { checkCoast } from './coast.js';

const integer = (value, [low, high]) => Number.isInteger(value) && value >= low && value <= high;
const same = (left, right) => Array.isArray(left) && left.length === right.length && right.every((value, index) => left[index] === value);
const unique = list => new Set(list).size === list.length;
const normal = text => typeof text === 'string' ? text.toUpperCase().replace(/\s+/g, '') : '';
export const wrap = (value, size) => (value % size + size) % size;

export function tune(input, { edges, dial, actual }) {
  if (!Array.isArray(edges) || edges.length !== 2 || edges.includes(null)) return 'Ghim một bờ trái và một bờ phải lên những vạch có răng.';
  const [left, right] = edges;
  if (right - left !== input.width) return `Hai bờ đang cách nhau ${right - left} vạch. Xem lại chiều và độ rộng trên thẻ.`;
  const wrong = input.teeth.findIndex((count, index) => !input.peaks.some(([pin, teeth]) => pin === edges[index] && teeth === count));
  if (wrong >= 0) return `Cụm ${wrong ? 'phải' : 'trái'} cần ${input.teeth[wrong]} đỉnh.`;
  if (!integer(dial, input.dialRange) || dial * 2 !== left + right) return 'Kim chưa nằm chính giữa hai bờ đã ghim.';
  if (!input.channels.includes(actual) || actual !== dial + input.reference.actual - input.reference.dial) return 'Danh bạ dùng số thật. Lấy số trên kim trừ 4 nhé.';
}

export function strip(input, polarity) {
  const other = input.first === 'im' ? 'rè' : 'im';
  return input.runs.map((cells, index) => {
    const side = index % 2 ? other : input.first;
    const beats = cells / input.unit;
    return { cells, side, beats, mark: (side === polarity ? input.marks : input.gaps)[beats] };
  });
}

export function morse(input, { polarity, groups, cuts }) {
  const runs = strip(input, polarity);
  if (polarity !== runs[0].side || runs.some(run => run.mark == null)) return 'Bạn đang đọc tiếng rè. Chạm Đọc rè để đổi sang Đọc im.';
  if (cuts !== undefined) {
    const expectedCuts = runs.map(run => ['|', '/'].includes(run.mark) ? run.mark : '');
    if (!same(cuts, expectedCuts)) {
      const index = expectedCuts.findIndex((cut, slot) => cut !== cuts?.[slot]);
      return index < 0 ? 'Có dấu thừa ở cuối băng.' : `Đoạn ${index + 1}: ${expectedCuts[index] ? 'xem lại số nhịp nghỉ' : 'chọn Liền nét'} nhé.`;
    }
  }
  const code = runs.map(run => run.mark).join('').split('/');
  const expected = code.map(group => group.split('|').map(symbol => Object.keys(input.alphabet).find(key => input.alphabet[key] === symbol)).join(''));
  if (!Array.isArray(groups) || !same(groups.map(normal), expected)) return 'So lại từng nét với bảng Morse, mỗi cụm chép hai ký tự.';
}

export function crossedPairs({ inputs }, wires) {
  return inputs.flatMap((from, index) => inputs.slice(index + 1)
    .filter(next => wires[from] > wires[next]).map(next => from + next));
}

export function patch(input, wires) {
  const { inputs, outputs, below, adjacent, above, crossings } = input;
  const ends = inputs.map(source => wires[source]);
  if (Object.keys(wires).length !== inputs.length || !ends.every(end => outputs.includes(end)) || !unique(ends)) return 'Cần nối đủ hai cột. Mỗi ổ chỉ nhận một dây.';
  if (wires[below.to] - wires[below.from] !== below.distance) return 'Khoảng cách giữa A và C không khớp vết phấn.';
  if (Math.abs(wires[adjacent[0]] - wires[adjacent[1]]) !== 1) return 'Hai đầu B và D chưa kề nhau.';
  if (wires[above[0]] >= wires[above[1]]) return 'Vết dây E phải ở trên D.';
  if (crossedPairs(input, wires).length !== crossings) return `Đang có ${crossedPairs(input, wires).length} cặp chéo, cần ${crossings}. Hai dây đổi thứ tự tính một cặp.`;
}

export function decipher({ slips, alphabet }, slip, steps) {
  let index = 0;
  return Array.from(slips[slip], letter => alphabet.includes(letter)
    ? shiftChar(letter, -steps[index++ % steps.length], alphabet) : letter).join('');
}

export function wheel(input, { slip, steps, plain }, { T2 }) {
  const [ticket, setting] = T2.groups;
  if (typeof slip !== 'string' || !Object.hasOwn(input.slips, slip) || slip !== ticket.slice(1).padStart(2, '0')) return 'So số liên với cụm đầu của thẻ xung.';
  if (!same(steps, Array.from(setting, Number))) return 'Đối chiếu từng bánh với nấc ghi trên thẻ xung.';
  if (normal(plain) !== normal(decipher(input, slip, steps))) return 'Chưa khớp bản gốc. Qua một khoảng trắng có nghe bánh nhảy không?';
}

export function pieceAt(input, token) {
  const piece = input.pieces.find(item => item.id === token[0]);
  if (!piece || !/^[A-Z][+-]$/.test(token)) return null;
  if (token[1] === '+') return piece;
  return { ...piece, edges: [...piece.edges].reverse(), words: [...piece.words].reverse() };
}

function joined(rows, start, end) {
  return rows.every(([entry], index) => entry === (index ? rows[index - 1][1] : start)) && rows.at(-1)[1] === end;
}

export function tape(input, { order, text }, { T3 }) {
  if (!Array.isArray(order) || order.length !== input.pieces.length || !order.every(token => typeof token === 'string' && pieceAt(input, token)) || !unique(order.map(token => token[0]))) return 'Dùng mỗi mẩu đúng một lần.';
  if (order.includes(input.forward + '-')) return 'Mũi tên còn quay về cuộn nguồn.';
  const pieces = order.map(token => pieceAt(input, token));
  if (!joined(pieces.map(piece => piece.edges), T3[input.startPort], T3[input.endPort])) return 'Mép băng chưa khít. So cả hai gá với số ổ, không phải tên mẩu.';
  if (text !== undefined && text !== pieces.flatMap(piece => piece.words).join(' ')) return 'Chữ chép không cùng chiều băng.';
}

export function seconds(time) {
  const [hour, minute, second = 0] = time.split(':').map(Number);
  return hour * 3600 + minute * 60 + second;
}

export function clock(time, delta, full = false) {
  const total = wrap(seconds(time) + delta, 86400);
  return [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60].slice(0, full ? 3 : 2)
    .map(value => String(value).padStart(2, '0')).join(':');
}

export function clocks({ offsetRange, tower, red }, entry) {
  const { offset, silence, curtain, gap } = entry;
  if (!integer(offset, offsetRange) || !Object.keys(tower).every(event => clock(red[event], -60 * offset) === tower[event])) return 'Hai nhãn giờ có thể trùng mà tiếng chuông và dấu màn vẫn lệch.';
  if (!['silence', 'call', 'curtain'].every(event => entry[event] === clock(red[event], -60 * offset))) return 'Ba dấu phải ghi theo giờ tháp. Kiểm tra chiều trượt của giấy đỏ.';
  if (wrap(seconds(curtain) - seconds(silence), 86400) !== gap * 60 || !Number.isInteger(gap)) return 'Đếm số phút từ lúc tàu im đến lúc hạ màn.';
}

export function overlap(input, brass, mica) {
  const turned = (holes, delta) => holes.map(hole => wrap(hole + delta, input.size));
  const metal = turned(input.brass, brass);
  const film = turned(input.mica, mica);
  const lit = metal.filter(hole => film.includes(hole)).sort((left, right) => left - right);
  const pulse = Array(input.size / input.sectorSize).fill(0);
  for (const hole of lit) pulse[Math.floor(hole / input.sectorSize)]++;
  return { metal, film, lit, pulse };
}

export function discs(input, entry, { T3, T4 }) {
  if (![entry.brass, entry.mica].every(angle => integer(angle, [0, input.size - 1]))) return 'Góc quay phải nằm trong một vòng đĩa.';
  const { lit, pulse } = overlap(input, entry.brass, entry.mica);
  if (![T3[input.litPort], Number(T4.slip)].every(hole => lit.includes(hole))) return 'Chưa thấy sáng qua cả hai lỗ đánh dấu.';
  if (input.dark.some(hole => lit.includes(hole))) return 'Ánh đèn còn lọt qua vệt muội.';
  if (!unique(pulse) || !input.counts.every(count => pulse.includes(count)) || (entry.pulse !== undefined && !same(entry.pulse, pulse)) || (entry.lit !== undefined && !same(entry.lit, lit))) return 'Xem lại ranh ba cung. Đọc theo chiều kim, không xếp lại số chớp.';
}

export function frameTimes(input, offset, pulse) {
  let elapsed = 60 * offset;
  return [0, ...pulse].map(delta => clock(input.startTower, elapsed += delta, true));
}

export function frames(input, { frames: ids, noise }, { T6, T7 }) {
  const times = frameTimes(input, T6.offset, T7.pulse);
  if (!Array.isArray(ids) || ids.length !== times.length || !unique(ids)) return 'Cần bốn khung khác nhau theo thứ tự ghi.';
  const film = ids.map(id => input.frames.find(frame => frame.id === id));
  if (!times.every((time, index) => film[index]?.red === time)) return 'Chưa khớp giây. Đổi sang giờ đỏ trước khi cộng dồn nhịp.';
  if (!joined(film.map(frame => frame.holes), input.firstHole, input.lastHole)) return 'Đã khớp giây. Lần ngược từ lỗ cuối trên hộp xem đường nào đi trọn.';
  if (noise !== undefined && !same(noise, film.map(frame => frame.sample))) return 'Giữ cả dấu và mẫu bằng không.';
}

export function totals(tracks, levels, noise) {
  return noise.map((sample, index) => Object.entries(tracks).reduce((sum, [key, row]) => sum + levels[key] * row[index], sample));
}

export function mix(input, levels, { T8 }) {
  const keys = Object.keys(input.tracks);
  if (Object.keys(levels).length !== keys.length || !keys.every(key => integer(levels[key], input.range))) return 'Đặt đủ ba cần vào các nấc trên máy.';
  const remaining = totals(input.tracks, levels, T8.noise).flatMap((value, index) => value === input.target[index] ? [] : [`${index + 1} (${value > 0 ? '+' : ''}${value})`]);
  if (remaining.length) return `Còn nền ở vạch ${remaining.join(', ')}.`;
}

const checks = { tune, morse, patch, wheel, tape, clocks, discs, frames, mix };

export function judge(puzzle, attempt, results) {
  if (!attempt || typeof attempt !== 'object' || Array.isArray(attempt) || puzzle.requires.some(id => !results[id])) return 'Thiếu dữ liệu hoặc chứng cứ.';
  if (!checks[puzzle.type]) return checkCoast(puzzle, attempt, results);
  return checks[puzzle.type](puzzle.input, attempt, results) ?? '';
}
