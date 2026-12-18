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
  const goal = ui.store.active === 'bac-tay' ? focus.title : jobs[state.done];
  const points = new Set([...focus.evidence.flat(2), ...focus.overlays.flatMap(name => game.dossier.overlays[name].points)]);
  const point = [...points].find(id => game.points.has(id) && !state.opened.includes(id));
  const layer = focus.overlays.find(name => !state.proofs[name]);
  const hint = focus.hints[0];
  const full = game.sheet(state).threads.length >= game.dossier.scoring.threadsPerFocus;
  if (point && (!full || layer)) {
    const doc = game.points.get(point).doc.id;
    const action = game.nextAction(state, point);
    return { goal, hint, point, action, doc, label: 'Đọc ' + point, act: () => ui.openDoc(doc, point) };
  }
  if (layer) return { goal, hint, label:'So hai tờ', act: () => ui.go('overlay', { name: layer }) };
  if (!full) {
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
  const tip = step.doc ? (game.watch.has(step.doc) ? 'Đọc lời ' : 'Đọc ') + captions[Number(step.doc.slice(1)) - 1] : step.label;
  const action = button(tip, step.act, 'primary');
  const arrange = button('Xếp giấy', () => {
    root.remove();
    document.querySelector('#zFit').click();
    document.querySelector('#viewport').focus();
  }, 'minor');
  root.append(grid, el('div', { className:'overview-tools' }, action, arrange));
  table.append(root);
  grid.focus({ preventScroll:true });
}

function instructions(ui, page, step) {
  const { state, game } = ui.store;
  const focus = game.current(state);
  const panel = selector => document.querySelector('#panel ' + selector);
  const hit = () => panel(`[data-hit="${step.point}"]`);
  const firstField = () => [...document.querySelectorAll('#panel select, #panel input:not([type=hidden],[name=trial])')].find(field => !field.value);
  if (!focus) return { goal:'người sẽ nhận bản tin', task:'Bạn chọn ai được nghe chuyện này nhé.',
    hint:'Dù bạn chọn ai, bằng chứng và điểm vẫn giữ nguyên.', act:page === 'report' ? null : step.act,
    target:() => panel('#recipient') };
  if (page === 'overlay') {
    const name = state.view.name;
    const spec = game.dossier.overlays[name];
    const unread = spec.points.find(id => !state.opened.includes(id));
    if (unread) return { goal:step.goal, task:`Bạn mở dòng ${unread} để có đủ hai bên nhé.`, hint:spec.instruction,
      target:() => panel(`[data-source="${unread}"]`) };
    const carbon = name === 'carbon';
    return { goal:step.goal, task:carbon ? 'Bạn lật tờ giấy than rồi đọc hai lỗ trên phiếu 06 nhé.' : 'Bạn thử so các dấu trên hai bản nhé.',
      hint:carbon ? 'Đưa răng sứt sang phải. Đếm cột từ trái sang.' : spec.instruction,
      example:carbon && 'D10.c, Mặt đặt lên trên: Soi gương trái phải. D09.b, Lỗ trái: 5, Lỗ phải: 8.',
      target:() => carbon && panel('[name=mirror]').value === 'false' ? panel('[name=mirror]') :
        firstField() ?? panel('.event, .apparatus select, #checkLayer') };
  }
  if (page === 'thread' && panel('#connect')) {
    const missing = game.grade(state).missing.find(item => item.group != null);
    const index = missing?.group ?? 0;
    const [from, relation, to] = focus.evidence[index][0];
    const verbs = { khớp:'xác nhận', bác:'bác', trước:'xảy ra trước' };
    const example = focus.id === 'F1' && [from,to].every(id => state.opened.includes(id));
    return { goal:step.goal, task:'Bạn chọn hai dòng rồi nói xem chúng có khớp nhau không nhé.',
      hint:`Thử tìm cặp này: ${focus.slots[index]}.`,
      example:example && `Từ: ${from}, Quan hệ: ${verbs[relation]}, Đến: ${to}.`,
      target:() => firstField() ?? panel('#connect') };
  }
  if (page === 'focus' && step.label === 'Trả lời') {
    return { goal:step.goal, task:'Bạn điền kết luận theo đúng thứ tự trên phiếu nhé.',
      hint:focus.id === 'F1' ? 'So dấu nhận ở D09.c với lời của Mộc.' : focus.hints[0],
      example:focus.id === 'F1' && 'Người nhận: Bùi Viễn, Giờ nhận: 22:16, Lệnh: GIỮ TIN.',
      target:() => firstField() ?? panel('#submit') };
  }
  if (step.point) {
    return { goal:step.goal, task:`Bạn mở dòng ${step.point} để tìm thêm manh mối nhé.`,
      hint:`${game.points.get(step.point).point.location}. ${moves[step.action] ?? game.dossier.actions[step.action]}.`,
      act:hit() ? null : step.act, target:hit };
  }
  return { ...step, task:`Bạn nhấn “${step.label}” để xem tiếp nhé.`,
    target:() => panel('.apparatus, [name=from], #submit') };
}

export function direct(ui, strip, page) {
  const { state, game } = ui.store;
  document.querySelector('.overview-desk')?.remove();
  guide(null);
  const step = nextStep(ui);
  strip.update(instructions(ui, page, step));
  if (page === 'desk' && ui.store.active === 'lam-dao') overview(ui, step);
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
    if (field && !state.proofs[state.view.name]) guide(field);
  }
  if (page === 'focus') {
    if (state.view.answer) document.querySelector('#panel .body > details:nth-of-type(2)').open = true;
    if (step.label !== 'Trả lời') {
      const submit = document.querySelector('#submit');
      submit.textContent = step.label;
      submit.onclick = step.act;
      submit.removeAttribute('id');
    }
  }
}
