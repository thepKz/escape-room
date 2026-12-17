import { audio } from '../shared/audio.js';
import { createBoard, positions } from './board.js';
import { button, el, ico, row, text, title } from './dom.js';
import { current, documents, dossier, ended } from './game.js';
import { createStore } from './store.js';
import { focusPanel, report, thread, updateTimers } from './ui-focus.js';
import { listing, notebook } from './ui-notebook.js';
import { layerButton, layerNames, layers, overlay } from './ui-overlay.js';
import { reader } from './ui-reader.js';

const store = createStore();
const panel = document.querySelector('#panel');
const app = document.querySelector('#app');
const modal = document.querySelector('#message');
const home = document.querySelector('#table');
const sound = document.querySelector('#audio');
const goals = document.querySelector('#btnGoals');
const small = matchMedia('(max-width: 760px)');
const history = [];
let board, toastTimer;

function toast(copy) {
  const output = document.querySelector('#toast');
  output.textContent = copy;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { output.textContent = ''; }, 3400);
}

function message(heading, body, actions, kind = '') {
  modal.className = kind;
  modal.replaceChildren(el('h2', { id: 'message-title' }, heading), ...body,
    row(actions.map(([copy, action, primary]) => button(copy, () => {
      modal.close();
      action?.();
    }, primary ? 'primary' : 'control'))));
  modal.showModal();
}

function syncSound() {
  sound.setAttribute('aria-pressed', audio.on);
  sound.replaceChildren(ico(audio.on ? 'sound' : 'mute'));
  app.classList.toggle('quiet', store.state.quiet);
}

function toggleSound() {
  const on = !audio.on;
  if (on) store.send('quiet', { value: false });
  audio.setOn(on);
  if (on) audio.ambience('tower');
  syncSound();
  if (store.state.view.page === 'settings') refresh();
}

function resumeAudio() {
  if (audio.on && !store.state.quiet) {
    audio.setOn(true);
    audio.ambience('tower');
  }
  document.removeEventListener('pointerdown', resumeAudio);
  document.removeEventListener('keydown', resumeAudio);
}

function quiet(value) {
  store.send('quiet', { value });
  if (value && audio.on) audio.setOn(false);
  syncSound();
  refresh();
}

function pause() {
  quiet(true);
  message('Tạm dừng', [text('Đã tắt âm thanh và hiệu ứng. Không có giới hạn thời gian điều tra.')],
    [['Về trang chủ', () => location.assign('./index.html')], ['Tiếp tục yên tĩnh', null, true]]);
}

function chill(id) {
  const moment = dossier.chills.find(item => item.id === id);
  const effects = !store.state.quiet && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (effects && audio.on) audio.tone(74, 1.8, 'sine', .075);
  message(moment.title, [text(moment.text)], [['Tiếp tục', null, true], ['Yên tĩnh', () => quiet(true)]], effects ? 'chill' : '');
}

function intro() {
  return [el('div', { className: 'landscape', 'aria-hidden': 'true' }),
    el('div', { className: 'dispatch' }, el('h2', { tabIndex: -1 }, dossier.openingQuestion),
      text(dossier.opening),
      row(button(['Mở ảnh cửa kho', ico('arrow')], () => openDoc(dossier.openingDocuments[0]), 'primary'),
        button('Tự xem bàn', () => go('desk'), 'minor')),
      text('Chạm vào giấy để đọc. Mỗi dòng mở được sẽ tự vào sổ.', 'dim'))];
}

function settings() {
  const { state } = store;
  return [text(store.saved ? 'Đã lưu trên thiết bị này.' : 'Không lưu được trên thiết bị. Đừng đóng thẻ nếu muốn tiếp tục.', store.saved ? 'ok' : 'warning'),
    button([ico(audio.on ? 'sound' : 'mute'), audio.on ? 'Tắt âm thanh' : 'Bật âm thanh'], toggleSound),
    button(`Chế độ yên tĩnh: ${state.quiet ? 'bật' : 'tắt'}`, () => quiet(!state.quiet), 'control', { 'aria-pressed': state.quiet }),
    text('Yên tĩnh tắt âm thanh, mờ đèn và rung chữ. Nội dung vẫn đủ trong nhật ký.', 'dim'),
    button('Tôi thấy không ổn', pause),
    title('Cách điều tra'), text(dossier.opening),
    text('Mở Hồ sơ để chọn tờ không cần kéo. Xem từng mặt, chạm các dòng để đọc, soi hoặc lật. Sổ giữ cả vị trí và lời ghi. Ctrl+K để tìm, Esc để trở lại.'),
    text('Dùng Chồng để kiểm hai lớp. Nối từ dòng thứ nhất sang dòng thứ hai. Mở Trọng điểm ở trên để đọc câu hỏi và nộp bản sửa. H mở gợi ý, Shift+H tạm dừng.'),
    text(dossier.scoring.rule),
    button('Xếp lại bàn', () => { go('desk'); board.reset(); }),
    button('Xoá tiến độ', () => message('Xoá tiến độ?', [text('Mất các vị trí đã mở, ghi chú, dây và phiếu của riêng Hồ Sơ Lam Đảo. Không thể hoàn tác.')],
      [['Giữ lại'], ['Xoá và chơi lại', () => {
        store.clear(); history.length = 0; draw(); board.reset();
      }, true]]), 'control warning')];
}

function openDoc(doc, point) {
  const face = positions.get(doc).faces.find(item => item.pointIds.includes(point));
  go('reader', { doc, face: face?.id ?? 'front', point });
}

function pair(first, second) {
  const matches = Object.entries(dossier.overlays).filter(([, spec]) =>
    [first, second].every(doc => spec.points.some(id => id.startsWith(doc))));
  if (matches.length === 1) return go('overlay', { name: matches[0][0] });
  toast('Chọn hai lớp trong khay đối chiếu.');
  go('layers');
}

