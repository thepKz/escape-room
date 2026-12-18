import assert from 'node:assert/strict';
import { dossier, points } from '../../src/game1/game.js';
import board from '../../data/game1/board.json' with { type:'json' };
import { route, settings } from '../game1-route.mjs';
import playShore from './game1-bac-tay.mjs';
import { checkGuide } from './guide.mjs';

export default async function play(ui) {
  const { open, hit, find, choose, fill, reload, shot, saved, firstLoad } = ui;
  const state = () => saved('game1:state');
  const nav = name => hit(`button[data-page="${name}"]`);
  const field = (name, value) => name === 'time' ? fill('input[name=time]', value) : choose(`select[name=${name}]`, value);
  await open('#app[data-page=desk]');
  assert.equal(await find('.all-docs [role=option]').count(), 14);
  await firstLoad?.();
  await hit('#case-switch');
  assert.ok(await find('button[data-case="bac-tay"]').isDisabled());
  await hit('.cases .row button');
  const moments = [];
  for (const document of board.documents) {
    await nav('list');
    await hit(`details:has([data-doc="${document.id}"]) > summary`);
    await hit(`[data-doc="${document.id}"]`);
    for (const face of document.faces) {
      await hit(`[data-face="${face.id}"]`);
      for (const id of face.pointIds) {
        const { point } = points.get(id);
        for (const action of point.actions) {
          await hit(`[data-point="${id}"] [data-act="${action}"]`);
          if (await find('#message').isVisible()) {
            moments.push(await find('#message-title').innerText());
            await hit('#message .primary');
          }
        }
        assert.ok((await find(`[data-point="${id}"]`).textContent()).includes(point.text), id);
      }
    }
  }
  assert.deepEqual(moments.sort(), dossier.chills.map(item => item.title).sort());
  assert.equal((await state()).opened.length, points.size);
  for (const [index, focus] of dossier.focuses.entries()) {
    await hit('#btnGoals');
    for (const name of focus.overlays) {
      await hit('#panel .body > details:first-of-type > summary');
      await hit(`[data-layer="${name}"]`);
      await checkGuide(ui);
      if (name === 'clocks') {
        await hit('[data-event="D11.a"]');
        await hit('[data-event="D12.a"]');
        for (let minute = 0; minute > settings.clocks.shift; minute--) await hit('[aria-label="Lùi một phút"]');
      }
      for (const [key, value] of Object.entries(settings[name])) {
        if (key === 'columns') {
          for (const [column, position] of value.entries()) await field(`column${column}`, position);
        } else if (key !== 'shift') await field(key, value);
      }
      await hit('#checkLayer');
      assert.ok((await state()).proofs[name]);
    }
    await nav('thread');
    await checkGuide(ui);
    for (const [from, relation, to] of route[index].threads) {
      await field('from', from);
      await field('relation', relation);
      await field('to', to);
      await hit('#connect');
    }
    await hit('#btnGoals');
    if (index === 1) {
      const before = await state();
      await reload('#app[data-page=focus]');
      assert.deepEqual((await state()).sheets, before.sheets);
      await shot('giua');
    }
    await hit('#panel .body > details:nth-of-type(2) > summary');
    await checkGuide(ui);
    for (const [key, value] of Object.entries(route[index].answer)) await field(key, value);
    await hit('#submit');
    assert.equal((await state()).done, index + 1, focus.id);
    await find('.turn-photo').waitFor();
    await hit('#message .primary');
  }
  await choose('[name=audience]', 'family');
  assert.match(await find('.outcome').innerText(), /Yên/);
  await hit('#message .primary');
  assert.equal((await state()).audience,'family');
  assert.equal(await find('.finale p').textContent(), dossier.ending);
  await shot('ket');
  await playShore(ui);
}
