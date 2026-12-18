import '../shared/density.js';
import { audio } from '../shared/audio.js';
import { prefs } from '../shared/prefs.js';
import { cases } from './game.js';
import { mountSafety, dockSafety } from '../shared/safety.js';
import { story, mission, feedback } from '../shared/mission.js';
import stories from '../../data/shared/stories.json' with { type:'json' };
import { direct } from './next.js';
import { turns, audience } from './turns.js';
import './walk.css';
import { registerPwa } from '../shared/pwa.js';
import { createBoard, image } from './board.js';
import { button, el, ico, row, text, title, label, select } from './dom.js';
import { createStore } from './store.js';
import { focusPanel, report, thread, updateTimers } from './ui-focus.js';
import { listing, notebook } from './ui-notebook.js';
import { layerButton, layerNames, layers, overlay } from './ui-overlay.js';
import { reader } from './ui-reader.js';
import { roomPacing } from '../game4/room-pacing.js';

import { playScareFx } from '../shared/scare-fx.js';
import scares from '../../data/shared/scares.json' with {type:'json'};
const bloodMoments = scares.moments.filter(moment => moment.game === 1 && moment.blood);
registerPwa();
await mountSafety();

dockSafety(document.querySelector('.top'));
const store = createStore();
if (store.active === 'lam-dao' && !store.state.intro) {
  await story('lam', stories.lam);
  store.send('start');
}
const strip = mission();
document.querySelector('.top').after(strip.strip);
const labels = ['Xem hết', 'Hồ sơ', 'Đã thấy', 'So hai tờ', 'Nối ý'];
document.querySelectorAll('#dock button').forEach((tab, index) => {
  tab.replaceChildren(tab.querySelector('i'), labels[index]);
  tab.setAttribute('aria-label', labels[index]);
});
const panel = document.querySelector('#panel');
const app = document.querySelector('#app');
const modal = document.querySelector('#message');
const home = document.querySelector('#table');
const switcher = document.querySelector('#case-switch');
const goals = document.querySelector('#btnGoals');
const small = matchMedia('(max-width: 760px)');
const history = [];
let previous;
let board, toastTimer, ticker;
let sawWindow = store.state.opened.includes('D08.b');
const room = roomPacing('game1', {
  active: () => store.state.intro && !store.game.ended(store.state) && store.state.view.page !== 'settings',
  objects: ['window', 'drawer'],
  moments: Object.values(cases).flatMap(({ dossier }) => dossier.chills.map(({ id }) =>
    ({ id, game:'game1', level:'L2', minPlayMin:0, trigger:{event:id} }))),
});
panel.addEventListener('toggle', event => {
  const drawer = event.target;
  if (app.dataset.page === 'list' && drawer.open && drawer.matches('.body > details')) {
    room.cue('drawer', () => drawer.open && drawer.querySelector('summary'));
  }
}, true);

function chooseCase() {
  const cards = store.list().map(({ id, title, done, total, unlocked }) => {
    const caption = !unlocked ? 'Xong Lam Đảo trước' : done === total ? 'Đã ký' : done ? 'Tiếp tục' : 'Mở hồ sơ';
    const photo = id === 'lam-dao' ? 'g1-anh-thap' : 'g1-photo-boat-bow';
    return button([el('img', { src:image(photo), alt:'' }),
      el('strong', {}, title), el('span', {}, caption),
      unlocked && el('b', {}, `${done}/${total}`)], () => {
      modal.close();
      if (store.active === id) return;
      board.flush();
      if (!store.select(id)) return;
      board.disconnect();
      board = null;
      history.length = 0;
      previous = null;
      toast('');
      home.replaceChildren(...blankTable.cloneNode(true).childNodes);
      draw();
      board = createBoard({ store, openDoc, pair, toast });
      if (!store.state.intro) panel.querySelector('h2').focus();
    }, 'case-card', { disabled:!unlocked, 'data-case':id, 'aria-current':id === store.active });
  });
  message('Đêm 14/11/1999', [el('div', {className:'case-cards'}, cards)], [['Trở lại']], 'cases');
}
switcher.onclick = chooseCase;

function toast(copy) {
  const output = document.querySelector('#toast');
  output.textContent = copy;
  const failed = /^(Chưa|Sai|Bạn cần|Chọn|Cần|Thiếu|Hãy)/.test(copy);
  output.dataset.result = failed ? 'retry' : 'saved';
  feedback(copy, !failed);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { output.textContent = ''; }, 3400);
}

