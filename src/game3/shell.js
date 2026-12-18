import { icons } from '../shared/icons.js';
import { audio } from '../shared/audio.js';
import { feedback as respond } from '../game2/feedback.js';
import { asset } from '../shared/assets.js';
import { prefs } from '../shared/prefs.js';
import { restore } from './session.js';
import { load, save } from '../shared/storage.js';
import { esc, mount, signed } from './controls.js';
import { player } from './audio-extra.js';
import { radioRoom } from './scares.js';
import { finale } from './finale.js';
import { tuner } from './puzzles/dial.js';
import { morseStrip } from './puzzles/morse.js';
import { circuit } from './puzzles/circuit.js';
import { wheels } from './puzzles/cipher.js';
import { splice } from './puzzles/splice.js';
import { clocks } from './puzzles/clocks.js';
import { discs } from './puzzles/discs.js';
import { frames } from './puzzles/frames.js';
import { mixer } from './puzzles/mix.js';
import { coastMachine } from './coast.js';
import { steps } from './steps.js';
import { mission } from '../game2/mission.js';
import { listening } from '../../data/game3/listening.js';
import { guides } from '../../data/game2/guide.js';

const knob = 'img/g3-item-knob.webp';
const morseKey = 'img/g3-item-morse-key.webp';
const tube = 'img/g3-item-tube.webp';
const headset = 'img/g3-item-headset.webp';
export const stations = {
  tune:   { create: tuner, name: 'Thu sóng', scene: 'img/g3-may-thu.jpg', icon: knob, label: 'Bắt sóng' },
  morse:  { create: morseStrip, name: 'Xung', scene: 'img/g3-desk-v1.webp', icon: morseKey, label: 'Kiểm tra' },
  patch:  { create: circuit, name: 'Dây', scene: 'img/g3-desk-v3.webp', icon: tube, label: 'Thử mạch' },
  wheel:  { create: wheels, name: 'Bánh mã', scene: 'img/g3-so-tay-ma.jpg', icon: knob, label: 'In bản tin' },
  tape:   { create: splice, name: 'Băng chính', scene: 'img/g3-may-ghi-am.jpg', icon: headset, label: 'Ghép băng' },
  clocks: { create: clocks, name: 'So giờ', scene: 'img/g3-desk-v4.webp', icon: knob, label: 'Đóng dấu' },
  discs:  { create: discs, name: 'Đĩa', scene: 'img/g3-cua-so-bao.jpg', icon: knob, label: 'Ghi nhịp' },
  frames: { create: frames, name: 'Băng phụ', scene: 'img/g3-desk-v2.webp', icon: headset, label: 'Ghép khung' },
  mix:    { create: mixer, name: 'Trộn', scene: 'img/g3-bang-noi-mach.jpg', icon: headset, label: 'Nghe phần trắng' },
  spectrum: { create: coastMachine, name: 'Phổ đồ', scene: 'img/g3-may-thu.jpg', icon: knob, label: 'Bắt vệt' },
  filters: { create: coastMachine, name: 'Lọc nhiễu', scene: 'img/g3-bang-noi-mach.jpg', icon: tube, label: 'Lọc' },
  counters: { create: coastMachine, name: 'Đếm xung', scene: 'img/g3-desk-v3.webp', icon: knob, label: 'Chốt xung' },
  shuttle: { create: coastMachine, name: 'Đọc lùi', scene: 'img/g3-may-ghi-am.jpg', icon: headset, label: 'Nhận điện' },
  bearings: { create: coastMachine, name: 'Định hướng', scene: 'img/g3-desk-v2.webp', icon: knob, label: 'Định vị' },
  echo: { create: coastMachine, name: 'Đèn tay', scene: 'img/g3-cua-so-bao.jpg', icon: morseKey, label: 'Rửa phim' },
};

function stationButton({ id, type }, action, primary = false) {
  const { name, icon } = stations[type];
  const description = `${esc(id)} / ${name}`;
  return `<button class="station-link${primary ? ' primary' : ''}" data-action="${action}" data-id="${esc(id)}" aria-label="${description}" title="${description}">
    <img src="${asset(icon)}" alt="">${esc(id)}</button>`;
}

