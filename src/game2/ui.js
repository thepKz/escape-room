import { audio } from '../shared/audio.js';
import { feedback } from './feedback.js';
import { prefs, reducedMotion } from '../shared/prefs.js';
import { load, save } from '../shared/storage.js';
import scareData from '../../data/shared/scares.json' with { type: 'json' };
import { createScares, createScareStage } from './scares.js';
import { createScene } from './scene.js';
import { mission, showTrace } from './mission.js';
import { guides } from '../../data/game2/guide.js';
import { playClock } from './clock.js';
import { bindDrag } from './drag.js';
import { element, button, link, itemImage, icon, panel } from './controls.js';
import { openLock, openZoom, offering, chooseExit, showEnding } from './workshop.js';

const rooms = {
  'ham-nuoc': 'Tìm ống rút nước nhé. Bạn có thể quay về bất cứ lúc nào.',
  'ham-may': 'Chạm vòng vàng trên tủ sắt bên phải nhé.',
  'thang-xoan': 'Bạn nhìn xem bậc nào dính cả dầu lẫn vôi nhé.',
  'phong-nhat-ky': 'Hộc tủ hơi hé. Thử kéo ra xem ai nhận giấy báo nhé.',
  'buong-den': 'Bạn thử che đèn cao mà không tắt đèn kho nhé.',
};

const tasks = {
  H1:'mã tủ sắt', H2:'vật sáng dưới máng', H3:'vệt ghi dòng điện', H4:'cách mở cửa thang',
  S1:'bậc dính dầu và vôi', S2:'tiếng chuông thật', S3:'cách mở ổ khóa',
  N1:'tờ giấy nhận', N2:'giờ trên tháp', N3:'lối phao chỉ', N4:'thứ tự các dấu',
  D1:'cách che đèn', D2:'nhịp chớp ở bậc', D3:'lối ra thang ngoài',
  W1:'ống đồng', W2:'vòng da', W3:'cách chia nước', W4:'cách vặn van', W5:'giấy khô', W6:'cách mở hòm',
};

export class GameUI {
  constructor(engine, data, root) {
    this.engine = engine;
    this.data = data;
    this.root = root;
    this.timers = {};
    this.controller = new AbortController();
    this.clock = playClock();
    this.started = false;
    const drafts = load('game2:drafts', {});
    this.drafts = drafts && typeof drafts === 'object' && !Array.isArray(drafts) ? drafts : {};
    this.reduced = reducedMotion;
    this.scares = createScares({ data: scareData, playMinutes: () => this.clock.seconds / 60,
      reduced: reducedMotion, onScare: (moment, options) => {
        this.scene.furniture.clear();
        if (this.inventory.contains(document.activeElement)) this.title.focus({ preventScroll: true });
        this.scareStage.play(moment, options);
      } });
  }

  start() {
    if (this.interval != null || this.controller.signal.aborted) return;
    const { signal } = this.controller;
    this.root.className = 'g2';
    this.build();
    this.render();
    this.updateWeather();
    const sync = () => {
      this.scene.furniture.clear();
      this.scareStage.clear();
      this.syncClock();
      this.renderSound();
      this.scene.ambience();
      this.root.querySelector('[data-quiet-toggle]')?.setAttribute('aria-pressed', String(this.scares.quiet));
    };
    signal.addEventListener('abort', prefs.onChange(sync));
    document.addEventListener('safety:change', sync, { signal });
    this.tell(this.direction);
    const first = () => {
      if (this.started) return;
      this.started = true;
      this.syncClock();
    };
    this.root.addEventListener('pointerdown', first, { signal, capture: true });
    document.addEventListener('keydown', (event) => {
      if (event.target.closest('.guide14')) return;
      first();
      if (event.ctrlKey || event.altKey || event.metaKey || event.repeat || this.engine.state.flags.won) return;
      const key = event.key.toLowerCase();
      if (event.target.matches('input, textarea, select')) return;
      if (key === 'h' && !this.root.querySelector('[data-pause]')) this.hint(this.current?.dataset.goal);
      else if (key === 'm') this.toggleSound();
      else if (key === 'escape' && !this.current) {
        event.preventDefault();
        if (this.selected) this.select(this.selected);
        else this.pause();
      }
    }, { signal });
    document.addEventListener('visibilitychange', () => this.syncClock(), { signal });
    window.addEventListener('pagehide', () => { this.clock.run(false); this.scene.furniture.clear(); }, { signal });
    window.addEventListener('pageshow', () => this.syncClock(), { signal });
    this.interval = setInterval(() => {
      if (!this.clock.running) return;
      this.clock.flush();
      this.updateWeather();
      const { furniture } = this.scene;
      const busy = !!this.current || furniture.busy();
      const sweeping = this.scares.tick(this.engine.state, this.clock.stormMinutes, busy);
      furniture.tick(this.scares.state(), busy || sweeping);
    }, 1000);
    if (this.engine.state.flags.won) showEnding(this);
  }

