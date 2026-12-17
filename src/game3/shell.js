import { audio } from '../shared/audio.js';
import { icons } from '../shared/icons.js';
import { load, save } from '../shared/storage.js';

const KEY = 'game3:state';
const MAX_HINTS = 3;

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

export class Shell {
  constructor(root, puzzles) {
    this.root = root;
    this.puzzles = puzzles;
    this.byId = new Map(puzzles.map((p) => [p.id, p]));
    const s = load(KEY, {});
    this.s = {
      solved: (Array.isArray(s.solved) ? s.solved : []).filter((id) => this.byId.has(id)),
      hints: s.hints && typeof s.hints === 'object' ? s.hints : {},
      log: (Array.isArray(s.log) ? s.log : []).filter((x) => typeof x === 'string'),
      current: this.byId.has(s.current) ? s.current : null,
    };
    this.handle = null;
    this.bgIdx = 0;
    this.mq = matchMedia('(min-width: 900px)');
    this.build();
    this.persist();
    this.updateProg();
    this.renderLog();
    this.updateSnd();
    const cur = this.s.current && !this.isLocked(this.byId.get(this.s.current)) ? this.s.current : null;
    const first = cur || (this.puzzles.find((p) => !this.isLocked(p) && !this.isDone(p.id)) || this.puzzles[0]).id;
    this.select(first);
    if (this.allDone()) this.showFinale();
  }

  isDone(id) { return this.s.solved.includes(id); }
  isLocked(p) { return !(p.requires || []).every((id) => this.isDone(id)); }
  allDone() { return this.puzzles.every((p) => this.isDone(p.id)); }
  persist() {
    save(KEY, this.s);
    save('game3:progress', { done: this.s.solved.length, total: this.puzzles.length });
  }

