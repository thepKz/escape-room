import { audio } from '../shared/audio.js';
import { asset } from '../shared/assets.js';
import { createNumberLock, createDialLock, createSwitchLock, ic, el, btn } from './locks.js';

const LOCKS = { number: createNumberLock, digits: createNumberLock, dial: createDialLock, switches: createSwitchLock };
const SOUNDS = ['success', 'fail', 'click', 'foghorn', 'creak'];

export class GameUI {
  constructor(engine, data, root) {
    this.e = engine;
    this.d = data;
    this.root = root;
    this.sel = null;
    this.dlg = null;
    this.t = {};
    this.ac = new AbortController();
    this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  start() {
    this.build();
    this.renderScene();
    this.refresh();
    this.setSnd();
    this.startStorm();
  }

  destroy() {
    Object.values(this.t).forEach(clearTimeout);
    if (this.dlg?.open) this.dlg.close();
    this.ac.abort();
    this.root.replaceChildren();
    this.root.classList.remove('g2');
  }

  after(name, fn, ms) {
    clearTimeout(this.t[name]);
    this.t[name] = setTimeout(fn, ms);
  }

  build() {
    const r = this.root;
    r.classList.add('g2');
    r.replaceChildren();

    const top = el('header', 'g2-top');
    const home = el('a', 'g2-btn g2-home');
    home.href = './index.html';
    home.setAttribute('aria-label', 'Về trang chính');
    home.innerHTML = ic.home;
    this.title = el('h1', 'g2-title');
    this.prog = el('span', 'g2-prog');
    this.snd = btn('g2-btn g2-snd', '', '', () => this.toggleSound());
    top.append(home, this.title, this.prog, this.snd);

    const wrap = el('main', 'g2-wrap');
    this.stage = el('div', 'g2-stage');
    this.view = el('div', 'g2-view');
    this.img = el('img', 'g2-bg');
    this.img.alt = '';
    this.img.draggable = false;
    this.spots = el('div', 'g2-spots');
    this.view.append(this.img, this.spots);

    this.say = el('div', 'g2-say');
    this.say.setAttribute('role', 'status');
    this.say.hidden = true;
    this.sayHead = el('span', 'g2-say-head');
    this.sayText = el('span', 'g2-say-text');
    this.say.append(this.sayHead, this.sayText);
    this.say.addEventListener('click', () => this.hideSay());

    this.stage.append(this.view, this.say);
    wrap.append(this.stage);

    const bar = el('footer', 'g2-bar');
    const row = el('div', 'g2-row');
    this.hintBtn = btn('g2-btn g2-hint', 'Gợi ý', `${ic.bulb}<span>Gợi ý</span>`, () => this.hint());
    this.selNote = el('span', 'g2-selnote');
    this.selNote.setAttribute('role', 'status');
    row.append(this.hintBtn, this.selNote);
    this.inv = el('div', 'g2-inv');
    this.inv.setAttribute('role', 'toolbar');
    this.inv.setAttribute('aria-label', 'Túi đồ');
    bar.append(row, this.inv);

    r.append(top, wrap, bar);

    // Nhấn giữ nền 600ms: làm nổi hotspot 2s
    const stop = () => clearTimeout(this.t.press);
    this.view.addEventListener('pointerdown', (ev) => {
      if (ev.target.closest('button')) return;
      this.after('press', () => {
        this.stage.classList.add('reveal');
        this.after('reveal', () => this.stage.classList.remove('reveal'), 2000);
      }, 600);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => this.view.addEventListener(n, stop));
    this.view.addEventListener('contextmenu', (ev) => ev.preventDefault());

    r.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !this.say.hidden) this.hideSay(); }, { signal: this.ac.signal });
  }

  renderScene() {
    const id = this.e.state.scene;
    const sc = this.d.scenes[id];
    this.img.src = sc.image;
    this.title.textContent = sc.name;
    this.stage.dataset.scene = id;
    const list = (sc.hotspots || [])
      .map((hid) => [hid, this.d.hotspots[hid]])
      .filter(([, h]) => h)
      .sort((a, b) => Math.round(a[1].rect.y / 10) - Math.round(b[1].rect.y / 10) || a[1].rect.x - b[1].rect.x);
    this.spots.replaceChildren(...list.map(([hid, h]) => {
      const b = el('button', 'g2-spot');
      b.type = 'button';
      b.setAttribute('aria-label', h.label);
      b.dataset.id = hid;
      Object.assign(b.style, { left: `${h.rect.x}%`, top: `${h.rect.y}%`, width: `${h.rect.w}%`, height: `${h.rect.h}%` });
      b.addEventListener('click', () => this.onSpot(hid));
      return b;
    }));
  }

  setScene(animate) {
    clearTimeout(this.t.fade);
    if (!animate || this.reduce) { this.renderScene(); this.view.classList.remove('out'); return; }
    this.view.classList.add('out');
    this.after('fade', () => { this.renderScene(); this.view.classList.remove('out'); }, 300);
  }

  renderInv() {
    const st = this.e.state;
    if (this.sel && !st.inventory.includes(this.sel)) this.sel = null;
    const focused = document.activeElement?.closest?.('.g2-item')?.dataset.id;
    const nodes = st.inventory.map((id) => this.itemBtn(id));
    if (!nodes.length) nodes.push(el('span', 'g2-empty', 'Túi trống'));
    this.inv.replaceChildren(...nodes);
    if (focused) this.inv.querySelector(`.g2-item[data-id="${CSS.escape(focused)}"]`)?.focus();
    const it = this.sel && this.d.items[this.sel];
    this.selNote.textContent = this.sel ? `Đã chọn ${it?.name ?? this.sel}. Chạm điểm hoặc vật khác.` : '';
  }

  itemBtn(id) {
    const it = this.d.items[id] || { name: id, desc: '' };
    const b = el('button', 'g2-item');
    b.type = 'button';
    b.dataset.id = id;
    b.setAttribute('aria-pressed', String(this.sel === id));
    b.innerHTML = ic.item;
    const pic = new Image();
    pic.alt = ''; pic.className = 'g2-item-pic'; pic.decoding = 'async';
    pic.onload = () => { b.querySelector('svg')?.remove(); b.prepend(pic); };
    pic.src = asset('img/item-' + id + '.webp');
    b.append(el('span', 'g2-item-name', it.name));
    let fired = false;
    const stop = () => clearTimeout(this.t.long);
    b.addEventListener('pointerdown', () => {
      fired = false;
      this.after('long', () => { fired = true; this.showSay(it.desc || '', it.name); }, 500);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => b.addEventListener(n, stop));
    b.addEventListener('contextmenu', (ev) => ev.preventDefault());
    b.addEventListener('click', () => {
      if (fired) { fired = false; return; }
      this.onItem(id);
    });
    return b;
  }

  onItem(id) {
    if (!this.sel) this.sel = id;
    else if (this.sel === id) this.sel = null;
    else {
      const a = this.sel;
      this.sel = null;
      this.act({ type: 'combine', a, b: id });
      return;
    }
    this.renderInv();
  }

  onSpot(hotspot) {
    if (this.sel) {
      const item = this.sel;
      this.sel = null;
      this.act({ type: 'use', item, hotspot });
    } else this.act({ type: 'tap', hotspot });
  }

  hint() {
    // ponytail: dùng engine._ok vì engine chưa có API công khai; thêm engine.nextGoal() khi cần.
    const g = (this.d.goals || []).find((x) => !this.e._ok(x.done));
    if (!g) { this.showSay('Đã xong mọi mục tiêu.'); return; }
    this.act({ type: 'hint', goal: g.id });
  }

  act(event) {
    const fx = this.e.dispatch(event);
    this.handle(fx);
    this.refresh();
    return fx;
  }

  refresh() {
    const p = this.e.progress();
    this.prog.textContent = `${p.done}/${p.total}`;
    this.prog.setAttribute('aria-label', `Mục tiêu ${p.done} trên ${p.total}`);
    this.renderInv();
  }

  handle(fx) {
    for (const f of fx) {
      switch (f.kind) {
        case 'giveItem': audio.tone(880, 0.1, 'triangle'); break;
        case 'say': this.showSay(f.text); break;
        case 'openLock': this.openLock(f.lock); break;
        case 'zoom': this.openZoom(f.target); break;
        case 'win': this.openWin(); break;
        case 'gotoScene': this.setScene(true); break;
        case 'sound': this.playSound(f.name); break;
        case 'locked': this.rumble(); break;
        case 'lockResult': if (f.ok) audio.success(); else audio.fail(); break;
        case 'hint': {
          const n = this.e.state.hints[f.goal] ?? 0;
          this.showSay(f.text, `Gợi ý bậc ${f.level + 1} (đã dùng ${n}/3)`);
          break;
        }
        default:
      }
    }
  }

  playSound(name) {
    if (SOUNDS.includes(name)) audio[name]();
    else audio.tone(name === 'valve' ? 220 : 520, 0.15, name === 'valve' ? 'square' : 'sine');
  }

  rumble() {
    audio.tone(140, 0.12, 'square', 0.06);
    this.stage.classList.remove('rumble');
    void this.stage.offsetWidth;
    this.stage.classList.add('rumble');
    this.after('rumble', () => this.stage.classList.remove('rumble'), 400);
  }

  showSay(text, head) {
    this.sayHead.textContent = head || '';
    this.sayHead.hidden = !head;
    this.sayText.textContent = text;
    this.say.hidden = false;
    this.after('say', () => this.hideSay(), 5000);
  }

  hideSay() {
    clearTimeout(this.t.say);
    this.say.hidden = true;
    this.sayHead.textContent = '';
    this.sayText.textContent = '';
  }

  async toggleSound() {
    await audio.setOn(!audio.on);
    this.setSnd();
    if (audio.on) audio.click();
  }

  setSnd() {
    this.snd.innerHTML = audio.on ? ic.sound : ic.mute;
    this.snd.setAttribute('aria-label', audio.on ? 'Tắt âm thanh' : 'Bật âm thanh');
    this.snd.setAttribute('aria-pressed', String(audio.on));
  }

  // Hộp thoại
  openDlg(d) {
    if (this.dlg?.open) this.dlg.close();
    this.dlg = d;
    this.root.append(d);
    d.addEventListener('close', () => { d.remove(); if (this.dlg === d) this.dlg = null; });
    d.addEventListener('click', (ev) => { if (ev.target === d && !d.classList.contains('g2-win')) d.close(); });
    d.showModal();
  }

  mkDlg(cls, title) {
    const d = el('dialog', `g2-modal ${cls}`);
    d.setAttribute('aria-label', title);
    const head = el('div', 'g2-mhead');
    head.append(el('h2', 'g2-mtitle', title), btn('g2-btn g2-mclose', 'Đóng', ic.close, () => d.close()));
    const body = el('div', 'g2-mbody');
    d.append(head, body);
    return { d, body, head };
  }

  openLock(id) {
    const lock = this.d.locks?.[id];
    const make = lock && LOCKS[lock.kind];
    if (!make) return;
    const { answer, onOpen, kind, label, prompt, mechanism, ...opts } = lock;
    const { d, body } = this.mkDlg('g2-lockdlg', label || 'Ổ khoá');
    if (make === createNumberLock) opts.digits = answer != null ? String(answer).length : 3;
    const h = make({
      ...opts,
      onSubmit: (value) => {
        const fx = this.act({ type: 'submitLock', lock: id, value });
        const ok = fx.some((f) => f.kind === 'lockResult' && f.ok);
        if (ok && d.open) d.close();
        return ok;
      },
    });
    if (prompt) body.prepend(el('p', 'g2-lockprompt', prompt));
    body.append(h.el);
    this.openDlg(d);
  }

  openZoom(target) {
    const { d, body } = this.mkDlg('g2-zoom', 'Cận cảnh');
    const img = el('img', 'g2-zoom-img');
    img.src = asset(`img/${target}.jpg`);
    img.alt = 'Cận cảnh';
    img.addEventListener('click', () => d.close());
    body.append(img);
    this.openDlg(d);
  }

  endingText() {
    const ends = this.d.endings || {};
    const k = Object.keys(ends).find((x) => this.e.state.flags['ending:' + x]);
    return k ? ends[k].text : '';
  }

  // Áp lực bão mềm: đồng hồ chơi (chỉ tính khi tab hiện), đổi pha thì hiện dòng báo, không bao giờ thua cứng.
  startStorm() {
    const ph = this.d.pressure?.phases || [];
    if (!ph.length) return;
    const KEY = 'game2:playsec';
    let sec = Number(localStorage.getItem(KEY) || 0), cur = -1;
    const tick = () => {
      if (document.hidden) return;
      sec += 1; localStorage.setItem(KEY, String(sec));
      const m = sec / 60;
      let i = ph.findLastIndex((p) => p.minute <= m);
      if (i !== cur && i >= 0) { cur = i; this.stage.dataset.storm = String(i); if (sec > 5) this.showSay(ph[i].cue, ph[i].name); }
    };
    this.stormTimer = setInterval(tick, 1000);
    tick();
  }

  openWin() {
    const { d, body, head } = this.mkDlg('g2-win', 'Thoát khỏi Phòng Đèn');
    head.querySelector('.g2-mclose').remove();
    d.addEventListener('cancel', (ev) => ev.preventDefault());
    body.append(
      el('p', 'g2-wintext', this.endingText() || 'Bão đã tan. Ngọn đèn lại sáng trên biển.'),
      btn('btn primary g2-replay', 'Chơi lại', `${ic.replay}<span>Chơi lại</span>`, () => {
        this.e.reset();
        localStorage.removeItem('game2:playsec');
        this.sel = null;
        this.hideSay();
        d.close();
        this.setScene(false);
        this.refresh();
      }),
    );
    this.openDlg(d);
  }
}