  destroy() {
    this.started = false;
    this.controller.abort();
    clearInterval(this.interval);
    Object.values(this.timers).forEach(clearTimeout);
    this.scareStage.clear();
    this.clock.run(false);
    while (this.current) this.current.dismiss();
    this.root.replaceChildren();
  }

  get current() { return this.root.querySelector('dialog[open]:last-of-type'); }

  after(name, action, delay) {
    clearTimeout(this.timers[name]);
    this.timers[name] = setTimeout(action, delay);
  }

  build() {
    const top = element('header', 'g2-top');
    this.progress = element('span', 'g2-progress');
    this.tide = element('div', 'tide');
    this.tide.innerHTML = `${icon.wave}<span></span><div aria-hidden="true"></div>`;
    this.sound = button('Âm thanh', () => this.toggleSound(), '', 'icon');
    this.sound.classList.add('g2-snd');
    top.append(element('h1', '', 'Phòng Đèn'), this.progress, this.tide,
      button('Tạm dừng', () => this.pause(), icon.pause, 'icon'));
    this.scene = createScene(this);
    const caption = element('div', 'g2-caption');
    caption.setAttribute('role', 'status');
    caption.hidden = true;
    this.scareStage = createScareStage(this.scene.stage, caption);
    this.scene.stage.append(caption);
    this.title = element('h2');
    this.title.tabIndex = -1;
    this.message = element('p');
    this.message.setAttribute('role', 'status');
    const journal = element('section', 'g2-journal');
    journal.append(this.title, this.message);
    const tools = element('nav', 'g2-tools');
    this.bag = button('Túi đồ', () => this.openInventory(), icon.bag);
    this.mission = mission(2);
    this.trace = button('Xem dấu', () => showTrace(guides[2].traces[this.engine.state.scene]), icon.lens);
    this.list = button('Tìm vật', () => this.find(), icon.lens);
    const reveal = button('Chỉ chỗ chạm', () => this.scene.reveal(), icon.bulb);
    reveal.title = 'Cho tôi thấy chỗ chạm được';
    tools.append(this.bag, this.trace, this.list, reveal);
    this.inventory = element('div', 'g2-inv');
    this.inventory.setAttribute('role', 'group');
    this.inventory.setAttribute('aria-label', 'Vật đang mang');
    const bar = element('footer', 'g2-bar');
    bar.append(journal, tools, this.inventory);
    this.root.replaceChildren(top, this.mission, this.scene.stage, bar);
    bindDrag(this.root, (source, over) => {
      const id = source.dataset.item;
      if (!id || !over || this.current) return;
      if (over.dataset.item) this.combine(id, over.dataset.item);
      else this.onSpot(over.dataset.drop, id);
    }, this.controller.signal, '.g2-inv [data-item]');
  }

  syncClock() {
    const active = this.started && !document.hidden && !document.querySelector('[data-pause], .sf-dlg[open]') && !this.engine.state.flags.won;
    if (!active || this.current) this.scene.furniture.clear();
    if (active === this.clock.running) return;
    this.clock.run(active);
    this.scene.stage.classList.toggle('resting', !active);
    if (!active) this.scareStage.clear();
    this.scene.ambience();
  }

  updateWeather() {
    const phases = this.data.pressure.phases;
    const minutes = this.clock.stormMinutes;
    const index = phases.reduce((last, phase, position) => phase.minute <= minutes ? position : last, 0);
    const { stage } = this.scene;
    if (stage.dataset.storm === String(index) && this.tide.hidden === this.clock.timeless) return;
    const phase = phases[index];
    if (stage.dataset.storm != null && !this.clock.timeless && !this.current) this.tell(phase.cue);
    stage.dataset.storm = String(index);
    stage.style.setProperty('--strength', [1, 2, 3, 4, 5, .5, 2][index]);
    this.tide.hidden = this.clock.timeless;
    this.tide.querySelector('span').textContent = phase.name;
    this.tide.style.setProperty('--tide', `${100 * (index + 1) / phases.length}%`);
    this.tide.title = phase.cue;
    this.scene.ambience();
  }

