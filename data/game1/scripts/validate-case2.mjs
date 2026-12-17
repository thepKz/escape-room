import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { cases } from '../../../src/game1/game.js';
import { validateCase } from '../../../src/game1/case-loader.js';
import { scoreFocus, threadKey } from '../../../src/game1/focus.js';
import { route, steps } from '../../../tests/game1-route2.mjs';

const game = cases['bac-tay'];
const { dossier, points, layout } = game;
const { focuses, overlays, scoring } = dossier;
const facts = id => points.get(id).point.facts;
const seconds = time => {
  const [hour, minute, second = 0] = time.split(':').map(Number);
  return 3600 * hour + 60 * minute + second;
};
const stamp = value => new Date(value * 1000).toISOString().slice(11, 19);
const minute = value => stamp(value).slice(0, 5);
const at = id => seconds(facts(id).time);
const image = id => assert(['webp','jpg'].some(ext => existsSync(new URL(`../../../public/img/${id}.${ext}`, import.meta.url))), id);

for (const [file, value] of [['case',cases['lam-dao'].dossier], ['board',cases['lam-dao'].layout]]) {
  assert.deepEqual(value, JSON.parse(readFileSync(new URL(`../${file}.json`, import.meta.url))), `Bản tương thích ${file}`);
}
assert.deepEqual(validateCase(dossier), []);
assert.equal(focuses.length, 6);
assert.equal(new Set(focuses.map(focus => focus.id)).size, focuses.length);
assert.equal(dossier.documents.length, 18);
assert.equal(layout.documents.length, dossier.documents.length);
assert.equal(game.positions.size, layout.documents.length);
const visible = [];
for (const doc of dossier.documents) {
  const paper = game.positions.get(doc.id);
  assert(paper && paper.x >= 0 && paper.y >= 0 && paper.x + paper.w <= layout.width && paper.y + paper.h <= layout.height);
  assert.equal(new Set(paper.faces.map(face => face.id)).size, paper.faces.length);
  if (doc.type === 'Lời khai') image(game.watch.get(doc.id).portrait);
  for (const face of paper.faces) {
    image(face.imageId);
    for (const id of face.pointIds) {
      assert.equal(points.get(id)?.doc.id, doc.id);
      assert(points.get(id).point.text.trim());
      visible.push(id);
    }
  }
}
assert.deepEqual(visible.sort(), [...points.keys()].sort());

