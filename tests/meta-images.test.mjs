import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { boardView, drawerIcons } from '../src/meta/board.js';
import { stages, stageStatus } from '../src/meta/puzzles.js';
import { crossref } from '../src/shared/crossref.js';
import { playFive } from './meta-fixtures.mjs';

test('Hồ sơ: bìa theo trò và biểu tượng từng ngăn giữ nguyên qua các lần mở', () => {
  const board = crossref(playFive(true));
  assert.equal(new Set(Object.values(drawerIcons)).size, 3);
  for (const solved of [0, 1, 2, 3]) {
    const session = { solved };
    const html = boardView(board, stageStatus(board, session), session);
    for (const { id, title } of stages) {
      assert.ok(html.includes(drawerIcons[id]));
      assert.ok(html.includes(`aria-label="Ngăn ${id} · ${title},`));
    }
    const images = [...html.matchAll(/<img src="\.\/img\/([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(images, ['cover-game1.jpg', 'cover-game2.jpg', 'cover-game3.jpg', 'g4-I24.webp', 'g5-cover.webp']);
    for (const file of images) assert.ok(existsSync(new URL(`../public/img/${file}`, import.meta.url)), file);
  }
});
