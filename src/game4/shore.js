import { towerTime } from './logic.js';

const minutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const permutations = keys => keys.length ? keys.flatMap(key =>
  permutations(keys.filter(other => other !== key)).map(rest => key + rest)) : [''];

export function clockTable(first, reel) {
  const sync = reel.levels.find(level => level.kind === 'sync');
  const stamp = id => first.frames.find(frame => frame.id === id).stamp;
  const bell = first.levels.find(level => level.bell).bell;
  const fast = minutes(stamp(bell.frame).time) - minutes(bell.time);
  const shift = minutes(bell.time) - minutes(sync.shore[0]);
  const pairs = sync.frames.map((id, index) => ({
    moc:stamp(id).time, shore:sync.shore[index], tower:towerTime(stamp(id).time, fast),
  }));
  return { pairs, fast, shift, stamp, bell };
}

export function translations(level) {
  const candidates = [];
  const contains = (points, [col, row]) => points.some(([left, top]) => col === left && row === top);
  for (const dx of level.fields[0][2]) for (const dy of level.fields[1][2]) {
    const moved = level.over.map(([col,row]) => [col + dx, row + dy]);
    const missing = level.base.filter(point => !contains(moved, point));
    const extra = moved.filter(point => !contains(level.base, point));
    if (extra.length !== 1 || missing.length !== 1) continue;
    const [[east, south]] = extra;
    if (level.kind === 'track' && contains(level.base.slice(0, 2), missing[0])) continue;
    candidates.push({ dx, dy, east, south, travel:east - missing[0][0] });
  }
  return candidates;
}

export function shoreCandidates(level, first, reel) {
  const { pairs, fast, shift, stamp } = clockTable(first, reel);
  if (pairs.some(pair => pair.tower !== towerTime(pair.shore, -shift))) return [];
  const teeth = reel.levels.find(entry => entry.kind === 'teeth');
  const at = edge => minutes(teeth.stamp) + shift + (edge - teeth.start) * teeth.cadence;
  const [dark, launch] = teeth.holes.map(count => teeth.start + count / teeth.step);
  if (![dark,launch].every(Number.isInteger) || at(dark) !== minutes(pairs[1].tower)) return [];
  const receipts = reel.levels.find(entry => entry.kind === 'receipt');
  const sealFor = edge => (edge + (at(edge) + fast) % 60) % receipts.mod;
  switch (level.kind) {
    case 'sync': return [{ shift, gap:shift + fast, time:pairs[1].tower }];
    case 'teeth': return [{ dark, launch, minute:at(launch) % 60 }];
    case 'seam': {
      const keys = Object.keys(level.pieces);
      const matches = [];
      for (const order of permutations(keys)) for (const reverse of keys) {
        const strips = [...order].map(key => key === reverse ? [...level.pieces[key]].reverse() : level.pieces[key]);
        if (strips[0][0] !== level.ends[0] || strips.at(-1)[1] !== level.ends[1]) continue;
        if (strips.slice(1).every(([start], index) => strips[index][1] === start)) {
          matches.push({ order, reverse, join:strips[1][1] });
        }
      }
      return matches;
    }
    case 'register': return translations(level).map(({ dx, dy, east, south }) => ({ dx, dy, east, south }));
    case 'expose': return level.patches.map(([seconds, dim, bright]) => ({ seconds, low:dim - level.fog, high:bright - level.fog }))
      .filter(({ low, high }) => low >= level.min && high <= level.max);
    case 'pulse': {
      const gaps = level.gaps;
      const candidates = [];
      gaps.forEach((gap, index) => {
        if (gap !== Math.max(...gaps)) return;
        const groups = [1];
        for (const time of [...gaps.slice(index + 1), ...gaps.slice(0, index)]) {
          if (time >= level.split) groups.push(1);
          else groups[groups.length - 1]++;
        }
        candidates.push({ first:(index + 1) % gaps.length + 1, pattern:groups.join(''), span:gaps.reduce((sum,time) => sum + time, -gap) });
      });
      return candidates;
    }
    case 'track': return translations(level).map(({ dx, dy, travel }) => ({ dx, dy, travel, minute:at(level.edges[1]) % 60 }));
    case 'receipt': return Object.entries(level.rows).flatMap(([fake,[edge, time, seal]]) => {
      const correct = at(edge) + fast;
      if (minutes(time) === correct && seal === sealFor(edge)) return [];
      return [{ fake, correct:correct % 60, seal:sealFor(edge) }];
    });
    case 'midnight': {
      const shore = minutes(level.stamp) + shift;
      const last = stamp(level.frame);
      const deltaDays = Number(last.date.split('.')[0]) - level.date;
      return [{ date:level.date + Math.floor(shore / 1440), minute:shore % 60,
        wait:deltaDays * 1440 + minutes(last.time) - fast - shore - level.rinse }];
    }
    case 'audit': {
      const silent = minutes(level.red) - fast;
      const faults = shoreCandidates(receipts, first, reel);
      if (faults.length !== 1 || receipts.rows[faults[0].fake][0] !== level.falseEdge || launch !== level.edge) return [];
      return [{ silent:silent % 60, black:at(dark) - silent, launch:at(launch) - silent, seal:sealFor(level.falseEdge) }];
    }
    default: return [];
  }
}

export function wrongField(level, answer, first, reel) {
  const choices = shoreCandidates(level, first, reel);
  if (choices.length !== 1 || !answer) return level.fields[0];
  return level.fields.find(([key]) => {
    const value = answer[key];
    const expected = choices[0][key];
    if (typeof value !== 'string' && typeof value !== 'number') return true;
    if (typeof expected === 'number') return !/^-?\d+$/.test(value) || Number(value) !== expected;
    return String(value).toUpperCase() !== expected;
  });
}

export function checkShore(level, answer, first, reel) {
  return !!answer && Object.keys(answer).length === level.fields.length && !wrongField(level, answer, first, reel);
}
