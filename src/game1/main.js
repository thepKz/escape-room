import { load, save } from '../shared/storage.js';
import { icons } from '../shared/icons.js';
import * as audio from '../shared/audio.js';
import { loadCase, validateCase } from './case-loader.js';
import { ToolState } from './tools.js';
import { createStore } from './store.js';
import { createBoard, loadBoard, mergeLayout } from './board.js';
import { createReader } from './ui-reader.js';
import { createNotebook } from './ui-notebook.js';
import { createOverlay } from './ui-overlay.js';
import { createFocusUI } from './ui-focus.js';
import { h, dialog, ico } from './dom.js';

document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = icons[el.dataset.icon] ?? ''; });
const $ = (id) => document.getElementById(id);
const dlg = $('dlg');
const QUIET = 'game1:quiet';
let quiet = !!load(QUIET, false);
document.body.classList.toggle('quiet', quiet);

function toast(m) {
  const t = $('toast');
  t.textContent = m; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400);
}
// ponytail: giả định audio.play(name); tên lạ thì im lặng. Chỉnh khi biết API thật.
const sfx = (n) => { try { audio.play?.(n); } catch { /* im */ } };
function lowTone() {
  try {
    const A = new (window.AudioContext || window.webkitAudioContext)(), o = A.createOscillator(), g = A.createGain(), t = A.currentTime;
    o.frequency.value = 55;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    o.connect(g).connect(A.destination); o.start(); o.stop(t + 2.3); o.onended = () => A.close();
  } catch { /* im */ }
}
const setQuiet = (v) => { quiet = v; save(QUIET, v); document.body.classList.toggle('quiet', v); };

function fatal(msg) {
  dialog(dlg, { title: 'Chưa mở được hồ sơ', body: [h('p', { textContent: msg })], closable: false, actions: [['Thử lại', () => { location.reload(); return false; }, true]] });
}

