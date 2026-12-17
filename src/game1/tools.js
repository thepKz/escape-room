import { indexPoints } from './case-loader.js';

// Sự kiện: 'change' {tool} | 'reveal' {id,doc,point,facts} | 'deny' {id,reason,need?} | 'chill' {chill,trigger}
// ponytail: chỉ actions[0] mở khoá; các action sau chỉ để báo 'order'. Thêm chuỗi nhiều bước khi nhà thiết kế yêu cầu.
export class ToolState {
  constructor(c, { opened = [], tool = 'read' } = {}) {
    this.c = c;
    this.idx = indexPoints(c);
    this.tools = Object.keys(c.actions);
    this.tool = tool;
    this.opened = new Set(opened);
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
    return (this.c.chills ?? []).filter((ch) => !this.fired.has(ch.id) && (ch.whenAll ?? ch.trigger ?? []).every((id) => this.opened.has(id)));
  }
  apply(id) {
    const e = this.idx.get(id);
    if (!e) return { ok: false, reason: 'unknown' };
    if (this.opened.has(id)) return { ok: false, reason: 'open' };
    const [first, ...rest] = e.point.actions;
    if (this.tool !== first) {
      const r = rest.includes(this.tool) ? { reason: 'order', need: first } : { reason: 'tool' };
      this.emit('deny', { id, ...r });
      return { ok: false, ...r };
    }
    this.opened.add(id);
    const facts = e.point.facts ?? {};
    this.emit('reveal', { id, doc: e.doc, point: e.point, facts });
    for (const chill of this._due()) { this.fired.add(chill.id); this.emit('chill', { chill, trigger: id }); }
    return { ok: true, facts };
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
