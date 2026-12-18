import { button, el } from './dom.js';
import { faceImage, image } from './board.js';
import { guide } from '../shared/mission.js';

const captions = ['Sổ trực','Ca đêm','Yên','Viễn','Kha','Mộc','Sương','Cửa kho','Phao','Giấy than','Máy','Đài','Luồng','Gót giày'];
const jobs = ['ai giữ phiếu báo phao trôi', 'lúc tàu im tiếng', 'vì sao đèn tắt', 'ai gọi Minh', 'đường Minh đi'];
const moves = { read:'Đọc dòng này', lens:'Soi chỗ này', flip:'Lật tờ này', uv:'Soi đèn tím', unfold:'Mở nếp gấp', tear:'Tách góc giấy' };

export function nextStep(ui) {
  const { game, state } = ui.store;
  const focus = game.current(state);
  if (!focus) return { label: 'Xem kết quả', act: () => ui.go('report') };
  const goal = jobs[state.done];
  const points = new Set([...focus.evidence.flat(2), ...focus.overlays.flatMap(name => game.dossier.overlays[name].points)]);
  const point = [...points].find(id => game.points.has(id) && !state.opened.includes(id));
  const layer = focus.overlays.find(name => !state.proofs[name]);
  const hint = focus.hints[0];
  if (point) {
    const doc = game.points.get(point).doc.id;
    const action = game.nextAction(state, point);
    return { goal, hint, point, action, doc, label: 'Đọc ' + point, act: () => ui.openDoc(doc, point) };
  }
  if (layer) return { goal, hint, label:'So hai tờ', act: () => ui.go('overlay', { name: layer }) };
  if (game.sheet(state).threads.length < game.dossier.scoring.threadsPerFocus) {
    return { goal, hint, label: 'Nối ý', act: () => ui.go('thread') };
  }
  return { goal, hint, label: 'Trả lời', act: () => ui.go('focus', { answer: true }) };
}

function overview(ui, step) {
  const { game } = ui.store;
  const table = document.querySelector('#table');
  const root = el('div', { className: 'overview-desk' });
  const grid = el('div', { className: 'all-docs', role: 'listbox', tabIndex: 0, 'aria-label':'14 tờ giấy. Dùng phím mũi tên rồi nhấn Enter để đọc.' });
  for (const [id, doc] of game.documents) {
    const person = game.watch.get(id);
    const art = person ? image(person.portrait) : faceImage(id, game.positions.get(id).faces[0]);
    const label = captions[Number(id.slice(1)) - 1];
    const tile = el('div', { role: 'option', id: 'tile-' + id, 'data-paper-id': id, 'aria-label': doc.title,
      onclick: () => id === step.doc ? step.act() : ui.openDoc(id) },
      el('img', { src: art, alt: '', draggable: false }), el('strong', {}, label));
    if (id === step.doc) tile.className = 'suggested';
    grid.append(tile);
  }
  const tiles = [...grid.children];
  let index = Math.max(0, tiles.findIndex(tile => tile.classList.contains('suggested')));
  function select() {
    tiles.forEach((tile, position) => tile.setAttribute('aria-selected', String(index === position)));
    grid.setAttribute('aria-activedescendant', tiles[index].id);
  }
  select();
  grid.onkeydown = event => {
    const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const move = { ArrowLeft:-1, ArrowRight:1, ArrowDown:columns, ArrowUp:-columns }[event.key];
    if (event.key === 'Enter' || event.key === ' ') tiles[index].click();
    else if (move) {
      index = (index + move + tiles.length) % tiles.length;
      select();
      tiles[index].scrollIntoView({ block:'nearest' });
    } else return;
    event.preventDefault();
  };
  const tip = step.doc ? 'Chạm vào tờ sáng để đọc' : step.label;
  const action = button(tip, step.act, step.doc ? 'point-to' : 'primary');
  const arrange = button('Xếp giấy', () => {
    root.remove();
    document.querySelector('#zFit').click();
    document.querySelector('#viewport').focus();
  }, 'minor');
  root.append(grid, el('div', { className:'overview-tools' }, action, arrange));
  table.append(root);
  grid.focus({ preventScroll:true });
}

export function direct(ui, strip, page) {
  const { state, game, active } = ui.store;
  document.querySelector('.overview-desk')?.remove();
  guide(null);
  const step = nextStep(ui);
  if (active === 'bac-tay' && step.goal) step.goal = game.current(state).title;
  strip.update(step);
  if (page === 'desk' && active === 'lam-dao') overview(ui, step);
  if (page === 'reader') {
    const hit = document.querySelector('[data-hit="' + step.point + '"]');
    if (hit) {
      const familiar = state.opened.some(id => game.points.get(id).point.actions.includes(step.action));
      guide(hit, familiar ? '' : moves[step.action] ?? 'Thử chỗ này');
    } else {
      const more = button(step.label, step.act, 'primary continue-case');
      document.querySelector('#panel .body').prepend(more);
    }
  }
  if (page === 'thread') {
    const field = document.querySelector('[name=from]');
    if (field && !game.sheet(state).threads.length) guide(field, 'Chọn dòng bạn muốn so');
  }
  if (page === 'overlay') {
    const field = document.querySelector('#panel :is(select,input:not([type=hidden]))');
    if (field && !state.proofs[state.view.name]) guide(field, 'Chỉnh để hai dấu khớp nhau');
  }
  if (page === 'focus' && state.view.answer) document.querySelector('#panel .body > details:nth-of-type(2)').open = true;
}
