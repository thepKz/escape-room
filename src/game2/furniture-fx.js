import layout from '../../data/game2/layout.json' with { type: 'json' };
import scares from '../../data/shared/scares.json' with { type: 'json' };
import { audio } from '../shared/audio.js';
import { player } from '../game3/audio-extra.js';
import { roomRhythm, trackHands } from './room-rhythm.js';
import { roomEffect } from './room-fx.js';

const creak = () => audio.creak();
const knock = () => audio.tone(124, .38, 'triangle', .034);
const ring = () => audio.tone(865, .9, 'sine', .012);

function hiss() {
  const noise = player();
  noise.staticBurst([{ noise: true, duration: .35 }, { duration: .14 }, { noise: true, duration: 1.75 }], .17);
  return () => noise.dispose();
}

const rooms = layout.furniture;
const diary = rooms['phong-nhat-ky'];
export const furniture = {
  'phong-nhat-ky': [
    { kind: 'wardrobe', rect: diary.tuQuanAo, sound: creak, duration: 5400 },
    { kind: 'drawer', rect: diary.ngoKeo, sound: knock },
    { kind: 'shadow', rect: diary.cuaSo, level: 'L1', duration: 2600 },
    { kind: 'crt', rect: diary.tivi, level: 'L2', sound: hiss, duration: 3100 },
  ],
  'ham-may': [
    { kind: 'locker', rect: rooms['ham-may'].tuSat, sound: creak },
    { kind: 'hatch', rect: rooms['ham-may'].nap, sound: knock },
  ],
  'thang-xoan': [
    { kind: 'cupboard', rect: rooms['thang-xoan'].tuDuoiThang, sound: creak },
    { kind: 'lid', rect: rooms['thang-xoan'].nap, sound: knock },
  ],
  'buong-den': [
    { kind: 'glint', rect: rooms['buong-den'].cuaKinh, sound: ring },
    { kind: 'glint', rect: rooms['buong-den'].kinhDen, sound: ring },
    { kind: 'door', rect: rooms['buong-den'].cuaNho, sound: creak },
  ],
  'ham-nuoc': [
    { kind: 'ripple', rect: rooms['ham-nuoc'].cong, sound: ring },
    { kind: 'draught', rect: rooms['ham-nuoc'].vom, sound: creak },
  ],
};

export const remarks = {
  tuQuanAo: ['Mùi long não lẫn mùi tóc ướt.', 'Áo mưa còn nhỏ giọt.', 'Bên trong thoảng mùi dầu gió.'],
  tivi: ['Mặt kính còn ấm.', 'Bụi bám quanh một dấu tay.', 'Dây điện nằm cuộn dưới chân bàn.'],
  ngoKeo: ['Gỗ nở vì ẩm.', 'Tay nắm dính muối.', 'Mùi giấy cũ xộc lên.'],
  cuaSo: ['Mưa tạt cả vào mặt trong.', 'Rèm mắc vào một cái đinh.', 'Có hơi thở mờ trên kính.'],
};

export function furnitureAt(scene, left, top, ids) {
  const contains = ({ x, y, w, h }) => left >= x && left <= x + w && top >= y && top <= y + h;
  if (scene !== 'phong-nhat-ky' || ids.some(id => contains(layout.rects[id]))) return;
  return Object.keys(remarks).find(name => contains(diary[name]));
}

function staticScreen(screen) {
  const grain = document.createElement('canvas');
  grain.width = 192;
  grain.height = 144;
  const context = grain.getContext('2d');
  const frame = context.createImageData(grain.width, grain.height);
  const [red, green, blue] = getComputedStyle(document.documentElement).getPropertyValue('--flame-rgb').trim().split(/\s+/).map(Number);
  for (let index = 0; index < frame.data.length; index += 4) {
    const intensity = .25 + Math.random() * .58;
    frame.data[index] = red * intensity;
    frame.data[index + 1] = green * intensity;
    frame.data[index + 2] = blue * intensity;
    frame.data[index + 3] = 255;
  }
  context.putImageData(frame, 0, 0);
  screen.append(grain);
}

const generator = scares.moments.find(moment => moment.id === 'M06');
const offering = scares.moments.find(moment => moment.id === 'M09');
const surge = scares.moments.find(moment => moment.id === 'M11');

export function reservedLevels(seconds, story, flags) {
  const hold = (moment, minutes) => !story.fired.includes(moment.id) && seconds >= 60 * (moment.minPlayMin - minutes);
  if ((!flags['done:H3'] && hold(generator, scares.timing.betweenL1Min)) ||
      hold(offering, scares.timing.betweenL1Min)) return ['L1', 'L2'];
  if (!flags['done:N1'] || hold(surge, scares.timing.betweenL2PlusMin)) return ['L2'];
  return [];
}

export function attachFurniture(ui, picture, spots, viewport) {
  const rhythm = roomRhythm(2);
  const effect = roomEffect();
  const handsBusy = trackHands(ui.controller.signal, effect.clear);
  ui.controller.signal.addEventListener('abort', effect.clear);
  const busy = () => handsBusy() || viewport.classList.contains('enlarged');
  let previous;
  spots.addEventListener('click', event => {
    if (event.target !== spots || ui.selected || ui.current || ui.engine.state.flags.won) return;
    const box = spots.getBoundingClientRect();
    const name = furnitureAt(ui.engine.state.scene, (event.clientX - box.left) * 100 / box.width,
      (event.clientY - box.top) * 100 / box.height, ui.spotIds());
    if (!name) return ui.tell('Gió lùa qua khe cửa. Bạn thử chỗ có vòng sáng nhé.');
    const lines = remarks[name].filter(line => line !== previous);
    previous = lines[Math.floor(Math.random() * lines.length)];
    ui.tell(previous);
  });

  function tick(story, occupied) {
    const { scene, flags } = ui.engine.state;
    const seconds = ui.clock.seconds;
    const choice = rhythm.tick(seconds, furniture[scene], story, {
      busy: occupied || !!ui.scene.stage.dataset.moment || !!picture.querySelector('.leaving'),
      quiet: ui.scares.quiet, reduced: ui.reduced(), reserve: reservedLevels(seconds, story, flags),
    });
    if (!choice) return;
    const detail = effect.play(picture, choice);
    if (detail && choice.kind === 'crt') staticScreen(detail);
  }
  return { tick, busy, clear: effect.clear, reset() { effect.clear(); rhythm.reset(); } };
}
