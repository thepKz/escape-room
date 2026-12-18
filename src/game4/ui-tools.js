// Hàm phụ cho ui.js: siêu dữ liệu công cụ, phép đo, lựa chọn trả lời.
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const TOOL_META = {
  zoom: { label: 'Hạt bạc', key: '+ / -', icon: 'lens' },
  negative: { label: 'Âm bản', key: 'N', icon: 'uv' },
  redlight: { label: 'Đèn đỏ', key: 'R', icon: 'bulb' },
  overlay: { label: 'So hai ảnh', key: 'O', icon: 'thread' },
  shadowRuler: { label: 'Thước bóng', key: 'M', icon: 'fit' },
  angleRuler: { label: 'Thước góc', key: 'G', icon: 'fit' },
  counter: { label: 'Bộ đếm', key: 'C', icon: 'list' },
  stampReader: { label: 'Dấu in', key: 'D', icon: 'note' },
};

export const MARK_MAX = { shadowRuler: 2, angleRuler: 3, counter: 99 };

export const levelTools = level => level.tools.filter(tool => TOOL_META[tool]);

export const prompts = {
  M1:'Chạm ảnh chụp trước tiên.', M2:'Đổi giờ trên dấu in sang giờ tháp.',
  M3:'Cửa sổ kho sáng ở khung nào?', M4:'Giữ 70% vùng tối, để trắng tối đa 15%.',
  M5:'So ba mốc, xem chỗ nào lệch.', M6:'So vòm chân và mép gót giày.',
  M7:'Yên muốn rửa chung hai ảnh nào?', M8:'Gót nào in sau?',
  M9:'Đo góc giữa hai vạch kề.', M10:'So bóng hai vật ở hai khung.',
  M11:'Soi F12 đến F16 dưới đèn đỏ.', M12:'Chọn bốn ảnh rồi kiểm tra.',
};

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
