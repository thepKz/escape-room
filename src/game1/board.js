import { createPanZoom } from '../shared/panzoom.js';
import { el, ico } from './dom.js';

export const image = name => {
  const extension = /^g1-(?:tex|photo|map|obj|portrait)-/.test(name) ? 'webp' : 'jpg';
  return new URL(`${import.meta.env.BASE_URL}img/${name}.${extension}`, document.baseURI).href;
};
export const faceImage = (id, face) => image(id === 'D13' && face.id === 'front' ? 'g1-map-island' : face.imageId);
const relationColor = { 'bác': 'var(--danger)', 'khớp': 'var(--ok)', 'trước': 'var(--lamp)' };

export function portrait(person, archive = false) {
  return el('img', { className: 'portrait', src: image(archive && person.archive ? person.archive : person.portrait),
    alt: archive && !person.pending ? `Ảnh thẻ ${person.name}` : '', decoding: 'async', draggable: false });
}

export function rollCall(layout) {
  return el('span', { className: 'roll-call', 'aria-hidden': 'true' }, layout.watch.map(person => portrait(person)));
}

function cover(doc, position, { layout, watch }) {
  const { id, type } = doc;
  const photo = id === 'D08' || id === 'D14';
  const strip = id === 'D11' || id === 'D12';
  const kind = position.kind ?? (photo ? 'photo' : strip ? 'strip' : id === 'D13' ? 'chart' : 'form');
  const icon = type === 'Lời khai' ? 'voice' : kind === 'form' ? 'note' : kind;
  const paper = el('div', { id:`paper-${id}`, className:`doc ${kind}`, role:'option', 'data-id':id, title:type },
    el('span', { className:'tag' }, ico(icon), id), el('strong', {}, position.short));
  Object.assign(paper.style, { width: `${position.w}px`, height: `${position.h}px`,
    transform: `rotate(${position.rotation}deg)`, zIndex: position.z });
  paper.dataset.art = faceImage(id, position.faces[0]);
  if (id === 'D02' || id === 'B01') paper.append(rollCall(layout));
  if (type === 'Lời khai') paper.append(portrait(watch.get(id)));
  return paper;
}

