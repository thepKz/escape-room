// Lõi logic Game 5 "Hải Đồ Đêm Bão". Thuần, không DOM.
//
// GHI CHÚ DỮ LIỆU (charts.json chưa có, lấy từ docs/game5-design.md):
// - Đồ thị mở khoá (PRE) và gợi ý màn 04-12 (HINTS_FALLBACK): chép từ tài liệu.
// - Màn 04-12 chỉ có `expect` (status "design"): tên input do engine đặt, xem buildChecks.
// - Dung sai không có trong dữ liệu dùng mặc định tài liệu: điểm đặt G5-06 15 m,
//   dist_to_R5 10 m, dist_m G5-10 10 m, phương vị đèn G5-08 1 độ, chênh nước dâng 0.03.
// - G5-06: offsetDeg không bắt buộc; chấm bằng khoảng cách tới F40 (<=15 m).
// - G5-09: needs_sprint = tốc độ > 1.5 nút bền (tài liệu). Hằng số 1.5/2.0 không nằm trong JSON.
// - Màn nào thiếu dữ liệu để dựng check bị bỏ qua: engine.skipped, không tính vào progress.total.
// - Lưu: 'game5:state' (version) và 'game5:progress' {done,total}.

import { load, save } from '../shared/storage.js';
import * as G from './geo.js';

const VERSION = 1;
const EVENTS = ['openChart', 'plotLeg', 'measure', 'answer', 'hint', 'goto'];
const MOMENT = { 'G5-07': 1, 'G5-10': 3 }; // khoảnh khắc rợn khi đặt đúng điểm

export const PRE = {
  'G5-01': [], 'G5-02': [], 'G5-03': [], 'G5-05': [],
  'G5-04': ['G5-01'],
  'G5-06': ['G5-04', 'G5-05'],
  'G5-07': ['G5-02', 'G5-03', 'G5-06'],
  'G5-08': ['G5-01', 'G5-07'],
  'G5-09': ['G5-02', 'G5-08'],
  'G5-10': ['G5-02', 'G5-09'],
  'G5-11': ['G5-04', 'G5-05'],
  'G5-12': ['G5-03', 'G5-10', 'G5-11'],
};

const HINTS_FALLBACK = {
  'G5-04': ['Chồng nhau là tàu nằm trên đường nối tháp và phao. Phao đã trôi: vẽ đường mới.', 'Thước nối T và B1, đi bộ sang hoa gió.', 'Răng gần đường nhất là thứ năm từ nam; compa B0-B1 khoảng 75 m.'],
  'G5-05': ['Mốc giờ của bảng là :20, không phải giờ tròn.', 'Nội suy tuyến tính hai mốc kẹp giờ cần.', '21:44 nằm giữa 21:20 (2.00) và 22:20 (2.70): 2.00 + 0.70×24/60.'],
  'G5-06': ['Chồng nhau: tàu trên đường 285, phía ngoài.', '28.6 tính từ mặt nước: trừ triều lúc 23:40 và nước dâng.', '24.95 nằm giữa 23 (1000 m) và 25 (1100 m).'],
  'G5-07': ['Đổi 102 sang hướng thật (G5-02).', '1 nút = 30.87 m/phút.', 'Còn khoảng 173 m, 2 nút = 61.7 m/phút.'],
  'G5-08': ['Đếm chớp: nhóm ba, một, hai.', 'La bàn cầm tay chỉ cộng biến sai. Vẽ phương vị ngược từ mỗi mốc.', 'Hai đường cắt nhau cách Bậc Tây khoảng 430 m về tây.'],
  'G5-09': ['C139 sang hướng thật; ba phút ở 3 nút.', 'Giờ rời 23:52, tàu áp sát 23:57.', '281 m / 5 phút khoảng 56 m/phút.'],
  'G5-10': ['Qua nửa đêm: 23:58 đến 00:00 là 2 phút.', '199 sang 200.', '2 nút × 14.93 phút khoảng 922 m.'],
  'G5-11': ['Nước trên đá = độ sâu + triều + nước dâng.', 'Cần >= 3.1.', 'R4: -0.8 + 3.80 = 3.00 < 3.1.'],
  'G5-12': ['Nối sáu điểm theo giờ.', 'Mỗi đoạn tính khoảng cách từ điểm đến đoạn.', 'Đoạn F54 đến M đi qua R1.'],
};

