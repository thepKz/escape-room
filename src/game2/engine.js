import { load, save } from '../shared/storage.js';

export const STATE_VERSION = 1;
const SAVE_KEY = 'game2:state';
const PROGRESS_KEY = 'game2:progress';

const DRAFT_KEY = 'game2:drafts';
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const count = value => Number.isSafeInteger(value) && value >= 0;
const keep = (table, test) => Object.fromEntries(Object.entries(table).filter(([key, value]) => test(key, value)));

function validSave(state) {
  return record(state) && state.v === STATE_VERSION && Array.isArray(state.inventory)
    && [state.flags, state.counters, state.hints, state.seen].every(record);
}

function pruneReferences(data, saved, drafts) {
  const { extension } = data;
  const sameExtension = extension && saved.extensionVersion === extension.version;
  const available = entry => !entry.optional || sameExtension;
  const known = (table, id) => typeof id === 'string' && Object.hasOwn(table, id) && available(table[id]);
  const goals = new Map(data.goals.filter(available).map(goal => [goal.id, goal]));
  const lockExists = id => Object.hasOwn(data.locks ?? {}, id) && (!extension || goals.has(id));
  const scene = known(data.scenes, saved.scene) && saved.scene !== extension?.scene ? saved.scene : data.start;
  const flags = keep(saved.flags, (key, value) => {
    if (typeof value !== 'boolean') return false;
    const [kind, id, item] = key.split(':');
    if (kind === 'done') return goals.has(id);
    if (kind === 'ending') return Object.hasOwn(data.endings ?? {}, id);
    if (['lock', 'trying', 'placed'].includes(kind)) {
      if (!lockExists(id)) return false;
      if (kind === 'placed') return known(data.items, item) && data.hotspots[id]?.tools?.includes(item);
    }
    return true;
  });
  const state = {
    v: STATE_VERSION, ...(extension && { extensionVersion: extension.version }), scene, flags,
    inventory: [...new Set(saved.inventory.filter(id => known(data.items, id)))],
    seen: keep(saved.seen, (id, value) => known(data.scenes, id) && typeof value === 'boolean'),
    hints: keep(saved.hints, (id, value) => count(value) && value <= goals.get(id)?.hints.length),
    counters: keep(saved.counters, (key, value) => count(value) && (!key.startsWith('wrong:') || lockExists(key.slice(6)))),
  };
  return { state, drafts: record(drafts) ? keep(drafts, id => goals.has(id)) : {} };
}

function validProgress({ goals, hotspots }, flags) {
  const done = new Set();
  let previous;
  do {
    previous = done.size;
    for (const { id, after = [] } of goals) {
      if (flags[`done:${id}`] && after.every(parent => done.has(parent))) done.add(id);
    }
  } while (done.size > previous);
  const blocked = new Set(goals.filter(({ after }) => after?.some(parent => !done.has(parent))).map(goal => goal.id));
  return keep(flags, key => {
    const [kind, id] = key.split(':');
    if (blocked.has(id)) return false;
    if (kind === 'lock' && id !== 'D3' && !hotspots[id]?.fit && goals.some(goal => goal.id === id)) return done.has(id);
    return true;
  });
}

function validExtension(extension, saved, flags) {
  return saved.extensionVersion === extension.version && saved.scene === extension.entrance &&
    saved.subscene === extension.scene && flags['done:H4'] && !saved.flags.won;
}

export class Game2Engine {
  constructor(data, { storage } = {}) {
    this.data = data;
    this.io = storage ?? { load, save };
    const saved = this.io.load(SAVE_KEY, null);
    if (!validSave(saved)) {
      this._s = this._fresh();
      this.io.save(DRAFT_KEY, {});
    } else {
      const { state, drafts } = pruneReferences(data, saved, this.io.load(DRAFT_KEY, {}));
      this._s = state;
      const { extension, endings } = data;
      state.flags = validProgress(data, state.flags);
      const { flags } = state;
      const gate = data.hotspots[`len-${state.scene}`];
      if (gate && !this._allOk(gate.requires)) state.scene = data.start;
      const choices = Object.keys(endings ?? {}).filter(id => flags[`ending:${id}`]);
      if (!flags.won || !this._ok(data.win) || (endings && choices.length !== 1)) {
        delete flags.won;
        for (const id of choices) delete flags[`ending:${id}`];
        if (endings) delete flags['done:D3'];
      }
      if (extension && !flags.won) {
        if (validExtension(extension, saved, flags)) state.scene = extension.scene;
        else if (saved.extensionVersion !== undefined && saved.extensionVersion !== extension.version) state.scene = extension.entrance;
      }
      this.io.save(DRAFT_KEY, drafts);
    }
    this._persist();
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
