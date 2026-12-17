import { prefs } from '../shared/prefs.js';
import { mountSafety } from '../shared/safety.js';
import { icons } from '../shared/icons.js';
import { load, save } from '../shared/storage.js';
import { crossref, readGames } from '../shared/crossref.js';
import { boardView, moon } from './board.js';
import { stageStatus, submit } from './puzzles.js';
import { sessionKey, restoreSession } from './archive.js';
import { bindPuzzle, workbench } from './workbench.js';
import { journal } from './journal.js';

const desk = document.querySelector('#desk');
const warning = document.querySelector('#warning');
const quiet = document.querySelector('#quiet');
let session = restoreSession(load(sessionKey, null));
let started = null;
let revision = 0;

document.querySelector('.home').insertAdjacentHTML('afterbegin', icons.back);
document.querySelector('.journal').insertAdjacentHTML('afterbegin', icons.note);
quiet.insertAdjacentHTML('afterbegin', moon);
quiet.setAttribute('aria-pressed', String(prefs.get().quiet));
quiet.onclick = () => prefs.set({ quiet: !prefs.get().quiet });
prefs.onChange(options => quiet.setAttribute('aria-pressed', String(options.quiet)));
mountSafety();
document.querySelector('.top').append(document.querySelector('#safety-root'));

function persist() {
  save(sessionKey, session);
  warning.hidden = JSON.stringify(load(sessionKey, null)) === JSON.stringify(session);
  warning.textContent = warning.hidden ? '' : 'Trình duyệt không lưu được. Tiến độ mới chỉ có trong thẻ này.';
}

function stopTimer() {
  if (started === null) return;
  session.seconds += Math.floor((performance.now() - started) / 1000);
  started = null;
  persist();
}

function mountPuzzle(board, stage) {
  desk.innerHTML = workbench(board, stage, session);
  const form = desk.querySelector('#puzzle');
  if (!form) return;
  if (!document.hidden) started = performance.now();
  bindPuzzle(form, stage, () => {
    session.hints.push(stage.id);
    persist();
  }, answer => {
    const next = submit(crossref(readGames()), session, stage.id, answer);
    if (next === session) return false;
    session = next;
    render();
    return true;
  });
}

async function render() {
  stopTimer();
  const current = ++revision;
  const route = location.hash.slice(1);
  const board = crossref(readGames());
  const status = stageStatus(board, session);
  const stage = status.find(entry => entry.id === route);
  const finale = ['ket', 'bao-cao'].includes(route) && status.every(entry => entry.solved);
  const home = !stage && !finale && route !== 'nhat-ky';
  document.body.dataset.view = home ? 'board' : finale ? 'finale' : 'work';
  if (home) desk.innerHTML = boardView(board, status, session);
  else if (stage) mountPuzzle(board, stage);
  else if (route === 'nhat-ky') journal(desk);
  else {
    desk.textContent = 'Đang mở hồ sơ…';
    try {
      const { report, ending } = await import('./finale.js');
      if (current !== revision) return;
      if (route === 'bao-cao' && session.ending) report(desk, board, session);
      else ending(desk, choice => {
        session.ending = choice;
        persist();
        if (route === 'bao-cao') render();
        else location.hash = 'bao-cao';
      });
    } catch {
      desk.innerHTML = '<p>Không mở được đoạn kết. Hãy tải lại trang khi có kết nối.</p><a href="#bang">Hồ sơ chung</a>';
      return;
    }
  }
  const heading = desk.querySelector('h1');
  document.title = `${heading.textContent} · Mật Thất Lam`;
  if (current > 1) {
    window.scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  }
}

window.addEventListener('hashchange', render);
window.addEventListener('pagehide', stopTimer);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopTimer();
  else if (desk.querySelector('#puzzle')) started = performance.now();
});
window.addEventListener('pageshow', event => { if (event.persisted) render(); });
window.addEventListener('storage', event => {
  if (event.key === null || /^matthat-lam:game[1-5]:(state|progress)$/.test(event.key)) {
    if (event.key === null) session = restoreSession(null);
    if (location.hash !== '#nhat-ky') render();
  }
});
render();
