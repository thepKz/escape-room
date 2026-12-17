// Hàm phụ cho ui.js: siêu dữ liệu công cụ, phép đo, lựa chọn trả lời.
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const TOOL_META = {
  zoom: { label: 'Hạt bạc', key: '+ / -', icon: 'lens' },
  negative: { label: 'Âm bản', key: 'N', icon: 'uv' },
  redlight: { label: 'Đèn đỏ', key: 'R', icon: 'bulb' },
  overlay: { label: 'Chồng khung', key: 'O', icon: 'thread' },
  shadowRuler: { label: 'Thước bóng', key: 'M', icon: 'fit' },
  angleRuler: { label: 'Thước góc', key: 'G', icon: 'fit' },
  counter: { label: 'Bộ đếm', key: 'C', icon: 'list' },
  stampReader: { label: 'Dấu in', key: 'D', icon: 'note' },
};

export const MARK_MAX = { shadowRuler: 2, angleRuler: 3, counter: 99 };

// Màn "stub" thiếu `tools` trong dữ liệu: dùng bảng này. Dữ liệu có `tools` thì thắng.
const FALLBACK = {
  M2: ['stampReader'],
  M3: ['negative', 'zoom'],
  M7: ['zoom'],
  M8: ['overlay', 'zoom'],
  M9: ['angleRuler', 'counter', 'zoom'],
  M10: ['shadowRuler', 'zoom'],
  M11: ['redlight', 'counter', 'zoom'],
};
export const levelTools = (lv) => (lv.tools || FALLBACK[lv.id] || []).filter((t) => TOOL_META[t]);

// Nhãn lựa chọn cho màn chọn một mà dữ liệu chưa có nhãn.
export const OPTS = {
  M8: [
    { v: 'sharp-newer', l: 'Dấu sắc in sau' },
    { v: 'round-newer', l: 'Dấu tròn in sau' },
    { v: 'unknown', l: 'Không phân biệt được' },
  ],
  M9: [
    { v: 'A', l: 'A. Cách đều 15 độ, đứt đột ngột' },
    { v: 'B', l: 'B. Đều 15 độ, mờ dần rồi tắt' },
    { v: 'C', l: 'C. Thưa dần, mờ dần' },
    { v: 'D', l: 'D. Đều 20 độ, đứt đột ngột' },
  ],
  M10: [
    { v: 'off-on', l: 'Tắt rồi bật lại' },
    { v: 'weaker', l: 'Yếu đi' },
    { v: 'unchanged', l: 'Không đổi' },
    { v: 'other-source', l: 'Nguồn khác' },
  ],
  M11: [
    { v: 'far-lamp', l: 'Đèn xa ngoài biển' },
    { v: 'subject', l: 'Vật được chụp' },
    { v: 'film-defect', l: 'Lỗi phim' },
    { v: 'droplet', l: 'Giọt nước' },
  ],
  M12: [
    { v: 'A', l: 'A. Cả đảo mất điện đúng lúc đèn tắt.' },
    { v: 'B', l: 'B. Đèn cao tắt do bị che, không do mất điện; chưa rõ lý do che.' },
    { v: 'C', l: 'C. Đèn cao bị che vì có người ký khống.' },
    { v: 'D', l: 'D. Bóng cao hỏng, kho sáng nhờ máy dự phòng.' },
  ],
};

// Toạ độ chuẩn hoá: x theo bề rộng (1.5 đơn vị), y theo chiều cao (1 đơn vị).
const vec = (a, b) => [(b[0] - a[0]) * 1.5, -(b[1] - a[1])];
const deg = (v) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;

export function measure(mode, m) {
  if (mode === 'counter') return `Đã đếm ${m.length} điểm`;
  if (mode === 'shadowRuler') {
    if (m.length < 2) return 'Chạm hai điểm: chân vật và đầu bóng.';
    const v = vec(m[0], m[1]);
    return `Dài ${(Math.hypot(v[0], v[1]) * 100).toFixed(1)} đơn vị · góc ${deg(v).toFixed(1)} độ`;
  }
  if (mode === 'angleRuler') {
    if (m.length < 3) return 'Chạm 3 điểm: tâm, rồi hai vạch kề.';
    let d = Math.abs(deg(vec(m[0], m[1])) - deg(vec(m[0], m[2])));
    if (d > 180) d = 360 - d;
    return `Góc giữa hai vạch: ${d.toFixed(1)} độ`;
  }
  return '';
}

// Khớp tịnh tiến M5: khung chồng phải dời ngược lại độ lệch tay của nó.
export function alignInfo(lv, off, frames) {
  const t = frames.get(lv.frames?.[1])?.transform;
  const txt = `dx ${off[0].toFixed(3)} · dy ${off[1].toFixed(3)}`;
  if (!t) return { ok: true, txt };
  const tol = (lv.alignTolerance ?? 0.004) + 1e-9;
  const ok = Math.abs(-t.dx - off[0]) <= tol && Math.abs(-t.dy - off[1]) <= tol;
  return { ok, txt };
}
