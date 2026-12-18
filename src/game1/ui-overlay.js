import { button, diagram, el, fold, ico, label, row, select, text, timeInput, title } from './dom.js';
import { instrument } from './instruments.js';
import { layerError } from './turns.js';
import { redToTower } from './clocks.js';
import { lessons } from './instructions.js';

export const layerNames = {
  carbon: 'Vết giấy than', clocks: 'Hai dải giờ', photo: 'Phim và trống hầm',
  call: 'Dải gọi và sổ trực', chart: 'Đường ngắm phao', sole: 'Dấu gót giày',
};

export function layerButton(ui, name) {
  const proof = ui.store.state.proofs[name];
  const title = ui.store.game.dossier.overlays[name].title;
  return button([ico(proof ? 'check' : 'layers'), title ?? layerNames[name], proof && !title && ', đã kiểm'],
    () => ui.go('overlay', { name }), proof ? 'control ok' : 'control', { 'data-layer': name });
}

export function layers(ui) {
  const { state } = ui.store;
  const { dossier } = ui.store.game;
  if (ui.store.active === 'bac-tay') return dossier.focuses.map(focus =>
    fold(`${focus.id}: ${focus.title}`, focus.overlays.map(name => layerButton(ui, name))));
  return [text(lessons.layers.task),
    ...Object.entries(dossier.overlays).map(([name, overlay]) => {
      const opened = overlay.points.filter(id => state.opened.includes(id)).length;
      return el('div', { className: 'layer-row' }, layerButton(ui, name), el('span', {}, `Đã đọc ${opened} trong ${overlay.points.length} dòng`));
    })];
}

function columns(field, values, length, tune) {
  const options = Array.from({ length }, (_, index) => index + 1);
  return row(field.map((name, index) => label(name, select(`column${index}`, options, values.columns?.[index], value => {
    const next = [...(values.columns ?? [null, null])];
    next[index] = Number(value);
    tune({ columns: next });
  }))));
}

function mirrorField(values, tune) {
  return label('Cách đặt', select('mirror', [['false', 'Giữ nguyên'], ['true', 'Lật ngang']],
    String(values.mirror ?? false), value => tune({ mirror: value === 'true' }), null));
}

function carbon(values, tune, points) {
  const holes = points.get('D10.c').point.facts.holes;
  const grid = Array.from({ length: 8 }, (_, index) => {
    const center = 20 + index * 40;
    return `<text x="${center}" y="24">${index + 1}</text><path d="M${center + 20} 0V90"/>`;
  });
  return [diagram(320, 90, `${grid.join('')}<path d="M0 58H320"/>
    <g transform="${values.mirror ? 'translate(320 0) scale(-1 1)' : ''}"><path class="ink" d="M1 38v12l10 8-10 8v12"/>
    ${holes.map(column => `<circle cx="${column * 40 - 20}" cy="58" r="9"/>`).join('')}</g>`),
  mirrorField(values, tune), columns(['Lỗ bên trái', 'Lỗ bên phải'], values, 8, tune)];
}

function sole(values, tune) {
  const stamp = '<path d="M29 -58Q0 -88 -29 -58L-28 10Q-10 15 -28 26L-25 55Q0 69 25 55Z M0 -30V-52m-8 9 8-9 8 9"/><circle cx="-9" cy="18" r="4"/><circle cx="9" cy="33" r="4"/>';
  return [diagram(320, 175, `<g transform="translate(160 85) rotate(180)">${stamp}</g>
    <g class="ink" transform="translate(160 85) rotate(${Number(values.rotation ?? 0)}) scale(${values.mirror ? -1 : 1} 1)">${stamp}</g>`),
  text('Xanh: ảnh mới. Son: bản dập.', 'dim'),
  label('Xoay mũi', select('rotation', [0, 90, 180, 270].map(angle => [angle, `${angle}°`]), values.rotation ?? 0,
    value => tune({ rotation: Number(value) }), null)), mirrorField(values, tune)];
}

