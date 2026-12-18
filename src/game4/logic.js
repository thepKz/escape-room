// Lõi logic thuần Game 4 "Khung Hình Cuối". Không DOM. ESM.
//

import { load, save, reset as resetKey } from '../shared/storage.js';

export const STATE_VERSION = 1;

const KEY_STATE = 'game4:state';
const KEY_PROGRESS = 'game4:progress';
const MAX_HINTS = 3;
const BASE_GAIN = 100;
const HINT_COST = 20;
const WRONG_COST = 5;
const MIN_GAIN = 20;

const SCARES = {
  S1: {
    when: (t, f, a) => t === 'testStrip' && f?.id === 'F11' && Number(a.sec) >= 16,
    text: 'Ảnh hiện dần trong khay: đỉnh tháp sáng rồi cháy đen.',
  },
  S2: {
    when: (t, f, a) => t === 'negative' && f?.id === 'F11' && Number(a.zoom) >= 2,
    text: 'Âm bản: đỉnh tháp trắng như một con mắt. Về dương bản chỉ là nền đen.',
  },
  S3: {
    when: (t, f) => t === 'redlight' && f?.id === 'F12',
    text: 'Dưới đèn đỏ lộ một chấm sáng nhỏ, đứng yên một chỗ.',
  },
};

// ---------- hàm thuần ----------

const uniq = (a) => Array.isArray(a) && new Set(a).size === a.length;
const sameSet = (a, b) => uniq(a) && uniq(b) && a.length === b.length && a.every((x) => b.includes(x));
const sameOrder = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]);
const isScalar = (v) => v !== null && v !== undefined && typeof v !== 'object';

/** Khoá so sánh dấu in "d.m.yy" + "HH:MM" (yy 99 -> 1999). */
export function stampKey(st) {
  const [d, m, y] = st.date.split('.').map(Number);
  const [h, mi] = st.time.split(':').map(Number);
  return (((1900 + y) * 100 + m) * 100 + d) * 10000 + h * 100 + mi;
}

/** Kiểm đáp án của một màn. Thuần, không đổi tham số. */
export function checkAnswer(level, value) {
  const a = level?.answer;
  if (!a) return false;
  const e = a.value;
  switch (a.type) {
    case 'order':
      return sameOrder(value, e);
    case 'value':
      return Array.isArray(e) ? sameOrder(value, e) : isScalar(value) && String(value) === String(e);
    case 'choice':
      return isScalar(value) && String(value) === String(e);
    case 'set':
      if (Array.isArray(e)) return sameSet(value, e);
      if (e && typeof e === 'object') {
        if (!value || typeof value !== 'object' || Object.keys(value).length !== Object.keys(e).length) return false;
        return Object.keys(e).every((k) => (Array.isArray(e[k]) ? sameSet(value[k], e[k]) : value[k] === e[k]));
      }
      return false;
    default:
      return false;
  }
}

export function minutes(time) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

export function towerTime(time, offset) {
  const total = (minutes(time) - offset + 1440) % 1440;
  return [Math.floor(total / 60), total % 60].map(part => String(part).padStart(2, '0')).join(':');
}

export function readShadow({ start, end, height }) {
  const dx = (end[0] - start[0]) * 150;
  const dy = (end[1] - start[1]) * 100;
  return { ratio: Math.hypot(dx, dy) / height, angle: Math.atan2(dy, dx) * 180 / Math.PI };
}