function stamp({ type, answer }) {
  switch (type) {
    case 'tune': return `Bờ ${answer.edges.join(' và ')} / Kim ${answer.dial} / ${answer.actual} kHz`;
    case 'morse': return `Cực ${answer.polarity} / ${answer.groups.join(' / ')}`;
    case 'patch': return Object.entries(answer).map(([from, to]) => from + to).join(' / ');
    case 'wheel': return `Liên ${answer.slip} / ${answer.steps.join(' / ')} / ${answer.plain}`;
    case 'tape': return `${answer.order.join(' ')} / ${answer.text}`;
    case 'clocks': return `Đỏ ${signed(answer.offset)} phút / ${answer.silence} / ${answer.call} / ${answer.curtain} / Cách ${answer.gap} phút`;
    case 'discs': return `Đồng ${answer.brass}, mica ${answer.mica} / Sáng ${answer.lit.join(', ')} / Nhịp ${answer.pulse.join(' / ')}`;
    case 'frames': return `${answer.frames.join(' ')} / Nền ${answer.noise.map(signed).join(' / ')}`;
    case 'mix': return `A ${signed(answer.A)} / B ${signed(answer.B)} / C ${signed(answer.C)}`;
    case 'spectrum': return `Hàng ${answer.path.join(' ')}`;
    case 'filters': return `Cuộn A–F: ${answer.levels.join(' ')}`;
    case 'counters': return `${answer.count} xung`;
    case 'shuttle': return `Ô ${answer.start} / ${answer.head ? 'dưới' : 'trên'} / lùi ${answer.stride}`;
    case 'bearings': return `${signed(answer.offset)} / đảo ${'ABC'[answer.reverse]} / (${answer.col}, ${answer.row})`;
    case 'echo': return `Ô ${answer.start} / trễ ${answer.delay} / ${answer.letters}`;
  }
}

const lock = '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="4" y="8" width="12" height="10" rx="2"/><path d="M6 8V6a4 4 0 018 0v2m-4 4v3"/></svg>';
const signal = '<svg width="34" height="28" viewBox="0 0 34 28" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 13v2m5-6v10m5-15v20m5-14v8m5-16v24m5-19v14m5-9v4"/></svg>';

export class Shell {
  constructor(root, data) {
    this.root = root;
    this.data = data;
    this.game = restore(data);
    this.track = player();
    root.innerHTML = `
      <header>
        <strong>${signal}${esc(data.title)}</strong>
        <button data-action="map" aria-label="Bản đồ trạm">${icons.list}<span></span></button>
        <button data-action="log" title="Nhật ký tín hiệu" aria-label="Nhật ký tín hiệu">${icons.note}</button>
        <button data-action="sound"></button>
      </header>
      <p id="volatile" role="status" hidden>Chỉ lưu trong lần mở này</p>
      <main tabindex="-1"></main>
      <dialog aria-labelledby="sheet-title"></dialog>`;
    this.main = root.querySelector('main');
    this.mission = mission(3, { help:false, delegatedHint:true });
    this.mission.querySelector('[data-next]').dataset.action = 'hint';
    this.main.before(this.mission);
    this.dialog = root.querySelector('dialog');
    this.controller = new AbortController();
    const options = { signal: this.controller.signal };
    this.radio = radioRoom(this, options.signal);
    document.addEventListener('safety:change', () => {
      this.stop();
      this.radio.sync();
      this.soundLabel();
      if (!document.querySelector('.sf-dlg[open]')) this.ambience();
    }, options);
    this.unsubscribe = prefs.onChange(() => { this.stop(); this.soundLabel(); this.ambience(); });
    root.addEventListener('click', event => this.action(event.target.closest('[data-action]')), options);
    this.dialog.onclick = event => { if (event.target === this.dialog) this.dialog.close(); };
    this.dialog.addEventListener('close', () => { this.radio.sync(); this.save(); }, options);
    const wake = () => {
      if (this.awake || document.hidden) return;
      this.awake = true;
      this.radio.sync();
      if (load('audio', {}).on && !prefs.get().quiet) this.sound(true);
    };
    window.addEventListener('pointerdown', wake, options);
    window.addEventListener('keydown', wake, options);
    this.soundLabel();
    this.show();
  }

  stop() {
    this.radio.stop();
    if (this.instrument) this.instrument.stop();
    else this.track.stop();
    this.main.querySelectorAll('.playing').forEach(node => node.classList.remove('playing'));
  }

  silence() {
    this.stop();
    this.awake = false;
    this.radio.sync();
    if (audio.on) {
      const preference = { on: true, vol: audio.vol };
      audio.hush();
      save('audio', preference);
    }
  }