export function makeCtx(data) {
  const ch = data.charts[0];
  const C = data.constants;
  const teeth = ch.hazards.teeth.map((t) => ({ id: t.id, p: t.p }));
  const refs = { pt: ch.points, fix: ch.fixes, const: C };
  const res = (v) => {
    if (Array.isArray(v)) return v.map(res);
    if (typeof v !== 'string' || v[0] !== '$') return v;
    if (v === '$deviation_card') return data.deviation_card;
    if (v === '$hazards.teeth') return teeth;
    const [, ns, k] = v.match(/^\$(\w+)\.(.+)$/) || [];
    return refs[ns]?.[k] ?? v;
  };
  const fn = {
    bearing: G.bearing,
    dist: G.distance,
    c2t: (c) => G.c2t(c, data.deviation_card, C.variation_deg_E),
    redToTower: (t) => G.redToTower(t, C.red_ahead_s),
    spanSec: G.spanSec,
    tideAt: (t) => G.tideAt(data.tide, t),
    onLine: G.onLine,
    dr: G.dr,
    fix2: G.fix2,
    nearestApproach: G.nearestApproach,
  };
  return { ch, C, teeth, res, fn };
}

function buildChecks(L, x) {
  const { res, C } = x;
  const n = (input, expect, tol) => ({ input, kind: 'num', expect, tol });
  const p = (input, expect, tol) => ({ input, kind: 'pt', expect: res(expect), tol });
  const s = (input, expect) => ({ input, kind: 'str', expect });
  const b = (input, expect) => ({ input, kind: 'bool', expect });
  let checks = null;
  try {
    if (L.answer?.checks) {
      checks = L.answer.checks.map((c) => (typeof c.expect === 'string' ? s(c.input, c.expect) : n(c.input, c.expect, c.tol)));
    } else {
      const e = L.expect;
      switch (L.n) {
        case 4: checks = [n('bearing_TB1', e[0].expect, e[0].tol), s('tooth', e[1].expect), n('dist_B0B1', e[2].expect, e[2].tol), n('bearing_B0B1', e[3].expect, e[3].tol)]; break;
        case 5: checks = [n('table_2144', e[0].expect, e[0].tol), n('surge', C.surge_m, 0.03), n('table_2347', e[1].expect, e[1].tol), n('real_2347', e[1].expect + C.surge_m, e[1].tol)]; break;
        case 6: checks = [n('chart_depth', e.chart_depth, e.tol_depth), n('profile_dist', e.profile_dist_m, e.tol_dist), p('fix', e.fix, 15)]; break;
        case 7: checks = [p('fix', e.fix, e.dr_tol_m), n('dist_to_R5', e.dist_to_R5_m, 10), n('eta_s', e.eta_s, e.tol_s), n('water_over_R5', e.water_over_R5, e.tol_water), b('grounds', e.grounds)]; break;
        case 8: checks = [s('light_A', e.lights.A), s('light_B', e.lights.B), n('bearing_A', e.true_bearings[0], 1), n('bearing_B', e.true_bearings[1], 1), p('fix', e.fix, e.tol_m), n('drift_m', e.drift_m, e.tol_drift)]; break;
        case 9: checks = [n('bearing_S_M', e.bearing_S_M, e.tol_b), n('dist_m', e.dist_m, e.tol_d), n('speed_kn', e.speed_kn, e.tol_kn), b('needs_sprint', e.needs_sprint)]; break;
        case 10: checks = [n('span_min', e.span_min, e.tol), n('dist_m', e.dist_m, 10), p('fix', e.fix, e.tol_m)]; break;
        case 11: checks = [...Object.entries(e.passable).map(([k, v]) => b('passable_' + k, v)), { input: 'first_ok_R1', kind: 'time', expect: e.firstOk_R1, tol: e.tol_min }]; break;
        case 12: checks = [n('nearest_approach', e.nearest_approach_m, e.tol), s('choice', e.choice)]; break;
        default: return null;
      }
    }
  } catch { return null; }
  const ok = (c) =>
    c.expect !== undefined && c.expect !== null &&
    !(c.kind === 'num' && !(Number.isFinite(c.expect) && Number.isFinite(c.tol))) &&
    !(c.kind === 'pt' && !(Array.isArray(c.expect) && Number.isFinite(c.tol))) &&
    !(c.kind === 'time' && !Number.isFinite(c.tol));
  return checks && checks.length && checks.every(ok) ? checks : null;
}

