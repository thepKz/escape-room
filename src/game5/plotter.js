import { distance, parseTime, project } from './geo.js';
import { logbook, measureRoutes, sight, transfer } from './offshore.js';
import './plotter.css';

const digits = (value, places = 2) => value.toFixed(places).replace('.', ',');
const reading = value => /^\d{1,6}$/.test(value) ? Number(value) : null;
const label = ([left, top], text, anchor = 'middle') =>
  `<text x="${left}" y="${top}" text-anchor="${anchor}">${text}</text>`;
const line = (points, style = 'course') => `<polyline points="${points.join(' ')}" class="${style}"/>`;
const ring = ([left, top], radius, style) => `<circle cx="${left}" cy="${top}" r="${radius}" class="${style}"/>`;
const dot = (point, name, dx = 0, dy = -14) => ring(point, 5, 'pin') +
  (name ? label([point[0] + dx, point[1] + dy], name) : '');

function plane(points) {
  const extent = axis => {
    const values = points.map(point => point[axis]);
    return [Math.min(...values), Math.max(...values)];
  };
  const [west, east] = extent(0);
  const [south, north] = extent(1);
  const scale = Math.min(368 / (east - west), 182 / (north - south));
  return ([across, up]) => [240 + (across - (west + east) / 2) * scale, 140 - (up - (north + south) / 2) * scale];
}

function chart(kind, body, caption, description) {
  return `<figure class="watch-plot ${kind}"><svg viewBox="0 0 480 280" role="img" aria-label="${description}">
    <defs>
      <pattern id="net" patternUnits="userSpaceOnUse" width="9" height="9"><path d="M0 9L9 0"/></pattern>
      <pattern id="grid" patternUnits="userSpaceOnUse" width="40" height="40"><path d="M40 0H0V40"/></pattern>
      <marker id="flow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z"/></marker>
    </defs>
    <rect width="480" height="280" fill="url(#grid)"/>${body}</svg>
    <figcaption aria-live="polite">${caption}</figcaption><button type="button" class="btn" data-look>Nhìn vào đâu</button></figure>`;
}

function compass(level, values, card, variation) {
  const center = [240, 140];
  const heading = reading(values.heading);
  const rose = Array.from({ length:72 }, (_, tick) =>
    `<path transform="rotate(${tick * 5} 240 140)" d="M240 43v${tick % 9 ? 6 : 15}"/>`).join('');
  const marks = card.slice(-2).map(([angle, deviation]) => `${angle}°: ${deviation}°`);
  const needle = angle => [240 + 110 * Math.sin(angle * Math.PI / 180), 140 - 110 * Math.cos(angle * Math.PI / 180)];
  const body = ring(center, 97, 'guide') + `<g class="ticks">${rose}</g>` +
    line([center, needle(level.compass)]) + (heading !== null && heading < 360 ? line([center, needle(heading)], 'flow') : '') +
    dot(center, `${level.compass}°`, 0, 38) + label([240, 24], 'B') + label([240, 270], 'N') +
    label([117, 147], 'T') + label([363, 147], 'Đ');
  return chart(level.kind, body, `Tự sai ${marks.join(' / ')} / Lệch +${variation}°`, `La bàn chỉ ${level.compass} độ. Kim xanh là hướng thử.`);
}

function runPlot(level, values, log) {
  const { from, east, minutes, current } = level;
  const xy = plane([from, log.dead, log.pointB]);
  const run = reading(values.run);
  let body = '';
  if (run !== null && run <= east * minutes * 1.5) {
    const dead = transfer(from, run, 0, 1);
    const drift = transfer(dead, ...current, minutes);
    body += line([from, dead].map(xy)) + line([dead, drift].map(xy), 'flow');
  }
  const west = reading(values.west), north = reading(values.north);
  if (west !== null && north !== null) body += ring(xy([-west, north]), 10, 'target');
  body += dot(xy(from), `A / ${-from[0]} T, ${from[1]} B`, 56, -17);
  return chart(level.kind, body, `${minutes} phút / Máy ${east} Đ / Dòng ${current[0]} Đ, ${-current[1]} N (m/phút)`,
    `A cách tháp ${-from[0]} mét Tây, ${from[1]} mét Bắc. Vòng tròn là điểm bạn đặt.`);
}

