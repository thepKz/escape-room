import { load, save } from '../shared/storage.js';

export const STATE_VERSION = 1;
const SAVE_KEY = 'game2:state';
const PROGRESS_KEY = 'game2:progress';

function validSave(data, state) {
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const counts = value => Number.isSafeInteger(value) && value >= 0;
  const known = (table, id) => typeof id === 'string' && Object.hasOwn(table, id);
  return record(state) && state.v === STATE_VERSION && known(data.scenes, state.scene)
    && Array.isArray(state.inventory) && state.inventory.every(id => known(data.items, id))
    && new Set(state.inventory).size === state.inventory.length
    && [state.flags, state.counters, state.hints, state.seen].every(record)
    && Object.values(state.flags).every(flag => typeof flag === 'boolean')
    && Object.values(state.counters).every(counts)
    && Object.entries(state.hints).every(([id, count]) => counts(count) && data.goals.some(goal => goal.id === id && count <= goal.hints.length))
    && Object.entries(state.seen).every(([id, seen]) => known(data.scenes, id) && typeof seen === 'boolean')
    && (!state.flags.won || !data.endings || Object.keys(data.endings).some(id => state.flags[`ending:${id}`]));
}

export class Game2Engine {
  constructor(data, { storage } = {}) {
    this.data = data;
    this.io = storage ?? { load, save };
    const saved = this.io.load(SAVE_KEY, null);
    const { extension } = data;
    if (validSave(data, saved)) {
      const { subscene, ...state } = saved;
      const legacy = extension && state.extensionVersion == null;
      if (extension && state.extensionVersion === extension.version && subscene === extension.scene &&
          state.scene === extension.entrance && state.flags['done:H4'] && !state.flags.won) state.scene = subscene;
      if (extension) state.extensionVersion = extension.version;
      this._s = state;
      if (legacy) this._persist();
    } else {
      this._s = this._fresh();
      this._persist();
      this.io.save('game2:drafts', {});
    }
  }

  _fresh() {
    return {
      v: STATE_VERSION,
      ...(this.data.extension && { extensionVersion: this.data.extension.version }),
      scene: this.data.start,
      inventory: [],
      flags: {},
      counters: {},
      hints: {},
      seen: { [this.data.start]: true },
    };
  }

  get state() { return structuredClone(this._s); }

  reset() {
    this._s = this._fresh();
    this._persist();
  }

  _ok(c) {
    if (!c) return true;
    const s = this._s;
    if ('flag' in c) return !!s.flags[c.flag];
    if ('notFlag' in c) return !s.flags[c.notFlag];
    if ('item' in c) return s.inventory.includes(c.item);
    if ('notItem' in c) return !s.inventory.includes(c.notItem);
    if ('counter' in c) return (s.counters[c.counter] || 0) >= (c.gte ?? 1);
    if ('all' in c) return c.all.every((x) => this._ok(x));
    if ('any' in c) return c.any.some((x) => this._ok(x));
    if ('scene' in c) return s.scene === c.scene;
    return false;
  }

  _allOk(list) { return (list || []).every((c) => this._ok(c)); }

  _run(acts, fx) {
    const s = this._s;
    for (const a of acts || []) {
      if ('when' in a) { this._run(this._ok(a.when) ? a.then : a.else, fx); continue; }
      if ('giveItem' in a) {
        if (!s.inventory.includes(a.giveItem)) {
          s.inventory.push(a.giveItem);
          fx.push({ kind: 'giveItem', item: a.giveItem });
        }
      } else if ('takeItem' in a) {
        const i = s.inventory.indexOf(a.takeItem);
        if (i >= 0) { s.inventory.splice(i, 1); fx.push({ kind: 'takeItem', item: a.takeItem }); }
      } else if ('setFlag' in a) s.flags[a.setFlag] = true;
      else if ('clearFlag' in a) delete s.flags[a.clearFlag];
      else if ('inc' in a) s.counters[a.inc] = (s.counters[a.inc] || 0) + (a.by ?? 1);
      else if ('goto' in a) this._goto(a.goto, fx);
      else if ('say' in a) fx.push({ kind: 'say', text: a.say });
      else if ('openLock' in a) fx.push({ kind: 'openLock', lock: a.openLock });
      else if ('zoom' in a) fx.push({ kind: 'zoom', target: a.zoom });
      else if ('sound' in a) fx.push({ kind: 'sound', name: a.sound });
    }
  }