function message(heading, body, actions, kind = '') {
  modal.className = kind;
  if (heading.startsWith('Đã lưu') || heading === 'Đúng rồi') feedback(heading);
  if (heading === 'Chưa chắc đâu') feedback(heading, false);
  const label = el('h2', { id:'message-title', tabIndex:-1 }, heading);
  modal.replaceChildren(label, ...body,
    row(actions.map(([copy, action, primary]) => button(copy, () => {
      modal.close();
      action?.();
    }, primary ? 'primary' : 'control'))));
  modal.showModal();
  label.focus();
}

function syncSound() {
  app.classList.toggle('quiet', store.state.quiet);
}

function toggleSound() {
  const on = !audio.on;
  if (on) audio.setOn(true);
  else audio.hush();
  if (on) audio.ambience('tower');
  syncSound();
  if (store.state.view.page === 'settings') refresh();
}

function resumeAudio() {
  if (audio.on) {
    audio.setOn(true);
    audio.ambience('tower');
  }
  document.removeEventListener('pointerdown', resumeAudio);
  document.removeEventListener('keydown', resumeAudio);
}

function quiet(value) {
  prefs.set({ quiet: value });
}

function syncPreferences() {
  if (store.state.quiet !== prefs.get().quiet) store.send('quiet', { value: prefs.get().quiet });
  syncSound();
  if (store.state.view.page === 'settings' && !modal.open) {
    const safetyFocused = document.activeElement.matches('.sf-btn');
    refresh();
    if (safetyFocused) document.querySelector('.sf-btn').focus({ preventScroll: true });
  }
}

function chill(id) {
  const { dossier } = store.game;
  const moment = dossier.chills.find(item => item.id === id);
  const effects = room.emit(id);
  if (effects && store.active === 'lam-dao') {
    const index = dossier.chills.indexOf(moment);
    playScareFx(bloodMoments[index]);
  }
  if (effects && audio.on) audio.tone(74, 1.8, 'sine', .075);
  message(moment.title, [text(moment.text)], [['Tiếp tục', null, true], ['Yên tĩnh', () => quiet(true)]], effects ? 'chill' : '');
}

function intro() {
  const { dossier } = store.game;
  const shore = store.active === 'bac-tay';
  return [el('div', { className: 'landscape', 'aria-hidden': 'true' }),
    el('div', { className: 'dispatch' }, el('h2', { tabIndex: -1 }, dossier.openingQuestion),
      text(shore ? 'Bốn suất cá. Ba người khai.' : 'Sáu người nhận ca. Năm người ký tên.'),
      row(button(['Mở ảnh', ico('arrow')], () => openDoc(dossier.openingDocuments[0]), 'primary', { 'aria-label':shore ? 'Mở ảnh ngoài khơi' : 'Mở ảnh cửa kho' }),
        button('Tự xem bàn', () => go('desk'), 'minor')),
      el('details', {}, el('summary', {}, 'Đọc lời nhắn'), text(dossier.opening),
        text('Chạm vào giấy để đọc. Mỗi dòng mở được sẽ tự vào sổ.', 'dim')))];
}

function settings() {
  const { state } = store;
  const { dossier } = store.game;
  return [text(store.saved ? 'Đã lưu trên thiết bị này.' : 'Không lưu được trên thiết bị. Đừng đóng thẻ nếu muốn tiếp tục.', store.saved ? 'ok' : 'warning'),
    button([ico(audio.on ? 'sound' : 'mute'), audio.on ? 'Tắt âm thanh' : 'Bật âm thanh'], toggleSound),
    button(`Yên tĩnh: ${state.quiet ? 'bật' : 'tắt'}`, () => quiet(!state.quiet), 'control', { 'aria-pressed': state.quiet }),
    button('Chọn hồ sơ', chooseCase),
    button('Cách chơi', () => message('Cách chơi', [text('Chọn tờ sáng rồi đọc từng dòng. So hai tờ và nối các ý có liên quan. Nhấn Trả lời khi bạn đã chắc.')], [['Trở lại']])),
    button('Tính điểm', () => message('Tính điểm', [text(dossier.scoring.rule)], [['Trở lại']])),
    button('Xếp lại bàn', () => { go('desk'); board.reset(); }),
    button('Xoá tiến độ', () => message('Xoá tiến độ?', [text(`Xoá riêng ${dossier.title}. Không thể hoàn tác.`),
      store.active === 'lam-dao' && text('Bậc Tây vẫn được lưu nhưng sẽ khoá đến khi ký lại Lam Đảo.')],
      [['Giữ lại'], ['Chơi lại', () => {
        room.reset(); sawWindow = false;
        store.clear(); history.length = 0; previous = null; draw(); board.reset();
      }, true]]), 'control warning')];
}

function openDoc(doc, point) {
  const face = store.game.positions.get(doc).faces.find(item => item.pointIds.includes(point));
  go('reader', { doc, face: face?.id ?? 'front', point });
}

