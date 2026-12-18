import { instrument, key, pressed, series } from './instrument.js';

const land = { B: [2, 'Bến Trong'], C: [4, 'Bãi Cạn'], R: [6, 'Răng Lược'] };
const buoys = ['Cũ', 'Mới'];

export default instrument({
  initial: { active: 0, rays: ['', ''] },
  move(state, action, target) {
    const index = action in land ? state.active : Number(action);
    if (!(action in land) && !target) return { ...state, active: index };
    const rays = state.rays.slice();
    rays[index] = target || action;
    return { active: 1 - index, rays };
  },
  view({ active, rays }) {
    const lines = rays.map((port, index) => port ? `<path class="ray ray-${index}" d="M0 160L${land[port][0] * 40} 0"/>` : '').join('');
    return `<div class="chart"><svg viewBox="0 0 240 160" aria-hidden="true">
      ${series(7, (index) => `<path d="M${40 * index} 0v160"/>`)}${series(5, (index) => `<path d="M0 ${40 * index}h240"/>`)}
      ${lines}<circle cy="160" r="4"/><text x="6" y="156">Tháp</text></svg>
      ${Object.entries(land).map(([id, [position, name]]) => key(id, id, `class="land" style="left:${position / 6 * 100}%" aria-label="${name}" data-drop="${id}"`)).join('')}
      ${buoys.map((label, index) => key(index, label, `class="buoy" style="left:${(1 + index * 2) / 6 * 100}%" data-drag ${pressed(active === index)}`)).join('')}</div>
      <output>${rays.some(Boolean) ? rays.map((port, index) => `${buoys[index]}: ${land[port]?.[1] || 'chưa nối'}`).join(', ') : 'B: Bến Trong, C: Bãi Cạn, R: Răng Lược'}</output>`;
  },
  encode: ({ rays }) => rays.every(Boolean) ? rays.join('') : null,
  submit: 'Kiểm tra đường', miss: ({ rays }) => `Tia ${rays[0] === 'B' ? 'Mới' : 'Cũ'} lệch phao. Nối từ tháp qua giữa phao nhé.`,
});