  dispose() {
    this.silence();
    this.controller.abort();
    this.unsubscribe();
    this.instrument?.destroy();
    this.dialog.onclick = null;
    return this.track.dispose();
  }

  soundLabel() {
    const button = this.root.querySelector('[data-action="sound"]');
    button.innerHTML = audio.on ? icons.sound : icons.mute;
    button.setAttribute('aria-label', audio.on ? 'Tắt âm thanh' : 'Bật âm thanh');
    button.setAttribute('aria-pressed', audio.on);
  }

  sound(on) {
    if (on && prefs.get().quiet) prefs.set({ quiet:false });
    if (!on) this.stop();
    audio.setOn(on);
    if (on) this.ambience();
    this.soundLabel();
  }

  ambience() {
    if (!this.awake || document.hidden || !audio.on) return;
    if (prefs.get().quiet) return audio.ambience('quiet');
    const { current, ending } = this.game.state;
    if (current === 'ending') audio.ambience(ending === 'air' ? 'storm' : 'quiet');
    else if (current !== 'T1' || this.game.done('T1') || this.game.state.drafts.T1?.moved) audio.ambience('radio');
  }

  save() {
    this.root.querySelector('#volatile').hidden = this.game.persist();
  }

  select(id) {
    if (!this.game.visit(id)) return this.map(id);
    this.dialog.close();
    this.show();
    this.main.focus({ preventScroll: true });
  }

  show(copy = false) {
    this.instrument?.destroy();
    this.instrument = null;
    this.track.stop();
    const { state, index, done } = this.game;
    const { current } = state;
    const puzzle = index.get(current);
    const tape = this.game.extra(current) ? this.game.coast : this.data;
    this.root.querySelector('header strong').innerHTML = signal + esc(tape.title);
    const count = this.game.progress(tape);
    const progress = `${count.done}/${count.total}`;
    this.root.querySelector('[data-action="map"] span').textContent = progress;
    this.root.querySelector('[data-action="map"]').setAttribute('aria-label', `Bản đồ trạm, đã chốt ${progress}`);
    this.main.className = '';
    this.mission.hidden = true;
    if (puzzle) {
      this.room(stations[puzzle.type].scene);
      if (done(current) && !copy) this.receipt(puzzle);
      else this.play(puzzle, copy);
    } else {
      finale(this, current === 'ending');
    }
    this.save();
    this.ambience();
    window.scrollTo(0, 0);
  }

  room(file) {
    this.root.style.setProperty('--scene', `url("${new URL(asset(file), document.baseURI)}")`);
    this.radio.room(file);
  }

  play(puzzle, copy) {
    const { id, type, prompt, rules, title, input } = puzzle;
    const { state, results, done } = this.game;
    const { create, label } = stations[type];
    state.seenIntro = true;
    const clue = done('T4') && done('T5') && type === 'clocks' ? '<p>Hai chấm trắng trên băng chính trùng đường qua đá trên can luồng.</p>' : '';
    const onReverse = () => { if (!copy) this.radio.cue('tape:reversed', { direction: 'reverse' }); };
    const device = create({ type, input, results: results(), track: this.track, onReverse });
    this.mission.hidden = false;
    this.mission.update({ goal:listening[id][0], nextHint:puzzle.hints[0] });
    const compact = ['T1','T2','T4','T5','T6','T8'].includes(id);
    let detail = '';
    this.info = () => this.sheet(`Cách chơi / ${id}`, `
      ${compact ? '<button data-action="resetBoard">Đặt lại</button>' : ''}
      <p>${esc(prompt)}</p>${id === 'T5' ? '<button data-action="tape">Xem băng</button>' : ''}<details><summary>Xem quy tắc</summary>${device.reference}
      <p>${esc(rules)}</p>${clue}<p>${esc(detail)}</p></details>
      <details><summary>Giải nghĩa</summary>${guides[3].terms.map(term => `<p>${esc(term)}</p>`).join('')}</details>`);
    this.main.className = `station ${type}${this.game.extra(id) ? ' coast' : ''}`;
    this.main.innerHTML = `
      <div class="station-head"><h1 aria-live="polite" class="lead14"><span></span><small hidden></small></h1>
        <button data-look>Nhìn vào đâu</button>
        <button data-tape>Xem băng</button><button data-mode></button>
        <button data-action="info" aria-label="Cách chơi" aria-haspopup="dialog" title="Cách chơi">
          ?
        </button></div>
      <div id="pin"></div>
      <div class="target">${esc(device.clue ?? '')}</div>
      <div class="bench"></div>
      <div class="submit">
        <div role="status" id="feedback"></div>
        <div class="actions">
          ${copy ? `<button data-action="visit" data-id="${esc(id)}">Về bản gốc</button>` : ''}
          <button data-back>Bước trước</button>${compact || id === 'T9' ? '' : '<button data-action="resetBoard">Đặt lại</button>'}<button class="primary" data-stage>Bước tiếp</button>
          <button class="primary" data-action="submit">${esc(label)}</button>
        </div>
      </div>`;
    this.updatePin();
    const feedback = this.main.querySelector('#feedback');
    const report = (message, error = false, status = '') => {
      if (!error) detail = status;
      feedback.classList.toggle('error', error);
      this.main.querySelector('.lead14').hidden = error;
      feedback.textContent = message;
    };
    const refresh = steps(this.main, puzzle);
    const active = mount(this.main.querySelector('.bench'), device, {
      report, track: this.track, draft: state.drafts[id],
      change: draft => {
        refresh(draft);
        if (!copy && this.instrument === active) {
          state.drafts[id] = draft;
          this.save();
        }
      },
    });
    this.instrument = active;
    refresh(state.drafts[id] || device.initial);
    this.submit = () => {
      if (this.instrument !== active || state.current !== id) return;
      const candidate = active.read();
      const reason = copy ? active.check(puzzle, results()) : this.game.submit(id, candidate);
      if (reason) {
        respond('wrong');
        report(reason, true);
        feedback.scrollIntoView({ block: 'nearest' });
        return;
      }
      respond('ok');
      this.select(!copy && id === this.data.decision.after ? 'decision' : id);
      if (!copy && id === 'T2') this.radio.cue('morse:entered', { lastLetter: true });
      if (!copy && id === 'T9') this.radio.cue('radio:filtered', { frequencyKHz: 4620 });
    };
  }