const normStr = (v) => {
  const t = String(v).trim();
  return /^\d{1,2}:\d{2}(:\d{2})?$/.test(t) ? G.fmtTime(G.parseTime(t)) : t;
};

function pass(c, v) {
  if (v === undefined || v === null) return false;
  switch (c.kind) {
    case 'num': return Math.abs(Number(v) - c.expect) <= c.tol + 1e-9;
    case 'bool': return v === c.expect;
    case 'str': return normStr(v) === normStr(c.expect);
    case 'time': {
      const a = G.parseTime(String(v));
      const e = G.parseTime(c.expect);
      return Math.min(G.spanSec(a, e), G.spanSec(e, a)) <= c.tol * 60;
    }
    case 'pt': {
      const q = Array.isArray(v) ? v : [v.x, v.y];
      return G.distance(q, c.expect) <= c.tol;
    }
    default: return false;
  }
}

const fresh = () => ({ version: VERSION, current: null, opened: {}, done: {}, hints: {}, attempts: {}, plots: {}, chill: {}, won: false });

export class Game5Engine {
  constructor(data, { storage = { load, save } } = {}) {
    this.data = data;
    this.storage = storage;
    this.ctx = makeCtx(data);
    this.L = {};
    this.ids = [];
    this.skipped = [];
    for (const L of data.levels) {
      const checks = buildChecks(L, this.ctx);
      if (checks) { this.L[L.id] = { L, checks }; this.ids.push(L.id); } else this.skipped.push(L.id);
    }
    this.s = fresh();
    const saved = storage.load('game5:state', null);
    if (saved && saved.version === VERSION) {
      for (const k of Object.keys(fresh())) if (saved[k] !== undefined) this.s[k] = saved[k];
      for (const k of Object.keys(this.s.done)) if (!this.L[k]) delete this.s.done[k];
    }
  }

  get state() { return this.s; }

  progress() {
    return { done: this.ids.filter((i) => this.s.done[i]).length, total: this.ids.length };
  }

  reset() {
    this.s = fresh();
    this._persist();
  }

  isUnlocked(id) {
    return !!this.L[id] && (PRE[id] || []).every((p) => !this.L[p] || this.s.done[p]);
  }

  _persist() {
    this.storage.save('game5:state', this.s);
    this.storage.save('game5:progress', this.progress());
  }

  _id(ev) {
    let v = ev?.id ?? ev?.n ?? this.s.current;
    if (typeof v === 'number') v = 'G5-' + String(v).padStart(2, '0');
    return v;
  }

