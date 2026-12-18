import { button, el, fold, ico, row, text } from './dom.js';
import { faceImage, image, portrait } from './board.js';

import { nextStep } from './next.js';
import trailPhotos from '../../data/game1/traces.json' with { type:'json' };

function followTrail(ui) {
  ui.message('Việc của bạn', [text('Bạn chọn nơi cuối cùng còn thấy dấu giày nhé.'), text('So hai bậc đá với mảnh vải ở bến.')], [
    ['Nhìn vào đâu?', () => trail(ui, 2), true],
    ['Trên tàu', () => ui.message('Chưa chắc đâu', [text('Ảnh chỉ cho thấy chiếc thuyền ở bến. Bạn chưa thấy ai bước lên cả.')], [['Thử lại', () => followTrail(ui), true]])],
    ['Ở Bậc Tây', () => ui.message('Đúng rồi', [text('Bạn lần được đường ra bến. So hai dấu gót để biết đôi giày ấy có phải của Minh không.')], [['So đế giày', () => ui.openDoc('D01', 'D01.d'), true]])],
  ]);
}

function trail(ui, index = 0) {
  const item = trailPhotos[index];
  const actions = [['Đóng ảnh']];
  if (index) actions.push(['Ảnh trước', () => trail(ui, index - 1)]);
  actions.push(index < trailPhotos.length - 1 ? ['Ảnh tiếp', () => trail(ui, index + 1), true] :
    ['Lần theo dấu', () => followTrail(ui), true]);
  ui.message(item.title + ' (' + (index + 1) + '/6)', [
    el('img', { className:'trace', 'data-blood':item.blood, src:image(item.photo), alt:item.title }),
    text(item.caption),
  ], actions, 'trail');
}

const toolIcons = { uv: 'uv', lens: 'lens', read: 'book', overlay: 'layers' };
const traces = {
  tear: 'Đã tách góc.', uv: 'Lật lại để đọc chữ ngược.',
  unfold: 'Mở tiếp lớp dưới.', flip: 'Soi vết.',
};
const faceNames = { front: 'Trước', back: 'Sau', fold: 'Nếp', page: 'Kẹp' };
const verbs = { lens:'Soi kính', read:'Đọc', uv:'Soi đèn tím', flip:'Lật', unfold:'Mở nếp', tear:'Tách góc' };

export function note(ui, id) {
  return el('textarea', { rows: 3, maxLength: 3000, 'aria-label': `Ghi chú ${id}`,
    placeholder: 'Ghi lại điều còn nghi ngờ…', value: ui.store.state.notes[id] ?? '',
    oninput: event => ui.store.send('note', { id, value: event.target.value }) });
}

export function pinButton(ui, id) {
  const { pin } = ui.store.state;
  if (ui.store.game.ended(ui.store.state)) return null;
  if (pin && pin !== id) return button([ico('thread'), `Nối với ${pin}`], () => ui.go('thread', { to: id }), 'minor');
  return button([ico('pin'), pin ? 'Bỏ ghim' : 'Ghim'], () => {
    ui.store.send('pin', { id: pin ? '' : id });
    ui.refresh();
    ui.toast(pin ? 'Đã bỏ ghim.' : `Đã ghim ${id}. Chọn đầu kia trong sổ hoặc Nối ý.`);
  }, 'minor', { 'aria-pressed': pin === id });
}