function signed(focus) {
  history.length = 0;
  draw();
  if (ended(store.state)) return;
  const heading = `${focus.id} · Đã ký${store.saved ? ' và lưu' : ''}`;
  message(heading, [text(focus.explanation)], [
    ['Mở nhật ký', () => go('book')], ['Phiếu tiếp theo', null, true],
  ]);
}

function go(page, fields = {}, replace = false) {
  const { state } = store;
  if (!state.intro) store.send('start');
  if (ended(state) && ['focus', 'thread'].includes(page)) page = 'report';
  if (page === 'desk') history.length = 0;
  else if (!replace && state.intro && page !== state.view.page) {
    const query = document.querySelector('#find')?.value;
    history.push({ ...state.view, ...(query != null ? { query } : {}), scroll: panel.querySelector('.body')?.scrollTop });
    if (history.length > 30) history.shift();
  }
  store.send('view', { value: { page, ...fields } });
  draw();
}

function back() {
  const { page = 'desk', ...view } = history.pop() ?? {};
  go(page, view, true);
}

const ui = { store, toast, message, go, openDoc, refresh, chill, signed, layerButton: name => layerButton(ui, name) };
const pages = { list: listing, reader, book: notebook, layers, overlay, focus: focusPanel, thread, report, settings };
function pageTitle(view) {
  const focus = current(store.state);
  return {
    list: 'Hồ sơ · 14 tài liệu', reader: `${view.doc} · ${documents.get(view.doc)?.title}`,
    book: 'Sổ bằng chứng', layers: 'Đặt chồng', overlay: layerNames[view.name],
    focus: `${focus?.id} · ${focus?.title}`, thread: 'Nối chỉ', report: 'Báo cáo cuối ván', settings: 'Cài đặt và trợ giúp',
  }[view.page];
}

function refresh(point) {
  const body = panel.querySelector('.body');
  const index = [...panel.querySelectorAll('button, input, select')].indexOf(document.activeElement);
  draw({ scroll: body?.scrollTop, point, index });
}

function draw(keep) {
  const { state } = store, { view } = state;
  const page = state.intro ? view.page : 'intro';
  const active = { reader: 'list', overlay: 'layers', intro: 'desk' }[page] ?? page;
  app.dataset.page = page;
  home.inert = small.matches && !['desk', 'intro'].includes(page);
  document.querySelectorAll('button[data-page]').forEach(node => node.setAttribute('aria-pressed', node.dataset.page === active));
  document.querySelector('#goalCount').textContent = `${state.done}/${dossier.focuses.length}`;
  goals.classList.toggle('on', page === 'focus' || page === 'report');
  goals.querySelector('.goal-label').textContent = ended(state) ? 'Báo cáo' : 'Trọng điểm';
  goals.setAttribute('aria-pressed', goals.classList.contains('on'));
  panel.hidden = page === 'desk';
  panel.replaceChildren();
  board?.refresh();
  if (!state.intro) { panel.append(...intro()); return; }
  if (panel.hidden) { document.querySelector('#viewport').focus(); return; }
  if (!Object.hasOwn(pages, page) || (page === 'reader' && !positions.has(view.doc)) ||
      (page === 'overlay' && !Object.hasOwn(dossier.overlays, view.name))) return go('desk');
  const heading = el('h2', { tabIndex: -1 }, pageTitle(view));
  const body = el('div', { className: 'body' }, pages[page](ui, view));
  panel.append(el('header', { className: 'panel-head' },
    button(ico('back'), back, 'icon', { 'aria-label': 'Trở lại' }), heading,
    button(ico('close'), () => go('desk'), 'icon', { 'aria-label': 'Đóng bảng' })), body);
  updateTimers(store.state);
  body.scrollTop = keep?.scroll ?? view.scroll ?? 0;
  const point = keep ? keep.point : view.point;
  const region = [...panel.querySelectorAll('[data-point]')].find(node => node.dataset.point === point);
  const target = region ?? panel.querySelectorAll('button, input, select')[keep?.index] ??
    (view.search ? document.querySelector('#find') : null) ?? heading;
  target.focus({ preventScroll: true });
  region?.scrollIntoView({ block: 'nearest' });
}

document.querySelectorAll('[data-icon]').forEach(node => node.append(ico(node.dataset.icon)));
document.querySelectorAll('button[data-page]').forEach(node => { node.onclick = () => go(node.dataset.page); });
goals.onclick = () => go('focus');
sound.onclick = toggleSound;
document.addEventListener('pointerdown', resumeAudio);
document.addEventListener('keydown', resumeAudio);
syncSound();
draw();
board = createBoard({ store, openDoc, pair, toast });
if (!store.saved) toast('Không lưu được. Tiến độ chỉ giữ trong thẻ này.');
small.addEventListener('change', () => { refresh(); if (!store.state.intro) board.opening(); });
document.addEventListener('keydown', event => {
  if (modal.open) return;
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault(); go('book', { search: true }); return;
  }
  if (event.key === 'Escape') return back();
  if (event.target.matches('input, textarea, select')) return;
  if (event.key.toLowerCase() === 'h') {
    if (event.shiftKey) return pause();
    go('focus');
    document.querySelector('#hints')?.focus();
  }
});
window.addEventListener('pagehide', store.persist);
document.addEventListener('visibilitychange', () => { if (document.hidden) store.persist(); });
setInterval(() => {
  const { state } = store;
  if (document.hidden || modal.open || !state.intro || ended(state) || state.view.page === 'settings') return;
  store.send('tick', { value: 1 });
  updateTimers(store.state);
}, 1000);
