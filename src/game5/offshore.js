import * as geo from './geo.js';

export function transfer(start, east, north, minutes) {
  return [start[0] + east * minutes, start[1] + north * minutes];
}

export function sight(level, angle1, angle2) {
  if (![angle1,angle2].every(angle => Number.isFinite(angle) && angle >= 0 && angle < 360)) return null;
  const [left, right] = level.marks;
  const fix = geo.fix2(left, angle1, right, angle2);
  if (!fix || Math.abs(geo.angleDiff(geo.bearing(fix,left), angle1)) > 1e-6 ||
      Math.abs(geo.angleDiff(geo.bearing(fix,right), angle2)) > 1e-6) return null;
  return fix;
}

export function logbook(first, book) {
  const by = kind => book.levels.find(level => level.kind === kind);
  const chart = first.charts[0];
  const variation = first.constants.variation_deg_E;
  const run = by('transfer');
  const dead = transfer(run.from, run.east, 0, run.minutes);
  const pointB = transfer(dead, ...run.current, run.minutes);
  const angles = by('fix').magnetic.map(angle => (angle + variation) % 360);
  const pointC = sight(by('fix'), ...angles);
  const pointD = by('residual').end;
  const tide = by('tide');
  const rocks = chart.hazards.teeth;
  const depth = rocks.find(rock => rock.id === tide.rock).depth;
  const need = first.constants.need_water_m;
  const water = time => geo.waterOver(tide.marks, depth, time, tide.surge);
  const limit = water(tide.arrival) < need ? by('detour').shallow : by('detour').deep;
  const last = first.tracks.sao_nau.find(leg => leg.id === by('return').leg);
  const path = by('return').path.map(id => chart.points[id]);
  return { by, variation, dead, pointB, pointC, pointD, angles, rocks, depth, need, water, limit, last, path };
}

export function measureRoutes(level, log) {
  const restricted = level.kind === 'zone';
  const from = restricted ? log.pointD : log.by('zone').to;
  const direct = geo.distance(from, level.to);
  return Object.entries(level.via).map(([via, corner]) => {
    const length = geo.distance(from, corner) + geo.distance(corner, level.to);
    const path = [from, corner, level.to];
    const clear = geo.nearestApproach(path, log.rocks);
    const legal = restricted ? path.slice(1).every((end,index) =>
      !geo.segmentCrossesHazard(path[index], end, [{id:'net',poly:level.zone}]).length) : clear >= log.limit;
    return { via, path, direct, length, extra:length - direct, clear, legal };
  });
}

export function offshoreCandidates(level, first, book) {
  const log = logbook(first, book);
  const { by, variation, pointB, pointC, pointD, last } = log;
  if (!pointC) return [];
  switch (level.kind) {
    case 'compass': {
      const heading = geo.c2t(level.compass, first.deviation_card, variation);
      const correction = geo.angleDiff(level.compass + variation, heading);
      return [{ correction, heading, reverse:(heading + 180) % 360 }];
    }
    case 'transfer': return [{ run:level.east * level.minutes, west:-pointB[0], north:pointB[1] }];
    case 'fix': return [{ angle1:log.angles[0], angle2:log.angles[1], west:-pointC[0], length:geo.distance(pointB,pointC) }];
    case 'residual': {
      const expected = transfer(pointC, level.east, 0, level.minutes);
      return [{ west:(expected[0] - pointD[0]) / level.minutes, south:(expected[1] - pointD[1]) / level.minutes,
        length:geo.distance(expected, pointD) }];
    }
    case 'zone': case 'detour': {
      const legal = measureRoutes(level, log).filter(route => route.legal);
      const best = Math.min(...legal.map(route => route.length));
      return legal.filter(route => Math.abs(route.length - best) < 1e-7).map(({ via, length, extra, clear }) =>
        level.kind === 'zone' ? { via, length, extra } : { via, length, clear });
    }
    case 'tide': {
      const time = geo.firstOk(level.marks, log.depth, log.need, level.surge);
      if (!time || time < level.arrival) return [];
      const seconds = geo.parseTime(time);
      return [{ minute:seconds / 60 % 60, wait:geo.spanSec(level.arrival,time) / 60, before:100 * log.water(seconds - 60) }];
    }
    case 'steer': {
      if (Math.abs(level.current) >= level.speed) return [];
      const speed = Math.sqrt(level.speed ** 2 - level.current ** 2);
      const heading = geo.bearing([0,0], [-level.current, -speed]);
      return [{ heading, speed, distance:level.minutes * speed }];
    }
    case 'rollover': {
      const [course] = offshoreCandidates(by('steer'),first,book);
      if (!course) return [];
      const seconds = geo.parseTime(level.departure) + by('steer').minutes * 60;
      const day = level.date + Math.floor(seconds / 86400);
      const elapsed = (level.date - level.signalDate) * 86400 + seconds - geo.parseTime(first.bible_anchors.last_signal);
      return [{ day, minute:seconds / 60 % 60, south:course.distance - by('detour').to[1], elapsed }];
    }
    case 'return': {
      const [meet, step, cover] = log.path;
      const length = geo.distance(meet,step) + geo.distance(step,cover);
      const span = geo.spanSec(...last.t);
      return [{ span, length, short:length - last.kn * first.constants.kn_m_per_min * span / 60 }];
    }
    default: return [];
  }
}

export function checkOffshore(level, answer, first, book) {
  if (!answer || typeof answer !== 'object' || Array.isArray(answer) || Object.keys(answer).length !== level.fields.length) return false;
  return !firstMismatch(level, answer, first, book);
}

export function firstMismatch(level, answer, first, book) {
  const candidates = offshoreCandidates(level, first, book);
  if (candidates.length !== 1) return level.fields[0];
  function matches([key,, options]) {
    if (!Object.hasOwn(answer, key)) return false;
    const expected = candidates[0][key];
    const value = answer[key];
    if (typeof expected === 'string') return value === expected;
    if (typeof value !== 'string' && typeof value !== 'number') return false;
    if (options && !options.some(option => String(value) === String(option))) return false;
    return /^\d{1,24}$/.test(value) && Math.abs(Number(value) - expected) < book.tolerance;
  }
  return level.fields.find(field => !matches(field));
}