function pair(first, second) {
  const matches = Object.entries(store.game.dossier.overlays).filter(([, spec]) =>
    [first, second].every(doc => spec.points.some(id => id.startsWith(doc))));
  if (matches.length === 1) return go('overlay', { name: matches[0][0] });
  if (store.active === 'lam-dao') return go('reader', { doc:first, other:second });
  toast('Mở So hai tờ rồi chọn thứ bạn muốn so.');
  go('layers');
}

function sendStory() {
  const result = text(audience[store.state.audience]?.[1] ?? 'Không có lựa chọn đúng hay sai.', 'outcome');
  result.setAttribute('aria-live','polite');
  const options = Object.entries(audience).map(([id,[name]]) => [id,name]);
  const field = select('audience', options, store.state.audience, value => {
    if (!value) return;
    store.send('audience', { value });
    result.textContent = audience[value][1];
  }, 'Ai được nghe?');
  field.options[0].disabled = true;
  message('Bạn sẽ làm gì với sự thật này?', [label('Chọn người nghe', field), result], [['Xem báo cáo', () => draw(), true]]);
}

function signed(focus) {
  history.length = 0;
  draw();
  const last = store.game.ended(store.state);
  const [scene, line] = turns[focus.id];
  const heading = `${focus.id} / Đã ký${store.saved ? ' và lưu' : ''}`;
  feedback(heading);
  message(heading, [el('img', { className:'turn-photo', src:image(`g1-photo-${scene}`), alt:'' }), text(line),
    el('details', {}, el('summary', {}, 'Giải thích'), text(focus.explanation))], last ? [['Chọn người nghe', sendStory, true]] : [
    ['Mở nhật ký', () => go('book')], ['Câu tiếp theo', () => go('desk'), true],
  ]);
}

function go(page, fields = {}, replace = false) {
  document.querySelector('#toast').textContent = '';
  const { state } = store;
  if (!state.intro) store.send('start');
  if (store.game.ended(state) && ['focus', 'thread'].includes(page)) page = 'report';
  if (page === 'desk') {
    history.length = 0;
    if (state.view.page === 'reader') previous = { ...state.view, scroll:panel.querySelector('.body')?.scrollTop };
  }
  else if (!replace && state.intro && (page !== state.view.page || (page === 'reader' && fields.doc !== state.view.doc))) {
    const query = document.querySelector('#find')?.value;
    history.push({ ...state.view, ...(query != null ? { query } : {}), scroll: panel.querySelector('.body')?.scrollTop });
    if (page === 'reader' && state.view.page === 'desk' && previous && previous.doc !== fields.doc) history.push(previous);
    if (history.length > 30) history.shift();
  }
  if (page === 'reader') {
    store.send('inspect', { id:fields.doc });
    if (fields.other) store.send('inspect', { id:fields.other });
  }
  store.send('view', { value: { page, ...fields } });
  draw();
  if (store.state.chills.length > state.chills.length) chill(store.state.chills.at(-1));
  if (page === 'reader' && fields.doc === 'D08' && fields.face === 'front' && state.view.doc !== 'D08') {
    const photo = panel.querySelector('[data-paper="D08"] .print-frame');
    if (sawWindow) room.cue('window', () => photo);
    sawWindow = true;
  }
}

function back() {
  const { page = 'desk', ...view } = history.pop() ?? {};
  go(page, view, true);
}

const ui = { store, toast, message, go, openDoc, refresh, chill, signed, sendStory, chooseCase, pair,
  previous:() => store.game.documents.has(previous?.doc) ? previous : null, layerButton:name => layerButton(ui, name) };
const pages = { list: listing, reader, book: notebook, layers, overlay, focus: focusPanel, thread, report, settings };
function pageTitle(view) {
  const { current, documents, dossier } = store.game;
  const focus = current(store.state);
  return {
    list: `Hồ sơ / ${documents.size} tài liệu`, reader:view.other ? 'So hai tờ' : documents.get(view.doc)?.title,
    book: 'Đã thấy', layers: 'So hai tờ', overlay: dossier.overlays[view.name]?.title ?? layerNames[view.name],
    focus: `${focus?.id} / ${focus?.title}`, thread: 'Nối ý', report: 'Báo cáo cuối ván', settings: 'Cài đặt và trợ giúp',
  }[view.page];
}

function refresh(point) {
  const body = panel.querySelector('.body');
  const index = [...panel.querySelectorAll('button, input, select')].indexOf(document.activeElement);
  draw({ scroll: body?.scrollTop, point, index });
}

