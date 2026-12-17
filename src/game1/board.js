import layout from '../../data/game1/board.json';
import { createPanZoom } from '../shared/panzoom.js';
import { documents } from './game.js';
import { button, el } from './dom.js';

export const positions = new Map(layout.documents.map(position => [position.id, position]));
export const image = name => {
  const extension = /^(?:g1-(?:tex|photo|map|obj)-)/.test(name) ? 'webp' : 'jpg';
  return new URL(`${import.meta.env.BASE_URL}img/${name}.${extension}`, document.baseURI).href;
};
export const faceImage = (id, face) => image(id === 'D13' && face.id === 'front' ? 'g1-map-island' : face.imageId);
const relationColor = { 'bác': '#fa7864', 'khớp': '#5ad1ff', 'trước': '#ffd27a' };

function cover(doc, position) {
  const { id, title, type, author, summary, date, time } = doc;
  const photo = id === 'D08' || id === 'D14';
  const strip = id === 'D11' || id === 'D12';
  const kind = photo ? 'photo' : strip ? 'strip' : id === 'D13' ? 'chart' : 'form';
  const dateStamp = `${date.split('-').reverse().join('/')} · ${time}`;
  const paper = button([
    el('span', { className: 'tag' }, id),
    !photo && el('small', {}, type),
    el('strong', {}, title),
    !photo && !strip && el('span', { className: 'meta' }, dateStamp),
    kind === 'form' && el('span', { className: 'summary' }, summary),
    kind === 'form' && el('span', { className: 'signature' }, author),
    kind === 'form' && el('span', { className: 'stamp' }, 'CÁT LAM'),
    el('span', { className: 'count' }),
  ], null, `doc ${kind}`, { 'data-id': id });
  Object.assign(paper.style, { width: `${position.w}px`, height: `${position.h}px`,
    transform: `rotate(${position.rotation}deg)`, zIndex: position.z });
  paper.dataset.art = faceImage(id, position.faces[0]);
  return paper;
}