function chart(values, tune, points) {
  const coast = points.get('D13.a').point.facts;
  const grid = Array.from({ length: 7 }, (_, index) => `<path d="M${index * 44 + 26} 16V178"/><text x="${index * 44 + 26}" y="198">${index}</text>`);
  const rays = [coast.old, coast.drift].map(([column], index) => {
    const stop = Number(values.columns?.[index]);
    const line = stop && values.cover !== 'Ngọn cao' ? `<path class="ink" d="M26 178L${26 + stop * 44} 18"/>` : '';
    return `${line}<circle cx="${26 + column * 44}" cy="98" r="6"/><text x="${26 + column * 44}" y="83">${index ? 'Mới' : 'Cũ'}</text>`;
  });
  return [diagram(320, 206, `${grid.join('')}<path d="M26 18H290M26 98H290M26 178H290"/>
    <text x="10" y="24">4</text><text x="10" y="105">2</text>${rays.join('')}
    ${values.cover === 'Ngọn cao' ? '' : '<circle cx="26" cy="178" r="6"/>'}`),
  columns(['Cột cũ', 'Cột mới'], values, 6, tune),
  label('Che thử', select('cover', ['Ngọn cao', 'Cửa kho', 'Đèn Bậc Tây'], values.cover, cover => tune({ cover }), 'Không che'))];
}

const events = {
  'D11.a': 'Chuông', 'D11.b': 'Màn', 'D12.a': 'Chuông', 'D12.b': 'Mất tiếng', 'D12.c': 'Gọi',
  'D12.d': 'Màn', 'D08.a': 'Cờ ảnh', 'D08.b': 'Ảnh sau', 'D01.b': 'Sổ trực',
};

function clockStrip(ui, name, values, tune) {
  const { dossier, points } = ui.store.game;
  const { state } = ui.store;
  const ids = [...dossier.overlays[name].points];
  if (name === 'clocks' && state.opened.includes('D12.b')) ids.push('D12.b');
  const rows = new Map();
  const pins = values.pins ?? [];
  function marker(id, copy) {
    const selected = pins.includes(id);
    return button([ico('pin'), copy], () => {
      tune({ pins: selected ? pins.filter(pin => pin !== id) : [...pins, id] });
    }, 'event', { 'data-event': id, 'aria-pressed': selected });
  }
  for (const id of ids) {
    const { point, doc } = points.get(id);
    const { time } = point.facts;
    const red = doc.clock === 'red';
    const stamp = red ? redToTower(time, state.shift) : { time, day: 0 };
    const key = `${stamp.day + 1}${stamp.time}`;
    const record = rows.get(key) ?? { ...stamp };
    record[red ? 'red' : 'tower'] = marker(id, red ? `${events[id]} ${time}` : events[id]);
    rows.set(key, record);
  }
  const [low, high] = dossier.clocks.shiftRange;
  const shift = value => {
    ui.store.send('shift', { value });
    ui.refresh();
  };
  const ruler = el('input', { type: 'range', 'aria-label': 'Độ dịch giờ đỏ', min: low, max: high, step: 1, value: state.shift,
    onchange: event => shift(Number(event.target.value)) });
  const clockTable = el('table', { className: 'clocks' },
    el('thead', {}, el('tr', {}, ['Dải tháp', 'Giờ tháp', 'Dải đỏ'].map(copy => el('th', {}, copy)))),
    el('tbody', {}, [...rows].sort(([left], [right]) => left.localeCompare(right)).map(([, item]) =>
      el('tr', {}, el('td', {}, item.tower ?? ''), el('th', {}, item.time, item.day ? ` (${item.day > 0 ? '+' : ''}${item.day} ngày)` : ''), el('td', {}, item.red ?? '')))));
  const conversion = el('output', { className: 'ok', 'aria-live': 'polite' });
  function convert(time) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      conversion.textContent = time ? 'Nhập giờ từ 00:00 đến 23:59.' : '';
      return;
    }
    const result = redToTower(time, state.shift);
    const day = result.day === 0 ? 'cùng ngày' : result.day < 0 ? 'ngày hôm trước' : 'ngày hôm sau';
    conversion.textContent = `${result.time} giờ tháp, ${day}`;
  }
  convert(values.trial);
  const trial = timeInput('trial', values.trial, trialTime => {
    tune({ trial: trialTime }, false);
    convert(trialTime);
  });
  return [clockTable,
    name === 'clocks' && !state.opened.includes('D12.b') && button('Đọc giờ đỏ', () => ui.openDoc('D12', 'D12.b')),
    el('div', { className: 'adjust' },
      button(ico('minus'), () => shift(state.shift - 1), 'control', { disabled: state.shift === low, 'aria-label': 'Lùi một phút' }),
      el('strong', {}, `Đỏ ${state.shift < 0 ? '−' : '+'} ${Math.abs(state.shift)} phút`),
      button(ico('plus'), () => shift(state.shift + 1), 'control', { disabled: state.shift === high, 'aria-label': 'Tiến một phút' })),
    el('div', { className:'try-clock' }, ruler, label('Giờ đỏ', trial), conversion),
    name !== 'clocks' && label(name === 'photo' ? 'Giờ tháp của ảnh sau' : 'Dòng nhận cùng phút', timeInput('time', values.time, time => tune({ time }, false)))];
}