function draw(keep) {
  const { state } = store, { view } = state;
  const { dossier, ended, positions, current } = store.game;
  if (app.dataset.case !== store.active) {
    app.dataset.case = store.active;
    switcher.textContent = dossier.title;
    document.title = `${dossier.title} / Mật Thất Lam`;
    document.querySelector('.registry').textContent = store.active === 'lam-dao' ? 'LD / 1999' : 'BT / 1999';
  }
  const page = state.intro ? view.page : 'intro';
  const active = { reader: 'list', overlay: 'layers', intro: 'desk' }[page] ?? page;
  app.dataset.page = page;
  if (ended(state) || !state.intro) { clearInterval(ticker); ticker = null; }
  else ticker ??= setInterval(tick, 1000);
  home.inert = !['desk', 'intro'].includes(page);
  document.querySelectorAll('button[data-page]').forEach(node => node.setAttribute('aria-pressed', node.dataset.page === active));
  document.querySelector('#goalCount').textContent = `${state.done}/${dossier.focuses.length}`;
  goals.classList.toggle('on', page === 'focus' || page === 'report');
  goals.querySelector('.goal-label').textContent = ended(state) ? 'Báo cáo' : 'Trả lời';
  goals.setAttribute('aria-pressed', goals.classList.contains('on'));
  panel.hidden = page === 'desk';
  panel.replaceChildren();
  board?.refresh();
  if (!state.intro && store.active === 'lam-dao') return go('desk');
  if (!state.intro) { strip.update({}); panel.append(...intro()); return; }
  if (panel.hidden) { document.querySelector('#viewport').focus(); direct(ui, strip, page); return; }
  if (!Object.hasOwn(pages, page) || (page === 'reader' && !positions.has(view.doc)) ||
      (page === 'overlay' && !Object.hasOwn(dossier.overlays, view.name))) return go('desk');
  const heading = el('h2', { tabIndex: -1 }, pageTitle(view));
  const body = el('div', { className: 'body' }, pages[page](ui, view));
  panel.append(el('header', { className: 'panel-head' },
    button(ico('back'), back, 'icon', { 'aria-label': 'Trở lại' }), heading,
    page !== 'focus' && button(ico('close'), () => go('desk'), 'icon', { 'aria-label': 'Đóng bảng' })), body);
  if (page === 'focus') {
    const scene = current(state).scene ?? ['wharf','boat-deck','generator','lamp-door','boot-print'][state.done];
    app.style.setProperty('--scene', `url("${image(`g1-photo-${scene}`)}")`);
  }
  updateTimers(store);
  direct(ui, strip, page);
  body.scrollTop = keep?.scroll ?? view.scroll ?? 0;
  const point = keep ? keep.point : view.scroll == null ? view.point : null;
  const region = [...panel.querySelectorAll('[data-point]')].find(node => node.dataset.point === point);
  const target = region ?? panel.querySelectorAll('button, input, select')[keep?.index] ??
    (view.search ? document.querySelector('#find') : null) ?? heading;
  if (!keep && region?.querySelector('details')) region.querySelector('details').open = true;
  target.focus({ preventScroll: true });
  region?.scrollIntoView({ block: 'nearest' });
}

document.querySelectorAll('[data-icon]').forEach(node => node.append(ico(node.dataset.icon)));
const blankTable = home.cloneNode(true);
document.querySelectorAll('button[data-page]').forEach(node => { node.onclick = () => go(node.dataset.page); });
goals.onclick = () => go('focus');
prefs.onChange(syncPreferences);
document.addEventListener('safety:change', syncPreferences);
document.addEventListener('pointerdown', resumeAudio);
document.addEventListener('keydown', resumeAudio);
syncSound();
draw();
board = createBoard({ store, openDoc, pair, toast });
if (!store.saved) toast('Không lưu được. Tiến độ chỉ giữ trong thẻ này.');
function resize() { refresh(); if (!store.state.intro) board.opening(); }
if (small.addEventListener) small.addEventListener('change', resize);
else small.addListener(resize);
document.addEventListener('keydown', event => {
  if (modal.open) return;
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault(); go('book', { search: true }); return;
  }
  if (event.key === 'Escape') return back();
  if (event.target.matches('input, textarea, select')) return;
  if (event.altKey && event.key.toLowerCase() === 'l') { event.preventDefault(); go('list'); return; }
  if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
  if (event.key.toLowerCase() === 'm') return toggleSound();
  if (event.key.toLowerCase() === 'h') {
    go('focus');
    const area = document.querySelector('#hints');
    if (area) { area.closest('details').open = true; area.focus(); }
  }
});
window.addEventListener('pagehide', () => board.flush());
document.addEventListener('visibilitychange', () => { if (document.hidden) board.flush(); });
function tick() {
  const { state } = store;
  if (document.hidden || document.querySelector('dialog[open]') || !state.intro || store.game.ended(state) || state.view.page === 'settings') return;
  store.send('tick', { value: 1 });
  updateTimers(store);
}
