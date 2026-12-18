import { esc, key, options, signed, times } from './controls.js';
import { domains, expose, filtered, inDomain, rays, reading, scan, telegram } from './puzzles/coast.js';

const labels = 'ABCDEF';
const select = (name, title, choices, value, format = String) => `<label>${esc(title)}<select data-field="${name}">${options(choices.map(choice => [choice, format(choice)]), value)}</select></label>`;
const strip = (className, content) => `<div class="coast-${className}">${content}</div>`;
const dialRow = (...items) => strip('dials', items.join(''));
const digits = Array.from({ length: 10 }, (_, digit) => digit);

function spectrum({ columns, sum }, { path }) {
  const dots = columns.map((column, index) => [...column].map(value =>
    `<rect x="${index * 50 + 8}" y="${(6 - value) * 30 + 6}" width="34" height="18" rx="4" class="${Number(value) === path[index] ? 'active' : 'band'}"/>`).join('')).join('');
  const line = path.map((value, index) => `${25 + index * 50},${(6 - value) * 30 + 15}`).join(' ');
  return `<svg class="coast-scope" viewBox="0 0 300 180" role="img" aria-label="Phổ sáu cột. Hàng 1 ở dưới.">
    ${times(6, index => `<path d="M0 ${index * 30 + 15}h300 M${index * 50 + 25} 0v180"/>`)}
    <polyline points="${line}"/>${dots}</svg>` +
    strip('keys', path.map((value, index) => key(`path:${index}`, value, undefined, `Cột ${index + 1}, hàng ${value}. Chọn trong ${[...columns[index]].join(', ')}`)).join('')) +
    strip('readout', `Tổng ${path.reduce((total, value) => total + value)} / ${sum}`);
}

function filters(input, { levels }, fields, { T10 }) {
  const clean = T10.path.map(value => value % 3);
  const signal = filtered(input, levels);
  const row = (label, values) => `<div class="coast-lamps" role="group" aria-label="${label}: ${values.join(', ')}">
    ${values.map((value, index) => `<b aria-hidden="true" class="${signal[index] === clean[index] ? 'match' : ''}">${value}</b>`).join('')}</div>`;
  return strip('bank', row('Tín hiệu trên', signal) + row('Mẫu sạch dưới', clean) + input.masks.map((mask, index) => {
    const name = `Cuộn ${labels[index]}, nấc ${levels[index]}, tác động cột ${[...mask].flatMap((bit, slot) => bit === '1' ? [slot + 1] : []).join(', ')}`;
    return `<button data-key="levels:${index}" aria-label="${name}"><strong>${labels[index]} ${levels[index]}</strong>${[...mask].map(bit => `<i class="${bit === '1' ? 'connected' : ''}"></i>`).join('')}</button>`;
  }).join(''));
}

function counters({ wheels, range }, { count }) {
  const wheelsView = wheels.map(wheel => {
    const [period, zero, direction, target] = wheel;
    const value = reading(wheel, count);
    return `<div><b>${period} nấc ${direction < 0 ? '−' : '+'}</b>
      <svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="42"/>
        ${times(period, index => `<path transform="rotate(${index * 360 / period})" d="M0 -34v-8"/>`)}
        <path transform="rotate(${target * 360 / period})" class="active" d="M-5 -48h10l-5 9z"/>
        <path transform="rotate(${value * 360 / period})" d="M0 7V-35" class="needle"/></svg>
      ${zero} / <strong>${value}</strong> / ${target}</div>`;
  }).join('');
  return strip('counters', wheelsView) + strip('readout', 'Đầu / Kim / Đích') +
    dialRow(...['Trăm','Chục','Đơn vị'].map((title, index) => select(`digit:${index}`, title,
      index ? digits : digits.slice(Math.floor(range[0] / 100), Math.floor(range[1] / 100) + 1), +String(count)[index])));
}

function shuttle(input, state, fields) {
  const trace = scan(input, state);
  const scale = strip('reel', fields.start.map(value => `<small>${value === 1 || value % 2 === 0 ? value : ''}</small>`).join(''));
  const tape = input.rows.map((row, head) => strip('reel', [...row].map((value, slot) => {
    const visit = trace.findIndex(mark => mark.head === head && mark.slot === slot);
    return `<b class="${visit >= 0 ? 'match' : ''}">${esc(value)}<small>${visit >= 0 ? visit + 1 : ''}</small></b>`;
  }).join(''))).join('');
  return strip('tape', scale + tape) + strip('readout', esc(telegram(input, state))) + dialRow(
    select('start', 'Ô đầu', fields.start, state.start),
    select('head', 'Đầu đọc', fields.head, state.head, value => value ? 'Dưới' : 'Trên'),
    select('stride', 'Lùi', fields.stride, state.stride));
}

