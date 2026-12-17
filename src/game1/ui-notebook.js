import { button, el, fold, ico, row, text, title } from './dom.js';
import { dossier, ledger } from './game.js';
import { note, pinButton } from './ui-reader.js';
import { portrait, positions, rollCall, watch } from './board.js';

const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

export function listing(ui) {
  const { state } = ui.store;
  const groups = new Map();
  for (const doc of dossier.documents) {
    const done = doc.points.filter(point => state.opened.includes(point.id)).length;
    const person = watch.get(doc.id);
    const { group } = positions.get(doc.id);
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(button([
      person ? portrait(person) : el('b', {}, doc.id),
      el('strong', {}, person ? `${doc.id} · ${person.name}` : doc.title),
      el('span', { className: done ? 'dim' : 'new' }, `${done}/${doc.points.length}`),
    ], () => ui.openDoc(doc.id), 'entry', { 'data-doc': doc.id, 'aria-description': `${doc.title} · ${doc.author} · ${doc.type}` }));
  }
  return [button([ico('lens'), 'Tìm trong hồ sơ'], () => ui.go('book', { search: true })),
    [...groups].map(([group, entries]) => fold(`${group} · ${entries.length}`, entries))];
}

function crew(ui) {
  const people = [...watch.values()].map(person => button([
    portrait(person), el('span', {}, person.name), person.archive && el('small', {}, 'Vắng mặt'),
  ], () => ui.openDoc(person.doc), 'witness', { 'data-witness': person.doc,
    'aria-label': `${person.name} · ${person.archive ? 'Vắng mặt, mở sổ trực' : 'Mở lời khai'} ${person.doc}` }));
  return fold(['Ca trực', rollCall()], el('div', { className: 'crew' }, people));
}

export function notebook(ui, view) {
  const { state } = ui.store;
  const results = el('div');
  const entries = ledger(state).reverse();
  const journal = note(ui, 'journal');
  const savedNotes = fold('Nhật ký điều tra', journal,
    dossier.documents.filter(doc => state.notes[doc.id]?.trim()).map(doc => [title(doc.title), note(ui, doc.id)]),
    dossier.chills.filter(chill => state.chills.includes(chill.id)).map(chill => [title(chill.title), text(chill.text)]));
  const input = el('input', { type: 'search', id: 'find', placeholder: 'Tên, câu chữ, giờ, ghi chú…',
    'aria-label': 'Tìm toàn hồ sơ', value: view.query ?? '', oninput: filter });
  function filter() {
    const query = normalize(input.value.trim());
    const matches = (...values) => !query || normalize(values.join(' ')).includes(query);
    const found = [];
    for (const { doc, point, id, facts } of entries) {
      if (!matches(id, point.location, point.text, doc.title, doc.author, doc.summary, ...Object.values(facts))) continue;
      const marked = state.marks.includes(id);
      found.push(el('article', { className: 'fact' },
        button([el('strong', {}, `${id} · ${doc.title}`), el('small', {}, point.location),
          text(point.text, marked ? 'underlined' : '')], () => ui.openDoc(doc.id, id), 'jump', { 'data-jump': id }),
        row(pinButton(ui, id), button('Về vị trí', () => ui.openDoc(doc.id, id), 'minor'))));
    }
    const other = [];
    if (query) {
      if (matches(journal.value)) other.push(button('Ghi chú trong nhật ký', () => {
        savedNotes.open = true;
        journal.focus();
      }, 'jump'));
      for (const doc of dossier.documents) {
        if (matches(doc.id, doc.type, doc.title, doc.time, doc.author, doc.summary, state.notes[doc.id])) {
          other.push(button(`${doc.id} · ${doc.title}`, () => ui.openDoc(doc.id), 'jump'));
        }
        for (const point of doc.points) {
          if (state.opened.includes(point.id) || !matches(point.id, point.location, point.text)) continue;
          other.push(button(`${point.id} · ${point.location} · Chưa mở`, () => ui.openDoc(doc.id, point.id), 'jump'));
        }
      }
    }
    results.replaceChildren(text(`${found.length} mục trong sổ${query ? ` · ${other.length} vị trí và tài liệu khác` : ''}`, 'dim'),
      ...found, ...other);
    if (!found.length && !other.length) results.append(text(query ? 'Không tìm thấy. Thử tên khác hoặc bỏ dấu.' :
      'Dòng đã đọc sẽ tự vào sổ.'),
    button('Xem hồ sơ', () => ui.go('list')));
  }
  filter();
  return [input, crew(ui), savedNotes, results];
}
