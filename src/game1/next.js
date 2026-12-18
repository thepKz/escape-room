import { button, el, fold, text } from './dom.js';
import { lessonFor, lessons } from './instructions.js';
import { faceImage, image } from './board.js';
import { spotlight } from '../shared/mission.js';
import { layerNames } from './ui-overlay.js';

const captions = ['Sổ trực','Ca đêm','Yên','Viễn','Kha','Mộc','Sương','Cửa kho','Phao','Giấy than','Máy','Đài','Luồng','Gót giày'];
const caption = id => captions[Number(id.slice(1)) - 1];
const questions = ['Ai nhận phiếu 06 và làm gì?', 'Tàu im lúc nào?', 'Đảo mất điện?', 'Ai gọi Minh?', 'Minh đi đâu?'];
const shoreQuestions = ['Mấy người đi tàu?', 'Đèn còn sáng?', 'Tàu đi đâu?', 'Theo đèn nào?', 'Về bậc đá kịp?', 'Giọng ai?'];

function suggest(ui, level = 1) {
  const { store } = ui, { state, game } = store;
  const focus = game.current(state);
  const grade = game.grade(state);
  const missing = grade.missing.find(item => item.group != null);
  const layer = focus.overlays.find(name => !state.proofs[name]);
  const full = game.sheet(state).threads.length === game.dossier.scoring.threadsPerFocus;
  const actions = [['Để sau']];
  const lesson = level === 1 && lessonFor(game, state.view);
  const body = lesson ? [text(lesson.task), fold('Xem mẫu', text(lesson.example))] : [text(focus.hints[level - 1])];
  if (level < 3) actions.push([`Gợi ý ${level + 1}`, () => suggest(ui, level + 1), true]);
  if (level >= 2 && missing) {
    const index = missing.group;
    const [first, , second] = focus.evidence[index][0];
    const lines = [first, second];
    const docs = lines.map(id => game.points.get(id).doc.id);
    if (level === 2) {
      body.push(text(`Đọc hai tờ ${docs.map(caption).join(' và ')}.`));
    } else {
      body.push(text(`${focus.slots[index]}: ${first} và ${second}.`));
      for (const id of lines) {
        const { doc, point } = game.points.get(id);
        const tool = { uv:'Soi đèn UV', lens:'Phóng to' }[point.detail?.tool];
        if (tool) body.push(text(`${tool} ở ${point.location}.`));
        actions.push([`${id}: ${caption(doc.id)}`, () => {
          ui.openDoc(doc.id, id);
          spotlight(document.querySelector(`[data-point="${id}"]`));
        }]);
      }
      body.push(text(full ? 'Gỡ cặp chưa hợp lý trong Nối ý.' : 'Chạm một dòng trên mỗi tờ rồi so hai lời kể.'));
    }
  } else if (level >= 2 && layer) {
    body.push(text(`So hai tờ: ${layerNames[layer]}.`));
    if (level === 3) body.push(text(game.dossier.overlays[layer].instruction));
    actions.push([layerNames[layer], () => ui.go('overlay', { name:layer })]);
  } else if (level >= 2) {
    body.push(text('Đã đủ chứng cứ. Hãy tự viết kết luận.'));
    actions.push(['Trả lời', () => ui.go('focus', { answer:true })]);
  }
  ui.message(lesson ? 'Việc của bạn' : `Gợi ý ${level}`, body, actions, 'task-hint');
}

function dragPapers(grid, pair) {
  let drag;
  grid.onpointerdown = event => {
    const tile = event.target.closest('[data-paper-id]');
    if (!tile || !event.isPrimary || event.button !== 0) return;
    drag = { tile, pointer:event.pointerId, x:event.clientX, y:event.clientY };
  };
  grid.onpointermove = event => {
    if (!drag || drag.pointer !== event.pointerId) return;
    const { tile, x, y } = drag;
    const dx = event.clientX - x, dy = event.clientY - y;
    if (!drag.moved && Math.hypot(dx,dy) < 8) return;
    if (!drag.moved) {
      grid.setPointerCapture(event.pointerId);
      tile.classList.add('dragging');
      drag.moved = true;
    }
    tile.style.translate = `${dx}px ${dy}px`;
    drag.target?.classList.remove('drop');
    drag.target = document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-paper-id]');
    drag.target?.classList.add('drop');
  };
  grid.onpointerup = grid.onpointercancel = grid.onlostpointercapture = event => {
    if (!drag || drag.pointer !== event.pointerId) return;
    if (event.type === 'lostpointercapture' && event.target !== grid) return;
    const { tile, target, moved } = drag;
    drag = null;
    tile.style.translate = '';
    tile.classList.remove('dragging');
    target?.classList.remove('drop');
    if (event.type === 'pointerup' && moved && target && target !== tile) pair(tile.dataset.paperId, target.dataset.paperId);
  };
}

