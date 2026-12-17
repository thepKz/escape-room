import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { filmBase, probePoints } from '../src/game4/negative.js';
import film from '../data/game4/frames.json' with { type:'json' };
import charts from '../data/game5/charts.json' with { type:'json' };
import extra from '../assets-src/manifest.d/lane2-extra.json' with { type:'json' };

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const jobs = extra.images.filter(image => image.force);
const ids = new Set(jobs.map(image => image.id));

test('Tờ kiểm và prompt chốt khớp ID, tệp và kích thước gốc, không lặp trong làn', () => {
  const doc = read('docs/astra2/art-qa.md');
  const originals = ['manifest','manifest.d/plan','manifest.d/g4','manifest.d/g4-extra','manifest.d/g5']
    .flatMap(name => JSON.parse(read(`assets-src/${name}.json`)).images);
  assert.equal(ids.size, jobs.length);
  for (const job of jobs) {
    const original = originals.find(image => image.id === job.id);
    assert.ok(original, job.id);
    assert.equal(job.out, original.out);
    assert.equal(job.width, original.width);
    assert.equal(job.size, original.size ?? '1536x1024');
    assert.ok(existsSync(new URL(`../public/img/${job.out}`, import.meta.url)));
    assert.ok(job.qaGroup && job.prompt && job.prompt !== original.prompt);
    assert.ok(doc.includes('`' + job.id + '`'), job.id);
  }
  for (const id of doc.matchAll(/^\| `(g[145]-[\w-]+)`/gm)) {
    if (id[1] !== 'g1-photo-hook-b') assert.ok(ids.has(id[1]), id[1]);
  }
});

test('Không bỏ sót ảnh hồ sơ, bản in, bản dập, cảnh hải đồ và tín hiệu', () => {
  for (const name of ['lam-dao','bac-tay']) {
    for (const id of read(`data/game1/cases/${name}/board.json`).match(/g1-(?:photo|anh)-[\w-]+/g)) assert.ok(ids.has(id), id);
  }
  for (const frame of read('data/game4/frames.json').match(/I\d\d/g)) assert.ok(ids.has(`g4-${frame}`), frame);
  for (const { image } of [...charts.levels, ...charts.moments]) assert.ok(ids.has(image.slice(4,-5)), image);
});

test('M11 dùng một nền trắng: hai hạt bụi, một điểm cố định, không đổi vùng đo', () => {
  const level = film.levels.find(item => item.id === 'M11');
  for (const frame of film.frames.filter(item => item.pinhole)) {
    assert.equal(filmBase(frame), 'I13');
    assert.equal(frame.dust.length, 2);
    assert.deepEqual(probePoints(frame, level, 'counter'), [[.62,.38], ...frame.dust]);
  }
});
