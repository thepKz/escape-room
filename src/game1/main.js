import { createPanZoom } from '../shared/panzoom.js';
import { load, save } from '../shared/storage.js';
import { icons } from '../shared/icons.js';
import CASE from './sample-case.js';

document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = icons[el.dataset.icon]; });
const $ = (id) => document.getElementById(id);
const viewport = $('viewport'), world = $('world'), strings = $('strings'), lens = $('uvlens');
const KEY = 'game1:state';
const state = load(KEY, { links: [], notes: [], goals: {}, seen: [], hints: {} });
const persist = () => { save(KEY, state); save('game1:progress', { done: Object.values(state.goals).filter((g) => g.done).length, total: CASE.goals.length }); };

let tool = 'hand';
let linkFrom = null;
const docEls = new Map();

$('caseNo').textContent = `Hồ sơ ${CASE.id}`;
$('caseTitle').textContent = CASE.title;

function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); }
const escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function bounds() {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const d of CASE.docs) { x0 = Math.min(x0, d.x); y0 = Math.min(y0, d.y); x1 = Math.max(x1, d.x + d.w); y1 = Math.max(y1, d.y + d.h); }
  return { x: x0 - 120, y: y0 - 120, w: x1 - x0 + 240, h: y1 - y0 + 240 };
}

const pz = createPanZoom(viewport, world, {
  min: 0.12, max: 3.5, bounds,
  ignore: (e) => !!e.target.closest('.note textarea, .note button'),
  onChange: (s) => { $('zPct').textContent = Math.round(s.k * 100) + '%'; },
});

function docNode(d, forReader = false) {
  const el = document.createElement('article');
  el.className = 'doc'; el.dataset.id = d.id;
  el.style.width = d.w + 'px'; el.style.height = d.h + 'px';
  if (!forReader) { el.style.left = d.x + 'px'; el.style.top = d.y + 'px'; }
  el.setAttribute('aria-label', d.title);
  el.innerHTML = `<span class="tag">${d.id}</span><div class="inner">${d.html}</div>${d.uv ? `<div class="uv-layer">${d.uv}</div>` : ''}`;
  return el;
}

for (const d of CASE.docs) {
  const el = docNode(d); world.appendChild(el); docEls.set(d.id, el);
  el.addEventListener('click', () => {
    if (pz.wasDrag() || tool === 'uv') return;
    if (tool === 'link') return pickLink(d.id);
    openReader(d);
  });
}

// ---- Sợi chỉ
const center = (id) => { const d = CASE.docs.find((x) => x.id === id); return { x: d.x + d.w / 2 + 4000, y: d.y + d.h / 2 + 4000 }; };
function drawStrings() {
  strings.innerHTML = '';
  for (const [a, b] of state.links) {
    const p = center(a), q = center(b);
    const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2 + 40;
    strings.insertAdjacentHTML('beforeend', `<path d="M${p.x},${p.y} Q${mx},${my} ${q.x},${q.y}"/><circle cx="${p.x}" cy="${p.y}" r="7"/><circle cx="${q.x}" cy="${q.y}" r="7"/>`);
  }
}
function pickLink(id) {
  if (!linkFrom) { linkFrom = id; docEls.get(id).classList.add('sel'); toast('Chọn tài liệu thứ hai để nối'); return; }
  docEls.get(linkFrom).classList.remove('sel');
  if (linkFrom !== id) {
    const i = state.links.findIndex(([a, b]) => (a === linkFrom && b === id) || (a === id && b === linkFrom));
    if (i >= 0) { state.links.splice(i, 1); toast('Đã gỡ sợi chỉ'); } else { state.links.push([linkFrom, id]); toast('Đã nối hai tài liệu'); }
    persist(); drawStrings();
  }
  linkFrom = null;
}

