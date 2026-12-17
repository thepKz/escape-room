// Hai thước chạy đều. Giờ tháp = giờ đỏ + shift. Trả {time:'HH:MM', day:-1|0|1} (day = đổi ngày khi qua nửa đêm).
const parse = (t) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(t).trim());
  if (!m || +m[1] > 23 || +m[2] > 59) throw new RangeError(`giờ sai: ${t}`);
  return +m[1] * 60 + +m[2];
};
const fmt = (n) => `${String((n / 60) | 0).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
function move(time, d) {
  if (!Number.isInteger(d)) throw new RangeError(`shift phải là số nguyên: ${d}`);
  const t = parse(time) + d;
  return { time: fmt(((t % 1440) + 1440) % 1440), day: Math.floor(t / 1440) };
}
export const redToTower = (time, shift) => move(time, shift);
export const towerToRed = (time, shift) => move(time, -shift);
export const shiftRange = (c) => c.clocks.shiftRange;
export const initialShift = (c) => c.clocks.initialShift ?? 0;
export const clampShift = (c, s) => { const [lo, hi] = shiftRange(c); return Math.min(hi, Math.max(lo, Math.round(s))); };
