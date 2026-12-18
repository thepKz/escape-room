import { button, el, fold, ico, row, text } from './dom.js';
import { faceImage, image, portrait } from './board.js';
import { lessons } from './instructions.js';

import trailPhotos from '../../data/game1/traces.json' with { type:'json' };

function followTrail(ui) {
  ui.message('Việc của bạn', [text(lessons.trail.task), text(`Ví dụ: ${lessons.trail.example}`)], [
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

const verbs = { lens:'Soi kính', read:'Xem nét mực', uv:'Soi chữ ẩn', flip:'Lật tờ giấy', unfold:'Mở nếp gấp', tear:'Tách góc giấy' };

export function note(ui, id) {
  return el('textarea', { rows:3, maxLength:3000, 'aria-label':`Ghi chú ${id}`,
    placeholder:'Ghi lại điều còn nghi ngờ…', value:ui.store.state.notes[id] ?? '',
    oninput:event => ui.store.send('note', { id, value:event.target.value }) });
}

function pinLine(ui, id) {
  const { store } = ui, { pin } = store.state;
  if (pin && pin !== id) return ui.go('thread', { from:pin, to:id, pair:true });
  store.send('pin', { id:pin ? '' : id });
  ui.refresh(id);
  ui.toast(pin ? 'Đã bỏ ghim.' : `Đã ghim ${id}. Chạm dòng trên tờ khác để nối.`);
}

export function pinButton(ui, id) {
  const { pin } = ui.store.state;
  if (ui.store.game.ended(ui.store.state)) return null;
  const pair = pin && pin !== id;
  return button([ico(pair ? 'thread' : 'pin'), pair ? `Nối với ${pin}` : pin ? 'Bỏ ghim' : 'Ghim'],
    () => pinLine(ui, id), 'minor', { 'aria-pressed':pin === id });
}

function region(ui, point, view) {
  const { store } = ui, { state, game } = store;
  const { id, actions, detail } = point;
  const open = state.opened.includes(id);
  const marked = state.marks.includes(id);
  const pinned = state.pin === id;
  const action = game.nextAction(state, id);
  const part = el('section', { className:'passage', 'data-point':id, tabIndex:-1 });
  const head = el('h4', {}, el('b', {}, id), point.location);
  part.append(head);
  if (detail && view.tool !== detail.tool) {
    part.append(text(detail.tool === 'uv' ? lessons.uv.task : detail.surface, 'faint'));
  } else if (!open) {
    if (game.ended(state)) part.append(text('Chưa mở trong lần điều tra này.'));
    else part.append(button([ico(['lens','uv'].includes(action) ? action : 'hand'), verbs[action] ?? game.dossier.actions[action],
      `, bước ${(state.steps[id] ?? 0) + 1}`], () => {
      store.send('act', { id, action });
      ui.refresh(id);
      if (store.state.chills.length > state.chills.length) ui.chill(store.state.chills.at(-1));
    }, 'operate', { 'data-act':action, 'data-hit':id }));
  } else {
    const style = actions.includes('hands') || id.startsWith('D01') ? 'hand' : 'typed';
    const writing = text(point.text, `${style}${marked ? ' marked' : ''}`);
    if (actions.includes('stamp')) writing.classList.add('imprint');
    if (detail) writing.classList.add('revealed');
    if (game.ended(state)) part.append(writing);
    else {
      const label = pinned ? 'Bỏ ghim' : state.pin ? `Nối với ${state.pin}` : 'Ghim';
      const line = button([writing, ico(pinned ? 'check' : 'pin')], () => pinLine(ui, id), 'ink-line',
        { 'aria-label':`${label} dòng ${id}. ${point.text}`, 'aria-pressed':pinned });
      part.append(line);
      if (pinned || view.single) part.append(row(pinButton(ui,id), button(marked ? 'Bỏ gạch' : 'Gạch', () => {
        store.send('mark', { id });
        ui.refresh(id);
      }, 'minor', { 'aria-pressed':marked })));
    }
  }
  return part;
}

export function reader(ui, view) {
  if (view.other && ui.store.game.documents.has(view.other) && view.other !== view.doc) {
    return el('div', { className:'two-sheets' }, [view.doc, view.other].map(id => {
      const doc = ui.store.game.documents.get(id);
      return el('div', {}, button(doc.title, () => ui.openDoc(id)), reader(ui, { doc:id })[1]);
    }));
  }
  const { store } = ui, { state, game } = store;
  const doc = game.documents.get(view.doc);
  const { faces, kind } = game.positions.get(doc.id);
  const person = game.watch.get(doc.id);
  const related = Object.entries(game.dossier.overlays).filter(([, item]) => item.points.some(id => id.startsWith(doc.id)));
  const { single, tool } = view;
  const index = Math.max(0, doc.points.findIndex(item => item.id === view.point));
  function show(fields) {
    ui.go('reader', { ...view, scroll:undefined, point:undefined, ...fields }, true);
  }
  function inspect(name) {
    const next = tool === name ? '' : name;
    const at = document.querySelector('#panel .body').scrollTop;
    if (next) store.send('inspect', { id:doc.id, tool:next });
    show({ tool:next, point:single ? doc.points[index].id : undefined, scroll:at });
  }
  const tools = el('div', { className:'reading-tools' },
    button([ico('lens'), tool === 'lens' ? 'Thu nhỏ' : 'Phóng to'], () => inspect('lens'), 'control', { 'aria-pressed':tool === 'lens' }),
    button([ico('uv'), 'Đèn UV'], () => inspect('uv'), 'control', { 'aria-label':'Soi đèn UV', 'aria-pressed':tool === 'uv' }),
    button(single ? 'Cả tờ' : 'Đọc giúp tôi', () => show({ single:!single, point:single ? undefined : doc.points[index].id }), 'minor'));
  const date = doc.date ? `${doc.date.split('-').reverse().join('/')} / ` : '';
  const sheet = el('article', { className:`paper folio ${doc.clock}`, 'data-paper':doc.id, 'data-tool':tool || '' },
    el('header', {}, person && portrait(person, true), el('strong', {}, doc.type), el('span', { className:'byline' }, doc.author),
      el('time', {}, `${date}${doc.time} ${doc.clock === 'red' ? 'đỏ' : 'tháp'}`)));
  if (single) sheet.append(el('nav', { className:'read-one', 'aria-label':'Đọc từng dòng' },
    button('Dòng trước', () => show({ point:doc.points[index - 1].id }), 'operate', { disabled:!index }),
    ` ${index + 1}/${doc.points.length} `,
    button('Dòng sau', () => show({ point:doc.points[index + 1].id }), 'operate', { disabled:index + 1 === doc.points.length })));
  const art = faceImage(doc.id, faces[0]);
  const photo = ['D08','D13','D14'].includes(doc.id) || ['photo','chart'].includes(kind);
  if (photo) sheet.append(el('div', { className:'print-frame' },
    el('img', { src:art, alt:`${doc.title} / ${faces[0].label}` }),
    doc.id === 'D08' && el('time', {}, game.points.get('D08.b').point.facts.time)));
  else sheet.style.setProperty('--image', `url("${art}")`);
  if (doc.id === 'D14') sheet.append(button('Theo vết máu', () => trail(ui), 'operate', { 'data-trail':true }));
  for (const face of faces) {
    if (single && !face.pointIds.includes(doc.points[index].id)) continue;
    if (face.prints) sheet.append(el('div', { className:'prints' }, face.prints.map(({ imageId, alt }) =>
      el('img', { src:image(imageId), alt, decoding:'async' }))));
    for (const id of face.pointIds) {
      if (!single || id === doc.points[index].id) sheet.append(region(ui, game.points.get(id).point, view));
    }
  }
  return [tools, sheet, fold('Ghi chú', note(ui,doc.id), row(button('Xem trong sổ', () => ui.go('book', { query:doc.id })),
    related.map(([name]) => ui.layerButton(name))))];
}
