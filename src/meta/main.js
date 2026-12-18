import '../shared/density.js';
import { prefs } from '../shared/prefs.js';
import { mission, feedback } from '../shared/mission.js';
import { mountSafety } from '../shared/safety.js';
import { icons } from '../shared/icons.js';
import { load, save } from '../shared/storage.js';
import { crossref, readGames } from '../shared/crossref.js';
import { boardView, moon } from './board.js';
import { stageStatus, submit } from './puzzles.js';
import { journalKey, sessionKey, mergeSession, restoreSession } from './archive.js';
import { bindPuzzle, workbench } from './workbench.js';
import { journal } from './journal.js';
import { bindReader } from './reader.js';

const desk = document.querySelector('#desk');
const help = mission();
desk.before(help.strip);
const warning = document.querySelector('#warning');
const quiet = document.querySelector('#quiet');
let session = restoreSession(load(sessionKey, null));
let displayed = session;
let timerOrigin = null;
let refreshJournal = null;
let revision = 0;

document.querySelector('.journal').insertAdjacentHTML('afterbegin', icons.note);
quiet.insertAdjacentHTML('afterbegin', moon);
quiet.setAttribute('aria-pressed', String(prefs.get().quiet));
quiet.onclick = () => prefs.set({ quiet: !prefs.get().quiet });
prefs.onChange(options => quiet.setAttribute('aria-pressed', String(options.quiet)));
mountSafety();
document.querySelector('.top').append(document.querySelector('#safety-root'));
bindReader(desk);

function persist(stored = load(sessionKey, null)) {
  session = mergeSession(session, stored);
  if (timerOrigin !== null) timerOrigin = Math.min(timerOrigin, performance.now() - session.seconds * 1000);
  const expected = JSON.stringify(session);
  if (JSON.stringify(stored) !== expected) save(sessionKey, session);
  warning.hidden = JSON.stringify(load(sessionKey, null)) === expected;
  warning.textContent = warning.hidden ? '' : 'Chưa lưu vào máy.';
}

function startTimer() {
  timerOrigin = performance.now() - session.seconds * 1000;
}

function stopTimer() {
  if (timerOrigin === null) return;
  session.seconds = Math.max(session.seconds, Math.floor((performance.now() - timerOrigin) / 1000));
  timerOrigin = null;
  persist();
}

function mountPuzzle(board, stage) {
  desk.innerHTML = workbench(board, stage);
  const form = desk.querySelector('#puzzle');
  if (!form) return;
  if (!document.hidden) startTimer();
  bindPuzzle(form, stage, () => {
    if (session.hints.includes(stage.id)) return;
    session.hints.push(stage.id);
    persist();
  }, answer => {
    const next = submit(crossref(readGames()), session, stage.id, answer);
    if (next === session) { feedback('Thử lại', false); return false; }
    feedback('Đã mở ngăn');
    session = next;
    if (timerOrigin === null) persist();
    render();
    return true;
  });
}