  _goto(id, fx) {
    if (!this.data.scenes[id]) return;
    this._s.scene = id;
    this._s.seen[id] = true;
    fx.push({ kind: 'gotoScene', scene: id });
  }

  _spot(id) {
    const h = this.data.hotspots[id];
    return h && h.scene === this._s.scene ? h : null;
  }

  canUse(itemId, hotspotId) {
    const h = this._spot(hotspotId);
    return !!h && this._s.inventory.includes(itemId)
      && !!h.useWith?.[itemId] && this._allOk(h.requires);
  }

  progress(optional = false) {
    const goals = (this.data.goals || []).filter(goal => !!goal.optional === optional);
    return { done: goals.filter((g) => this._ok(g.done)).length, total: goals.length };
  }

  dispatch(event) {
    const fx = [];
    const s = this._s;
    const d = this.data;
    switch (event?.type) {
      case 'tap': {
        const h = this._spot(event.hotspot);
        if (!h) break;
        if (!this._allOk(h.requires)) { fx.push({ kind: 'locked' }); break; }
        this._run(h.actions, fx);
        break;
      }
      case 'use': {
        const h = this._spot(event.hotspot);
        if (!h || !s.inventory.includes(event.item)) break;
        if (!this._allOk(h.requires)) { fx.push({ kind: 'locked' }); break; }
        if (!h.useWith?.[event.item]) { fx.push({ kind: 'say', text: 'Không dùng được.' }); break; }
        this._run(h.useWith[event.item], fx);
        break;
      }
      case 'combine': {
        const { a, b } = event;
        const r = (d.combine || []).find((c) =>
          (c.a === a && c.b === b) || (c.a === b && c.b === a));
        if (!r || !s.inventory.includes(a) || !s.inventory.includes(b)) {
          fx.push({ kind: 'say', text: 'Không ghép được.' });
          break;
        }
        const drop = r.consume === true ? [r.a, r.b] : (r.consume || []);
        this._run([...drop.map((takeItem) => ({ takeItem })), { giveItem: r.result }], fx);
        break;
      }
      case 'submitLock': {
        const lock = d.locks?.[event.lock];
        if (!lock || s.flags['lock:' + event.lock]) break;
        if (String(event.value) === String(lock.answer)) {
          s.flags['lock:' + event.lock] = true;
          fx.push({ kind: 'lockResult', lock: event.lock, ok: true });
          this._run(lock.onOpen, fx);
        } else {
          const k = 'wrong:' + event.lock;
          s.counters[k] = (s.counters[k] || 0) + 1;
          fx.push({ kind: 'lockResult', lock: event.lock, ok: false });
        }
        break;
      }
      case 'hint': {
        const g = event.goal
          ? (d.goals || []).find((x) => x.id === event.goal)
          : (d.goals || []).find((x) => !this._ok(x.done));
        if (!g) break;
        const shown = s.hints[g.id] || 0;
        const level = Math.min(shown, 2);
        s.hints[g.id] = Math.min(shown + 1, 3);
        fx.push({ kind: 'hint', goal: g.id, level, text: g.hints[level] });
        break;
      }
      case 'goto':
        this._goto(event.scene, fx);
        break;
      default:
        return fx;
    }
    if (!s.flags.won && this._ok(d.win)) {
      s.flags.won = true;
      fx.push({ kind: 'win' });
    }
    this._persist();
    return fx;
  }

  _persist() {
    const { extension } = this.data;
    const state = this._s.scene === extension?.scene ? { ...this._s, scene: extension.entrance, subscene: extension.scene } : this._s;
    this.io.save(SAVE_KEY, state);
    this.io.save(PROGRESS_KEY, this.progress());
  }
}
