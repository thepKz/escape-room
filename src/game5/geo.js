// Hàm thuần hải đồ Game 5. Hệ tọa độ: gốc = tháp, x Đông, y Bắc, đơn vị mét.
// Hướng thật 0..360 từ Bắc theo chiều kim đồng hồ.
// distance trả MÉT theo lưới tài liệu (toNm đổi sang hải lý nếu cần).
// ponytail: triều nội suy tuyến tính theo mốc, không cos; dòng/gió chỉ qua applyCurrent. Nâng khi cần sát hơn.

export const KN = 30.87; // m/phút ứng với 1 nút (theo tài liệu)
export const NM = 1852;
export const DEVIATION_CARD = [[0, 1], [45, 2], [90, 1], [135, 0], [180, -1], [225, -2], [270, -1], [315, 0], [360, 1]];

const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const norm = (d) => ((d % 360) + 360) % 360;
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

export function bearing(a, b) {
  return norm(deg(Math.atan2(b[0] - a[0], b[1] - a[1])));
}
export function distance(a, b) {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}
export const dist = distance;
export const toNm = (m) => m / NM;

export function project(p, brg, d) {
  return [p[0] + d * Math.sin(rad(brg)), p[1] + d * Math.cos(rad(brg))];
}
export const along = project;

// hiệu có dấu b - a trong (-180, 180]
export function angleDiff(a, b) {
  const d = norm(b - a);
  return d > 180 ? d - 360 : d;
}

export function pointInPolygon(p, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    if (distToSegment(p, poly[j], poly[i]) <= 1e-9) return true;
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function distToSegment(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2));
  return distance(p, [a[0] + t * dx, a[1] + t * dy]);
}

const segInt = (a, b, c, d) => (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0)
  || Math.min(distToSegment(a,c,d), distToSegment(b,c,d), distToSegment(c,a,b), distToSegment(d,a,b)) <= 1e-9;

// hazards: [{id, p}] (răng, coi bán kính thr) hoặc [{id, poly}]. Trả mảng id bị cắt.
export function segmentCrossesHazard(a, b, hazards, thr = 10) {
  return hazards
    .filter((h) => {
      if (h.poly) {
        return pointInPolygon(a, h.poly) || pointInPolygon(b, h.poly) || h.poly.some((q, i) => segInt(a, b, q, h.poly[(i + 1) % h.poly.length]));
      }
      return distToSegment(h.p, a, b) <= thr;
    })
    .map((h) => h.id);
}

// nội suy tuyến tính rows[k][i] -> rows[k][j]; ngoài khoảng trả null
function interp(rows, x, i = 0, j = 1) {
  if (!(x >= rows[0][i] && x <= rows[rows.length - 1][i])) return null;
  for (let k = 1; k < rows.length; k++) {
    const a = rows[k - 1];
    const b = rows[k];
    if (x <= b[i]) return a[j] + ((b[j] - a[j]) * (x - a[i])) / (b[i] - a[i]);
  }
  return null;
}
export const profileDepth = (rows, d) => interp(rows, d, 0, 1);
export const profileDist = (rows, depth) => interp(rows, depth, 1, 0);

// độ sâu hải đồ tại điểm: răng (<=5 m) hoặc dọc đường mặt cắt (lệch <=3 độ từ tháp); không có -> null
export function depthAt(chart, point) {
  for (const t of chart.hazards?.teeth || []) if (distance(t.p, point) <= 5) return t.depth;
  const brg = bearing([0, 0], point);
  const d = distance([0, 0], point);
  for (const [k, pr] of Object.entries(chart.profiles || {})) {
    if (Math.abs(angleDiff(brg, Number(k))) <= 3) return profileDepth(pr.rows, d);
  }
  return null;
}

// ---- giờ ----
export function parseTime(t) {
  if (typeof t === 'number') return t;
  const [h, m, s = 0] = String(t).split(':').map(Number);
  return h * 3600 + m * 60 + s;
}
export function fmtTime(sec) {
  const s = ((Math.round(sec) % 86400) + 86400) % 86400;
  const p = (n) => String(n).padStart(2, '0');
  return `${p((s / 3600) | 0)}:${p(((s % 3600) / 60) | 0)}:${p(s % 60)}`;
}
export function spanSec(t1, t2) {
  const d = parseTime(t2) - parseTime(t1);
  return d < 0 ? d + 86400 : d;
}
export function redToTower(label, aheadS = 240) {
  return fmtTime(parseTime(label) - aheadS);
}