const bill = facts('B06.b'), rule = facts('B07.a');
const net = bill.gross - bill.tare, shares = net / rule.unit, crew = shares - rule.motor;
assert.equal(crew, facts('B02.b').crew.length);
assert.equal(crew, facts('B09.a').count);
const offset = at('B10.a') - at('B09.b');
assert.equal(offset, at('B10.b') - at('B11.a'));
const lost = at('B09.c') + offset;
assert(lost < at('B10.b'));
const chart = facts('B12.a');
assert.deepEqual(chart.drift, facts('B13.a').buoy);
const project = ([column, row]) => chart.row * column / row;
const old = project(chart.old), drift = project(chart.drift);
assert.equal(drift, facts('B08.b').avoid);
const { cycle, pauseAfter } = facts('B04.b');
const start = cycle.indexOf(pauseAfter) + 1;
assert(start > 0);
const pulse = [...cycle.slice(start), ...cycle.slice(0,start)], code = pulse.join('–');
assert.equal(facts('B13.b')[code], 'Bậc Tây');
assert(at('B08.c') < at('B15.a'));
const contact = at('B15.b'), rescued = contact + facts('B16.a').seconds;
const coast = facts('B12.c'), need = coast.cells * coast.pace;
const have = (86400 + at('B15.c') - contact) / 60;
assert(need > have);
const first = seconds(facts('B18.a').red) + offset;
assert.equal(facts('B17.b').code, facts('B18.a').code);
assert.equal(first % 60, facts('B17.b').seconds);
assert(at('B18.c') < first);
const last = pulse.reduce((time, delta) => time + delta, first);
const flip = (value, width, face) => face === 'Lật ngang' ? width + 1 - value : value;
const constraints = {
  ticket: ({face, left, right}) => {
    const carbon = facts('B06.a'), stub = facts('B02.a');
    const holes = carbon.holes.map(position => flip(position, carbon.width, face)).sort();
    return (face === 'Lật ngang') === (carbon.notch !== stub.notch) &&
      [left,right].every((position,index) => position === holes[index] && position === stub.holes[index]);
  },
  shares: trial => trial.net === net && trial.crew === crew,
  bell: trial => trial.shift * 60 === offset,
  break: trial => seconds(trial.time) === lost && trial.gap * 60 === at('B10.b') - lost,
  reef: trial => trial.old === old && trial.new === drift && trial.cover === 'Ngọn cao',
  pulse: trial => trial.first === pulse[0] && trial.light === facts('B13.b')[code],
  sight: ({face,fixed,moving}) => {
    const film = facts('B14.a'), post = facts('B13.c');
    return (face === 'Lật ngang') === (film.notch !== post.notch) && fixed === post.fixed &&
      flip(film.fixed,film.width,face) === fixed && flip(facts('B14.b').moving,film.width,face) === moving && moving < fixed;
  },
  rail: trial => seconds(trial.time) === rescued && trial.gap === at('B08.d') - rescued,
  return: trial => trial.need === need && trial.have === have,
  burst: trial => trial.start === stamp(first) && trial.second === stamp(first + pulse[0]) && trial.last === stamp(last),
};
assert.deepEqual(Object.keys(overlays).sort(), Object.keys(constraints).sort());
assert.deepEqual(focuses.flatMap(focus => focus.overlays).sort(), Object.keys(overlays).sort());
let tried = 0;
for (const [name, layer] of Object.entries(overlays)) {
  assert(new Set(layer.points.map(id => points.get(id).doc)).size >= 2);
  let choices = [{}];
  for (const [key, [, ...options]] of Object.entries(layer.controls)) {
    choices = choices.flatMap(choice => options.map(option => ({...choice, [key]:option})));
  }
  tried += choices.length;
  assert.deepEqual(choices.filter(constraints[name]), [layer.expected], name);
}
const deductions = [
  { shares, crew, extra:'Máy tàu' },
  { time:minute(lost), light:'Còn sáng', cause:'Gãy giàn phát' },
  { safe:facts('B12.b')[old], hazard:facts('B12.b')[drift], left:'Phao thấp' },
  { code, guide:'Đèn tay', time:minute(at('B15.a')) },
  { time:minute(rescued), count:crew + facts('B16.a').rescued, earliest:minute(contact + 60 * need), land:'Không' },
  { name:facts('B18.b').speaker, time:minute(last), radio:'Máy dự phòng', heard:'Sau bão' },
];
let state = game.play(game.fresh(), {type:'start'});
for (const [index, focus] of focuses.entries()) {
  image(`g1-photo-${focus.scene}`);
  assert.equal(focus.hints.length, 3);
  assert.equal(focus.slots.length, scoring.threadsPerFocus);
  assert.equal(focus.evidence.length, focus.slots.length);
  assert.deepEqual(focus.answer, deductions[index]);
  assert.deepEqual(Object.keys(focus.fields).sort(), Object.keys(focus.answer).sort());
  const keys = new Set();
  for (const group of focus.evidence) {
    assert.equal(group.length, 1, `${focus.id}: dây không duy nhất`);
    const [from, , to] = group[0];
    assert.notEqual(points.get(from).doc, points.get(to).doc);
    keys.add(threadKey(scoring, group[0]));
  }
  assert.equal(keys.size, scoring.threadsPerFocus);
  const {threads,answer} = route[index];
  for (const [key, field] of Object.entries(focus.fields)) {
    const domain = field.input === 'time' ? Array.from({length:1440}, (_, tick) => minute(tick * 60)) : field.options;
    const matches = domain.filter(value => scoreFocus(dossier,focus.id,threads,{...answer,[key]:value}).complete);
    assert.deepEqual(matches,[focus.answer[key]],`${focus.id}.${key}`);
  }
  for (const event of steps(game, index)) state = game.play(state, event);
  assert.equal(state.done, index + 1, `Ngõ cụt ${focus.id}`);
  state = game.restore(JSON.parse(JSON.stringify(state)));
  assert.equal(state.done, index + 1);
}
assert.equal(game.total(state), 100);
assert.equal(game.ended(state), true);
assert.equal(state.opened.length, points.size);
console.log(`Bậc Tây: ${points.size} vị trí, ${tried} cách căn / 10 phép, mỗi phép 1 nghiệm. 6 phiếu duy nhất, 100/100.`);
