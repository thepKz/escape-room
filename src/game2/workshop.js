import { audio } from '../shared/audio.js';
import { feedback } from './feedback.js';
import { save } from '../shared/storage.js';
import { mechanisms } from './mech/index.js';
import { tasks } from '../../data/game2/tasks.js';
import { illuminate } from './reading.js';
import { bindDrag } from './drag.js';
import { element, button, panel, icon, image, link, itemImage } from './controls.js';

function objectSound(id, action) {
  if (!audio.on) return;
  const notes = { C: 784, T: 392, V: 523 };
  if (id === 'S2' && notes[action]) {
    audio.tone(notes[action], .75, 'sine', .16);
    audio.tone(notes[action] * 2, .32, 'sine', .045);
  } else if (['H4', 'S3', 'D1', 'D2', 'D3'].includes(id)) audio.tone(132, .12, 'triangle');
  else if (['N4', 'S1'].includes(id)) audio.tone(90, .1, 'square', .035);
  else audio.click();
}

const closeUps = {
  H1: '/img/g2-ham-v3.webp', H2: '/img/g2-ham-v2.webp', H4: '/img/g2-ham-v1.webp',
  S1: '/img/g2-thang-v1.webp', S2: '/img/g2-thang-v2.webp', S3: '/img/g2-thang-v3.webp',
  N1: '/img/g2-nk-v1.webp', N2: '/img/g2-nk-v3.webp', N4: '/img/g2-nk-v1.webp',
};

export function closeUp(id, phase, done, target) {
  if (id === 'H4' && [3, 4, 6].includes(phase)) return '/img/g2-ham-v1-flood.webp';
  if (done && id === 'D1') return '/img/g2-bd-v1.webp';
  if (done && id === 'D2') return '/img/g2-bd-v4.webp';
  return target || closeUps[id];
}

function detailImage(ui, id, target) {
  const { scene, label, rect } = ui.data.hotspots[id];
  target = closeUp(id, Number(ui.scene.stage.dataset.storm), ui.engine.state.flags[`done:${id}`], target);
  const frame = element('div', 'detail');
  const photo = image(target || ui.data.scenes[scene].image, label);
  if (!target) {
    const width = Math.min(100, Math.max(33, rect.w * 1.25, rect.h * 1.5));
    const left = Math.max(0, Math.min(100 - width, rect.x + rect.w / 2 - width / 2));
    const top = Math.max(0, Math.min(100 - width / 1.8, rect.y + rect.h / 2 - width / 3.6));
    Object.assign(photo.style, { width: `${10000 / width}%`, left: `${-100 * left / width}%`, top: `${-180 * top / width}%` });
  } else frame.classList.add('full');
  frame.append(photo);
  return frame;
}

function note(label, text) {
  const details = element('details');
  details.append(element('summary', '', label), element('p', 'prose', text));
  return details;
}

export function openLock(ui, id) {
  const spot = ui.data.hotspots[id];
  const { body, head, dialog, signal, dismiss } = panel(ui, spot.label, 'g2-lockdlg', { goal: id });
  dialog.dataset.lock = id;
  const instrument = mechanisms[id]({
    draft: ui.drafts[id],
    sound: (action) => objectSound(id, action),
    onChange(state) {
      ui.drafts[id] = state;
      save('game2:drafts', ui.drafts);
    },
    onSubmit(value) {
      const effects = ui.engine.dispatch({ type: 'submitLock', lock: id, value });
      const { flags, counters } = ui.engine.state;
      const ok = effects.some((effect) => effect.kind === 'lockResult' && effect.ok) && flags[`lock:${id}`];
      if (ok) {
        dismiss();
        ui.solved(id, effects.find((effect) => effect.kind === 'say').text, effects.some(effect => effect.kind === 'giveItem'));
      } else feedback('wrong');
      return { ok, wrong: counters[`wrong:${id}`] };
    },
  });
  signal.addEventListener('abort', instrument.destroy, { once: true });
  const [task, sample, selector, meaning] = tasks[id];
  const guide = element('div', 'g2-task');
  const example = element('small', '', `Ví dụ: ${sample}`);
  example.hidden = !['H1', 'H2', 'H4', 'N2', 'W6'].includes(id);
  guide.append(element('strong', '', 'Việc của bạn'), button('Nhìn vào đâu', () => {
    example.hidden = false;
    illuminate(instrument.el, selector);
  }), element('p', 'g2-lockprompt', task));
  if (meaning) guide.append(element('small', '', meaning));
  guide.append(example);
  body.append(guide, instrument.el);
  const info = button('Cách chơi', () => {
    const detail = panel(ui, spot.label, 'g2-zoom', { pause: true });
    detail.body.append(element('p', '', ui.data.locks[id].prompt));
    detail.body.append(detailImage(ui, id, spot.detail));
  }, icon.info, 'icon');
  info.setAttribute('aria-haspopup', 'dialog');
  if (id === 'D3') {
    instrument.el.querySelector('[data-act=reset]').hidden = true;
    dialog.resetBoard = instrument.reset;
  } else head.firstChild.after(info);
  instrument.el.querySelector('.apparatus :is(button,input):enabled')?.focus({ preventScroll: true });
}