export function createBoard({ store, openDoc, pair, toast }) {
  const viewport = document.querySelector('#viewport');
  const world = document.querySelector('#world');
  const strings = document.querySelector('#strings');
  const arrange = document.querySelector('#arrange');
  const papers = new Map();
  const bounds = { x: 0, y: 0, w: layout.width, h: layout.height };
  const moved = { ...store.state.desk.moved };
  let active = false, drag = null, timer;
  const persist = () => {
    const { x: left, y: top, k: scale } = zoom.state;
    store.send('desk', { value: { moved: { ...moved }, left, top, scale } });
  };
  const zoom = createPanZoom(viewport, world, {
    min: .08, max: 4, bounds: () => bounds,
    ignore: event => active && event.target.closest('.doc'),
    onChange: () => {
      clearTimeout(timer);
      timer = setTimeout(persist, 180);
    },
  });
  window.addEventListener('pagehide', persist);
  function opening() {
    const compact = viewport.clientWidth < 620;
    zoom.fit(compact ? { x: 948, y: 606, w: 950, h: 747 } : { x: 920, y: 566, w: 1450, h: 805 }, 8);
  }
  document.querySelector('#zIn').onclick = () => zoom.zoomBy(1.3);
  document.querySelector('#zOut').onclick = () => zoom.zoomBy(1 / 1.3);
  document.querySelector('#zFit').onclick = () => zoom.fit(bounds, 4);
  arrange.onclick = () => {
    active = !active;
    arrange.setAttribute('aria-pressed', active);
    viewport.classList.toggle('moving', active);
    toast(active ? 'Kéo một tờ lên tờ khác để đối chiếu.' : 'Đã xếp xong.');
  };

  function place(id) {
    const position = moved[id] ?? positions.get(id);
    Object.assign(papers.get(id).style, { left: `${position.x}px`, top: `${position.y}px` });
  }
  function anchor(point) {
    const id = point.split('.')[0];
    const pos = moved[id] ?? positions.get(id);
    const { w: width, h: height } = positions.get(id);
    const index = documents.get(id).points.findIndex(item => point === item.id);
    return [pos.x + width * .5, pos.y + height * (.27 + index * .15)];
  }
  function draw() {
    const lines = [];
    const trail = layout.waterTrail.flatMap(({ id, path }) => {
      const original = positions.get(id), current = moved[id] ?? original;
      return path.map(([left, top]) => `${left + current.x - original.x},${top + current.y - original.y}`);
    });
    lines.push(`<polyline class="water" points="${trail.join(' ')}"/>`);
    for (const { threads } of store.state.sheets) {
      for (const [from, relation, to] of threads) {
        const [start, top] = anchor(from), [end, bottom] = anchor(to);
        const middle = (start + end) / 2, center = (top + bottom) / 2;
        const color = relationColor[relation];
        lines.push(`<path stroke="${color}" stroke-dasharray="${relation === 'bác' ? '14 8' : 'none'}" d="M${start} ${top} Q${middle} ${center + 56} ${end} ${bottom}"/>
          <circle cx="${start}" cy="${top}" r="9" fill="${color}"/><circle cx="${end}" cy="${bottom}" r="9" fill="${color}"/>
          <text x="${middle}" y="${center + 29}" fill="${color}">${relation}</text>`);
      }
    }
    strings.innerHTML = lines.join('');
  }
  function refresh() {
    for (const [id, paper] of papers) {
      const all = documents.get(id).points;
      const done = all.filter(point => store.state.opened.includes(point.id)).length;
      paper.querySelector('.count').textContent = done ? `${done}/${all.length}` : '';
      paper.setAttribute('aria-label', `${documents.get(id).title}, ${done ? 'đã xem' : 'chưa xem'}, còn ${all.length - done} điểm chưa mở`);
      paper.classList.toggle('reading', store.state.view.doc === id);
    }
    draw();
  }
  const visible = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.style.setProperty('--image', `url("${target.dataset.art}")`);
      visible.unobserve(target);
    }
  }, { root: viewport, rootMargin: '100px' });
  for (const position of layout.documents) {
    const id = position.id;
    const paper = cover(documents.get(id), position);
    papers.set(id, paper);
    place(id);
    world.append(paper);
    visible.observe(paper);
  }
  viewport.addEventListener('pointerdown', event => {
    const paper = event.target.closest('.doc');
    if (!paper || !active || drag) return;
    const id = paper.dataset.id;
    drag = { id, paper, origin: moved[id] ?? positions.get(id), start: event.clientX, top: event.clientY, pointer: event.pointerId };
    paper.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener('pointermove', event => {
    if (drag?.pointer !== event.pointerId) return;
    const dx = event.clientX - drag.start, dy = event.clientY - drag.top;
    if (Math.hypot(dx, dy) < 8 && !drag.moving) return;
    drag.moving = true;
    drag.paper.classList.add('dragging');
    const position = positions.get(drag.id);
    moved[drag.id] = {
      x: Math.min(bounds.w - position.w, Math.max(0, drag.origin.x + dx / zoom.state.k)),
      y: Math.min(bounds.h - position.h, Math.max(0, drag.origin.y + dy / zoom.state.k)),
    };
    place(drag.id);
    draw();
  });
  let suppressClick = false;
  function drop(event) {
    if (drag?.pointer !== event.pointerId) return;
    const { paper, id, moving } = drag;
    drag = null;
    if (!moving) return;
    suppressClick = true;
    paper.classList.remove('dragging');
    persist();
    if (event.type === 'pointercancel') return;
    const target = document.elementsFromPoint(event.clientX, event.clientY).find(node => node !== paper && node.matches('.doc'));
    if (target) pair(id, target.dataset.id);
  }
  viewport.addEventListener('pointerup', drop);
  viewport.addEventListener('pointercancel', drop);
  viewport.addEventListener('pointerdown', () => { suppressClick = false; });
  viewport.addEventListener('click', event => {
    if (event.detail && (suppressClick || (!active && zoom.wasDrag()))) return;
    const target = event.detail ? document.elementFromPoint(event.clientX, event.clientY) : event.target;
    const doc = target?.closest('.doc');
    if (doc) openDoc(doc.dataset.id);
  });
  function reset() {
    for (const id of papers.keys()) { delete moved[id]; place(id); }
    if (active) arrange.click();
    opening();
    refresh();
    persist();
  }
  const desk = store.state.desk;
  if ([desk.left, desk.top, desk.scale].every(Number.isFinite) && desk.scale > 0) {
    Object.assign(zoom.state, { x: desk.left, y: desk.top, k: desk.scale });
    zoom.apply();
  } else opening();
  refresh();
  return { refresh, opening, reset };
}
