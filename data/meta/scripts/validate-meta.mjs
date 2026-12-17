import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import dossier from '../../game1/case.json' with { type: 'json' };
import west from '../../game1/cases/bac-tay/case.json' with { type: 'json' };
import room, { withWater } from '../../game2/game2.js';
import radio from '../../game3/puzzles.json' with { type: 'json' };
import coast from '../../game3/puzzles2.json' with { type: 'json' };
import film from '../../game4/frames.json' with { type: 'json' };
import chart from '../../game5/charts.json' with { type: 'json' };
import catalogue from '../links.json' with { type: 'json' };
import sources from '../sources.json' with { type: 'json' };
import { fresh } from '../../../src/game1/game.js';
import { STATE_VERSION as roomVersion } from '../../../src/game2/engine.js';
import { STATE_VERSION as filmVersion } from '../../../src/game4/logic.js';
import { Game5Engine } from '../../../src/game5/logic.js';
import { restore } from '../../../src/game3/session.js';

const ids = rows => rows.map(row => row.id);
const known = [
  ids(dossier.documents.flatMap(doc => doc.points)), ids(room.goals),
  [...ids(radio.puzzles), ...ids(radio.decision.endings)], ids(film.levels), ids(chart.levels),
];
const extras = [Object.keys(sources[0].west.steps), ids(withWater.goals.filter(goal => goal.optional)),
  ids(coast.puzzles), Object.keys(sources[3].campaign.levels), Object.keys(sources[4].campaign.levels)];

function checkCampaigns(root) {
  for (const [index, name] of ['game4/shore.json', 'game5/offshore.json'].entries()) {
    const path = resolve(root ?? resolve(import.meta.dirname, '../..'), name);
    const { version, levels } = sources[index + 3].campaign;
    assert.equal(version, 2);
    const expected = Array.from({ length: 10 }, (_, position) => `${index ? 'H' : 'C'}${position + 1}`);
    assert.deepEqual(Object.keys(levels), expected);
    if (!root && !existsSync(path)) continue;
    const book = JSON.parse(readFileSync(path, 'utf8'));
    assert.deepEqual(ids(book.levels), expected);
    for (const level of book.levels) assert.deepEqual(levels[level.id], level.fields.map(([id]) => id), level.id);
  }
}

function checkNeeds(needs, rows, previous = []) {
  assert.deepEqual(Object.keys(needs), ids(rows));
  const seen = new Set(previous);
  for (const row of rows) {
    assert.deepEqual(needs[row.id], row.requires ?? row.needs ?? row.after);
    assert(needs[row.id].every(parent => seen.has(parent)), `Sai thứ tự phụ thuộc: ${row.id}`);
    seen.add(row.id);
  }
}

function checkSources() {
  assert.equal(sources.length, known.length);
  const navigation = new Game5Engine(chart, { storage: { load: () => null } });
  assert.deepEqual(sources.map(source => source.version ?? source.saveSchema),
    [fresh().v, roomVersion, restore(radio, null).state.saveSchema, filmVersion, navigation.state.version]);
  assert.deepEqual(navigation.ids, ids(chart.levels));
  assert.equal(sources[0].caseVersion, dossier.version);
  assert.deepEqual(sources[0].points, known[0]);
  assert.equal(sources[0].west.caseVersion, west.version);
  const points = west.documents.flatMap(doc => doc.points);
  for (const [id, steps] of Object.entries(sources[0].west.steps)) {
    assert.equal(points.find(point => point.id === id)?.actions.length, steps, id);
  }
  assert.equal(sources[0].threadsPerFocus, dossier.scoring.threadsPerFocus);
  assert.deepEqual(sources[0].focuses, dossier.focuses.map(focus => {
    const points = new Set(focus.overlays.flatMap(name => dossier.overlays[name].points));
    for (const group of focus.evidence) {
      const pairs = group.map(([from, , to]) => [from, to]);
      for (const id of pairs[0]) if (pairs.every(pair => pair.includes(id))) points.add(id);
    }
    return { id: focus.id, fields: Object.keys(focus.fields), overlays: focus.overlays, points: [...points].sort() };
  }));
  assert.deepEqual(sources[1].scenes, Object.keys(room.scenes));
  assert.deepEqual(sources[1].endings, Object.keys(room.endings));
  assert.equal(sources[1].winScene, room.win.all.find(rule => rule.scene).scene);
  assert.equal(sources[1].extension.version, withWater.extension.version);
  checkNeeds(sources[1].needs, room.goals);
  checkNeeds(sources[1].extension.needs, withWater.goals.filter(goal => goal.optional), ids(room.goals));
  for (const goal of withWater.goals) assert.deepEqual(goal.done, { flag: `done:${goal.id}` });
  assert.deepEqual(sources[2].endings, ids(radio.decision.endings));
  checkNeeds(sources[2].coast.needs, coast.puzzles);
  assert.deepEqual(sources[2].coast.revisions, Object.fromEntries(coast.puzzles.map(({ id, revision }) => [id, revision])));
  for (const [index, rows] of [radio.puzzles, film.levels, chart.levels].entries()) {
    checkNeeds(sources[index + 2].needs, rows);
  }
}