// table: {marks:[["HH:MM", m], ...]} hoặc mảng marks. time: chuỗi hoặc giây. Qua 00:00 an toàn.
export function tideAt(table, time) {
  const marks = [];
  let off = 0;
  let prev = -1;
  for (const [t, h] of table.marks || table) {
    let s = parseTime(t) + off;
    if (s < prev) { off += 86400; s += 86400; }
    marks.push([s, h]);
    prev = s;
  }
  let q = parseTime(time);
  if (q < marks[0][0]) q += 86400;
  if (q <= marks[0][0]) return marks[0][1];
  for (let i = 1; i < marks.length; i++) {
    if (q <= marks[i][0]) {
      const [t0, h0] = marks[i - 1];
      const [t1, h1] = marks[i];
      return h0 + ((h1 - h0) * (q - t0)) / (t1 - t0);
    }
  }
  return marks[marks.length - 1][1];
}
const tideRange = (table) => {
  const m = table.marks || table;
  const first = parseTime(m[0][0]);
  let last = parseTime(m[m.length - 1][0]);
  if (last < first) last += 86400;
  return [first, last, Math.max(...m.map((x) => x[1]))];
};

// nước trên đá = độ sâu hải đồ + triều + dâng
export const waterOver = (table, depth, time, surge = 0) => depth + tideAt(table, time) + surge;
export const passable = (table, depth, need, surge = 0) => depth + tideRange(table)[2] + surge >= need;
export function firstOk(table, depth, need, surge = 0) {
  const [first, last] = tideRange(table);
  for (let s = first; s <= last; s += 60) {
    if (depth + tideAt(table, s) + surge >= need) return fmtTime(s).slice(0, 5);
  }
  return null;
}

// ---- hàng hải ----
export function c2t(c, card = DEVIATION_CARD, varE = 2) {
  const dev = Math.round(interp(card, norm(c)) ?? 0);
  return norm(Math.round(c) + dev + varE);
}
export const dr = (from, trueDeg, kn, min) => project(from, trueDeg, kn * KN * min);
export function applyCurrent(p, heading, kn, setDeg, driftKn, min) {
  return project(project(p, heading, kn * KN * min), setDeg, driftKn * KN * min);
}
export const etaSeconds = (a, b, kn) => (distance(a, b) / (kn * KN)) * 60;
export const speedKn = (m, min) => m / (min * KN);

// đường nối a-b (kéo dài): id răng gần đường nhất trong ngưỡng, không có -> null
export function onLine(a, b, pts, thr = 10) {
  const l = distance(a, b);
  let best = null;
  let bd = Infinity;
  for (const q of pts) {
    const d = Math.abs(cross(a, b, q.p)) / l;
    if (d < bd) { bd = d; best = q.id; }
  }
  return bd <= thr ? best : null;
}
// hiệu phương vị tàu->a và tàu->b (kính ngắm hai chấm); 0 = chồng nhau
export const offsetDeg = (ship, a, b) => angleDiff(bearing(ship, a), bearing(ship, b));

// phương vị brgA/brgB là hướng TỪ tàu TỚI mốc; trả vị trí tàu hoặc null nếu song song
export function fix2(markA, brgA, markB, brgB) {
  const ua = [Math.sin(rad(brgA)), Math.cos(rad(brgA))];
  const ub = [Math.sin(rad(brgB)), Math.cos(rad(brgB))];
  const det = ub[0] * ua[1] - ua[0] * ub[1];
  if (Math.abs(det) < 1e-9) return null;
  const dx = markA[0] - markB[0];
  const dy = markA[1] - markB[1];
  const t = (ub[0] * dy - dx * ub[1]) / det;
  return [markA[0] - t * ua[0], markA[1] - t * ua[1]];
}

// track: mảng điểm; pts: [{id,p}]. Khoảng cách nhỏ nhất điểm-đoạn (m).
export function nearestApproach(track, pts) {
  let m = Infinity;
  for (let i = 0; i < track.length - 1; i++) {
    for (const q of pts) m = Math.min(m, distToSegment(q.p, track[i], track[i + 1]));
  }
  return m;
}