  build() {
    this.root.innerHTML = `
<div class="g3">
  <div class="g3-bg" aria-hidden="true"><i></i><i></i></div>
  <header class="g3-top" data-r="top">
    <a class="btn ghost g3-home" href="index.html" aria-label="Về trang chủ">${icons.back}<span>Trang chủ</span></a>
    <div class="g3-brand"><strong>Tín Hiệu Cuối</strong><span class="g3-prog" data-r="prog"></span></div>
    <button class="btn ghost g3-snd" type="button" data-r="snd" aria-pressed="false"></button>
  </header>
  <div class="g3-main" data-r="main">
    <section class="g3-stage" aria-labelledby="g3-title">
      <div class="g3-head"><h1 id="g3-title" data-r="title"></h1><p data-r="brief"></p></div>
      <div class="g3-frame" data-r="frame"></div>
      <div class="g3-foot">
        <div class="g3-bar">
          <button class="btn" type="button" data-r="hintBtn"></button>
          <button class="btn primary" type="button" data-r="next" hidden>Trạm tiếp theo</button>
        </div>
        <p class="g3-status" data-r="status" role="status" aria-live="polite"></p>
        <ol class="g3-hints" data-r="hints" aria-live="polite"></ol>
      </div>
    </section>
    <div class="g3-scrim" data-r="scrim" hidden></div>
    <aside class="g3-drawer" data-r="drawer" aria-label="Các trạm và nhật ký">
      <button class="g3-handle" type="button" data-r="handle" aria-expanded="false" aria-controls="g3-side">${icons.list}<span>Các trạm</span></button>
      <div class="g3-side" id="g3-side" data-r="side">
        <h2>Các trạm</h2>
        <ul class="g3-nav" data-r="nav"></ul>
        <h2>Nhật ký tín hiệu</h2>
        <ol class="g3-log" data-r="log"></ol>
      </div>
    </aside>
  </div>
  <div class="g3-end" data-r="end" role="dialog" aria-modal="true" aria-labelledby="g3-end-t" hidden>
    <div class="g3-end-in">
      <h2 id="g3-end-t">Tín hiệu cuối đã phát đi</h2>
      <p>Mọi trạm đã thông. Đất liền nghe thấy bạn.</p>
      <ol class="g3-log" data-r="endLog"></ol>
      <div class="g3-end-actions">
        <button class="btn primary" type="button" data-r="replay">Chơi lại</button>
        <a class="btn ghost" href="index.html">Trang chủ</a>
      </div>
    </div>
  </div>
</div>`;
    this.r = {};
    this.root.querySelectorAll('[data-r]').forEach((n) => { this.r[n.dataset.r] = n; });
    this.r.bg = [...this.root.querySelectorAll('.g3-bg i')];

    this.r.snd.addEventListener('click', async () => { await audio.setOn(!audio.on); this.updateSnd(); });
    this.r.hintBtn.addEventListener('click', () => this.hint(this.s.current));
    this.r.next.addEventListener('click', () => {
      const n = this.puzzles.find((q) => !this.isDone(q.id) && !this.isLocked(q));
      if (n) this.select(n.id);
    });
    this.r.replay.addEventListener('click', () => this.restart());
    this.r.scrim.addEventListener('click', () => this.setDrawer(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.r.drawer.classList.contains('open')) { this.setDrawer(false); this.r.handle.focus(); }
    });
    this.mq.addEventListener('change', () => {
      this.r.drawer.classList.remove('open');
      this.r.drawer.style.transform = '';
      this.setDrawer(false);
    });
    this.initDrawer();
    this.setDrawer(false);
  }

  initDrawer() {
    const { drawer: d, handle: h } = this.r;
    let pid = null, y0 = 0, off0 = 0, cur = 0, closedY = 0, moved = false;
    h.addEventListener('pointerdown', (e) => {
      if (this.mq.matches) return;
      pid = e.pointerId; h.setPointerCapture(pid);
      y0 = e.clientY; moved = false;
      closedY = d.offsetHeight - h.offsetHeight;
      off0 = d.classList.contains('open') ? 0 : closedY;
      cur = off0;
    });
    h.addEventListener('pointermove', (e) => {
      if (e.pointerId !== pid) return;
      const dy = e.clientY - y0;
      if (!moved && Math.abs(dy) > 6) { moved = true; d.classList.add('drag'); }
      if (moved) { cur = Math.min(closedY, Math.max(0, off0 + dy)); d.style.transform = `translateY(${cur}px)`; }
    });
    const end = (e) => {
      if (e.pointerId !== pid) return;
      pid = null;
      d.classList.remove('drag');
      d.style.transform = '';
      if (moved) this.setDrawer(cur < closedY / 2);
      else this.setDrawer(!d.classList.contains('open'));
    };
    h.addEventListener('pointerup', end);
    h.addEventListener('pointercancel', end);
    h.addEventListener('click', (e) => { if (e.detail === 0) this.setDrawer(!d.classList.contains('open')); });
  }

  setDrawer(open) {
    if (this.mq.matches) open = false;
    this.r.drawer.classList.toggle('open', open);
    this.r.handle.setAttribute('aria-expanded', String(open));
    this.r.scrim.hidden = !open;
    this.r.side.inert = !this.mq.matches && !open;
  }

  updateSnd() {
    const on = audio.on;
    this.r.snd.innerHTML = `${on ? icons.sound : icons.mute}<span>${on ? 'Âm thanh bật' : 'Âm thanh tắt'}</span>`;
    this.r.snd.setAttribute('aria-pressed', String(on));
    this.r.snd.setAttribute('aria-label', on ? 'Tắt âm thanh' : 'Bật âm thanh');
  }

  updateProg() {
    this.r.prog.textContent = `Tín hiệu ${this.s.solved.length}/${this.puzzles.length}`;
  }

  setBg(src) {
    this.bgIdx ^= 1;
    const on = this.r.bg[this.bgIdx], off = this.r.bg[this.bgIdx ^ 1];
    on.style.backgroundImage = src ? `url("${src}")` : '';
    on.classList.add('on');
    off.classList.remove('on');
  }

  unmount() {
    try { this.handle && this.handle.destroy && this.handle.destroy(); } catch { /* câu đố tự dọn */ }
    this.handle = null;
    this.r.frame.replaceChildren();
  }

  select(id) {
    const p = this.byId.get(id);
    if (!p || this.isLocked(p)) return;
    this.unmount();
    this.s.current = id;
    this.persist();
    this.setBg(p.room);
    this.r.title.textContent = p.title;
    this.r.brief.textContent = p.brief || '';
    this.renderNav();
    this.renderHints();
    this.renderSolvedBar();
    this.setDrawer(false);
    const ctx = { solve: (t) => this.solve(id, t), hint: () => this.hint(id), audio };
    const h = p.mount(this.r.frame, ctx) || {};
    if (h.el && !this.r.frame.contains(h.el)) this.r.frame.append(h.el);
    this.handle = h;
    this.r.frame.scrollTop = 0;
  }

  renderNav() {
    const ul = this.r.nav;
    ul.replaceChildren();
    for (const p of this.puzzles) {
      const locked = this.isLocked(p), done = this.isDone(p.id);
      const li = el('li');
      const b = el('button', 'g3-st');
      b.type = 'button';
      b.disabled = locked;
      if (done) b.classList.add('done');
      if (locked) b.classList.add('locked');
      if (p.id === this.s.current) { b.classList.add('on'); b.setAttribute('aria-current', 'true'); }
      const need = (p.requires || []).filter((r) => !this.isDone(r)).map((r) => (this.byId.get(r) || {}).title || r).join(', ');
      b.append(el('span', 'g3-st-name', p.title));
      b.append(el('span', 'g3-st-sub', locked ? `Khoá. Cần xong: ${need}` : done ? 'Đã thu tín hiệu' : 'Sẵn sàng'));
      if (done) { const c = el('span', 'g3-st-ok'); c.innerHTML = icons.check; b.append(c); }
      b.addEventListener('click', () => { audio.click(); this.select(p.id); });
      li.append(b);
      ul.append(li);
    }
  }

  fillLog(ol) {
    ol.replaceChildren();
    if (!this.s.log.length) { ol.append(el('li', 'empty', 'Chưa thu được tín hiệu nào.')); return; }
    this.s.log.forEach((t, i) => {
      const li = el('li');
      li.append(el('span', 'g3-log-n', String(i + 1).padStart(2, '0')), el('span', null, t));
      ol.append(li);
    });
  }
  renderLog() { this.fillLog(this.r.log); }

  hint(id) {
    const p = this.byId.get(id);
    if (!p) return '';
    const list = (p.hints || []).slice(0, MAX_HINTS);
    const used = Math.min(this.s.hints[id] | 0, list.length);
    if (used < list.length) {
      this.s.hints[id] = used + 1;
      this.persist();
      audio.tone(880, 0.08, 'sine', 0.1);
      if (id === this.s.current) this.renderHints();
      return list[used];
    }
    return list[used - 1] || '';
  }

  renderHints() {
    const p = this.byId.get(this.s.current);
    if (!p) return;
    const list = (p.hints || []).slice(0, MAX_HINTS);
    const used = Math.min(this.s.hints[p.id] | 0, list.length);
    const out = used >= list.length;
    this.r.hintBtn.disabled = out;
    this.r.hintBtn.innerHTML = `${icons.bulb}<span>${out ? 'Hết gợi ý' : 'Gợi ý'} (${used}/${list.length})</span>`;
    this.r.hints.replaceChildren(...list.slice(0, used).map((t) => el('li', null, t)));
  }

  renderSolvedBar() {
    const done = this.isDone(this.s.current);
    const next = this.puzzles.find((q) => !this.isDone(q.id) && !this.isLocked(q));
    this.r.status.textContent = done ? 'Đã thu tín hiệu. Đã ghi vào nhật ký.' : '';
    this.r.next.hidden = !(done && next);
  }

  solve(id, text) {
    const p = this.byId.get(id);
    if (!p || this.isDone(id)) return;
    this.s.solved.push(id);
    this.s.log.push(typeof text === 'string' && text ? text : p.signal || `Tín hiệu thu được từ trạm ${p.title}.`);
    this.persist();
    audio.success();
    this.updateProg();
    this.renderNav();
    this.renderLog();
    if (this.s.current === id) this.renderSolvedBar();
    if (this.allDone()) setTimeout(() => this.showFinale(), 1200);
  }

  setInert(on) { this.r.top.inert = on; this.r.main.inert = on; }

  showFinale() {
    this.fillLog(this.r.endLog);
    this.r.end.hidden = false;
    this.setInert(true);
    this.r.replay.focus();
  }

  restart() {
    this.unmount();
    this.s = { solved: [], hints: {}, log: [], current: null };
    this.persist();
    this.r.end.hidden = true;
    this.setInert(false);
    this.updateProg();
    this.renderLog();
    this.select(this.puzzles.find((p) => !this.isLocked(p)).id);
  }
}
