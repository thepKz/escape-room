import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import first from '../frames.json' with { type:'json' };
import reel from '../shore.json' with { type:'json' };
import { checkShore, shoreCandidates } from '../../../src/game4/shore.js';

export function validateShore(book, source) {
  assert.ok(book.levels.length >= 10 && book.levels.length <= 12);
  for (const [index, level] of book.levels.entries()) {
    assert.equal(level.id, `C${index + 1}`);
    assert.ok([3,4,5].includes(level.difficulty));
    assert.ok(level.trap && level.task && level.finding && level.hints.every(text => text.trim()));
    assert.equal(level.hints.length, 3);
    assert.equal(new Set(level.hints).size, 3);
    assert.ok(existsSync(new URL(`../../../public/img/g4-${level.image}.webp`, import.meta.url)));
    const candidates = shoreCandidates(level, source, book);
    assert.equal(candidates.length, 1, `Nghiệm ${level.id}`);
    const [solution] = candidates;
    assert.deepEqual(Object.keys(solution).sort(), level.fields.map(([key]) => key).sort());
    assert.ok(checkShore(level, solution, source, book));
    for (const [key, label, options] of level.fields) {
      assert.ok(label.trim());
      if (Array.isArray(options)) {
        assert.equal(options.filter(value => checkShore(level, { ...solution, [key]:value }, source, book)).length, 1);
      } else if (options !== 'letters') assert.ok(Number.isSafeInteger(solution[key]));
      for (const value of [null, '', false, [], {}, '0x4', 'NaN']) {
        assert.equal(checkShore(level, { ...solution, [key]:value }, source, book), false);
      }
    }
  }
}

validateShore(reel, first);
console.log('Cuộn thứ hai: 10 nghiệm duy nhất, 30 gợi ý, đủ ảnh và bẫy.');
