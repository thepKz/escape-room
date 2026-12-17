import test from 'node:test';
import assert from 'node:assert/strict';
import { stations } from '../src/game3/shell.js';
import data from '../data/game3/puzzles.json' with { type: 'json' };

test('Chín trạm có đúng góc đài và dụng cụ', () => {
  const expected = [
    ['may-thu.jpg', 'knob'], ['desk-v1.webp', 'morse-key'], ['desk-v3.webp', 'tube'],
    ['so-tay-ma.jpg', 'knob'], ['may-ghi-am.jpg', 'headset'], ['desk-v4.webp', 'knob'],
    ['cua-so-bao.jpg', 'knob'], ['desk-v2.webp', 'headset'], ['bang-noi-mach.jpg', 'headset'],
  ];
  assert.deepEqual(data.puzzles.map(({ type }) => [stations[type].scene, stations[type].icon]),
    expected.map(([scene, icon]) => [`img/g3-${scene}`, `img/g3-item-${icon}.webp`]));
});