// ---- Ghi chú
function addNote(n) {
  const el = document.createElement('div');
  el.className = 'note'; el.style.left = n.x + 'px'; el.style.top = n.y + 'px';
  el.innerHTML = `<button aria-label="Xoá ghi chú">×</button><textarea aria-label="Ghi chú" placeholder="Ghi chú...">${escapeHtml(n.text || '')}</textarea>`;
  const ta = el.querySelector('textarea');
  ta.addEventListener('input', () => { n.text = ta.value; persist(); });
  el.querySelector('button').addEventListener('click', () => { state.notes = state.notes.filter((x) => x !== n); persist(); el.remove(); });
  world.appendChild(el);
  return el;
}
state.notes.forEach(addNote);
viewport.addEventListener('click', (e) => {
  if (tool !== 'note' || pz.wasDrag() || e.target.closest('.note')) return;
  const p = pz.screenToWorld(e.clientX, e.clientY);
  const n = { x: Math.round(p.x - 95), y: Math.round(p.y - 60), text: '' };
  state.notes.push(n); persist(); addNote(n).querySelector('textarea').focus();
});

// ---- Đèn UV: lớp chữ ẩn chỉ lộ trong vòng tròn quanh con trỏ
function uvMove(e) {
  if (tool !== 'uv') return;
  const r = viewport.getBoundingClientRect();
  lens.style.left = e.clientX - r.left + 'px'; lens.style.top = e.clientY - r.top + 'px';
  for (const [, el] of docEls) revealUV(el, e.clientX, e.clientY, 85);
}
function revealUV(el, cx, cy, rad) {
  const layer = el.querySelector('.uv-layer'); if (!layer) return;
  const b = el.getBoundingClientRect(), k = pz.state.k;
  const lx = (cx - b.left) / k, ly = (cy - b.top) / k;
  layer.style.opacity = 1; layer.style.clipPath = `circle(${rad / k}px at ${lx}px ${ly}px)`;
}
viewport.addEventListener('pointermove', uvMove);
viewport.addEventListener('pointerdown', uvMove);
viewport.addEventListener('pointerleave', () => { if (tool === 'uv') for (const [, el] of docEls) { const l = el.querySelector('.uv-layer'); if (l) l.style.clipPath = 'circle(0 at 0 0)'; } });

// ---- Công cụ
function setTool(t) {
  tool = t; viewport.dataset.tool = t; linkFrom = null;
  document.querySelectorAll('.tool[data-tool]').forEach((b) => { const on = b.dataset.tool === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  lens.hidden = t !== 'uv';
  if (t !== 'uv') for (const [, el] of docEls) { const l = el.querySelector('.uv-layer'); if (l) { l.style.opacity = 0; } }
}
document.querySelectorAll('.tool[data-tool]').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool)));
$('zIn').onclick = () => pz.zoomBy(1.25); $('zOut').onclick = () => pz.zoomBy(0.8); $('zFit').onclick = () => pz.fit(bounds());
addEventListener('keydown', (e) => {
  if (e.target.closest('textarea,input')) return;
  const m = { h: 'hand', u: 'uv', l: 'link', n: 'note' }[e.key.toLowerCase()];
  if (m) setTool(m); else if (e.key === 'Escape') { closeReader(); $('panel').hidden = true; }
});

// ---- Trình đọc gần
const reader = $('reader'); let readerPz = null;
function openReader(d) {
  reader.hidden = false;
  reader.innerHTML = `<header><button class="btn" id="rClose" aria-label="Đóng">Đóng</button><h2>${d.id} · ${escapeHtml(d.title)}</h2><button class="btn" id="rUv" ${d.uv ? '' : 'hidden'}>Đèn UV</button></header><div class="rv" id="rv" tabindex="0"><div class="rw" id="rw"></div></div>`;
  const node = docNode(d, true); node.style.position = 'relative'; $('rw').appendChild(node);
  readerPz = createPanZoom($('rv'), $('rw'), { min: 0.4, max: 5 });
  requestAnimationFrame(() => readerPz.fit({ x: 0, y: 0, w: d.w, h: d.h }, 16));
  $('rClose').onclick = closeReader;
  const layer = node.querySelector('.uv-layer');
  $('rUv').onclick = () => { const on = layer.style.opacity !== '1'; layer.style.clipPath = on ? 'circle(150% at 50% 50%)' : 'circle(0 at 0 0)'; layer.style.opacity = on ? 1 : 0; };
  if (!state.seen.includes(d.id)) { state.seen.push(d.id); persist(); }
  $('rClose').focus();
}
function closeReader() { reader.hidden = true; reader.innerHTML = ''; readerPz = null; }