export function openZoom(ui, id, text, target) {
  const spot = ui.data.hotspots[id];
  const { inventory, flags } = ui.engine.state;
  const done = flags[`done:${id}`];
  const { body, dismiss, signal } = panel(ui, spot.label, 'g2-zoom', { goal: done ? null : id });
  const photo = detailImage(ui, id, target);
  photo.dataset.drop = id;
  body.append(photo, text.length > 100 || spot.tools.length > 2 ? note('Dấu vết', text) : element('p', '', text));
  if (done) return;
  bindDrag(body, (source, over) => { if (over === photo) source.click(); }, signal);
  const tools = flags[`lock:${id}`] && spot.fit ? [spot.fit] : spot.tools;
  for (const tool of tools) {
    const placed = !!flags[`placed:${id}:${tool}`];
    const recipe = ui.data.combine.find(({ result }) => result === tool);
    const item = ui.data.items[tool];
    const owned = inventory.includes(tool);
    const assemble = !owned && recipe && inventory.includes(recipe.a) && inventory.includes(recipe.b);
    const label = placed ? `Đã đặt: ${item.name}` : !owned ? `Thiếu: ${item.name}`
      : tool === 'can-hut' ? 'Hạ cần hút' : tool === 'chia' ? 'Xoay chìa ba rãnh' : `Đặt ${item.name.toLowerCase()}`;
    const slot = button(label, () => { dismiss(); ui.onSpot(id, tool); }, placed ? icon.check : '', 'slot');
    slot.prepend(itemImage(tool));
    slot.disabled = placed || !owned;
    if (!slot.disabled) slot.dataset.drag = '';
    if (!owned) slot.classList.add('missing');
    body.append(slot);
    if (assemble) {
      const join = button(`Ghép hai món`, () => {
        dismiss();
        const result = ui.combine(recipe.a, recipe.b);
        if (result) ui.onSpot(id, result);
      }, '', 'join primary');
      join.prepend(itemImage(recipe.a), itemImage(recipe.b));
      join.dataset.drag = '';
      body.append(join);
    }
  }
  body.querySelector('button:enabled')?.focus({ preventScroll: true });
}

export function offering(ui, text) {
  const { body, dismiss } = panel(ui, 'Bát úp', 'offering');
  const choices = { 'hương': '/img/g2-item-incense.webp', 'cháo': '/img/g2-item-bowl-porridge.webp', 'nước': '/img/g2-item-cup.webp', 'gạo muối': '/img/g2-item-dish-salt-rice.webp' };
  const order = [];
  const tray = element('div', 'tray');
  const status = element('p');
  status.setAttribute('role', 'status');
  const memory = note('Bên bát úp', text);
  memory.append(image('/img/g2-nk-v2.webp', 'Hốc thờ có bát hương nhìn ra biển', 'ending-photo'));
  body.append(memory, element('p', '', 'Trên mâm khắc: “Nước, cháo, gạo muối, hương.” Bày lễ không đổi tiến độ.'), tray, status);
  for (const [name, photo] of Object.entries(choices)) {
    const choice = button(name, () => {
      order.push(name);
      choice.disabled = true;
      status.textContent = order.join(' / ');
      if (order.length !== 4) return;
      const moment = ui.scares.emit(ui.engine.state.scene, 'offering:arranged', { order });
      if (moment) dismiss();
      else {
        status.textContent += '. Có thể bày lại hoặc trở về bàn.';
        order.length = 0;
        for (const item of tray.children) item.disabled = false;
      }
    });
    choice.prepend(image(photo));
    tray.append(choice);
  }
}