function region(ui, id) {
  const { store } = ui, { state } = store;
  const { points, nextAction, dossier, ended } = store.game;
  const { point } = points.get(id);
  const { actions } = point;
  const action = nextAction(state, id);
  const step = state.steps[id] ?? 0;
  const last = actions[step - 1];
  const marked = state.marks.includes(id);
  const region = el('section', { className: `point ${last ?? ''}`, 'data-point': id, tabIndex: -1 },
    el('h4', {}, el('b', {}, id), point.location));
  if (action) {
    if (ended(state)) {
      region.append(text('Chưa mở trong lần điều tra này.'));
      return region;
    }
    if (step && traces[last]) region.querySelector('h4').replaceChildren(el('b', {}, id), traces[last]);
    region.append(button([
      ico(toolIcons[action] ?? 'hand'), verbs[action] ?? dossier.actions[action],
      actions.length > 1 && el('small', {}, `${step + 1}/${actions.length}`),
    ], () => {
      store.send('act', { id, action });
      ui.refresh(id);
      if (store.state.chills.length > state.chills.length) ui.chill(store.state.chills.at(-1));
      else if (!nextAction(store.state, id)) {
        if (state.view.point === id && store.active === 'lam-dao') {
          const next = nextStep(ui);
          const lines = point.text.match(/[^.!?]+[.!?]*\s*/gu) ?? [point.text];
          const full = point.text.length <= 130;
          const excerpt = full ? point.text : lines[0];
          const rest = point.text.slice(excerpt.length).trim();
          ui.message('Đã lưu ' + id, [text(excerpt), ...(rest ? [fold('Đọc thêm', text(rest))] : [])],
            [['Xem lại'], [next.label, next.act, true]]);
        } else ui.toast('Đã lưu ' + id);
      }
    }, 'operate', { 'data-act': action, 'data-hit': id, title:dossier.actions[action] }));
    return region;
  }
  const writing = actions.includes('hands') || id.startsWith('D01') ? 'hand' : 'typed';
  const reading = fold(marked ? 'Đã gạch' : 'Đọc', text(point.text, `${writing}${marked ? ' marked' : ''}`));
  if (!ended(state)) reading.append(row(pinButton(ui, id), button(marked ? 'Bỏ gạch' : 'Gạch', () => {
    store.send('mark', { id });
    ui.refresh(id);
  }, 'minor', { 'aria-pressed': marked })));
  region.append(reading);
  return region;
}

export function reader(ui, view) {
  const { documents, positions, watch, dossier } = ui.store.game;
  const doc = documents.get(view.doc);
  const { faces, kind } = positions.get(doc.id);
  const face = faces.find(item => item.id === view.face) ?? faces[0];
  const related = Object.entries(dossier.overlays).filter(([, item]) => item.points.some(id => id.startsWith(doc.id)));
  const photo = (['D08', 'D14'].includes(doc.id) && face.id !== 'back') ||
    (['photo','chart'].includes(kind) && face.id === 'front');
  const art = faceImage(doc.id, face);
  const person = face.id === 'front' && watch.get(doc.id);
  const sheet = el('article', { className: `paper ${face.id} ${doc.clock}`, 'data-paper': doc.id },
    person && el('header', {}, portrait(person, true)),
    fold('Đọc thêm', el('strong', {}, face.label), text(doc.date ? `${doc.author} / ${doc.date.split('-').reverse().join('/')} / ${doc.time} ${doc.clock === 'red' ? 'đỏ' : 'tháp'}` : `${doc.author} / ${doc.time}`, 'byline'),
      el('small', {}, doc.type), face.id === 'front' && text(doc.summary, 'hand')),
    (photo || (doc.id === 'D13' && face.id === 'front')) && el('div', { className:'print-frame' },
      el('img', { src: art, alt: `${doc.title} / ${face.label}`, loading: 'lazy', decoding: 'async' })),
    face.prints && el('div', { className: 'prints' }, face.prints.map(({ imageId, alt }) =>
      el('img', { src: image(imageId), alt, decoding: 'async' }))),
    doc.id === 'D14' && button('Theo vết máu', () => trail(ui), 'operate', { 'data-trail':true }),
    face.pointIds.map(id => region(ui, id)),
    !face.pointIds.length && button('Xem hướng đi', () => ui.openDoc(doc.id, 'D14.a'), 'operate'));
  if (!photo && doc.id !== 'D13') sheet.style.setProperty('--image', `url("${art}")`);
  const { state } = ui.store;
  return [
    el('div', { className: 'tabs' }, faces.map(item => {
      const seen = item.pointIds.filter(id => state.opened.includes(id)).length;
      const count = item.pointIds.length ? ` ${seen}/${item.pointIds.length}` : '';
      return button(`${faceNames[item.id]}${count}`, () => ui.go('reader', { doc: doc.id, face: item.id }, true),
        'control', { 'data-face': item.id, 'aria-pressed': face.id === item.id });
    })),
    sheet,
    fold('Ghi chú', note(ui, doc.id), row(button('Xem trong sổ', () => ui.go('book', { query: doc.id })),
      related.map(([name]) => ui.layerButton(name)))),
  ];
}