// ---- Trọng điểm
const panel = $('panel');
function goalState(g) { return (state.goals[g.id] ||= { sel: [], done: false, tries: 0, hint: 0 }); }
function renderGoals() {
  const done = CASE.goals.filter((g) => goalState(g).done).length;
  $('goalCount').textContent = `${done}/${CASE.goals.length}`;
  let html = `<div class="row"><h2 style="flex:1">Kết luận</h2><button class="btn dark" id="pClose">Đóng</button></div><div class="mission">${escapeHtml(CASE.mission)}</div>`;
  CASE.goals.forEach((g, i) => {
    const s = goalState(g), prevDone = i === 0 || goalState(CASE.goals[i - 1]).done;
    html += `<section class="q ${s.done ? 'done' : ''} ${prevDone ? '' : 'locked'}" data-g="${g.id}"><h3>Trọng điểm ${i + 1}: ${escapeHtml(g.q)}</h3>`;
    if (!prevDone) html += '<p>Hoàn thành trọng điểm trước để mở.</p>';
    else {
      g.options.forEach((o, k) => { html += `<button class="opt ${s.sel.includes(k) ? 'on' : ''}" data-k="${k}" ${s.done ? 'disabled' : ''}><b>${String.fromCharCode(65 + k)}</b>${escapeHtml(o)}</button>`; });
      if (!s.done) html += `<div class="row"><button class="btn dark" data-act="submit">Gửi đáp án</button><button class="btn ghost" data-act="hint" style="color:#14202f">Gợi ý ${s.hint}/${g.hints.length}</button></div>`;
      for (let h = 0; h < s.hint; h++) html += `<div class="hint">Gợi ý ${h + 1}: ${escapeHtml(g.hints[h])}</div>`;
      html += `<div class="feedback" id="fb-${g.id}"></div>`;
    }
    html += '</section>';
  });
  panel.innerHTML = html;
  $('pClose').onclick = () => { panel.hidden = true; };
}
panel.addEventListener('click', (e) => {
  const sec = e.target.closest('.q'); if (!sec) return;
  const g = CASE.goals.find((x) => x.id === sec.dataset.g), s = goalState(g);
  const opt = e.target.closest('.opt');
  if (opt && !s.done) {
    const k = Number(opt.dataset.k);
    if (g.type === 'single') s.sel = [k]; else s.sel = s.sel.includes(k) ? s.sel.filter((x) => x !== k) : [...s.sel, k];
    persist(); renderGoals(); return;
  }
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'hint' && s.hint < g.hints.length) { s.hint++; persist(); renderGoals(); }
  if (act === 'submit') {
    const ok = s.sel.length && [...s.sel].sort().join() === [...g.answer].sort().join();
    s.tries++;
    if (ok) { s.done = true; toast('Chính xác. Trọng điểm đã mở khoá.'); } persist(); renderGoals();
    if (!ok) { const fb = $('fb-' + g.id); fb.className = 'feedback bad'; fb.textContent = 'Chưa đúng. Xem lại bằng chứng.'; }
  }
});
$('btnGoals').onclick = () => { panel.hidden = !panel.hidden; if (!panel.hidden) renderGoals(); };
$('btnList').onclick = () => { const first = CASE.docs.find((d) => !state.seen.includes(d.id)) || CASE.docs[0]; pz.focus({ x: first.x, y: first.y, w: first.w, h: first.h }, 60); toast(`Tài liệu ${first.id}: ${first.title}`); };

drawStrings(); renderGoals(); persist();
requestAnimationFrame(() => { const d0 = CASE.docs[0]; if (viewport.clientWidth < 700) pz.focus({ x: d0.x, y: d0.y, w: d0.w, h: d0.h }, 14); else pz.fit(bounds()); });
