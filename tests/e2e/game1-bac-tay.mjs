import assert from 'node:assert/strict';
import { cases } from '../../src/game1/game.js';
import { route, settings } from '../game1-route2.mjs';
import { checkGuide } from './guide.mjs';

export default async function playShore({ result, page, hit, find, choose, fill, reload, saved }) {
  const { points, layout, dossier } = cases['bac-tay'];
  const snapshot = () => saved('game1:state');
  const state = async () => (await snapshot()).cases['bac-tay'];
  const progress = () => saved('game1:progress');
  const nav = name => hit(`button[data-page="${name}"]`);
  const select = (name, value) => choose(`select[name="${name}"]`,value);
  const chooseCase = id => hit(`button[data-case="${id}"]`);
  const before = result.steps;
  const island = (await snapshot()).cases['lam-dao'];
  assert.deepEqual(await progress(), {done:5,total:11});
  await hit('#next-case');
  await chooseCase('bac-tay');
  assert.equal((await snapshot()).active, 'bac-tay');
  await hit('.dispatch .primary');
  await hit('#btnGoals');
  await hit('#panel .body > details:first-of-type > summary');
  await hit('[data-layer="ticket"]');
  assert.equal(await find('#checkLayer').count(), 0);
  await hit('[data-source="B02.a"]');
  await hit('[data-point="B02.a"] [data-act="unfold"]');
  await reload('[data-point="B02.a"] [data-act="stamp"]');
  const moments = [];
  for (const document of layout.documents) {
    await nav('list');
    await hit(`details:has([data-doc="${document.id}"]) > summary`);
    await hit(`[data-doc="${document.id}"]`);
    if (await find('#message').isVisible()) {
      moments.push(await find('#message-title').innerText());
      await hit('#message .primary');
    }
    for (const face of document.faces) {
      for (const id of face.pointIds) {
        const {point} = points.get(id);
        for (const action of point.actions.slice((await state()).steps[id] ?? 0)) {
          await hit(`[data-point="${id}"] [data-act="${action}"]`);
          if (await find('#message').isVisible()) {
            moments.push(await find('#message-title').innerText());
            await hit('#message .primary');
          }
        }
        assert.ok((await find(`[data-point="${id}"]`).textContent()).includes(point.text),id);
        assert.ok(await find(`[data-point="${id}"] p`).isVisible());
      }
    }
  }
  assert.deepEqual(moments.sort(),dossier.chills.map(item => item.title).sort());
  assert.equal((await state()).opened.length,points.size);
  await hit('.body > details > summary');
  await hit('#btnGoals');
  await nav('desk');
  await nav('book');
  await hit('summary:has(.roll-call)');
  await hit('summary:has(.roll-call)');
  await fill('#find','sao nau');
  await hit('#btnGoals');
  await nav('layers');
  await hit('#panel .body > details:first-of-type > summary');
  for (const [index,focus] of dossier.focuses.entries()) {
    await hit('#btnGoals');
    for (const name of focus.overlays) {
      await hit('#panel .body > details:first-of-type > summary');
      await hit(`[data-layer="${name}"]`);
      await checkGuide({ hit,find });
      await hit('[data-source] >> nth=0');
      await hit('#message .row button:last-child');
      for (const [key,value] of Object.entries(settings[name])) await select(key,value);
      await hit('#checkLayer');
      assert.deepEqual((await state()).proofs[name],settings[name]);
    }
    await nav('thread');
    await checkGuide({ hit,find });
    for (const [from,relation,to] of route[index].threads) {
      await select('from',from);
      await select('relation',relation);
      await select('to',to);
      await hit('#connect');
    }
    await hit('#btnGoals');
    if (index === 3) {
      const savedState = await state();
      await hit('#case-switch');
      await chooseCase('lam-dao');
      assert.equal(await find('.finale p').textContent(),cases['lam-dao'].dossier.ending);
      await hit('#next-case');
      await chooseCase('bac-tay');
      await reload('#app[data-case="bac-tay"][data-page="focus"]');
      assert.deepEqual((await state()).sheets,savedState.sheets);
    }
    await hit('#panel .body > details:nth-of-type(2) > summary');
    await checkGuide({ hit,find });
    for (const [key,value] of Object.entries(route[index].answer)) {
      if (focus.fields[key].input === 'time') await fill(`input[name=${key}]`,value);
      else await select(key,value);
    }
    await hit('#submit');
    assert.equal((await state()).done,index + 1,focus.id);
    assert.deepEqual(await progress(),{done:index + 6,total:11});
    await find('.turn-photo').waitFor();
    await hit('#message .primary');
  }
  await choose('[name=audience]', 'port');
  await hit('#message .primary');
  await reload('#app[data-case="bac-tay"][data-page="report"]');
  assert.equal((await state()).audience,'port');
  await hit('.body > details > summary');
  await hit('.body > details > summary');
  assert.match(await find('.finale h3').innerText(),/100\/100/);
  assert.equal(await find('.finale p').textContent(),dossier.ending);
  assert.deepEqual((await snapshot()).cases['lam-dao'].sheets,island.sheets);
  assert.equal(await page.locator('.doc').count(),18);
  console.log(`${result.id} · Bậc Tây ${result.steps-before} bước · 10 phép · 100/100 · 11/11`);
}