  _pt(v) {
    if (Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)) return v;
    if (v && Number.isFinite(v.x) && Number.isFinite(v.y)) return [v.x, v.y];
    if (typeof v === 'string') return this.ctx.ch.points[v] || this.ctx.ch.fixes[v] || null;
    return null;
  }

  _measure(ev) {
    const { fn } = this.ctx;
    const a = this._pt(ev.a);
    const b = this._pt(ev.b);
    const r = (v, k = 10) => Math.round(v * k) / k;
    let value;
    switch (ev.tool) {
      case 'bearing': if (a && b) value = r(G.bearing(a, b)); break;
      case 'dist': if (a && b) value = r(G.distance(a, b)); break;
      case 'c2t': value = fn.c2t(Number(ev.compass)); break;
      case 'tide': value = r(fn.tideAt(ev.time), 100); break;
      case 'red': value = fn.redToTower(ev.label); break;
      case 'span': value = fn.spanSec(ev.t1, ev.t2); break;
      default: break;
    }
    if (value === undefined || Number.isNaN(value)) return { kind: 'say', text: 'Phép đo không hợp lệ.' };
    return { kind: 'reveal', what: 'measure', tool: ev.tool, value };
  }

  dispatch(ev) {
    const fx = [];
    const say = (text, extra) => fx.push({ kind: 'say', text, ...extra });
    const s = this.s;
    const t = ev?.type;
    if (!EVENTS.includes(t)) { say('Sự kiện không hợp lệ.'); return fx; }
    if (t === 'measure') { fx.push(this._measure(ev)); return fx; }
    const id = this._id(ev);
    const lv = this.L[id];
    if (!lv) { say('Không có màn này.'); return fx; }
    if (!this.isUnlocked(id)) { say('Màn chưa mở khoá.'); return fx; }

    switch (t) {
      case 'goto':
        s.current = id;
        say(lv.L.title);
        break;
      case 'openChart':
        s.current = id;
        s.opened[id] = true;
        say(lv.L.goal || lv.L.title);
        fx.push({ kind: 'reveal', what: 'chart', id, chart: this.ctx.ch.id });
        break;
      case 'plotLeg': {
        let pt = null;
        if (ev.point !== undefined) pt = this._pt(ev.point);
        else {
          const from = this._pt(ev.from);
          if (from && Number.isFinite(+ev.bearing) && Number.isFinite(+ev.dist)) pt = G.project(from, +ev.bearing, +ev.dist);
        }
        if (!pt) { say('Điểm không hợp lệ.'); break; }
        const name = ev.name || 'fix';
        (s.plots[id] ??= {})[name] = pt;
        fx.push({ kind: 'reveal', what: 'point', id, name, point: pt });
        const m = MOMENT[id];
        if (m && name === 'fix' && !s.chill[m]) {
          const c = lv.checks.find((k) => k.input === 'fix');
          if (c && pass(c, pt)) { s.chill[m] = true; fx.push({ kind: 'chill', moment: m }); }
        }
        break;
      }
      case 'answer': {
        if (s.done[id]) { say('Màn này đã xong.'); break; }
        const vals = ev.values || {};
        const plots = s.plots[id] || {};
        if (id === 'G5-08' && !s.chill[2] && vals.light_A === 'S') { s.chill[2] = true; fx.push({ kind: 'chill', moment: 2 }); }
        s.attempts[id] = (s.attempts[id] || 0) + 1;
        const failed = lv.checks.filter((c) => !pass(c, vals[c.input] ?? plots[c.input])).map((c) => c.input);
        if (failed.length) { say('Chưa đúng. Kiểm lại số đo và công cụ.', { failed }); break; }
        const before = new Set(this.ids.filter((i) => this.isUnlocked(i)));
        s.done[id] = true;
        fx.push({ kind: 'levelDone', id, hints: s.hints[id] || 0, attempts: s.attempts[id] });
        for (const i of this.ids) if (!s.done[i] && !before.has(i) && this.isUnlocked(i)) fx.push({ kind: 'unlock', id: i });
        const p = this.progress();
        if (p.done === p.total && !s.won) { s.won = true; fx.push({ kind: 'win' }); }
        break;
      }
      case 'hint': {
        const hs = lv.L.hints || HINTS_FALLBACK[id];
        if (!hs) { say('Màn này chưa có gợi ý.'); break; }
        const k = Math.min((s.hints[id] || 0) + 1, 3);
        s.hints[id] = k;
        fx.push({ kind: 'hint', id, index: k, text: hs[k - 1] });
        break;
      }
      default: break;
    }
    this._persist();
    return fx;
  }
}