export function derive(level, data) {
  const byId = new Map(data.frames.map((f) => [f.id, f]));
  const shots = level.frames.map(id => byId.get(id));
  if (level.pieces) {
    if (new Set(shots.map(shot => stampKey(shot.stamp))).size !== shots.length) return null;
    return [...level.frames].sort((a, b) => stampKey(byId.get(a).stamp) - stampKey(byId.get(b).stamp));
  }
  if (level.strips && level.pass) {
    const ok = level.strips
      .filter((s) => s.shadow >= level.pass.shadowMin && s.clip <= level.pass.clipMax)
      .map((s) => s.sec);
    return ok.length === 1 ? ok[0] : null;
  }
  if (level.anchors && level.diffs) {
    const real = level.diffs.filter((d) => d.real);
    return real.length === 1
      ? { anchors: level.anchors.filter((x) => x.fixed).map((x) => x.id), mark: real[0].id }
      : null;
  }
  if (level.plates) {
    const ok = level.plates.filter((p) => p.foot === 'L' && p.chip === 'outer-rear');
    return ok.length === 1 ? ok[0].id : null;
  }
  if (level.bell) {
    const offset = minutes(byId.get(level.bell.frame).stamp.time) - minutes(level.bell.time);
    return shots.map(shot => towerTime(shot.stamp.time, offset));
  }
  if (level.id === 'M3') return shots.filter(shot => shot.window && shot.lamp).map(shot => shot.id);
  if (level.id === 'M7') return shots.filter(shot => shot.prints?.includes('round')).map(shot => shot.id);
  if (level.outline) {
    const cuts = level.outline.cuts.filter(([top, bottom]) => shots[0].prints.includes(bottom) &&
      !shots[0].prints.includes(top) && shots[1].prints.includes(top) && shots[1].prints.includes(bottom));
    return cuts.length === 1 ? { pick: `${cuts[0][0]}-newer`, people: 'unseen' } : null;
  }
  if (level.streaks) {
    const { count, spacingDeg, intensity, end } = level.streaks;
    const matches = level.options.filter(option => count === 6 && option.intensity === intensity &&
      option.end === end && option.spacing === spacingDeg);
    return matches.length === 1 ? matches[0].id : null;
  }
  if (level.shadows) {
    const [before, after] = level.frames.map(id => level.shadows[id]);
    const same = before.length === 2 && before.every((line, index) => {
      const first = readShadow(line);
      const last = readShadow(after[index]);
      return line.label === after[index].label && Math.abs(last.ratio / first.ratio - 1) <= level.limit.ratio &&
        Math.abs(last.angle - first.angle) <= level.limit.angle;
    });
    return same ? 'unchanged' : null;
  }
  if (level.id === 'M11') {
    const fixed = shots.length === 5 && shots.every(shot => shot.pinhole?.length === 2 &&
      shot.pinhole.every((coord, index) => Math.abs(coord - shots[0].pinhole[index]) <= level.tolerance));
    return fixed && new Set(shots.map(shot => JSON.stringify(shot.dust))).size === 5 ? 'film-defect' : null;
  }
  if (level.pins) {
    const pins = level.pins.filter(pin => level.required.includes(pin.topic)).map(pin => pin.id);
    const result = id => derive(data.levels.find(item => item.id === id), data);
    if (result('M2')?.[3] !== '23:47' || result('M5')?.mark !== 'd_thap' ||
        result('M9') !== 'A' || result('M10') !== 'unchanged') return null;
    return { pick: 'B', pins };
  }
  return null;
}

/** Phân tích đồ thị phụ thuộc. ok=false nếu có vòng (màn khoá vĩnh viễn). */
export function analyzeGraph(levels) {
  const play = levels.filter((l) => l.answer);
  const ids = new Set(play.map((l) => l.id));
  const needs = level => (level.needs || []).filter(id => ids.has(id));
  const done = new Set();
  const order = [];
  let moved = true;
  while (moved) {
    moved = false;
    for (const l of play) {
      if (!done.has(l.id) && needs(l).every((n) => done.has(n))) {
        done.add(l.id);
        order.push(l.id);
        moved = true;
      }
    }
  }
  return { ok: done.size === play.length && play.length === ids.size, order, locked: play.filter((l) => !done.has(l.id)).map((l) => l.id) };
}

const clone = (v) => JSON.parse(JSON.stringify(v ?? null));
const clampInt = (v, max) => Math.min(max, Math.max(0, Math.floor(Number(v)) || 0));

// ---------- engine ----------

export class Game4Engine {
  #d;
  #store;
  #byId;
  #levels;
  #frames;
  #s;