async function boot() {
  let c;
  try { c = await loadCase(); } catch (e) { console.error(e); return fatal('Không tải được hồ sơ. Kiểm tra kết nối rồi thử lại.'); }
  const errs = validateCase(c);
  if (errs.length) { console.error('case.json lỗi:', errs); return fatal('Hồ sơ có chỗ hỏng nên chưa mở được. Hãy báo người làm game.'); }

  $('caseNo').textContent = `${c.durationMinutes[0]}–${c.durationMinutes[1]} phút · ${c.documents.length} tài liệu`;
  $('caseTitle').textContent = c.title;

  const store = createStore(c.focuses.length), s = store.s;
  const tools = new ToolState(c, { opened: s.opened });
  const layout = mergeLayout(c.documents, await loadBoard());
  const doc = (id) => c.documents.find((d) => d.id === id);
  const drawers = { book: $('drawerBook'), focus: $('drawerFocus') };

  const reader = createReader({ c, tools, root: $('reader') });
  const board = createBoard({
    c, layout, store, tools, toast, viewport: $('viewport'), world: $('world'), strings: $('strings'), zoomEl: $('zPct'),
    onOpen: (id) => reader.open(id),
  });

  const head = (title, ic) => h('div', { className: 'dh' }, h('h2', { textContent: title }),
    h('button', { type: 'button', className: 'x', 'aria-label': 'Đóng', 'data-close': '', onclick: () => { drawers.book.hidden = drawers.focus.hidden = true; } }, ico('close')));
  drawers.book.append(head('Sổ bằng chứng'));
  drawers.focus.append(head('Bảng trọng điểm'));

  let fo;
  const upd = () => {
    $('goalCount').textContent = `${fo?.panel.cleared.size ?? s.focus.cleared.length}/${c.focuses.length}`;
    $('bookCount').textContent = tools.opened.size;
  };
  const overlay = createOverlay({ c, tools, store, root: $('overlay'), toast, onDone: () => { if (!drawers.focus.hidden) fo.refresh(); } });
  const book = createNotebook({ c, tools, store, root: drawers.book, toast, onOpenDoc: (id) => reader.open(id), onOverlay: (ids) => overlay.openFor(ids), onThreads: () => board.draw() });
  fo = createFocusUI({ c, tools, store, root: drawers.focus, toast, onChange: () => { upd(); if (fo.panel.cleared.size === c.focuses.length && !s.ended) showEnd(); } });

  function drawer(name) {
    const open = drawers[name].hidden;
    drawers.book.hidden = drawers.focus.hidden = true;
    if (open) { drawers[name].hidden = false; (name === 'book' ? book : fo).refresh(); }
  }
  $('btnBook').onclick = () => drawer('book');
  $('btnGoals').onclick = () => drawer('focus');

  // ---- Sự kiện công cụ
  tools.on('reveal', ({ point }) => {
    s.opened = tools.snapshot(); store.persist();
    sfx('ok'); toast(`Đã ghi vào Sổ: ${point.location}`);
    book.refresh(); board.badges(); upd();
    if (!drawers.focus.hidden) fo.refresh();
  });
  tools.on('deny', ({ reason, need }) => {
    sfx('deny');
    toast(reason === 'order' ? `Cần "${c.actions[need]}" trước.` : 'Công cụ này không dùng được ở điểm này.');
  });
  tools.on('chill', ({ chill }) => {
    if (!quiet) { document.body.classList.add('chill'); lowTone(); setTimeout(() => document.body.classList.remove('chill'), 2700); }
    setTimeout(() => dialog(dlg, { title: chill.title, cls: 'chill', body: [h('p', { textContent: chill.text })], actions: [['Tiếp tục', null, true]] }), quiet ? 0 : 900);
  });

  // ---- Mở đầu, menu, kết
  function intro() {
    if (!s.intro) { s.intro = true; store.persist(); }
    dialog(dlg, {
      title: c.title,
      body: [
        h('p', { textContent: c.opening }),
        h('p', { className: 'q', textContent: c.openingQuestion }),
        h('div', { className: 'chips' }, c.openingDocuments.map((id) => h('button', { type: 'button', className: 'btn', textContent: `${id} · ${doc(id).title}`, onclick: () => { dlg.hidden = true; dlg.replaceChildren(); reader.open(id); } }))),
      ],
      actions: [['Bắt đầu điều tra', null, true]],
    });
  }
  function showEnd() {
    s.ended = true; store.persist();
    dialog(dlg, {
      title: 'Hồ sơ khép lại', cls: 'chill',
      body: [h('p', { textContent: c.ending }), h('p', { className: 'q', textContent: `Điểm: ${fo.panel.total()}/${c.scoring.max}` })],
      actions: [['Về trang chủ', () => { location.href = './index.html'; return false; }], ['Xem lại hồ sơ', null, true]],
    });
  }
  function confirmReset() {
    dialog(dlg, {
      title: 'Chơi lại từ đầu?',
      body: [h('p', { textContent: 'Toàn bộ bằng chứng, sợi chỉ, ghi chú và điểm sẽ bị xoá. Không thể hoàn tác.' })],
      actions: [['Huỷ'], ['Xoá và chơi lại', () => { store.reset(); location.reload(); return false; }, true]],
    });
  }
  function menu() {
    const acts = [['Xem mở đầu', () => { intro(); }]];
    if (s.ended) acts.push(['Màn kết', () => { showEnd(); }]);
    acts.push(['Chơi lại', () => { confirmReset(); }], ['Đóng', null, true]);
    dialog(dlg, {
      title: 'Menu',
      body: [h('label', { className: 'chk big' },
        h('input', { type: 'checkbox', checked: quiet, onchange: (e) => setQuiet(e.target.checked) }),
        ico(quiet ? 'mute' : 'sound'),
        h('span', { textContent: 'Chế độ yên tĩnh: tắt mờ đèn, rung chữ, âm thấp' }))],
      actions: acts,
    });
  }
  $('btnMenu').onclick = menu;

  // ---- Dock, bàn phím
  document.querySelectorAll('.tool[data-tool]').forEach((b) => { b.onclick = () => board.setTool(b.dataset.tool); });
  $('zIn').onclick = () => board.zoomBy(1.25);
  $('zOut').onclick = () => board.zoomBy(0.8);
  $('zFit').onclick = () => board.fit();
  addEventListener('keydown', (e) => {
    if (e.target.closest?.('textarea,input,select')) return;
    if (e.key === 'Escape') {
      const top = [dlg, $('overlay'), $('reader'), drawers.book, drawers.focus].find((el) => !el.hidden);
      top?.querySelector('[data-close]')?.click();
      return;
    }
    const t = { h: 'hand', l: 'link', n: 'note' }[e.key.toLowerCase()];
    if (t && !e.ctrlKey && !e.metaKey) board.setTool(t);
  });

  upd();
  requestAnimationFrame(() => {
    if ($('viewport').clientWidth < 700) board.focusDoc(c.openingDocuments?.[0] ?? c.documents[0].id); else board.fit();
  });
  if (!s.intro) intro();
}

boot();
