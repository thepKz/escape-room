import assert from 'node:assert/strict';
import { derive } from '../../src/game4/logic.js';
import data from '../../data/game4/frames.json' with { type:'json' };
import { route } from '../game4-shore-route.mjs';
import { playBench } from './game4-bench.mjs';
import { checkGuide } from './guide.mjs';

export default async function play(ui) {
  const { open, hit, find, reload, shot, touch, saved } = ui;
  const click = async (action, value = '') => {
    const target = find(`${action === 'lv' ? '.g4-lv' : ''}[data-k="${action}:${value}"]`);
    if (await target.locator('xpath=ancestor::details[@data-answer and not(@open)]').count()) await hit('[data-answer] > summary');
    await hit(target);
  };
  await open('[data-reel]');
  for (const level of data.levels) {
    const answer = derive(level, data);
    if (level.id !== 'M1') {
      await hit('.g4-picker summary');
      await click('lv', level.id);
    }
    await checkGuide(ui);
    if (level.id === 'M1') {
      for (const frame of answer) await click('piece', frame);
    } else if (level.bell) {
      const minutes = stamp => Number(stamp.slice(0,2)) * 60 + Number(stamp.slice(3));
      const bell = data.frames.find(frame => frame.id === level.bell.frame);
      const delta = minutes(level.bell.time) - minutes(bell.stamp.time);
      for (let count = 0; count < Math.abs(delta); count++) await click('minute', Math.sign(delta));
      await click('clock');
    } else if (level.anchors || level.people) {
      await click('tool', 'overlay');
      const { dx, dy } = data.frames.find(frame => frame.id === level.frames[1]).transform;
      for (const [direction, delta] of [[dx > 0 ? 'l' : 'r', dx], [dy > 0 ? 'u' : 'd', dy]]) {
        for (let index = 0; index < Math.round(Math.abs(delta) * 500); index++) await click('nud', direction);
      }
      if (level.anchors) {
        for (const anchor of answer.anchors) await click('anc', anchor);
        await click('mark', answer.mark);
      } else {
        await click('people', answer.people);
        await click('cpick', answer.pick);
      }
    } else if (level.answer.type === 'set' && !level.pins) {
      for (const frame of answer) await click('pick', frame);
      if (level.id === 'M3') await click('zin');
    } else if (level.strips) {
      await click('strip', 16);
      await click('strip', answer);
    } else {
      if (level.streaks) {
        await click('tool', 'angleRuler');
        for (let index = 0; index < 3; index++) await click('midmark');
      }
      if (level.shadows) {
        await click('tool', 'shadowRuler');
        for (const id of level.frames) {
          await click('frame', id);
          await click('measure', 0);
          await click('measure', 1);
        }
      }
      if (level.id === 'M11') {
        await click('tool', 'redlight');
        for (const id of level.frames.slice(1)) await click('frame', id);
      }
      if (level.pins) for (const pin of answer.pins) await click('pin', pin);
      await click('cpick', answer.pick ?? answer);
    }
    if (level.id === 'M6') {
      const before = await saved('game4:ui:v1');
      await reload('[data-reel]');
      assert.deepEqual((await saved('game4:ui:v1')).draft.M6, before.draft.M6);
      assert.equal((await saved('game4:state')).current, level.id);
      await shot('giua');
    }
    await click('submit');
    assert.equal(await find('.g4-lv.done').count(), Number(level.id.slice(1)), level.id);
  }
  const ending = touch ? 'A' : 'B';
  await click('endpick', ending);
  assert.match(await find('.g4-line').innerText(), /Chưa rõ vì sao/);
  assert.deepEqual((await saved('game4:state')).flags.scares, {S1:true, S2:true, S3:true});
  assert.deepEqual((await saved('scare:game4'))?.fired ?? [], [], 'Chế độ yên tĩnh không phát hiệu ứng');
  await shot('ket');
  await playBench(ui, 'game4', route, () => checkGuide(ui));
  assert.equal((await saved('game4:state')).ending, ending);
}