function bearings(input, state, fields) {
  const point = number => 28 * number;
  const beams = rays(input, state);
  const axis = times(input.size, index => {
    const pos = point(index + 1);
    return `<path d="M${pos} 16V264 M16 ${pos}H264"/><text x="${pos}" y="10">${index + 1}</text><text x="9" y="${pos + 4}">${index + 1}</text>`;
  });
  const lines = beams.map(({ col, row, direction }) => `<g transform="translate(${point(col)} ${point(row)}) rotate(${direction * 45})">
    <path class="ray" d="M0 0V-380"/><path class="active" d="M-4 -14L0 -22L4 -14Z"/></g>`).join('');
  const sites = beams.map(({ col, row }, index) => `<circle cx="${point(col)}" cy="${point(row)}" r="10"/><text x="${point(col)}" y="${point(row) + 4}">${labels[index]}</text>`).join('');
  const description = beams.map(({ col, row, direction }, index) => `${labels[index]} ${col},${row} hướng ${['Bắc','Đông Bắc','Đông','Đông Nam','Nam','Tây Nam','Tây','Tây Bắc'][direction]}`).join('; ');
  return `<svg class="coast-chart" viewBox="0 0 272 272" role="img" aria-label="${description}">
    <clipPath id="chart-limit"><rect x="16" y="16" width="248" height="248"/></clipPath>${axis}
    <g clip-path="url(#chart-limit)">${lines}</g>${sites}<circle class="cursor" cx="${point(state.col)}" cy="${point(state.row)}" r="12"/></svg>` + dialRow(
    select('offset', 'Lệch', fields.offset, state.offset, signed), select('reverse', 'Đảo', fields.reverse, state.reverse, index => labels[index]),
    select('col', 'Cột', fields.col, state.col), select('row', 'Hàng', fields.row, state.row));
}

function echo(input, state, fields) {
  const trace = expose(input, state);
  const frame = index => {
    const first = state.start === index + 1;
    const label = `Ô ${index + 1}, phim ${input.film[index]}, ảnh chồng ${trace?.[index] ?? 'trống'}${first ? ', ô đầu' : ''}`;
    return `<div class="${first ? 'selected' : ''}" role="group" aria-label="${label}">
      <small aria-hidden="true">${index % 13 === 0 || (index + 1) % 5 === 0 ? index + 1 : ' '}</small>
      <b aria-hidden="true">${input.film[index]}</b><b aria-hidden="true" class="${trace?.[index] === input.film[index] ? 'match' : ''}">${trace?.[index] ?? '–'}</b></div>`;
  };
  return strip('film', times(input.film.length, frame)) + dialRow(
    select('start', 'Ô đầu', fields.start, state.start), select('delay', 'Trễ', fields.delay, state.delay)) + dialRow(
    ...fields.letters.map((letters, index) => select(`letters:${index}`, `Nhóm ${index + 1}`, letters, state.letters[index],
      letter => `${letter} ${input.codes[index][letter].replaceAll('.', '•').replaceAll('-', '−')}`)));
}

const panels = {
  spectrum: [spectrum, 'Chạm từng cột. Mỗi bước lệch 1, chỉ ngoặt một lần.'],
  filters: [filters, 'Chấm đặc tăng một nấc, qua 2 về 0. Khớp hai hàng.'],
  counters: [counters, 'Mỗi xung quay một nấc. Ba kim cùng về đích.'],
  shuttle: [shuttle, 'Đọc lùi xen hai hàng: VV, ba chữ, một số, K.'],
  bearings: [bearings, 'Xoay cả ba, đảo một tia. Đặt vòng ở giao điểm.'],
  echo: [echo, 'Trên: phim. Dưới: đèn + bóng trễ.'],
};

export function coastMachine({ type, input, results }) {
  const fields = domains(type, input);
  const [render, clue] = panels[type];
  const initial = Object.fromEntries(Object.entries(fields).map(([name, choices]) => {
    if (!Array.isArray(choices[0])) return [name, name === 'offset' ? 0 : choices[0]];
    const row = choices.map(values => values[0]);
    return [name, name === 'letters' ? row.join('') : row];
  }));
  return {
    initial, clue, reference: '', valid: draft => inDomain(fields, draft), status: () => '',
    read: state => structuredClone(state),
    render: state => render(input, state, fields, results),
    act(state, action, index, value) {
      if (action === 'path' || action === 'levels') {
        const choices = fields[action][index];
        state[action][index] = choices[(choices.indexOf(state[action][index]) + 1) % choices.length];
      } else if (action === 'letters') {
        const letters = [...state.letters];
        letters[index] = value;
        state.letters = letters.join('');
      } else if (action === 'digit') {
        const number = [...String(state.count)];
        number[index] = value;
        state.count = Number(number.join(''));
      } else if (fields[action]?.includes(Number(value))) state[action] = Number(value);
    },
  };
}
