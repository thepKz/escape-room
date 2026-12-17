import { h } from './dom.js';

const fold = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const fv = (v) => (Array.isArray(v) ? v.join(', ') : v && typeof v === 'object' ? Object.entries(v).map(([k, x]) => `${k}: ${fv(x)}`).join('; ') : String(v));

export function createNotebook({ c, tools, store, root, onOpenDoc, onOverlay, onThreads, toast }) {
  const s = store.s, REL = c.scoring.relations, pick = new Set();
  let q = '', pend = null;

  const search = h('input', { type: 'search', placeholder: 'Tìm chữ trong toàn hồ sơ...', 'aria-label': 'Tìm trong sổ', oninput: () => { q = fold(search.value.trim()); renderList(); } });
  const ov = h('button', { type: 'button', className: 'btn', textContent: 'Đặt chồng hai tài liệu đã chọn', disabled: true, onclick: () => onOverlay([...pick]) });
  const bar = h('div', { className: 'nb-bar' }), list = h('div', { className: 'nb-list' }), thr = h('details', { className: 'nb-thr' });
  root.append(search, ov, bar, list, thr);

  const link = (id) => {
    if (!pend) pend = { a: id }; else if (id !== pend.a) pend.b = id;
    renderBar(); renderList();
  };
  function renderBar() {
    bar.replaceChildren();
    if (!pend) return;
    const rel = h('select', { 'aria-label': 'Quan hệ' }, REL.map((r) => h('option', { value: r, textContent: r })));
    bar.append(
      h('span', { textContent: pend.b ? `${pend.a} — ${pend.b}` : `Điểm A: ${pend.a}. Chọn điểm B.` }),
      pend.b ? [rel, h('button', { type: 'button', className: 'btn pri', textContent: 'Nối', onclick: () => {
        const t = [pend.a, rel.value, pend.b];
        if (!s.threads.some((x) => x.join('|') === t.join('|'))) { s.threads.push(t); store.persist(); onThreads(); toast('Đã nối sợi chỉ.'); }
        pend = null; renderBar(); renderList(); renderThr();
      } })] : null,
      h('button', { type: 'button', className: 'btn', textContent: 'Huỷ', onclick: () => { pend = null; renderBar(); renderList(); } }));
  }
  function renderThr() {
    thr.replaceChildren(
      h('summary', { textContent: `Sợi chỉ đã nối (${s.threads.length})` }),
      ...s.threads.map((t, i) => h('p', { className: 'nb-t' }, `${t[0]} ${t[1]} ${t[2]} `,
        h('button', { type: 'button', className: 'btn', textContent: 'Gỡ', onclick: () => { s.threads.splice(i, 1); store.persist(); onThreads(); renderThr(); } }))));
  }
  function renderList() {
    const led = tools.ledger();
    const groups = new Map();
    for (const e of led) {
      if (q && !fold(`${e.title} ${e.location} ${e.text} ${fv(e.facts)} ${e.doc}`).includes(q)) continue;
      if (!groups.has(e.doc)) groups.set(e.doc, []);
      groups.get(e.doc).push(e);
    }
    const nodes = c.documents.filter((d) => groups.has(d.id)).map((d) => h('section', { className: 'nb-doc' },
      h('header', {},
        h('label', { className: 'chk' },
          h('input', { type: 'checkbox', checked: pick.has(d.id), onchange: (ev) => {
            if (ev.target.checked) { pick.add(d.id); if (pick.size > 2) pick.delete(pick.values().next().value); } else pick.delete(d.id);
            renderList();
          } }),
          h('span', { textContent: `${d.id} · ${d.title}` })),
        h('button', { type: 'button', className: 'btn', textContent: 'Mở', onclick: () => onOpenDoc(d.id) })),
      groups.get(d.id).map((e) => h('div', { className: 'ent' + (pend && (pend.a === e.id || pend.b === e.id) ? ' sel' : '') },
        h('b', { textContent: `${e.id} · ${e.location}` }),
        h('p', { textContent: e.text }),
        Object.keys(e.facts).length ? h('ul', { className: 'facts' }, Object.entries(e.facts).map(([k, v]) => h('li', { textContent: `${k}: ${fv(v)}` }))) : null,
        h('button', { type: 'button', className: 'btn', textContent: 'Chỉ', 'aria-label': `Nối sợi chỉ từ ${e.id}`, onclick: () => link(e.id) })))));
    list.replaceChildren(...(nodes.length ? nodes : [h('p', { className: 'empty', textContent: led.length ? 'Không thấy chữ này.' : 'Sổ còn trống. Mở tài liệu, chọn công cụ, chạm vào điểm.' })]));
    ov.disabled = pick.size !== 2;
  }
  const refresh = () => { renderList(); renderBar(); renderThr(); };
  refresh();
  return { refresh };
}
