const mod = (value, period) => (value % period + period) % period;
const range = (first, last) => Array.from({ length: last - first + 1 }, (_, index) => first + index);
const fromOne = size => range(1, size);

export function domains(type, input) {
  switch (type) {
    case 'spectrum': return { path: input.columns.map(column => Array.from(column, Number)) };
    case 'filters': return { levels: input.masks.map(() => [0, 1, 2]) };
    case 'counters': return { count: range(...input.range) };
    case 'shuttle': return { start: fromOne(input.rows[0].length), head: [0, 1], stride: input.strides };
    case 'bearings': return { offset: input.offsets, reverse: [0, 1, 2], col: fromOne(input.size), row: fromOne(input.size) };
    case 'echo': return { start: fromOne(input.film.length), delay: input.delays, letters: input.codes.map(Object.keys) };
  }
}

export function inDomain(fields, attempt) {
  return !!attempt && Object.keys(fields).length === Object.keys(attempt).length && Object.entries(fields).every(([name, choices]) => {
    const value = attempt[name];
    if (!Array.isArray(choices[0])) return choices.includes(value);
    return (name === 'letters' ? typeof value === 'string' : Array.isArray(value)) && value.length === choices.length &&
      choices.every((values, index) => values.includes(value[index]));
  });
}

export function filtered({ raw, masks }, levels) {
  return raw.map((value, column) => masks.reduce((sum, mask, index) => sum + Number(mask[column]) * levels[index], value) % 3);
}

export const reading = ([period, zero, direction], count) => mod(zero + count * direction, period);

export function scan({ rows }, { head, start, stride }) {
  return range(0, 6).map(index => ({ head: (head + index) % 2, slot: mod(start - 1 - index * stride, rows[0].length) }));
}

export function telegram(input, state) {
  return scan(input, state).map(({ head, slot }) => input.rows[head][slot]).join('');
}

const compass = [[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
export function rays({ sites }, { offset, reverse }) {
  return sites.map(([col, row, bearing], index) => {
    const direction = mod(bearing + offset + (reverse === index ? 4 : 0), 8);
    const [across, down] = compass[direction];
    return { col, row, across, down, direction };
  });
}

export function expose({ codes, film }, { start, letters, delay }) {
  const strip = codes.map((table, index) => [...table[letters[index]]].map(mark => mark === '.' ? '1' : '111').join('0')).join('000');
  if (strip.length + 5 > film.length) return null;
  const light = position => Number(strip[mod(position - start + 1, film.length)] ?? 0);
  return Array.from(film, (_, index) => light(index) + light(index - delay)).join('');
}

const checks = {
  spectrum({ sum }, { path }) {
    if (path.slice(1).some((value, index) => Math.abs(value - path[index]) !== 1)) return 'Mỗi bước phải lệch đúng một hàng.';
    if (path.slice(2).filter((value, index) => value === path[index]).length !== 1) return 'Vệt chỉ ngoặt một lần.';
    if (path.reduce((total, value) => total + value) !== sum) return 'Kiểm tra tổng số hàng.';
  },
  filters(input, { levels }, { T10 }) {
    if (filtered(input, levels).some((value, index) => value !== T10.path[index] % 3)) return 'Còn nhiễu. So từng cột dọc.';
  },
  counters({ wheels }, { count }) {
    if (wheels.some(wheel => reading(wheel, count) !== wheel[3])) return 'Xem lại chiều quay từng kim.';
  },
  shuttle(input, state) {
    if (!/^VV[A-Z]{3}[0-9]K$/.test(telegram(input, state))) return 'Cần VV, ba chữ, một số, K.';
  },
  bearings(input, state) {
    for (const { col, row, across, down } of rays(input, state)) {
      const horizontal = state.col - col, vertical = state.row - row;
      if (horizontal * down !== vertical * across || horizontal * across + vertical * down <= 0) return 'Chọn điểm trước cả ba tia.';
    }
  },
  echo(input, state) {
    const trace = expose(input, state);
    if (!trace) return 'Cuối vòng thiếu khoảng tối.';
    if (trace !== input.film) return 'Hai dải chưa trùng nhau.';
  },
};

export function checkCoast({ type, input }, attempt, results) {
  if (!inDomain(domains(type, input), attempt)) return 'Chọn đủ các nấc trên máy.';
  return checks[type](input, attempt, results) ?? '';
}
