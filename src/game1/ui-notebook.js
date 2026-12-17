import { button, el, fold, ico, label, row, select, text } from './dom.js';
import { note } from './ui-reader.js';
import { portrait, rollCall } from './board.js';

const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

export function listing(ui) {
  const { dossier, positions, watch } = ui.store.game;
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
  const { watch, layout } = ui.store.game;
  const people = [...watch.values()].map(person => button([
    portrait(person), el('span', {}, person.name), person.archive && el('small', {}, 'Vắng mặt'),
  ], () => ui.openDoc(person.doc), 'witness', { 'data-witness': person.doc,
    'aria-label': `${person.name} · ${person.archive ? 'Vắng mặt, mở sổ trực' : 'Mở lời khai'} ${person.doc}` }));
  return fold([ui.store.active === 'bac-tay' ? 'Sáo Nâu' : 'Ca trực', rollCall(layout)], el('div', { className: 'crew' }, people));
}

export function notebook(ui, view) {
  const { dossier, ledger } = ui.store.game;
  const { state } = ui.store;
  const results = el('div');
  const entries = ledger(state).reverse();
  const journal = note(ui, 'journal');
  const written = dossier.documents.filter(doc => state.notes[doc.id]?.trim());
  const page = el('div', {}, journal);
  const savedNotes = fold('Nhật ký điều tra', written.length > 0 && label('Trang', select('notes',
    [['journal','Nhật ký'], ...written.map(doc => [doc.id,doc.title])], 'journal',
    id => page.replaceChildren(id === 'journal' ? journal : note(ui,id)), null)), page,
    dossier.chills.filter(chill => state.chills.includes(chill.id)).map(chill =>
      button(chill.title, () => ui.message(chill.title,[text(chill.text)],[['Trở lại']]), 'jump')));
  const input = el('input', { type: 'search', id: 'find', placeholder: 'Tên, câu chữ, giờ, ghi chú…',
    'aria-label': 'Tìm toàn hồ sơ', value: view.query ?? '', oninput: filter });
  function filter() {
    const query = normalize(input.value.trim());
    const matches = (...values) => !query || normalize(values.join(' ')).includes(query);
    const found = [];
    for (const { doc, point, id, facts } of entries) {
      if (!matches(id, point.location, point.text, doc.title, doc.author, doc.summary, ...Object.values(facts))) continue;
      const marked = state.marks.includes(id);
      found.push(button([el('strong', {className:marked ? 'underlined' : ''}, `${id} · ${point.location}`),
        state.pin === id && ico('pin')], () => ui.openDoc(doc.id, id), 'jump', { 'data-jump': id }));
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
    const matchesList = [...found, ...other];
    function show(offset, focus = false) {
      const heading = el('p', {className:'dim', tabIndex:-1}, `${offset+1}–${Math.min(offset+4, matchesList.length)} / ${matchesList.length}`);
      results.replaceChildren(heading, ...matchesList.slice(offset,offset+4), matchesList.length > 4 ? row(
        button('Trước', () => show(offset-4,true), 'control', { disabled:offset === 0 }),
        button('Sau', () => show(offset+4,true), 'control', { disabled:offset+4 >= matchesList.length })) : '');
      if (focus) heading.focus();
    }
    if (matchesList.length) show(0);
    else results.replaceChildren(text(query ? 'Không tìm thấy. Thử tên khác hoặc bỏ dấu.' :
      'Dòng đã đọc sẽ tự vào sổ.'), button('Xem hồ sơ', () => ui.go('list')));
  }
  filter();
  return [input, crew(ui), savedNotes, results];
}
