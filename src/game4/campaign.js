import * as local from '../shared/storage.js';

export const CAMPAIGN_VERSION = 2;
const fresh = () => ({ version:CAMPAIGN_VERSION, active:'first', index:0, solved:[], draft:{}, hints:{}, mistakes:{} });
const bounded = (value, limit) => Number.isSafeInteger(value) && value > 0 ? Math.min(limit, value) : 0;

function validInput(spec, value) {
  if (typeof value !== 'string' || value.length > 24) return false;
  return !value || !Array.isArray(spec) || spec.some(option => String(option) === value);
}

export class Campaign {
  constructor(key, Engine, firstData, second, check, storage = local) {
    this.key = key;
    this.storage = storage;
    this.book = second;
    this.check = (level, answer) => check(level, answer, firstData, second);
    this.state = fresh();
    const saved = storage.load(`${key}:state`, null);
    this.first = new Engine(firstData, { storage:{
      load:() => saved,
      save:(name, value) => {
        if (name === `${key}:state`) this.primary = value;
        if (this.first && name === `${key}:progress`) this.persist();
      },
      reset:() => { this.primary = null; },
    } });
    this.primary = this.first.state;
    if (this.unlocked && saved?.campaign?.version === CAMPAIGN_VERSION) this.restore(saved.campaign);
    this.persist();
  }

  get unlocked() {
    const { done, total } = this.first.progress();
    return total > 0 && done === total;
  }
  get level() { return this.book.levels[this.state.index]; }
  get complete() { return this.state.solved.length === this.book.levels.length; }
  get reviewing() { return this.state.index < this.state.solved.length; }
  get working() { return this.unlocked && this.state.active === 'second' && !this.reviewing; }
  get values() { return this.state.solved[this.state.index] ?? this.state.draft; }
  progress() {
    const { done, total } = this.first.progress();
    return { done:done + this.state.solved.length, total:total + this.book.levels.length };
  }

  restore(raw) {
    const state = this.state;
    for (const [index, level] of this.book.levels.entries()) {
      state.hints[level.id] = bounded(raw.hints?.[level.id], 3);
      state.mistakes[level.id] = bounded(raw.mistakes?.[level.id], 9999);
      const record = raw.solved?.[index];
      if (!record || !this.check(level, record)) {
        if (index === raw.solved?.length) {
          for (const [key,,spec] of level.fields) {
            if (validInput(spec, raw.draft?.[key])) state.draft[key] = raw.draft[key];
          }
        }
        break;
      }
      state.solved.push(record);
    }
    state.index = bounded(raw.index, Math.min(state.solved.length, this.book.levels.length - 1));
    if (raw.active === 'second') state.active = 'second';
  }

  persist() {
    if (!this.unlocked) this.state = fresh();
    if (this.primary) this.storage.save(`${this.key}:state`, { ...this.primary, campaign:this.state });
    else this.storage.reset(`${this.key}:state`);
    this.storage.save(`${this.key}:progress`, this.progress());
  }

  switchTo(part) {
    if (part !== 'first' && !(part === 'second' && this.unlocked)) return false;
    this.state.active = part;
    this.persist();
    return true;
  }

  go(index) {
    if (!this.unlocked || this.state.active !== 'second' || !Number.isInteger(index) ||
        !this.book.levels[index] || index > this.state.solved.length) return false;
    this.state.index = index;
    this.persist();
    return true;
  }

  edit(key, value) {
    const field = this.level.fields.find(([name]) => name === key);
    if (!this.working || !field || !validInput(field[2], value)) return false;
    this.state.draft[key] = value;
    this.persist();
    return true;
  }

  hint() {
    const { id, hints } = this.level;
    const used = this.state.hints[id] || 0;
    if (!this.working || used >= hints.length) return false;
    this.state.hints[id] = used + 1;
    this.persist();
    return true;
  }

  submit() {
    if (!this.working) return false;
    const { draft, mistakes, solved } = this.state;
    const ok = this.check(this.level, draft);
    if (ok) {
      solved.push(draft);
      this.state.draft = {};
    } else {
      const id = this.level.id;
      mistakes[id] = Math.min(9999, (mistakes[id] || 0) + 1);
    }
    this.persist();
    return ok;
  }
}