  toggleSound() {
    if (!audio.on && prefs.get().quiet) prefs.set({ quiet:false });
    audio.setOn(!audio.on);
    this.renderSound();
    if (!audio.on) this.scareStage.clear();
    else { this.scene.ambience(); audio.click(); }
  }

  renderSound() {
    this.sound.innerHTML = audio.on ? icon.sound : icon.mute;
    this.sound.title = audio.on ? 'Tắt âm thanh' : 'Bật âm thanh';
    this.sound.setAttribute('aria-label', this.sound.title);
    this.sound.setAttribute('aria-pressed', String(audio.on));
    this.root.classList.toggle('quiet', this.scares.quiet);
  }

  updateGoal() {
    const { scene, flags } = this.engine.state;
    const optional = !!this.data.scenes[scene].optional;
    const active = this.data.goals.find(goal => !!goal.optional === optional && !flags[`done:${goal.id}`] &&
      goal.after.every(id => flags[`done:${id}`]) && this.data.hotspots[goal.id].scene === scene);
    const door = this.spotIds().find(id => id.startsWith('len-') && id !== 'len-ham-nuoc');
    const id = active?.id || door || (optional ? 've-may' : 'D3');
    const spot = this.data.hotspots[id];
    this.trace.hidden = optional;
    this.list.hidden = !optional;
    this.direction = active && ['H1','S1','N1','D1','W1'].includes(id) ? rooms[scene] : `Thử chạm vào đây nhé: ${spot.label.toLowerCase()}.`;
    this.mission.update({ goal: tasks[id] || spot.label.toLowerCase(), nextHint: `${this.direction} ${active?.hints[0] || 'Nhìn mũi tên trong phòng nhé.'}` });
    this.scene.guide(id);
  }

  render() {
    const { scene } = this.engine.state;
    const { done, total } = this.engine.progress(!!this.data.scenes[scene].optional);
    this.title.textContent = this.data.scenes[scene].name;
    this.progress.textContent = `${done}/${total}`;
    this.progress.title = `Đã hoàn thành ${done} trong ${total} chốt`;
    this.scene.render();
    this.updateGoal();
    this.renderInventory();
    this.renderSound();
  }

  spotIds() {
    const { scene, flags } = this.engine.state;
    return this.data.scenes[scene].hotspots.filter((id) => {
      if (id === 'len-ham-nuoc') return !flags.won && flags['done:H4'];
      return !this.data.endings[id] || (!flags.won && flags['lock:D3']);
    });
  }

  tell(text) {
    this.message.textContent = text;
    this.message.scrollTop = 0;
  }

  localInventory() {
    const { inventory, scene } = this.engine.state;
    return inventory.filter(id => !!this.data.items[id].optional === !!this.data.scenes[scene].optional);
  }

  renderInventory(preferred) {
    const inventory = this.localInventory();
    const focused = this.inventory.contains(document.activeElement);
    this.inventory.hidden = !inventory.length;
    this.bag.setAttribute('aria-label', `Túi đồ, ${inventory.length} vật`);
    this.bag.lastChild.textContent = inventory.length ? `Túi đồ / ${inventory.length}` : 'Túi đồ';
    const id = this.selected || preferred || inventory.at(-1);
    this.inventory.replaceChildren();
    if (id && this.selected) {
      const item = this.data.items[id];
      const node = button(item.name, () => this.select(id), '', 'g2-item');
      node.prepend(itemImage(id));
      node.title = item.name;
      node.dataset.item = node.dataset.drop = id;
      node.dataset.drag = '';
      node.setAttribute('aria-pressed', String(this.selected === id));
      this.inventory.append(node);
    }
    if (focused || preferred) (this.inventory.firstElementChild || this.bag).focus({ preventScroll: true });
  }

  select(id) {
    if (this.selected && this.selected !== id) return this.combine(this.selected, id);
    this.selected = this.selected ? null : id;
    const item = this.data.items[id];
    this.tell(this.selected ? `${item.name}. ${item.desc} Chọn vật muốn ghép nhé.` : this.direction);
    this.renderInventory();
    audio.click();
  }

  combine(first, second) {
    const effects = this.engine.dispatch({ type: 'combine', a: first, b: second });
    this.selected = null;
    const result = effects.find((effect) => effect.kind === 'giveItem');
    this.renderInventory(result?.item);
    if (!result) {
      this.tell('Hai vật này không khớp. Cả hai vẫn trong túi.');
      feedback('wrong');
      return;
    }
    const item = this.data.items[result.item];
    this.tell(`Đã ghép: ${item.name}. ${item.desc}`);
    feedback('item');
    return result.item;
  }

