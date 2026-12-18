// Logic thuần cho Game 3 "Tín Hiệu Cuối". Không DOM, không audio.

export const MORSE = Object.freeze({
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..',
  J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.',
  S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-',
  5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.',
});

const REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Bỏ dấu tiếng Việt: đ/Đ không tách được bằng NFD nên thay riêng.
export const stripAccents = (s) =>
  String(s ?? '').replace(/đ/g, 'd').replace(/Đ/g, 'D').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Chữ cách nhau ' ', từ cách nhau ' / '. Ký tự lạ bị bỏ.
export function encodeMorse(text) {
  return stripAccents(text).toUpperCase().split(/\s+/)
    .map((w) => [...w].map((c) => MORSE[c]).filter(Boolean).join(' '))
    .filter(Boolean)
    .join(' / ');
}

// Chấp nhận •, •, −, –, –, _ ; gộp khoảng trắng; chuẩn hóa dấu '/'.
export function normalizeMorse(s) {
  return String(s ?? '')
    .replace(/[••∙]/g, '.')
    .replace(/[−––_]/g, '-')
    .replace(/[^.\-/\s]/g, '')
    .split('/')
    .map((w) => w.trim().split(/\s+/).filter(Boolean).join(' '))
    .filter(Boolean)
    .join(' / ');
}

export function decodeMorse(code) {
  const n = normalizeMorse(code);
  if (!n) return '';
  return n.split(' / ').map((w) => w.split(' ').map((c) => REV[c] ?? '?').join('')).join(' ');
}

export function shiftChar(ch, n, alphabet = ALPHABET) {
  const i = alphabet.indexOf(ch.toUpperCase());
  if (i < 0) return ch;
  const L = alphabet.length;
  const r = alphabet[(((i + n) % L) + L) % L];
  return ch !== ch.toUpperCase() ? r.toLowerCase() : r;
}

export function caesar(text, n, alphabet = ALPHABET) {
  return [...stripAccents(text)].map((c) => shiftChar(c, n, alphabet)).join('');
}

export const frequencyOffset = (value, target) => Math.abs(value - target);

// 0 trong dung sai; tăng tuyến tính tới 1 khi lệch >= span.
export function staticLevel(offset, tolerance, span = tolerance * 8 || 1) {
  const o = Math.abs(offset);
  if (o <= tolerance) return 0;
  return Math.min(1, (o - tolerance) / Math.max(span - tolerance, 1e-9));
}

const orient = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const same = (a, b) => a.x === b.x && a.y === b.y;

// ponytail: chỉ tính giao cắt thật sự; chạm đầu mút/thẳng hàng không tính. Cần thì thêm kiểm tra on-segment.
export function segmentsCross(p1, p2, p3, p4) {
  if (same(p1, p3) || same(p1, p4) || same(p2, p3) || same(p2, p4)) return false;
  const d1 = orient(p3, p4, p1), d2 = orient(p3, p4, p2);
  const d3 = orient(p1, p2, p3), d4 = orient(p1, p2, p4);
  return d1 * d2 < 0 && d3 * d4 < 0;
}

const wireKey = (a, b) => [a, b].map(String).sort().join('|');

// wires: [[a,b]...] hoặc [{a,b}...]. Dây không phân biệt chiều, trùng lặp gộp một.
export function validateCircuit(wires, rules) {
  const { pairs = [], maxWires = Infinity, forbidCross = false, nodes = {} } = rules || {};
  const have = new Map();
  for (const w of wires || []) {
    const [a, b] = Array.isArray(w) ? w : [w.a, w.b];
    if (a === b) continue;
    have.set(wireKey(a, b), [a, b]);
  }
  const want = new Map(pairs.map(([a, b]) => [wireKey(a, b), [a, b]]));
  const missing = [...want].filter(([k]) => !have.has(k)).map(([, v]) => v);
  const extra = [...have].filter(([k]) => !want.has(k)).map(([, v]) => v);

  const list = [...have.values()];
  const crossings = [];
  if (forbidCross) {
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const P = [list[i][0], list[i][1], list[j][0], list[j][1]].map((id) => nodes[id]);
        if (P.every(Boolean) && segmentsCross(...P)) crossings.push([list[i], list[j]]);
      }
    }
  }

  const reason = have.size > maxWires ? 'too-many'
    : extra.length ? 'extra'
    : missing.length ? 'missing'
    : crossings.length ? 'cross'
    : 'ok';
  return { ok: reason === 'ok', reason, missing, extra, crossings };
}