export function createBoard({ store, openDoc, pair, toast }) {
  const { dossier, positions, documents, layout } = store.game;
  const [openingId] = dossier.openingDocuments;
  const viewport = document.querySelector('#viewport');
  const world = document.querySelector('#world');
  const strings = document.querySelector('#strings');
  const arrange = document.querySelector('#arrange');
  const papers = new Map();
  const bounds = { x: 0, y: 0, w: layout.width, h: layout.height };
  const moved = { ...store.state.desk.moved };
  let active = false, drag = null, timer, selected = openingId, dirty = false;
  const persist = () => {
    clearTimeout(timer);
    timer = null;
    dirty = false;
    const { x: left, y: top, k: scale } = zoom.state;
    store.send('desk', { value: { moved: { ...moved }, left, top, scale } });
  };
  const zoom = createPanZoom(viewport, world, {
    min: .08, max: 4, bounds: () => bounds,
    ignore: event => !!drag || (active && event.target.closest('.doc')),
    onChange: ({k}) => {
      if (!viewport.isConnected) return;
      viewport.classList.toggle('overview', k < .36);
      clearTimeout(timer);
      timer = setTimeout(persist, 180);
    },
  });
  function flush() {
    if (timer || dirty) persist();
    else store.persist();
  }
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
    const lines = document.createDocumentFragment();
    function shape(tag, attributes, container = lines) {
      const node = document.createElementNS(strings.namespaceURI, tag);
      for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
      container.append(node);
      return node;
    }
    const trail = layout.waterTrail.flatMap(({ id, path }) => {
      const original = positions.get(id), current = moved[id] ?? original;
      return path.map(([left, top]) => `${left + current.x - original.x},${top + current.y - original.y}`);
    });
    shape('polyline', { class:'water', points:trail.join(' ') });
    for (const { threads } of store.state.sheets) {
      for (const [from, relation, to] of threads) {
        if (!Object.hasOwn(relationColor, relation)) continue;
        const [start, top] = anchor(from), [end, bottom] = anchor(to);
        const middle = (start + end) / 2, center = (top + bottom) / 2;
        const color = relationColor[relation];
        shape('path', { stroke:color, 'stroke-dasharray':relation === 'bác' ? '14 8' : 'none',
          d:`M${start} ${top} Q${middle} ${center + 56} ${end} ${bottom}` });
        shape('circle', { cx:start, cy:top, r:9, fill:color });
        shape('circle', { cx:end, cy:bottom, r:9, fill:color });
        shape('text', { x:middle, y:center + 29, fill:color }).textContent = relation;
      }
    }
    const mask = shape('mask', { id:'clear-tags', maskUnits:'userSpaceOnUse', x:0, y:0, width:layout.width, height:layout.height });
    shape('rect', { width:layout.width, height:layout.height, fill:'white' }, mask);
    for (const [id, paper] of papers) {
      const tag = paper.querySelector('.tag');
      if (!tag.offsetWidth) continue;
      const original = positions.get(id);
      const { x:left, y:top } = moved[id] ?? original;
      shape('rect', {
        x:tag.offsetLeft - 3, y:tag.offsetTop - 3, width:tag.offsetWidth + 6, height:tag.offsetHeight + 6,
        transform:`translate(${left} ${top}) rotate(${original.rotation} ${original.w / 2} ${original.h / 2})`,
      }, mask);
    }
    const drawing = document.createElementNS(strings.namespaceURI, 'g');
    drawing.setAttribute('mask', 'url(#clear-tags)');
    strings.replaceChildren(mask, drawing);
    drawing.append(lines);
  }
  function refresh() {
    for (const [id, paper] of papers) {
      paper.hidden = !store.state.intro && !dossier.openingDocuments.includes(id);
      const all = documents.get(id).points;
      const done = all.filter(point => store.state.opened.includes(point.id)).length;
      paper.setAttribute('aria-label', `${id}, ${documents.get(id).type}, ${documents.get(id).title}, còn ${all.length - done} điểm chưa mở`);
      paper.classList.toggle('complete', done === all.length);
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
    const paper = cover(documents.get(id), position, store.game);
    papers.set(id, paper);
    place(id);
    world.append(paper);
    visible.observe(paper);
  }
  function select(id) {
    selected = id;
    viewport.setAttribute('aria-activedescendant', papers.get(id).id);
    for (const [key, paper] of papers) paper.setAttribute('aria-selected', key === id);
  }
  select(selected);
  viewport.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (['Enter', ' '].includes(event.key)) {
      event.preventDefault();
      openDoc(selected);
      return;
    }
    const ids = [...papers.keys()].filter(id => !papers.get(id).hidden);
    const index = ids.indexOf(selected);
    const next = { ArrowRight:index+1, ArrowDown:index+1, ArrowLeft:index-1, ArrowUp:index-1, Home:0, End:ids.length-1 }[event.key];
    if (next == null) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    select(ids[(next + ids.length) % ids.length]);
    zoom.focus({ ...positions.get(selected), ...moved[selected] }, 48);
  }, true);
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
    dirty = true;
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
    flush();
    if (event.type !== 'pointerup') return;
    const target = document.elementsFromPoint(event.clientX, event.clientY).find(node => node !== paper && node.matches('.doc'));
    if (target) pair(id, target.dataset.id);
  }
  viewport.addEventListener('pointerup', drop);
  viewport.addEventListener('pointercancel', drop);
  viewport.addEventListener('lostpointercapture', drop);
  viewport.addEventListener('pointerdown', () => { suppressClick = false; });
  viewport.addEventListener('click', event => {
    if (drag || (event.detail && (suppressClick || (!active && zoom.wasDrag())))) return;
    const target = event.detail ? document.elementFromPoint(event.clientX, event.clientY) : event.target;
    const doc = target?.closest('.doc');
    if (doc) { select(doc.dataset.id); openDoc(selected); }
  });
  function reset() {
    select(openingId);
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
  return { refresh, opening, reset, flush, disconnect: () => visible.disconnect() };
}