export function chooseExit(ui, text) {
  const { body, dismiss } = panel(ui, 'Chìa đã cắm trong cửa', 'exit');
  const replay = element('div', 'replay-lamp');
  for (const [time, lamps] of [['Trước màn', 2], ['23:47', 1], ['23:48', 1]]) {
    const frame = element('div', 'seaward');
    frame.append(element('span', '', time));
    for (let index = 0; index < lamps; index++) frame.append(element('i'));
    if (time === '23:48') frame.append(element('b', '', '3 / 1 / 2'));
    replay.append(frame);
  }
  const door = note('Dấu trên cửa', text);
  door.append(image('/img/g2-bd-v3.webp', 'Mưa tạt vào cửa kính buồng đèn', 'ending-photo'));
  body.append(image('/img/g2-bd-v2.webp', 'Các giá đèn hướng ra biển', 'exit-photo'), replay, door);
  for (const [id, ending] of Object.entries(ui.data.endings)) {
    body.append(button(ending.label, () => { dismiss(); ui.onSpot(id); }));
  }
}

function report(ui) {
  const { counters, hints } = ui.engine.state;
  const table = element('table');
  const header = table.createTHead().insertRow();
  for (const label of ['Chốt', 'Lần sai', 'Gợi ý']) header.append(element('th', '', label));
  const rows = table.createTBody();
  for (const { id } of ui.data.goals) {
    const row = rows.insertRow();
    row.insertCell().textContent = ui.data.hotspots[id].label;
    row.insertCell().textContent = counters[`wrong:${id}`] || 0;
    row.insertCell().textContent = `${hints[id] || 0}/3`;
  }
  const details = element('details');
  details.append(element('summary', '', 'Báo cáo cuối ván'), table,
    element('p', '', '22:03 phao trôi. 22:16 Viễn nhận phiếu. 23:43 tàu im. 23:47 màn hạ nhưng nguồn vẫn chạy. Một phút sau, đèn Bậc Tây chớp ba, một, hai.'));
  return details;
}

export function showEnding(ui) {
  const { flags, hints, counters } = ui.engine.state;
  const id = Object.keys(ui.data.endings).find((key) => flags[`ending:${key}`]);
  const ending = ui.data.endings[id];
  const { body, dialog } = panel(ui, id === 'got-khuyet' ? 'Dấu gót trên bậc vôi' : 'Sợi khăn trên tay vịn', 'g2-win', { fixed: true, pause: true });
  dialog.dataset.ending = id;
  const seconds = Math.floor(ui.clock.seconds);
  const totalHints = Object.values(hints).reduce((sum, count) => sum + count, 0);
  const wrong = ui.data.goals.reduce((sum, goal) => sum + (counters[`wrong:${goal.id}`] || 0), 0);
  const replay = button('Chơi lại', () => {
    const check = panel(ui, 'Chơi lại Phòng Đèn?', 'confirm', { fixed: true, pause: true });
    check.body.append(element('p', '', 'Chỉ ván tháp này sẽ bị xoá. Cài đặt âm thanh và yên tĩnh vẫn được giữ.'),
      button('Giữ ván', check.dismiss), button('Bắt đầu lại', () => ui.reset(), '', 'primary'));
    check.body.querySelector('button').focus();
  });
  const story = note('Chuyện cuối tháp', ending.text);
  const water = ui.engine.progress(true).done;
  body.append(image(ending.image, ending.alt, 'ending-photo'), story,
    element('p', 'totals', `${ui.engine.progress().done} chốt${water ? ` + ${water} ở Hầm nước` : ''} / ${Math.floor(seconds / 60)} phút ${seconds % 60} giây / ${wrong} lần sai / ${totalHints} gợi ý`),
    report(ui), link('Đến đài', './game3.html'), replay, link('Về trang chính', './index.html'));
  body.querySelector('a').classList.add('primary');
  body.querySelector('summary').focus({ preventScroll: true });
}
