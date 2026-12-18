import { audio } from '../shared/audio.js';
import { asset } from '../shared/assets.js';
import { element, button, image, icon } from './controls.js';
import { attachFurniture } from './furniture-fx.js';
import { load, save } from '../shared/storage.js';

const rooms = {
  'ham-nuoc': { light: [52.4, 11.8], ambience: 'quiet' },
  'ham-may': { light: [51.8, 6.5], ambience: 'radio' },
  'thang-xoan': { light: [44, 2.5], ambience: 'tower' },
  'phong-nhat-ky': { light: [52.1, 9.8], ambience: 'quiet' },
  'buong-den': { light: [67.6, 10.4], ambience: 'storm' },
};

export function createScene(ui) {
  const stage = element('main', 'g2-stage');
  const view = element('div', 'g2-view');
  const spots = element('div', 'g2-spots');
  const picture = element('div', 'g2-picture');
  const moment = element('div', 'phenomenon');
  moment.setAttribute('aria-hidden', 'true');
  moment.innerHTML = '<i></i><i></i><i></i><i></i>';
  const viewport = element('div', 'g2-viewport');
  const furniture = attachFurniture(ui, picture, spots, viewport);
  view.append(picture, moment, spots);
  viewport.append(view);
  const zoom = button('Phóng cảnh', () => {
    furniture.clear();
    const enlarged = viewport.classList.toggle('enlarged');
    const label = enlarged ? 'Thu cảnh' : 'Phóng cảnh';
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.setAttribute('aria-label', label);
    zoom.lastChild.textContent = label;
    center();
  }, icon.fit, 'zoom-scene');
  const edgeL = element('div', 'g2-edge l');
  const edgeR = element('div', 'g2-edge r');
  let target;
  const edges = () => {
    const room = viewport.scrollWidth - viewport.clientWidth;
    stage.dataset.l = viewport.scrollLeft > 4 ? '1' : '0';
    stage.dataset.r = viewport.scrollLeft < room - 4 ? '1' : '0';
    const center = target?.offsetLeft - viewport.scrollLeft;
    stage.dataset.toward = center < 22 ? 'left' : center > viewport.clientWidth - 22 ? 'right' : '';
  };
  function revealTarget() {
    if (target?.offsetWidth) {
      const x = target.offsetLeft - viewport.scrollLeft;
      if (x < 64 || x > viewport.clientWidth - 64) viewport.scrollLeft = target.offsetLeft - viewport.clientWidth / 2;
    }
    edges();
  }
  const center = () => requestAnimationFrame(() => {
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
    revealTarget();
  });
  viewport.addEventListener('scroll', edges, { passive: true });
  addEventListener('resize', center, { signal: ui.controller.signal });
  stage.append(viewport, edgeL, edgeR, zoom);

  function ambience() {
    if (!audio.on || !ui.started) return;
    const phase = Number(stage.dataset.storm);
    const room = rooms[stage.dataset.scene];
    const wind = [3, 4].includes(phase) ? 'storm' : room.ambience;
    audio.ambience(ui.scares.quiet || !ui.clock.running || phase === 5 ? 'quiet' : wind);
  }

  function render() {
    const { scene, flags } = ui.engine.state;
    const room = ui.data.scenes[scene];
    const [lightX, lightY] = rooms[scene].light;
    const changed = stage.dataset.scene !== scene;
    stage.dataset.scene = scene;
    stage.classList.toggle('rotating', scene === 'buong-den' && !!flags['done:D1'] && !!flags['done:D2']);
    if (changed) {
      furniture.clear();
      if (viewport.classList.contains('enlarged')) zoom.click();
      ui.scareStage.clear();
      const background = image(room.image, room.name, 'g2-bg');
      background.onerror = () => ui.tell('Không tải được ảnh. Dùng “Tìm vật” để chạm bằng tên.');
      const previous = picture.querySelector('.g2-bg');
      picture.replaceChildren(background, image(room.image, '', 'lamp'), element('div', 'weather'), element('div', 'beam'));
      stage.style.setProperty('--lx', `${lightX}%`);
      stage.style.setProperty('--ly', `${lightY}%`);
      stage.style.setProperty('--room', `url("${new URL(asset(room.image), document.baseURI)}")`);
      if (previous && !ui.reduced() && !ui.scares.quiet) {
        previous.className = 'leaving';
        previous.alt = '';
        picture.append(previous);
        background.decode().catch(() => {}).then(() => {
          previous.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'ease-out' })
            .finished.then(() => previous.remove());
        });
      }
      ambience();
      center();
    }
    const focused = document.activeElement?.dataset.id;
    spots.replaceChildren(...ui.spotIds().map((id) => {
      const { label, rect, requires } = ui.data.hotspots[id];
      const spot = button(label, () => {
        if (id === 'H1') save('game2:firstTouch', true);
        spot.classList.remove('teach');
        ui.onSpot(id);
      }, '', 'g2-spot');
      spot.dataset.id = id;
      spot.dataset.drop = id;
      const done = flags[`done:${id}`];
      const locked = requires.some(condition => condition.flag && !flags[condition.flag]);
      spot.setAttribute('aria-label', `${label}${done ? ', đã xong' : locked ? ', đang khoá' : ''}`);
      const travel = id.startsWith('len-') || id.startsWith('ve-');
      const glyph = travel ? (id.startsWith('len-') ? icon.up : icon.down) : done ? icon.check : '';
      const marker = element('i');
      marker.innerHTML = glyph;
      spot.prepend(marker);
      spot.classList.toggle('travel', travel);
      spot.classList.toggle('done', !!done);
      spot.classList.toggle('locked', locked);
      if (rect.x < 20) spot.classList.add('left');
      if (rect.x + rect.w > 84) spot.classList.add('right');
      Object.assign(spot.style, { left: `${rect.x + rect.w/2}%`, top: `${rect.y + rect.h/2}%`, width: `${rect.w}%`, height: `${rect.h}%` });
      return spot;
    }));
    if (focused) spots.querySelector(`[data-id="${focused}"]`)?.focus({ preventScroll: true });
  }

  const press = () => {
    stage.classList.add('reveal');
    ui.tell('Bạn có thể chạm vào từng vòng sáng nhé.');
    ui.after('reveal', () => stage.classList.remove('reveal'), 2000);
  };
  view.addEventListener('pointerdown', () => ui.after('press', press, 580));
  for (const type of ['pointerup', 'pointerleave', 'pointercancel']) view.addEventListener(type, () => clearTimeout(ui.timers.press));
  view.addEventListener('contextmenu', (event) => event.preventDefault());
  view.addEventListener('pointermove', (event) => {
    if (stage.dataset.moment === 'M08') {
      const rect = view.getBoundingClientRect();
      const centered = Math.abs(event.clientX - rect.left - rect.width / 2) < rect.width / 5;
      stage.classList.toggle('still', centered);
    }
  });
  let lastTap = 0;
  spots.addEventListener('click', event => {
    if (event.target !== spots || viewport.scrollWidth <= viewport.clientWidth) return;
    if (event.timeStamp - lastTap < 340 && lastTap) zoom.click();
    lastTap = event.timeStamp;
  });
  function aim() {
    if (!target || ui.engine.state.flags.won) return;
    if (document.hidden || document.querySelector('dialog[open]')) {
      ui.after('aim', aim, 5000);
      return;
    }
    viewport.scrollTo({ left:target.offsetLeft - viewport.clientWidth / 2, behavior:ui.reduced() ? 'instant' : 'smooth' });
    target.classList.add('teach');
    ui.tell(ui.direction);
  }
  function guide(id) {
    target = spots.querySelector(`[data-id="${id}"]`);
    target?.classList.add('target');
    if (id === 'H1' && !load('game2:firstTouch', false)) target?.classList.add('teach');
    revealTarget();
    requestAnimationFrame(revealTarget);
    ui.after('aim', aim, 90000);
  }
  return { stage, render, ambience, furniture, guide, reveal:press };
}