function overview(ui) {
  const { game, state } = ui.store;
  const table = document.querySelector('#table');
  const root = el('div', { className: 'overview-desk' });
  const grid = el('div', { className: 'all-docs', role: 'listbox', tabIndex: 0, 'aria-label':'14 tờ giấy. Dùng mũi tên, Enter để đọc hoặc dấu cách để ghép hai tờ.' });
  for (const [id, doc] of game.documents) {
    const person = game.watch.get(id);
    const art = person ? image(person.portrait) : faceImage(id, game.positions.get(id).faces[0]);
    const tile = el('div', { role:'option', id:'tile-' + id, 'data-paper-id':id, 'aria-label':`${caption(id)}: ${doc.title}`,
      onclick:() => ui.openDoc(id) }, el('img', { src:art, alt:'', draggable:false }), el('strong', {}, caption(id)));
    if (state.pin.startsWith(id)) tile.className = 'pinned';
    grid.append(tile);
  }
  const tiles = [...grid.children];
  dragPapers(grid, ui.pair);
  let index = 0;
  function select() {
    tiles.forEach((tile, position) => tile.setAttribute('aria-selected', String(index === position)));
    grid.setAttribute('aria-activedescendant', tiles[index].id);
  }
  select();
  grid.onkeydown = event => {
    grid.classList.add('navigating');
    const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const move = { ArrowLeft:-1, ArrowRight:1, ArrowDown:columns, ArrowUp:-columns }[event.key];
    if (event.key === ' ') {
      const tile = tiles[index];
      const held = grid.querySelector('.held');
      held?.classList.remove('held');
      if (!held) tile.classList.add('held');
      else if (held !== tile) ui.pair(held.dataset.paperId,tile.dataset.paperId);
    } else if (event.key === 'Enter') tiles[index].click();
    else if (move) {
      index = (index + move + tiles.length) % tiles.length;
      select();
      tiles[index].scrollIntoView({ block:'nearest' });
    } else return;
    event.preventDefault();
  };
  const previous = ui.previous();
  const action = previous ? button(`Tờ trước: ${caption(previous.doc)}`, () => ui.go('reader', previous), 'control') :
    el('span', {}, 'Chạm để đọc, kéo để so.');
  const arrange = button('Xếp giấy', () => {
    root.remove();
    document.querySelector('#zFit').click();
    document.querySelector('#viewport').focus();
  }, 'minor');
  root.append(grid, el('div', { className:'overview-tools' }, action, arrange));
  table.append(root);
  grid.focus({ preventScroll:true });
}

function shoreGuide(ui, page, focus) {
  const { game, state } = ui.store;
  const panel = selector => document.querySelector('#panel ' + selector);
  const name = state.view.name;
  const spec = game.dossier.overlays[name];
  const unread = spec?.points.find(id => !state.opened.includes(id));
  return { goal:shoreQuestions[state.done], hint:unread ? 'Mở dòng chưa có dấu kiểm trước nhé.' : focus.hints[0],
    ...(lessonFor(game,state.view) ?? lessons.read),
    target:() => unread ? panel(`[data-source="${unread}"]`) :
      panel('details[open] select, details[open] input, .apparatus select, [name=from], #checkLayer, #submit, .passage') ?? panel('.body button') };
}

export function direct(ui, strip, page) {
  const { state, game, active } = ui.store;
  const focus = game.current(state);
  document.querySelector('.overview-desk')?.remove();
  if (!focus) strip.update({ goal:'Ai sẽ nhận bản tin?', hint:'Bạn chọn người nghe.', act:() => ui.go('report') });
  else if (active === 'lam-dao') strip.update({ goal:questions[state.done], onHelp:() => suggest(ui) });
  else strip.update(shoreGuide(ui, page, focus));
  if (page === 'desk' && active === 'lam-dao') overview(ui);
  if (page !== 'focus') return;
  if (state.view.answer) document.querySelector('#panel .body > details:nth-of-type(2)').open = true;
  const submit = document.querySelector('#submit');
  const layer = focus.overlays.find(name => !state.proofs[name]);
  if (layer || game.sheet(state).threads.length < game.dossier.scoring.threadsPerFocus) {
    submit.textContent = layer ? 'So hai tờ' : 'Nối ý';
    submit.onclick = () => layer ? ui.go('overlay', { name:layer }) : ui.go('thread');
    submit.removeAttribute('id');
  }
}
