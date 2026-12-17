// Copy data/game1/case.json sang public/data/game1/case.json. Vite phục vụ public/ ở gốc '/'.
export async function loadCase() {
  const r = await fetch('/data/game1/case.json');
  if (!r.ok) throw new Error(`case.json ${r.status}`);
  const c = await r.json();
  const errs = validateCase(c);
  if (errs.length) console.warn('case.json lỗi:', errs);
  return c;
}

export function indexPoints(c) {
  const m = new Map();
  for (const doc of c.documents) for (const point of doc.points) m.set(point.id, { doc, point });
  return m;
}

export function validateCase(c) {
  const e = [];
  const acts = new Set(Object.keys(c.actions ?? {}));
  const rels = new Set(c.scoring?.relations ?? []);
  const docIds = new Set(), pts = new Set();
  for (const d of c.documents ?? []) {
    if (docIds.has(d.id)) e.push(`tờ trùng id: ${d.id}`);
    docIds.add(d.id);
    for (const p of d.points ?? []) {
      if (pts.has(p.id)) e.push(`point trùng id: ${p.id}`);
      pts.add(p.id);
      if (!p.actions?.length) e.push(`point ${p.id} không có action`);
      for (const a of p.actions ?? []) if (!acts.has(a)) e.push(`action lạ ở ${p.id}: ${a}`);
    }
  }
  const chk = (id, where) => { if (!pts.has(id)) e.push(`${where} trỏ tới point không có: ${id}`); };
  const fids = new Set((c.focuses ?? []).map((f) => f.id));
  for (const f of c.focuses ?? []) {
    for (const r of f.requires ?? []) if (!fids.has(r)) e.push(`${f.id} requires focus lạ: ${r}`);
    for (const o of f.overlays ?? []) if (!c.overlays?.[o]) e.push(`${f.id} overlay lạ: ${o}`);
    (f.evidence ?? []).forEach((group, gi) => {
      if (!group.length) e.push(`${f.id} nhóm ${gi} rỗng`);
      for (const t of group) {
        if (t.length !== 3) { e.push(`${f.id} nhóm ${gi} sợi sai dạng`); continue; }
        chk(t[0], `${f.id} evidence`); chk(t[2], `${f.id} evidence`);
        if (!rels.has(t[1])) e.push(`${f.id} quan hệ lạ: ${t[1]}`);
      }
    });
  }
  for (const [k, o] of Object.entries(c.overlays ?? {})) for (const id of o.points ?? []) chk(id, `overlay ${k}`);
  for (const ch of c.chills ?? []) for (const id of ch.whenAll ?? ch.trigger ?? []) chk(id, `chill ${ch.id}`);
  for (const id of c.openingDocuments ?? []) if (!docIds.has(id)) e.push(`openingDocuments trỏ tờ không có: ${id}`);
  return e;
}
