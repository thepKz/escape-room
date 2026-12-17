import { indexPoints } from './case-loader.js';

export function applyTool(point, action, step = 0) {
  if (!point) return { ok: false, reason: 'unknown' };
  const need = point.actions[step];
  if (!need) return { ok: false, reason: 'open' };
  if (need !== action) return { ok: false, reason: point.actions.includes(action) ? 'order' : 'tool', need };
  const complete = step + 1 === point.actions.length;
  return { ok: true, step: step + 1, complete, facts: complete ? point.facts ?? {} : null };
}

export const dueChills = (data, opened, fired) => data.chills.filter(chill =>
  !fired.has(chill.id) && chill.whenAll.every(id => opened.has(id)));

export class ToolState {
  constructor(c, { opened = [], tool = 'read' } = {}) {
    this.c = c;
    this.idx = indexPoints(c);
    this.tools = Object.keys(c.actions);
    this.tool = tool;
    this.opened = new Set(opened);
    this.steps = {};
    this.fired = new Set();
    this.h = {};
    for (const ch of this._due()) this.fired.add(ch.id); // khôi phục: không phát lại
  }
  on(ev, fn) { (this.h[ev] ||= new Set()).add(fn); return () => this.h[ev].delete(fn); }
  emit(ev, d) { for (const fn of this.h[ev] ?? []) fn(d); }
  set(tool) {
    if (!this.tools.includes(tool)) throw new Error(`công cụ lạ: ${tool}`);
    this.tool = tool; this.emit('change', { tool });
  }
  isOpen(id) { return this.opened.has(id); }
  _due() {
    return dueChills(this.c, this.opened, this.fired);
  }
  apply(id) {
    const e = this.idx.get(id);
    if (!e) return { ok: false, reason: 'unknown' };
    if (this.opened.has(id)) return { ok: false, reason: 'open' };
    const result = applyTool(e.point, this.tool, this.steps[id]);
    if (!result.ok) {
      this.emit('deny', { id, ...result });
      return result;
    }
    this.steps[id] = result.step;
    if (!result.complete) return result;
    this.opened.add(id);
    const facts = e.point.facts ?? {};
    this.emit('reveal', { id, doc: e.doc, point: e.point, facts });
    for (const chill of this._due()) { this.fired.add(chill.id); this.emit('chill', { chill, trigger: id }); }
    return result;
  }
  // Sổ bằng chứng: các point đã mở kèm facts.
  ledger() {
    return [...this.opened].filter((id) => this.idx.has(id)).map((id) => {
      const { doc, point } = this.idx.get(id);
      return { id, doc: doc.id, title: doc.title, location: point.location, text: point.text, facts: point.facts ?? {} };
    });
  }
  snapshot() { return [...this.opened]; }
}