  openInventory() {
    const { body, dismiss, signal } = panel(this, 'Túi đồ', 'bag');
    const { flags, scene } = this.engine.state;
    const inventory = this.localInventory();
    const optional = this.data.scenes[scene].optional;
    body.append(element('p', '', inventory.length ? 'Chọn một vật rồi chạm đích hoặc vật thứ hai để ghép.' : optional ? 'Ngăn đồ hầm nước đang trống.' : 'Túi trống. Thử mở tủ hoặc xem máng dầu.'));
    const mounted = this.data.combine.flatMap(({ a, b, result }) => {
      if (!!this.data.items[result].optional !== !!optional) return [];
      const used = Object.entries(this.data.hotspots).some(([id, spot]) =>
        (flags[`done:${id}`] && spot.fit === result) || (flags[`lock:${id}`] && spot.tools?.includes(result)));
      return inventory.includes(result) || used ? [a, b] : [];
    });
    const list = element('div', 'bag-list');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', 'Vật đang mang');
    for (const id of inventory) {
      const { name, desc } = this.data.items[id];
      const node = button(name, () => { dismiss(); this.select(id); });
      node.dataset.item = node.dataset.drop = id;
      node.dataset.drag = '';
      node.prepend(itemImage(id));
      node.lastChild.append(element('small', '', desc));
      node.setAttribute('aria-pressed', String(this.selected === id));
      list.append(node);
    }
    body.append(list);
    bindDrag(list, (source, over) => {
      if (!over || source === over) return;
      dismiss();
      this.combine(source.dataset.item, over.dataset.item);
    }, signal);
    if (mounted.length) body.append(element('p', '', `Đã lắp: ${mounted.map((id) => this.data.items[id].name).join(', ')}.`));
  }

  find() {
    const { body, dismiss } = panel(this, 'Tìm vật', 'find');
    const { flags } = this.engine.state;
    for (const id of this.spotIds()) {
      const spot = this.data.hotspots[id];
      body.append(button(spot.label, () => { dismiss(); this.onSpot(id); }, flags[`done:${id}`] ? icon.check : icon.lens));
    }
  }

  onSpot(id, item = this.selected) {
    const spot = this.data.hotspots[id];
    const goal = this.data.goals.find((entry) => entry.id === id);
    const { flags } = this.engine.state;
    this.selected = null;
    this.renderInventory();
    const event = { type: item ? 'use' : 'tap', item, hotspot: id };
    const effects = this.engine.dispatch(event);
    const has = (kind) => effects.some((effect) => effect.kind === kind);
    const text = effects.find((effect) => effect.kind === 'say')?.text;
    if (has('win')) { feedback('ok'); this.syncClock(); showEnding(this); return; }
    if (has('locked')) {
      const missing = spot.requires.filter(({ flag }) => !flags[flag]).map(({ flag }) => this.data.hotspots[flag.split(':')[1]].label);
      this.tell(`Bạn thử ${missing[0].toLowerCase()} trước nhé.`);
      feedback('wrong');
      return;
    }
    if (has('gotoScene')) {
      this.render();
      this.title.focus({ preventScroll: true });
      this.tell(this.direction);
      if (!this.scares.quiet && !this.reduced()) audio.creak();
      return;
    }
    if (has('openLock')) { if (item) feedback('ok'); openLock(this, id); return; }
    if (has('takeItem')) { this.solved(id, text, has('giveItem')); return; }
    if (item && !spot.useWith?.[item]) { this.tell(text); feedback('wrong'); return; }
    if (id === 'bat-up') { offering(this, text); return; }
    if (id === 'D3' && flags['lock:D3']) { chooseExit(this, text); return; }
    if (spot.pickup) {
      this.render();
      this.tell(text);
    } else if (goal) {
      const target = effects.find((effect) => effect.kind === 'zoom')?.target || spot.detail;
      openZoom(this, id, text, target);
    } else this.tell(text);
    if (has('giveItem')) feedback('item');
    else if (audio.on) audio.click();
  }