  receipt(puzzle) {
    const { available, ready, state } = this.game;
    const extra = this.game.extra(puzzle.id);
    const next = extra ? [this.game.nextCoast()].filter(Boolean) : available();
    this.main.className = 'receipt';
    this.main.innerHTML = `
      <article>
        <h1>${esc(puzzle.title)}</h1>
        <p class="paper">${esc(puzzle.id)} / ${esc(stamp(puzzle))}</p>
        ${extra ? `<blockquote>${esc(puzzle.reveal)}</blockquote>` : `<details><summary>Lời trên băng</summary><blockquote>${esc(puzzle.reveal)}</blockquote></details>`}
        <div class="actions">
          ${ready() && !next.length ? `<button class="primary" data-action="visit" data-id="${state.ending ? 'ending' : 'decision'}">Về bàn phát</button>` : next.map((station, index) => stationButton(station, 'visit', !index)).join('')}
          <button data-action="copy">Thử bản sao</button>
        </div>
      </article>`;
  }

  sheet(title, body) {
    this.stop();
    this.dialog.innerHTML = `<section><div class="sheet-head" data-safety-slot><h2 id="sheet-title">${esc(title)}</h2><button data-action="close" aria-label="Đóng">${icons.close}</button></div>${body}</section>`;
    if (!this.dialog.open) this.dialog.showModal();
    this.radio.sync();
    this.dialog.scrollTop = 0;
    this.dialog.querySelector('[data-action="close"]').focus();
  }

  map(focus) {
    const { state, index, open, done, ready, coast, extra } = this.game;
    if (extra(state.current)) {
      const list = coast.puzzles.map(({ id, title }) => `<li>${open(id) ? stationButton(index.get(id), 'visit', id === state.current) : `${lock} ${id}`} ${esc(title)} ${done(id) ? icons.check : ''}</li>`).join('');
      return this.sheet(coast.title, `<ol class="map coast-map">${list}</ol><button data-action="visit" data-id="ending">Về bàn phát</button> <a class="home" href="index.html">Trang chủ</a>`);
    }
    const rows = this.data.puzzles.map(({ id, title, requires }) => {
      const missing = requires.filter(key => !done(key));
      return `<li class="${id === (focus || state.current) ? 'marked' : ''}">
        ${open(id) ? `<button data-action="visit" data-id="${esc(id)}" aria-current="${id === state.current ? 'step' : 'false'}">${esc(id)} / ${esc(title)}${done(id) ? icons.check : '<small>Mở</small>'}</button>` : `
        <div>${lock} ${esc(id)} / ${esc(title)}</div><span>Cần ${missing.map(key => stationButton(index.get(key), open(key) ? 'visit' : 'need')).join(' và ')}</span>`}</li>`;
    }).join('');
    this.sheet('Bản đồ trạm', `<a class="home" href="index.html">${icons.back}Trang chủ</a><button data-action="log">Nhật ký</button><ol class="map">${rows}</ol>
      ${ready() ? `<button class="primary" data-action="visit" data-id="${state.ending ? 'ending' : 'decision'}">Bàn phát</button>` : ''}
      <button data-action="restart">Chơi lại từ đầu</button>`);
    if (focus) this.dialog.querySelector('.marked')?.scrollIntoView({ block: 'center' });
  }