const forbidden = /[\d<>]|đáp án|lời giải|mã khoá|ba\W+một\W+hai|bốn phút|mười một|người thứ bảy|còn sống|đồng ký|giữ tin|phao trôi|phao troi|giu tin|mất điện/iu;
const names = /(?<!\p{L})(Minh|Viễn|Sương|Kha|Mộc|Yên)(?!\p{L})/u;

export function validate(links = catalogue, campaignRoot) {
  checkSources();
  checkCampaigns(campaignRoot);
  const extensions = new Set();
  let added = 0;
  const edges = new Map();
  const unique = new Set();
  const pairs = new Set();
  for (const link of links) {
    const { id, from, to, title, opens } = link;
    assert.deepEqual(Object.keys(link).sort(), ['from', 'id', 'opens', 'title', 'to']);
    assert(/^[a-z]+(?:-[a-z]+)*$/.test(id) && !unique.has(id), `ID trùng hoặc sai: ${id}`);
    unique.add(id);
    let optional = false;
    for (const end of [from, to]) {
      assert.deepEqual(Object.keys(end).sort(), ['game', 'id']);
      const extra = extras[end.game - 1]?.includes(end.id);
      assert(Number.isInteger(end.game) && (known[end.game - 1]?.includes(end.id) || extra), `Không có nguồn ${end.game}/${end.id}`);
      if (extra) {
        extensions.add(end.game);
        optional = true;
      }
      if (!edges.has(end.game)) edges.set(end.game, new Set());
    }
    if (optional) added++;
    const pair = `${from.game}/${from.id}:${to.game}/${to.id}`;
    assert(!pairs.has(pair), `Trùng cặp ${pair}`);
    pairs.add(pair);
    edges.get(from.game).add(to.game);
    for (const line of [title, opens]) {
      assert(typeof line === 'string' && line.trim().length > 5);
      const text = line.normalize('NFC');
      assert(!forbidden.test(text) && !names.test(text), `Kiểm tra lộ đáp án: ${id}`);
    }
  }
  assert.equal(edges.size, known.length, 'Thiếu trò chơi');
  const active = new Set(), visited = new Set();
  function visit(game) {
    assert(!active.has(game), `Vòng phụ thuộc ở trò ${game}`);
    if (visited.has(game)) return;
    active.add(game);
    for (const target of edges.get(game)) visit(target);
    active.delete(game);
    visited.add(game);
  }
  for (const game of edges.keys()) visit(game);
  assert(links.length - added >= 18 && added >= 8, 'Cần giữ mười tám dây cũ và thêm ít nhất tám dây mới');
  assert.equal(extensions.size, 5, 'Thiếu nguồn mở rộng');
  return links.length;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.log(`Đạt: ${validate(catalogue, process.argv[2])} mối nối, 5 nguồn đúng ID, không vòng, không lộ đáp án.`);
}