  solved(id, text, received) {
    const { flags, scene } = this.engine.state;
    delete this.drafts[id];
    save('game2:drafts', this.drafts);
    this.render();
    feedback(received ? 'item' : 'ok');
    if (id === 'D3') { chooseExit(this, text); return; }
    if (!flags[`done:${id}`]) { openZoom(this, id, text); return; }
    const landing = ['S1', 'S2'].includes(id) && flags['done:S1'] && flags['done:S2'];
    if (id === 'H4') this.tell('Có thể lên thang hoặc rẽ vào Hầm nước ở góc trên trái.');
    else this.tell(landing ? 'Bạn đã có hai mảnh chìa. Lên chiếu nghỉ ở bậc 60 nhé.' : text);
    this.scares.afterSolve(scene, id, flags);
  }

  hint(goalId) {
    const { scene, flags } = this.engine.state;
    const goals = this.data.goals.filter((goal) => !!goal.optional === !!this.data.scenes[scene].optional &&
      !flags[`done:${goal.id}`] && goal.after.every((id) => flags[`done:${id}`]));
    const current = goals.find(({ id }) => id === goalId) || goals.find(({ id }) => this.data.hotspots[id].scene === scene) || goals[0];
    if (!current) return this.tell('Đã mở hòm. Xem lại dấu tay hoặc về Hầm máy.');
    const resetBoard = this.current?.resetBoard;
    const { body, dismiss } = panel(this, 'Gợi ý', 'hint', { pause: true });
    const focus = element('select');
    focus.setAttribute('aria-label', 'Mục tiêu');
    for (const goal of goals) focus.add(new Option(goal.text, goal.id, false, goal === current));
    body.append(focus);
    const list = element('ol');
    let lastOpen = -Infinity;
    const back = button('Quay lại', dismiss);
    const next = button('Mở gợi ý', () => {
      const now = performance.now();
      if (now - lastOpen < 300) return;
      lastOpen = now;
      this.engine.dispatch({ type: 'hint', goal: focus.value });
      update();
      if (next.hidden) back.focus();
    }, icon.bulb, 'primary');
    const location = element('p');
    const update = () => {
      const goal = goals.find(({ id }) => id === focus.value);
      const spot = this.data.hotspots[goal.id];
      const shown = this.engine.state.hints[goal.id] || 0;
      location.textContent = `${this.data.scenes[spot.scene].name} / ${spot.label}`;
      list.replaceChildren(...goal.hints.slice(0, shown).map((text) => element('li', '', text)));
      next.hidden = shown >= goal.hints.length;
      next.lastChild.textContent = `Gợi ý ${shown + 1}/${goal.hints.length}`;
      next.setAttribute('aria-label', next.lastChild.textContent);
    };
    focus.onchange = update;
    body.append(location, list, next, back);
    if (resetBoard) body.append(button('Đặt lại', () => { dismiss(); resetBoard(); }));
    update();
  }

  pause() {
    if (this.current?.classList.contains('pause')) return;
    const { body, dismiss, head } = panel(this, 'Tạm dừng', 'pause', { pause: true });
    head.append(this.sound);
    const toggle = (label, enabled, change) => {
      const node = button(label, () => {
        enabled = node.getAttribute('aria-pressed') !== 'true';
        change(enabled);
        node.setAttribute('aria-pressed', String(enabled));
      });
      node.setAttribute('aria-pressed', String(enabled));
      body.append(node);
      return node;
    };
    const guide = element('details');
    guide.append(element('summary', '', 'Cách chơi'), element('p', '', 'Ghép hai vật trong túi hoặc chạm vật rồi chạm đích. H mở gợi ý, M bật tắt âm, Shift + H dừng khẩn cấp.'));
    body.append(guide, button('Tìm theo tên', () => { dismiss(); this.find(); }));
    toggle('Yên tĩnh', this.scares.quiet, enabled => this.scares.setQuiet(enabled)).dataset.quietToggle = '';
    toggle('Không thời gian', this.clock.timeless, (enabled) => { this.clock.setTimeless(enabled); this.updateWeather(); });
    body.append(element('small', '', 'Bão không làm bạn thua. Tắt thời gian để ngừng bão dâng.'),
      button('Tiếp tục', dismiss, '', 'primary'), link('Lưu và thoát', './index.html'));
  }

  reset() {
    this.started = false;
    while (this.current) this.current.dismiss();
    this.engine.reset();
    this.clock.reset();
    this.scares.reset();
    this.scene.furniture.reset();
    this.scareStage.clear();
    this.selected = null;
    this.drafts = {};
    save('game2:drafts', {});
    this.render();
    this.updateWeather();
    this.tell(rooms[this.engine.state.scene]);
  }
}