async function render() {
  stopTimer();
  desk.querySelector('.reader[open]')?.close();
  displayed = session;
  refreshJournal = null;
  const current = ++revision;
  const route = location.hash.slice(1);
  const board = crossref(readGames());
  const status = stageStatus(board, session);
  const stage = status.find(entry => entry.id === route);
  const finale = ['ket', 'bao-cao'].includes(route) && status.every(entry => entry.solved);
  const home = !stage && !finale && route !== 'nhat-ky';
  document.body.dataset.view = home ? 'board' : finale ? 'finale' : 'work';
  const next = status.find(entry => !entry.solved);
  const active = stage || next;
  const unlocked = active?.open && !active.solved;
  const tasks = { A: 'hai mốc giờ', B: 'ô trên bản đồ', C: 'người ký hai lần' };
  const game = board.games.find(entry => !entry.finished && entry.done) ?? board.games.find(entry => !entry.finished);
  const assignments = {
    A:'Bạn so hai giờ chuông rồi tìm số phút cần lùi trên bảng chữ nhé.',
    B:'Bạn tìm ô trùng cả hàng, cột và nhịp chớp nhé.',
    C:'Bạn ghép mỗi người với một vật và một giờ rồi tìm tên bị đếm hai lần nhé.',
  };
  const nextTarget = () => {
    if (!stage) return desk.querySelector(unlocked ? `[href="#${active.id}"]` : `.games [href="./game${game?.game ?? 1}.html"]`);
    if (!unlocked) return desk.querySelector('[data-read]');
    return desk.querySelector({ A:'.ticks', B:'.chart', C:'.bench [data-read]' }[stage.id]);
  };
  help.update({
    goal: (home || stage) && active && !active.solved ? (unlocked ? tasks[active.id] : 'dấu vết chung') : '',
    task:stage ? (unlocked ? assignments[stage.id] : 'Bạn xem mình còn thiếu dấu nào để mở ngăn nhé.') :
      unlocked ? `Bạn mở ngăn ${active.id} để so những gì đã tìm thấy nhé.` : 'Bạn tìm cùng một dấu vết trong hai trò rồi quay lại đây nhé.',
    hint: unlocked ? active.hint : stage ? active?.missing[0] : `Thử ${game?.name ?? 'Hồ Sơ Lam Đảo'} trước. ${active?.missing[0] ?? ''}`,
    target:nextTarget,
  });
  if (home) desk.innerHTML = boardView(board, status, session);
  else if (stage) mountPuzzle(board, stage);
  else if (route === 'nhat-ky') refreshJournal = journal(desk);
  else {
    desk.textContent = 'Đang mở hồ sơ…';
    try {
      const { report, ending } = await import('./finale.js');
      if (current !== revision) return;
      if (route === 'bao-cao' && session.ending) report(desk, board, session);
      else ending(desk, choice => {
        session.ending = choice;
        session.endingTurn++;
        persist();
        if (route === 'bao-cao') render();
        else location.hash = 'bao-cao';
      });
    } catch {
      desk.innerHTML = '<p>Không mở được đoạn kết. Hãy tải lại trang khi có kết nối.</p><a href="#bang">Hồ sơ chung</a>';
      return;
    }
  }
  if (home && active) nextTarget()?.classList.add('next-lead');
  const heading = desk.querySelector('h1');
  document.title = `${heading.textContent} / Mật Thất Lam`;
  if (current > 1) {
    window.scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  }
}

window.addEventListener('hashchange', render);
window.addEventListener('pagehide', stopTimer);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopTimer();
  else if (desk.querySelector('#puzzle')) startTimer();
});
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  const stored = load(sessionKey, null);
  if (stored) persist(stored);
  else if (warning.hidden) session = restoreSession(null);
  if (refreshJournal) refreshJournal();
  else render();
});
window.addEventListener('storage', event => {
  if (event.storageArea && event.storageArea !== localStorage) return;
  if (event.key === null || event.key === `matthat-lam:${journalKey}`) refreshJournal?.();
  if (event.key === null || event.key === `matthat-lam:${sessionKey}`) {
    const stored = load(sessionKey, null);
    if (event.key === null || event.newValue === null) {
      timerOrigin = null;
      session = restoreSession(stored);
      warning.hidden = true;
    } else {
      if (!stored) return;
      try { session = mergeSession(session, JSON.parse(event.newValue)); }
      catch { return; }
      persist(stored);
    }
    const changed = displayed.solved !== session.solved || displayed.ending !== session.ending;
    const reportChanged = location.hash === '#bao-cao' &&
      (displayed.seconds !== session.seconds || displayed.hints.length !== session.hints.length);
    if (!refreshJournal && (changed || reportChanged || event.newValue === null)) render();
  } else if (!refreshJournal && /^matthat-lam:game[1-5]:(state|progress)$/.test(event.key)) {
    render();
  }
});
render();
