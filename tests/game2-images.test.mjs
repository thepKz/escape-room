import test from 'node:test';
import assert from 'node:assert/strict';
import story, { withWater } from '../data/game2/game2.js';
import { existsSync } from 'node:fs';
import { closeUp } from '../src/game2/workshop.js';

test('Cận cảnh theo đúng chốt, mực nước và trạng thái lắp đèn', () => {
  const pictures = {
    H1: 'ham-v3.webp', H2: 'ham-v2.webp', H3: 'tu-dien.jpg', H4: 'ham-v1.webp',
    S1: 'thang-v1.webp', S2: 'thang-v2.webp', S3: 'thang-v3.webp',
    N1: 'nk-v1.webp', N2: 'nk-v3.webp', N3: 'ban-hai-do.jpg', N4: 'nk-v1.webp',
    D1: 'man-sat.jpg', D2: 'ban-den-tin-hieu.jpg', D3: 'bac-tay.jpg',
  };
  for (const id of Object.keys(story.locks)) {
    assert.equal(closeUp(id, 0, false, story.hotspots[id].detail), `/img/g2-${pictures[id]}`);
  }
  for (const [phase, { minute }] of story.pressure.phases.entries()) {
    assert.equal(closeUp('H4', phase, true).includes('flood'), [50, 62, 90].includes(minute));
  }
  assert.equal(closeUp('D1', 0, true, story.hotspots.D1.detail), '/img/g2-bd-v1.webp');
  assert.equal(closeUp('D2', 0, true, story.hotspots.D2.detail), '/img/g2-bd-v4.webp');
});

test('Hai lối ra không dùng chung ảnh', () => {
  assert.equal(story.endings['got-khuyet'].image, '/img/end-ben-sang.jpg');
  assert.equal(story.endings['khan-xo'].image, '/img/end-giong-noi.jpg');
});

test('Hầm nước có cảnh riêng và các khung cận cảnh không đè lên nhau', () => {
  const room = withWater.scenes['ham-nuoc'];
  assert.equal(room.image, '/img/g2s-ham-nuoc-a.webp');
  assert.ok(existsSync(new URL(`../public${room.image}`, import.meta.url)));
  assert.equal(room.hotspots.length, 7);
  const rectangles = room.hotspots.map(id => withWater.hotspots[id].rect);
  for (const [index, rect] of rectangles.entries()) {
    for (const other of rectangles.slice(index + 1)) {
      assert.ok(rect.x + rect.w <= other.x || other.x + other.w <= rect.x || rect.y + rect.h <= other.y || other.y + other.h <= rect.y);
    }
  }
});