function bearings(level, values, log) {
  const [left, right] = level.marks;
  const xy = plane([log.pointB, left, right]);
  const angles = [reading(values.angle1), reading(values.angle2)];
  const fix = sight(level, ...angles);
  let body = '', note = '';
  if (fix) {
    const point = xy(fix);
    if (point[0] > 8 && point[0] < 472 && point[1] > 8 && point[1] < 272) {
      body += line([xy(left), point, xy(right)]) + line([xy(log.pointB), point], 'flow') + dot(point, 'C', 0, 29);
      note = ` / BC ${digits(distance(log.pointB, fix))} m`;
    } else note = ' / Ngoài khung';
  } else if (angles.every(angle => angle !== null)) note = ' / Không giao';
  body += dot(xy(log.pointB), 'B') + dot(xy(left), 'X', 0, 28) + dot(xy(right), 'Y');
  return chart(level.kind, body, `X ${level.magnetic[0]}° / Y ${level.magnetic[1]}° / +${log.variation}°${note}`,
    'Hai tia ngược từ X, Y cắt nhau tại C. Vạch đứt đo từ B đến C.');
}

function driftPlot(level, values, { pointC, pointD }) {
  const still = transfer(pointC, level.east, 0, level.minutes);
  const xy = plane([pointC, still, pointD]);
  const west = reading(values.west), south = reading(values.south);
  let body = line([xy(pointC), xy(still)]) + line([xy(pointC), xy(pointD)], 'guide');
  if (west !== null && south !== null) {
    const trial = transfer(still, -west, -south, level.minutes);
    body += line([xy(still), xy(trial)], 'flow') + ring(xy(trial), 11, 'target');
  }
  const position = (name, point) => `${name} / ${-point[0]} T, ${point[1]} B`;
  body += dot(xy(pointC), position('C',pointC), 50, -21) + dot(xy(pointD), position('D',pointD), 0, 34);
  return chart(level.kind, body, `Máy ${level.east} m/phút về Đông / ${level.minutes} phút`,
    `${position('C',pointC)}. ${position('D',pointD)}. Mũi tên từ cuối đường máy thể hiện dòng thử.`);
}

function routes(level, values, log) {
  const routes = measureRoutes(level, log);
  const active = routes.find(route => route.via === values.via);
  const [start,, end] = routes[0].path;
  const net = level.kind === 'zone';
  const obstacles = net ? level.zone : log.rocks.map(rock => rock.p);
  const xy = plane([start, end, ...Object.values(level.via), ...obstacles]);
  const hazard = net ? `<polygon class="net" points="${obstacles.map(xy).join(' ')}"/>` :
    obstacles.map(point => ring(xy(point), 7, 'rock')).join('') + label(xy(obstacles[0]).map(value => value + 20), 'R1');
  let body = hazard + line([xy(start), xy(end)], 'guide');
  if (active) body += line(active.path.map(xy));
  body += dot(xy(start)) + dot(xy(end));
  for (const [name, point] of Object.entries(level.via)) {
    body += dot(xy(point), name, 0, point[1] < (start[1] + end[1]) / 2 ? 28 : -14);
  }
  const reference = net ? `Thẳng ${digits(routes[0].direct)} m` : `Cạn ${level.shallow} / Đủ ${level.deep} m`;
  const measured = active ? `${digits(active.length)} m${net ? '' : ` / Hở ${digits(active.clear)} m`}` : 'Chọn ngả để đo';
  return chart(level.kind, body, `${reference} / ${measured}`, net ? 'Vùng gạch chéo cấm cả biên. Đường liền đi qua ngả đã chọn.' :
    'Năm chấm đỏ là các răng đá. Đường liền đi qua ngả đã chọn.');
}

