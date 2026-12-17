import { icons } from '../shared/icons.js';
import { audio } from '../shared/audio.js';
import { asset } from '../shared/assets.js';
import { prefs } from '../shared/prefs.js';
import { restore } from './session.js';
import { mount, signed } from './controls.js';
import { player } from './audio-extra.js';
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

const stations = {
  tune:   [tuner, 'Thu sóng', 'may-thu', 'Bắt sóng'],
  morse:  [morseStrip, 'Xung', 'dai-vo-tuyen', 'Chốt thẻ'],
  patch:  [circuit, 'Dây', 'bang-noi-mach', 'Thử mạch'],
  wheel:  [wheels, 'Bánh mã', 'so-tay-ma', 'Dập liên'],
  tape:   [splice, 'Băng chính', 'may-ghi-am', 'Dán băng'],
  clocks: [clocks, 'So giờ', 'so-tay-ma', 'Đóng dấu'],
  discs:  [discs, 'Đĩa', 'cua-so-bao', 'Ghi nhịp'],
  frames: [frames, 'Băng phụ', 'may-ghi-am', 'Ghép khung'],
  mix:    [mixer, 'Trộn', 'dai-vo-tuyen', 'Nghe phần trắng'],
};

function stamp({ type, answer }) {
  switch (type) {
    case 'tune': return `Bờ ${answer.edges.join(' và ')} · Kim ${answer.dial} · ${answer.actual} kHz`;
    case 'morse': return `Cực ${answer.polarity} · ${answer.groups.join(' / ')}`;
    case 'patch': return Object.entries(answer).map(([from, to]) => from + to).join(' · ');
    case 'wheel': return `Liên ${answer.slip} · ${answer.steps.join(' / ')} · ${answer.plain}`;
    case 'tape': return `${answer.order.join(' ')} · ${answer.text}`;
    case 'clocks': return `Đỏ ${signed(answer.offset)} phút · ${answer.silence} / ${answer.call} / ${answer.curtain} · Cách ${answer.gap} phút`;
    case 'discs': return `Đồng ${answer.brass}, mica ${answer.mica} · Sáng ${answer.lit.join(', ')} · Nhịp ${answer.pulse.join(' / ')}`;
    case 'frames': return `${answer.frames.join(' ')} · Nền ${answer.noise.map(signed).join(' / ')}`;
    case 'mix': return `A ${signed(answer.A)} · B ${signed(answer.B)} · C ${signed(answer.C)}`;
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
        <a href="index.html" aria-label="Trang chủ">${icons.back}<span>Trang chủ</span></a>
        <strong>${signal}${data.title}</strong>
        <button data-action="map" aria-label="Bản đồ trạm">${icons.list}<span></span></button>
        <button data-action="log" aria-label="Nhật ký tín hiệu">${icons.note}<span>Nhật ký</span></button>
        <button data-action="sound"></button>
      </header>
      <p id="volatile" role="status" hidden>Chỉ lưu trong lần mở này</p>
      <main tabindex="-1"></main>
      <nav aria-label="Dấu trạm"></nav>
      <dialog aria-labelledby="sheet-title"></dialog>`;
    this.main = root.querySelector('main');
    this.dialog = root.querySelector('dialog');
    document.addEventListener('safety:change', () => {
      this.track.stop();
      this.main.querySelectorAll('.playing').forEach(node => node.classList.remove('playing'));
      this.soundLabel();
      if (!document.querySelector('.sf-dlg[open]')) this.ambience();
    });
    prefs.onChange(() => { this.track.stop(); this.ambience(); });
    root.addEventListener('click', event => this.action(event.target.closest('[data-action]')));
    this.dialog.onclick = event => { if (event.target === this.dialog) this.dialog.close(); };
    this.dialog.addEventListener('close', () => this.save());
    const wake = () => {
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
      if (audio.on) this.sound(true);
    };
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
    this.soundLabel();
    this.show();
  }

  soundLabel() {
    const button = this.root.querySelector('[data-action="sound"]');
    button.innerHTML = audio.on ? icons.sound : icons.mute;
    button.setAttribute('aria-label', audio.on ? 'Tắt âm thanh' : 'Bật âm thanh');
    button.setAttribute('aria-pressed', audio.on);
  }

  sound(on) {
    if (!on) {
      this.track.stop();
      this.main.querySelectorAll('.playing').forEach(node => node.classList.remove('playing'));
    }
    audio.setOn(on);
    if (on) this.ambience();
    this.soundLabel();
  }

  ambience() {
    if (!audio.on) return;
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
    const { state, index, done, open } = this.game;
    const { current, solved } = state;
    const puzzle = index.get(current);
    const progress = `${solved.length}/${index.size}`;
    this.root.querySelector('[data-action="map"] span').textContent = `Trạm ${progress}`;
    this.root.querySelector('nav').innerHTML = this.data.puzzles.map(({ id, type, title }) => `
      <button data-action="visit" data-id="${id}" aria-current="${current === id ? 'step' : 'false'}"
        aria-label="${id} · ${title}, ${done(id) ? 'đã chốt' : open(id) ? 'đang mở' : 'đang khóa, xem điều kiện'}" class="${done(id) ? 'stamped' : open(id) ? 'open' : 'locked'}">
        <b>${id} ${done(id) ? icons.check : open(id) ? '' : lock}</b><span>${stations[type][1]}</span></button>`).join('');
    const tape = this.root.querySelector('nav');
    const active = tape.querySelector('[aria-current="step"]');
    tape.scrollLeft = active ? active.offsetLeft - tape.offsetLeft + (active.offsetWidth - tape.clientWidth) / 2 : tape.scrollWidth;
    this.main.className = '';
    if (puzzle) {
      this.room(`${stations[puzzle.type][2]}.jpg`);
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
    this.root.style.setProperty('--scene', `url('${asset(`img/g3-${file}`)}')`);
  }

  play(puzzle, copy) {
    const { id, type, prompt, rules, title, input } = puzzle;
    const { state, results, done } = this.game;
    const [create, , , label] = stations[type];
    const intro = !state.seenIntro;
    state.seenIntro = true;
    const clue = done('T4') && done('T5') && type === 'clocks' ? '<p>Hai chấm trắng trên băng chính trùng đường qua đá trên can luồng.</p>' : '';
    this.main.className = `station ${type}`;
    this.main.innerHTML = `
      <section class="mission"><h1><small>${id}</small>${title}</h1><p>${prompt}</p><div id="pin"></div></section>
      <div class="bench"></div>
      <aside>
        <div class="reference"></div>
        <details><summary>Quy ước trạm</summary><p>${rules}</p>${clue}</details>
        ${intro ? `<blockquote>${this.data.intro}</blockquote>` : ''}
      </aside>
      <div class="submit">
        <div role="status" id="feedback"></div>
        <div class="actions">
          ${copy ? `<button data-action="visit" data-id="${id}">Về bản gốc</button>` : `<button data-action="hint">${icons.bulb}<span></span></button>`}
          <button class="primary" data-action="submit">${label}</button>
        </div>
      </div>`;
    this.main.querySelector('details').open = matchMedia('(min-width: 900px)').matches;
    this.updatePin();
    this.updateHints();
    const feedback = this.main.querySelector('#feedback');
    const report = (message, error = false) => {
      feedback.classList.toggle('error', error);
      feedback.textContent = message;
    };
    const device = create({ input, results: results(), track: this.track });
    this.main.querySelector('.reference').innerHTML = device.reference;
    const active = mount(this.main.querySelector('.bench'), device, {
      report, track: this.track, draft: state.drafts[id],
      change: draft => {
        if (!copy && this.instrument === active) {
          state.drafts[id] = draft;
          this.save();
        }
      },
    });
    this.instrument = active;
    this.submit = () => {
      if (this.instrument !== active || state.current !== id) return;
      const candidate = active.read();
      const reason = copy ? active.check(puzzle, results()) : this.game.submit(id, candidate);
      if (reason) {
        if (audio.on) audio.fail();
        report(reason, true);
        feedback.scrollIntoView({ block: 'nearest' });
        return;
      }
      if (audio.on) audio.success();
      this.select(!copy && id === this.data.decision.after ? 'decision' : id);
    };
  }

  receipt(puzzle) {
    const { available, ready, state } = this.game;
    const next = available();
    this.main.className = 'receipt';
    this.main.innerHTML = `
      <article>
        <h1>${puzzle.title}</h1>
        <p class="paper">${puzzle.id} · ${stamp(puzzle)}</p>
        <blockquote>${puzzle.reveal}</blockquote>
        <div class="actions">
          ${ready() ? `<button class="primary" data-action="visit" data-id="${state.ending ? 'ending' : 'decision'}">Về bàn phát</button>` : next.map(({ id, type }, index) => `<button class="${index ? '' : 'primary'}" data-action="visit" data-id="${id}">${id} · ${stations[type][1]}</button>`).join('')}
          <button data-action="copy">Thử trên bản sao</button>
        </div>
      </article>`;
  }

  sheet(title, body) {
    if (this.main.classList.contains('finale')) this.track.stop();
    this.dialog.innerHTML = `<section><div class="sheet-head" data-safety-slot><h2 id="sheet-title">${title}</h2><button data-action="close" aria-label="Đóng">${icons.close}</button></div>${body}</section>`;
    if (!this.dialog.open) this.dialog.showModal();
    this.dialog.scrollTop = 0;
    this.dialog.querySelector('[data-action="close"]').focus();
  }

  map(focus) {
    const { state, index, open, done, ready } = this.game;
    const rows = this.data.puzzles.map(({ id, title, requires }) => {
      const missing = requires.filter(key => !done(key));
      return `<li class="${id === (focus || state.current) ? 'marked' : ''}">
        ${open(id) ? `<button data-action="visit" data-id="${id}">${id} · ${title}${done(id) ? icons.check : '<small>Mở</small>'}</button>` : `
        <div>${lock} ${id} · ${title}</div><span>Cần ${missing.map(key => `<button data-action="${open(key) ? 'visit' : 'need'}" data-id="${key}">${key} · ${stations[index.get(key).type][1]}</button>`).join(' và ')}</span>`}</li>`;
    }).join('');
    this.sheet('Bản đồ trạm', `<ol class="map">${rows}</ol>
      ${ready() ? `<button class="primary" data-action="visit" data-id="${state.ending ? 'ending' : 'decision'}">Bàn phát</button>` : ''}
      <button data-action="restart">Chơi lại từ đầu</button>`);
    if (focus) this.dialog.querySelector('.marked')?.scrollIntoView({ block: 'center' });
  }

  updatePin() {
    const pinned = this.game.index.get(this.game.state.pinned);
    const slot = this.main.querySelector('#pin');
    if (slot) slot.innerHTML = pinned ? `<button data-action="pin">${pinned.id} · ${stamp(pinned)} ${icons.close}</button>` : '';
  }

  log() {
    const { state, index } = this.game;
    const entries = state.solved.map(id => {
      const puzzle = index.get(id);
      return `<section class="entry"><h3>${id} · ${puzzle.title}</h3><strong>${stamp(puzzle)}</strong><p>${puzzle.reveal}</p>
        <button data-action="visit" data-id="${id}">Xem trạm</button>
        ${this.instrument ? `<button data-action="pin" data-id="${id}">${state.pinned === id ? 'Bỏ ghim' : 'Ghim lên máy'}</button>` : ''}</section>`;
    });
    this.sheet('Nhật ký tín hiệu', `<blockquote>${this.data.intro}</blockquote>${entries.join('') || '<p>Chưa chốt tín hiệu nào.</p>'}`);
  }

  updateHints() {
    const button = this.main.querySelector('[data-action="hint"] span');
    if (button) button.textContent = `Gợi ý ${this.game.state.hints[this.game.state.current] || 0}/3`;
  }

  hints(advance) {
    const { state, index } = this.game;
    const { id, title, hints } = index.get(state.current);
    if (advance || !state.hints[id]) this.game.hint(id);
    this.save();
    this.updateHints();
    const count = state.hints[id];
    this.sheet(`Gợi ý · ${id}`, `<h3>${title}</h3><ol class="hints">${hints.slice(0, count).map(text => `<li>${text}</li>`).join('')}</ol>
      ${count < hints.length ? `<button data-action="more">Mở gợi ý ${count + 1}</button>` : ''}
      <button class="primary" data-action="close">Về máy</button>`);
  }

  action(button) {
    if (!button) return;
    const { id, action } = button.dataset;
    const { state } = this.game;
    switch (action) {
      case 'close': return this.dialog.close();
      case 'map': return this.map();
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
      case 'submit': return this.submit();
      case 'restart': return this.sheet('Chơi lại từ đầu?', '<p>Xóa nháp, tín hiệu và các kết đã xem của Tín Hiệu Cuối trên máy này?</p><button data-action="close">Giữ lại</button> <button data-action="erase">Xóa và chơi lại</button>');
      case 'erase':
        this.game = restore(this.data, null);
        return this.select(this.game.state.current);
    }
  }
}
