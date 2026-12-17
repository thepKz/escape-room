// ScareManager: quyết định khoảnh khắc rợn nào được phát, theo data/shared/scares.json.
// Hàm thuần theo thời gian chơi (phút) truyền vào, nên test được bằng node. Không phát nếu quiet = true thì chỉ trả bản 'quiet'.
import { load, save } from './storage.js';
import { prefs, reducedMotion } from './prefs.js';

export function createScareManager({ data, game, playMinutes, quiet = false, onScare, storageKey }) {
  const T = data.timing;
  const key = storageKey || `scare:${game}`;
  const st = load(key, { fired: [], lastL1: -1e9, lastL2: -1e9, lastL3: -1e9, busyUntil: 0 });
  const moments = data.moments.filter((m) => m.game === game);
  const rank = (l) => Number(l.slice(1));

  function allowed(m, now) {
    if (T.onceOnly && st.fired.includes(m.id)) return false;
    if (now < T.openingMin) return false;
    if (now < m.minPlayMin) return false;
    const lv = rank(m.level);
    if (lv >= 3) {
      if (now - st.lastL3 < T.afterL3Min) return false;
      if (now - st.lastL2 < T.beforeL3Min) return false;
    } else if (lv === 2) {
      if (now - st.lastL2 < T.betweenL2PlusMin || now - st.lastL3 < T.betweenL2PlusMin) return false;
    } else if (now - st.lastL1 < T.betweenL1Min) return false;
    return true;
  }

  return {
    state: () => structuredClone(st),
    // Gọi khi có sự kiện trong game. Trả khoảnh khắc đã phát hoặc null.
    emit(event, payload = {}) {
      const now = playMinutes();
      const m = moments.find((x) => x.trigger.event === event && matches(x.trigger, payload) && allowed(x, now));
      if (!m) return null;
      const lv = rank(m.level);
      st.fired.push(m.id);
      if (lv === 1) st.lastL1 = now; else if (lv === 2) { st.lastL2 = now; st.lastL1 = now; } else { st.lastL3 = now; st.lastL2 = now; st.lastL1 = now; }
      save(key, st);
      onScare?.(m, { quiet: quiet || prefs.get().quiet || reducedMotion() });
      return m;
    },
    setQuiet(v) { quiet = !!v; },
    reset() { st.fired = []; st.lastL1 = st.lastL2 = st.lastL3 = -1e9; save(key, st); },
  };
}

// Điều kiện phụ trong trigger (docId, page...). Các khoá mô tả thời gian/ngữ cảnh do game tự kiểm trước khi emit.
function matches(trigger, payload) {
  for (const k of ['docId', 'page', 'pointId']) if (trigger[k] != null && payload[k] != null && trigger[k] !== payload[k]) return false;
  return true;
}