export function overlay(ui, { name }) {
  const { store } = ui, { state } = store;
  const { dossier, points, alignment, ended } = store.game;
  const spec = dossier.overlays[name];
  const ready = spec.points.every(id => state.opened.includes(id));
  const sources = spec.points.map(id => {
    const { doc, point } = points.get(id);
    const open = state.opened.includes(id);
    if (spec.instrument) return button([ico(open ? 'check' : 'book'), id], () => {
      if (!open) return ui.openDoc(doc.id,id);
      ui.message(`${id}: ${doc.title}`, [text(point.text)], [['Mở tờ', () => ui.openDoc(doc.id,id)], ['Trở lại']]);
    }, 'control', { 'data-source':id, 'aria-label':`${id}: ${point.location}` });
    return button([el('strong', {}, `${id}: ${doc.title}`), el('small', {}, open ? point.text : `Chưa mở: ${point.location}`)],
      () => ui.openDoc(doc.id, id), 'jump', { 'data-source': id });
  });
  const clock = ['clocks', 'photo', 'call'].includes(name);
  const body = spec.instrument ? [text(spec.instruction), row(sources), !ready && text('Mở các dòng chưa có dấu kiểm.')] :
    ready ? [fold('Cách so', text(spec.instruction), text(`Ví dụ: ${spec.example}`), clock && [text(dossier.clocks.rule),
    text('Chạm mốc để ghim hoặc bỏ ghim. Các mốc cùng hàng là cùng phút theo cách căn đang thử.')], sources)] :
    [text(spec.instruction), text('Mở những dòng còn thiếu trước nhé.'), sources];
  if (!ready || ended(state)) return body;
  const defaults = { carbon: { mirror: false }, sole: { mirror: false, rotation: 0 } };
  const values = { ...defaults[name], ...alignment(state, name) };
  function tune(update, redraw = true) {
    store.send('tune', { name, value: update });
    if (redraw) ui.refresh();
  }
  function check() {
    if (defaults[name]) store.send('tune', { name, value: values });
    if (!store.send('check', { name })) return ui.toast(layerError(name, spec, alignment(store.state, name)));
    ui.go('focus');
    ui.toast('Khớp rồi');
  }
  const render = { carbon, chart, sole }[name];
  body.push(el('div', { className: 'apparatus' }, spec.instrument ? instrument(store, name, values, tune) :
    render ? render(values, tune, points) : clockStrip(ui, name, values, tune)),
    state.proofs[name] && text(spec.instrument ? 'Đã lưu phép căn.' : 'Cách căn đã kiểm được giữ trong phiếu, kể cả khi bạn thử lại.', 'ok'),
    button('Kiểm hai tờ', check, 'primary', { id: 'checkLayer' }));
  if (name === 'carbon') body[1].prepend(text(spec.instruction));
  const extra = body[1].querySelector('.try-clock');
  if (extra && body[0].matches('details')) body[0].append(extra);
  return body;
}