  updatePin() {
    const pinned = this.game.index.get(this.game.state.pinned);
    const slot = this.main.querySelector('#pin');
    if (slot && this.main.classList.contains('coast')) return;
    if (slot) slot.textContent = pinned ? `${pinned.id} / ${stamp(pinned)}` : '';
  }

  log() {
    const { state, index } = this.game;
    if (this.game.extra?.(state.current)) {
      const entries = this.game.coast.puzzles.filter(({ id }) => this.game.done(id));
      return this.sheet('Nhật ký bờ', `<blockquote>${esc(this.game.coast.intro)}</blockquote><div class="actions">${entries.map(station => stationButton(station, 'visit')).join('')}</div>`);
    }
    const entries = state.solved.filter(id => !this.game.extra?.(id)).map(id => {
      const puzzle = index.get(id);
      return `<section class="entry"><h3>${esc(id)} / ${esc(puzzle.title)}</h3><strong>${esc(stamp(puzzle))}</strong><p>${esc(puzzle.reveal)}</p>
        <button data-action="visit" data-id="${esc(id)}">Xem trạm</button>
        ${this.instrument ? `<button data-action="pin" data-id="${esc(id)}">${state.pinned === id ? 'Bỏ ghim' : 'Ghim lên máy'}</button>` : ''}</section>`;
    });
    this.sheet('Nhật ký tín hiệu', `<blockquote>${esc(this.data.intro)}</blockquote>${entries.join('') || '<p>Chưa chốt tín hiệu nào.</p>'}`);
  }

  hints(advance) {
    const { state, index } = this.game;
    const { id, title, hints } = index.get(state.current);
    if (advance || !state.hints[id]) this.game.hint(id);
    this.save();
    const count = state.hints[id];
    this.sheet(`Gợi ý / ${id}`, `<h3>${esc(title)}</h3><ol class="hints">${hints.slice(0, count).map(text => `<li>${esc(text)}</li>`).join('')}</ol>
      ${count < hints.length ? `<button data-action="more">Gợi ý ${count + 1}</button>` : ''}
      <button class="primary" data-action="close">Về máy</button>`);
  }

  action(button) {
    if (!button) return;
    const { id, action } = button.dataset;
    const { state } = this.game;
    switch (action) {
      case 'close': return this.dialog.close();
      case 'map': return this.map();
      case 'coast': {
        const { coast, nextCoast } = this.game;
        const next = nextCoast() ?? coast.puzzles.at(-1);
        return this.sheet(coast.title, `<blockquote>${esc(coast.intro)}</blockquote><div class="actions">${stationButton(next, 'visit', true)}</div>`);
      }
      case 'info': return this.info();
      case 'resetBoard':
        this.dialog.close();
        return this.instrument.reset();
      case 'need': return this.map(id);
      case 'visit': return this.select(id);
      case 'copy': return this.show(true);
      case 'log': return this.log();
      case 'pin':
        state.pinned = id && state.pinned !== id ? id : null;
        this.updatePin();
        this.dialog.close();
        return this.save();
      case 'sound': return this.sound(!audio.on);
      case 'hint': return this.hints(false);
      case 'more': return this.hints(true);
      case 'tape':
        this.dialog.close();
        return this.main.querySelector('[data-tape]').click();
      case 'submit': return this.submit();
      case 'restart': return this.sheet('Chơi lại từ đầu?', '<p>Xóa nháp, tín hiệu và các kết đã xem của Tín Hiệu Cuối trên máy này?</p><button data-action="close">Giữ lại</button> <button data-action="erase">Chơi lại</button>');
      case 'erase':
        this.radio.reset();
        this.game = restore(this.data, null);
        return this.select(this.game.state.current);
    }
  }
}