  constructor(data, { storage } = {}) {
    this.#d = data;
    this.#store = storage || { load, save, reset: resetKey };
    this.#frames = new Map(data.frames.map((f) => [f.id, f]));
    this.#levels = data.levels.filter((l) => l.answer);
    this.#byId = new Map(this.#levels.map((l) => [l.id, l]));
    if (!analyzeGraph(data.levels).ok) throw new Error('Đồ thị màn có vòng: có màn khoá vĩnh viễn.');
    this.#s = this.#fresh();
    this.#restore(this.#store.load(KEY_STATE, null));
    this.#store.save(KEY_PROGRESS, this.progress());
  }

  get state() {
    const s = structuredClone(this.#s);
    s.unlocked = this.#levels.filter((l) => this.#isUnlocked(l.id)).map((l) => l.id);
    s.done = this.#levels.filter((l) => this.#isDone(l.id)).map((l) => l.id);
    return s;
  }

  progress() {
    return { done: this.#levels.filter((l) => this.#isDone(l.id)).length, total: this.#levels.length };
  }

  reset() {
    this.#s = this.#fresh();
    this.#store.reset?.(KEY_STATE);
    this.#store.save(KEY_PROGRESS, this.progress());
    return [{ kind: 'say', text: 'Đã xoá tiến độ.' }];
  }

  dispatch(ev) {
    const fx = [];
    const say = (text) => fx.push({ kind: 'say', text });
    const s = this.#s;
    if (!ev || typeof ev !== 'object') {
      say('Sự kiện không hợp lệ.');
      return fx;
    }
    switch (ev.type) {
      case 'openFrame': {
        const f = this.#frames.get(ev.frame);
        if (!f) { say('Không có khung này trong cuộn.'); break; }
        const first = !s.framesSeen.includes(f.id);
        if (first) s.framesSeen.push(f.id);
        fx.push({ kind: 'reveal', what: 'frame', frame: f.id, edge: f.edge, first });
        break;
      }
      case 'tool': {
        if (!(this.#d.tools || []).includes(ev.tool)) { say('Công cụ không có.'); break; }
        const f = ev.frame === undefined ? null : this.#frames.get(ev.frame);
        if (ev.frame !== undefined && !f) { say('Không có khung này trong cuộn.'); break; }
        const args = ev.args && typeof ev.args === 'object' ? ev.args : {};
        if (!s.toolsUsed.includes(ev.tool)) s.toolsUsed.push(ev.tool);
        if (ev.tool === 'stampReader' && f) {
          if (f.stamp) fx.push({ kind: 'reveal', what: 'stamp', frame: f.id, date: f.stamp.date, time: f.stamp.time });
          else say('Dấu in lem do ẩm, không đọc được.');
        }
        if (ev.tool === 'testStrip' && f) {
          const lv = this.#levels.find((l) => l.strips && l.frames?.includes(f.id));
          const st = lv && this.#isUnlocked(lv.id) ? lv.strips.find((x) => x.sec === args.sec) : null;
          if (st) fx.push({ kind: 'reveal', what: 'strip', level: lv.id, sec: st.sec, shadow: st.shadow, clip: st.clip });
        }
        if (ev.tool === 'redlight' && f?.pinhole && this.#levels.some((l) => l.frames?.includes(f.id) && this.#isUnlocked(l.id))) {
          fx.push({ kind: 'reveal', what: 'pinhole', frame: f.id, at: f.pinhole });
        }
        for (const sc of this.#d.scares || []) {
          const def = SCARES[sc.id];
          if (!def || s.flags.scares[sc.id] || !this.#isUnlocked(sc.level) || (args.scene && args.scene !== sc.level)) continue;
          if (def.when(ev.tool, f, args)) {
            s.flags.scares[sc.id] = true;
            fx.push({ kind: 'chill', id: sc.id, level: sc.level, quiet: args.reducedMotion === true, text: def.text });
          }
        }
        break;
      }
      case 'ending': {
        if (s.flags.won && this.#d.endings.some(ending => ending.id === ev.id)) s.ending = ev.id;
        break;
      }
      case 'answer': {
        const lv = this.#byId.get(ev.level);
        if (!lv) { say('Không có màn này.'); break; }
        if (!this.#isUnlocked(lv.id)) { say('Màn đang khoá.'); break; }
        if (this.#isDone(lv.id)) { say('Màn này đã xong.'); break; }
        if (checkAnswer(lv, ev.value)) {
          const before = new Set(this.state.unlocked);
          s.answers[lv.id] = { value: clone(ev.value), ok: true };
          this.#recalc();
          fx.push({ kind: 'levelDone', level: lv.id, gain: this.#gain(lv.id), score: s.score });
          for (const id of this.state.unlocked) if (!before.has(id)) fx.push({ kind: 'unlock', level: id });
          if (this.progress().done === this.progress().total && !s.flags.won) {
            s.flags.won = true;
            fx.push({
              kind: 'win',
              score: s.score,
              endings: (this.#d.endings || []).map((e) => ({ id: e.id, label: e.label, line: e.line })),
            });
          }
        } else {
          s.wrong[lv.id] = (s.wrong[lv.id] || 0) + 1;
          s.answers[lv.id] = { value: clone(ev.value), ok: false };
          this.#wrongFx(lv, ev.value, say);
        }
        break;
      }
      case 'hint': {
        const lv = this.#byId.get(ev.level);
        if (!lv) { say('Không có màn này.'); break; }
        if (!this.#isUnlocked(lv.id)) { say('Màn đang khoá.'); break; }
        if (this.#isDone(lv.id)) { say('Màn này đã xong.'); break; }
        const n = s.hints[lv.id] || 0;
        if (n >= MAX_HINTS) { say('Hết gợi ý cho màn này.'); break; }
        s.hints[lv.id] = n + 1;
        fx.push({ kind: 'hint', level: lv.id, n: n + 1, text: this.#hintText(lv, n) });
        break;
      }
      case 'goto': {
        const lv = this.#byId.get(ev.level);
        if (!lv) { say('Không có màn này.'); break; }
        if (!this.#isUnlocked(lv.id)) {
          const miss = (lv.needs || []).filter((n) => this.#byId.has(n) && !this.#isDone(n));
          say(`Màn đang khoá. Cần xong: ${miss.join(', ')}.`);
          break;
        }
        s.current = lv.id;
        fx.push({ kind: 'reveal', what: 'level', level: lv.id, title: lv.title });
        break;
      }
      default:
        say('Sự kiện không hợp lệ.');
        return fx;
    }
    this.#persist();
    return fx;
  }

  // ---------- nội bộ ----------

  #fresh() {
    return {
      version: STATE_VERSION,
      current: analyzeGraph(this.#d.levels).order[0] ?? null,
      framesSeen: [],
      toolsUsed: [],
      answers: {},
      hints: {},
      wrong: {},
      score: 0,
      flags: { scares: {}, won: false },
    };
  }

  #isDone(id) {
    return this.#s.answers[id]?.ok === true;
  }

  #isUnlocked(id) {
    const l = this.#byId.get(id);
    return !!l && (l.needs || []).every((n) => !this.#byId.has(n) || this.#isDone(n));
  }

  #gain(id) {
    return Math.max(MIN_GAIN, BASE_GAIN - HINT_COST * (this.#s.hints[id] || 0) - WRONG_COST * (this.#s.wrong[id] || 0));
  }

  #recalc() {
    this.#s.score = this.#levels.reduce((t, l) => t + (this.#isDone(l.id) ? this.#gain(l.id) : 0), 0);
  }

  #persist() {
    this.#store.save(KEY_STATE, this.#s);
    this.#store.save(KEY_PROGRESS, this.progress());
  }

  #restore(raw) {
    if (!raw || typeof raw !== 'object' || raw.version !== STATE_VERSION) return;
    const s = this.#s;
    for (const id of analyzeGraph(this.#d.levels).order) {
      const a = raw.answers?.[id];
      const lv = this.#byId.get(id);
      if (!a || typeof a !== 'object' || !this.#isUnlocked(id)) continue;
      s.answers[id] = { value: a.value ?? null, ok: a.ok === true && checkAnswer(lv, a.value) };
    }
    for (const id of this.#byId.keys()) {
      const h = clampInt(raw.hints?.[id], MAX_HINTS);
      const w = clampInt(raw.wrong?.[id], 9999);
      if (h) s.hints[id] = h;
      if (w) s.wrong[id] = w;
    }
    if (Array.isArray(raw.framesSeen)) s.framesSeen = [...new Set(raw.framesSeen)].filter((f) => this.#frames.has(f));
    if (Array.isArray(raw.toolsUsed)) s.toolsUsed = [...new Set(raw.toolsUsed)].filter((t) => (this.#d.tools || []).includes(t));
    for (const sc of this.#d.scares || []) if (raw.flags?.scares?.[sc.id] === true) s.flags.scares[sc.id] = true;
    this.#recalc();
    s.flags.won = this.progress().done === this.progress().total;
    if (s.flags.won && this.#d.endings.some(ending => ending.id === raw.ending)) s.ending = raw.ending;
    if (this.#byId.has(raw.current) && this.#isUnlocked(raw.current)) s.current = raw.current;
    else s.current = this.#levels.find((l) => this.#isUnlocked(l.id) && !this.#isDone(l.id))?.id ?? s.current;
  }

  #hintText(lv, n) {
    if (lv.hints?.[n]) return lv.hints[n];
    const fr = lv.frames?.join(', ') || 'các màn đã xong';
    return [
      `Xem lại bằng chứng ở: ${fr}.`,
      'Dùng công cụ phù hợp để đối chiếu các khung với nhau.',
      'Đối chiếu kết quả với thẻ chứng và các màn đã xong.',
    ][n];
  }

  #wrongFx(lv, value, say) {
    let explained = false;
    if (lv.anchors && Array.isArray(value?.anchors)) {
      for (const id of value.anchors) {
        const a = lv.anchors.find((x) => x.id === id);
        if (a && !a.fixed && a.reject) { say(a.reject); explained = true; }
      }
    }
    if (lv.diffs && value?.mark) {
      const d = lv.diffs.find((x) => x.id === value.mark);
      if (d && !d.real && d.explain) return say(d.explain);
    }
    if (explained) return;
    if (lv.pieces && Array.isArray(value)) {
      const wrong = lv.answer.value.findIndex((frame,index) => value[index] !== frame);
      return say(`Xem lại vị trí ${wrong+1}. Đọc cạnh ngược theo mũi tên, đừng nhầm ngày 15.`);
    }
    if (lv.bell && Array.isArray(value)) {
      const wrong = lv.answer.value.findIndex((stamp,index) => value[index] !== stamp);
      return say(`Giờ ${lv.frames[wrong]} lệch. Máy nhanh hơn tháp, bạn lùi phút rồi đặt lại nhé.`);
    }
    const retry = {
      M3:'Tìm bốn ô có thanh ngang. Vũng nước không có thanh chia.',
      M4:'So cả hai số nhé. Quá 15% cháy sáng thì mất vạch.',
      M5:'Bạn cần ba mốc đứng yên và một vệt thật.',
      M6:'So cả bên chân và chỗ sứt ở gót, đừng chỉ nhìn vết sứt.',
      M7:'Yên cần hai ảnh. Cặp vòng tròn ở F07 là bánh xe.',
      M8:'Vết đè cho biết thứ tự, chưa cho biết số người.',
      M9:'Đặt tâm ở lăng kính, đừng đo từ đỉnh mái.',
      M10:'Bóng đèn tay ở F04 có nguồn riêng. So từng vật với chiều cao của nó.',
      M11:'Đèn tàu có đứng yên qua cả năm khung trắng không?',
      M12:'Bạn cần bốn dấu về giờ, vị trí và hai nguồn sáng. Ảnh không nói được động cơ.',
    };
    say(retry[lv.id] ?? lv.hints[0]);
  }
}
