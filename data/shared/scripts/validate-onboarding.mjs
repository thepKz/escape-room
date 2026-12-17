import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const guide = JSON.parse(readFileSync(new URL('../onboarding.json', import.meta.url), 'utf8'));
assert.equal(guide.durationSec, 60);
assert.equal(guide.defaultInput, 'touch');
assert(guide.skip.alwaysVisible && guide.skip.tipOnFirstUse && guide.skip.label === 'Bỏ qua');
assert.deepEqual(guide.games.map(game => [game.game, game.screen, game.nextScreen]), [
  [1, 'S05', 'S08'], [2, 'S06', 'S14'], [3, 'S07', 'S17'],
  [4, 'G4:practice', 'G4:room'], [5, 'G5:practice', 'G5:chart']
]);
for (const { game, screen, steps } of guide.games) {
  let elapsed = 0, longest = 0;
  let trigger = `${screen}:ready`;
  const seen = new Set([trigger]);
  assert(steps.some(step => step.mouseText && step.mouseText !== step.text), screen);
  assert(steps.some(step => step.buttonText), screen);
  for (const step of steps) {
    assert.equal(step.trigger, trigger, `Đứt bước sau ${trigger}`);
    assert.match(step.highlightSelector, /^\[data-practice='[a-z][a-z-]*'\]$/);
    assert.match(step.successEvent, /^[a-z]+:[a-z-]+$/);
    assert(!seen.has(step.successEvent), `Lặp sự kiện ${step.successEvent}`);
    seen.add(step.successEvent);
    for (const key of ['text', 'mouseText', 'buttonText']) {
      if (key !== 'text' && !(key in step)) continue;
      const text = step[key];
      assert(typeof text === 'string' && text.trim(), `${trigger}: thiếu ${key}`);
      const words = text.trim().split(/\s+/u).length;
      assert(words <= 12, `${trigger}: ${key} dài ${words} từ`);
      longest = Math.max(longest, words);
    }
    assert(Number.isInteger(step.durationSec) && step.durationSec > 0, trigger);
    elapsed += step.durationSec;
    trigger = step.successEvent;
  }
  assert.equal(elapsed, guide.durationSec, screen);
  console.log(`Game ${game} (${screen}): ${steps.length} bước, ${elapsed} giây, dài nhất ${longest} từ. Đạt cả cảm ứng, chuột và nút thay thế.`);
}