function tide(level, values, log) {
  const [[start, low], [end, high]] = level.marks;
  const across = time => 62 + 356 * (parseTime(time) - parseTime(start)) / (parseTime(end) - parseTime(start));
  const height = depth => 202 - 138 * (depth - log.water(start)) / (high - low);
  const minute = reading(values.minute);
  const trial = parseTime(start.slice(0, 3) + '00') + minute * 60;
  let body = line([[62, height(log.need)], [418, height(log.need)]], 'guide') + line([[62,202],[418,64]]) +
    dot([62,202], `${start} / ${low * 100} cm`, 42, 34) + dot([418,64], `${end} / ${high * 100} cm`, -42, -24);
  if (minute !== null && trial >= parseTime(start) && trial <= parseTime(end)) {
    const point = [across(trial), height(log.water(trial))];
    body += line([[point[0],202], point], 'flow') + ring(point, 7, 'target');
  }
  return chart(level.kind, body, `${level.arrival} / R1 ${log.depth * 100} + dâng ${level.surge * 100} / Cần ${log.need * 100} cm`,
    `Triều ${start} là ${low * 100} cm, ${end} là ${high * 100} cm. Nét đứt là ngưỡng cần đạt.`);
}

function steer(level, values) {
  const origin = [0,0];
  const heading = reading(values.heading);
  const bow = project(origin, heading !== null && heading < 360 ? heading : 180, level.speed);
  const ground = transfer(bow, level.current, 0, 1);
  const xy = plane([[-level.speed,0], [level.speed, -level.speed], bow, ground]);
  const body = line([xy(origin), xy([0,-level.speed])], 'guide') + line([xy(origin), xy(bow)]) +
    line([xy(bow), xy(ground)], 'flow') + dot(xy(origin)) + ring(xy(ground), 8, 'target') + label([xy(origin)[0],261], 'Nam');
  return chart(level.kind, body, `Máy ${level.speed} / Dòng ${level.current} Đông (m/phút) / ${level.minutes} phút`,
    'Thử góc mũi để vòng tròn cuối vectơ dòng nằm trên đường đứt hướng Nam.');
}

function clocks(level, log) {
  const run = log.by('steer');
  const body = line([[52,74],[52,207]], 'guide') + dot([52,74]) + dot([52,207]) +
    label([88,65], `Sáo Nâu / ${level.signalDate}/11`, 'start') + label([88,98], log.last.t[1], 'start') +
    label([88,198], `Cò Biển / ${level.date}/11`, 'start') + label([88,231], `${level.departure} + ${run.minutes} phút`, 'start');
  return chart(level.kind, body, `Điểm chờ ${-log.by('detour').to[1]} m Nam`,
    `Sáo Nâu phát ${log.last.t[1]} ngày ${level.signalDate}. Cò Biển rời lúc ${level.departure} ngày ${level.date}, đi ${run.minutes} phút.`);
}

function homeward(level, log, rate) {
  const [meet, step, cove] = log.path;
  const xy = plane(log.path);
  const body = line([xy(meet), xy(cove)], 'guide') + line(log.path.map(xy)) +
    dot(xy(meet), 'M', -26, 5) + dot(xy(step), 'S') + dot(xy(cove), 'V', 0, 28) +
    label([92, 107], `MS ${digits(distance(meet, step))}`) + label([360, 172], `SV ${digits(distance(step, cove))} m`);
  return chart(level.kind, body, `${log.last.t.join('–')} / ${log.last.kn} nút × ${digits(rate)} m/phút`,
    `Thử ghé bậc. MS ${digits(distance(meet, step))} mét, SV ${digits(distance(step, cove))} mét.`);
}

export function plotter(first, book) {
  const log = logbook(first, book);
  return (level, values) => {
    switch (level.kind) {
      case 'compass': return compass(level, values, first.deviation_card, log.variation);
      case 'transfer': return runPlot(level, values, log);
      case 'fix': return bearings(level, values, log);
      case 'residual': return driftPlot(level, values, log);
      case 'zone': case 'detour': return routes(level, values, log);
      case 'tide': return tide(level, values, log);
      case 'steer': return steer(level, values);
      case 'rollover': return clocks(level, log);
      case 'return': return homeward(level, log, first.constants.kn_m_per_min);
    }
  };
}
