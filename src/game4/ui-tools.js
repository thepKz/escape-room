// Hàm phụ cho ui.js: siêu dữ liệu công cụ, phép đo, lựa chọn trả lời.
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const TOOL_META = {
  zoom: { label: 'Phóng ảnh', key: 'cộng hoặc trừ', icon: 'lens' },
  negative: { label: 'Đảo màu', key: 'N', icon: 'uv' },
  redlight: { label: 'Đèn đỏ', key: 'R', icon: 'bulb' },
  overlay: { label: 'So hai ảnh', key: 'O', icon: 'thread' },
  shadowRuler: { label: 'Đo bóng', key: 'M', icon: 'fit' },
  angleRuler: { label: 'Đo góc', key: 'G', icon: 'fit' },
  counter: { label: 'Đếm điểm', key: 'C', icon: 'list' },
  stampReader: { label: 'Xem giờ', key: 'D', icon: 'note' },
};

export const MARK_MAX = { shadowRuler: 2, angleRuler: 3, counter: 99 };

export const levelTools = level => level.tools.filter(tool => TOOL_META[tool]);

export const instruction = (level, negative) => !negative && level.positiveTask || level.task;
export const filmLabel = piece => `Số ${piece.edgeShown}, mép ${piece.upsideDown ? 'trái' : 'phải'}`;
export const filmNumber = piece => piece.upsideDown ? [...piece.edgeShown].reverse().join('') : piece.edgeShown;

export function gameLinks(links = []) {
  return links.filter(link => [1,2,3,4,5].includes(link.game))
    .map(link => `<a class="g4-link" href="game${link.game}.html">${esc(link.label)}</a>`).join('');
}

const vec = (a, b) => [(b[0] - a[0]) * 1.5, -(b[1] - a[1])];
const deg = (v) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;

export function measure(mode, m) {
  if (mode === 'counter') return `Đã đếm ${m.length} điểm`;
  if (mode === 'shadowRuler') {
    if (m.length < 2) return 'Chạm hai điểm: chân vật và đầu bóng.';
    const v = vec(m[0], m[1]);
    return `Dài ${(Math.hypot(v[0], v[1]) * 100).toFixed(1)} đơn vị, góc ${deg(v).toFixed(1)} độ`;
  }
  if (mode === 'angleRuler') {
    if (m.length < 3) return 'Chấm giữa đèn rồi chấm hai tia sát nhau.';
    let d = Math.abs(deg(vec(m[0], m[1])) - deg(vec(m[0], m[2])));
    if (d > 180) d = 360 - d;
    return `Góc giữa hai tia: ${d.toFixed(1)} độ`;
  }
  return '';
}

// Khớp tịnh tiến M5: khung chồng phải dời ngược lại độ lệch tay của nó.
export function alignInfo(lv, off, frames) {
  const t = frames.get(lv.frames?.[1])?.transform;
  if (!t) return { ok:true, txt:'' };
  const tol = (lv.alignTolerance ?? 0.004) + 1e-9;
  const horizontal = -t.dx - off[0], vertical = -t.dy - off[1];
  const directions = [];
  if (Math.abs(horizontal) > tol) directions.push(horizontal < 0 ? 'sang trái' : 'sang phải');
  if (Math.abs(vertical) > tol) directions.push(vertical < 0 ? 'lên' : 'xuống');
  return { ok: !directions.length, txt: directions.length ? `Dịch ${directions.join(' và ')}.` : 'Đã khớp.' };
}
