import assert from 'node:assert/strict';
import data from '../../data/game5/charts.json' with { type:'json' };
import { reconstruct } from '../../data/game5/scripts/pilot.mjs';
import { route } from '../game5-offshore-route.mjs';
import { playBench } from './game4-bench.mjs';

export default async function play(ui) {
  const { open, hit, find, fill, choose, reload, shot, saved } = ui;
  const { values } = reconstruct(data);
  const control = (key, value) => fill(`[data-control="${key}"]`, value);
  const click = action => hit(`[data-act="${action}"]`);
  await open('#chart');
  for (const mark of ['S', 'T']) await hit(`[data-mark="${mark}"] .beacon`);
  assert.match(await find('#chart .result14').textContent(), /52°.*114 m/);
  assert.equal(await find('[data-open-second]').count(), 0);
  for (const level of data.levels) {
    if (level.n > 1) await hit(`#sheet [data-id="${level.id}"]`);
    if ([6, 7, 8, 10].includes(level.n)) await hit('#adjust summary');
    if (level.n === 6) {
      await control('heading', 285);
      await control('range', 1098);
      await click('sail');
      await click('locate');
    }
    if (level.n === 7) {
      await control('heading', 105);
      for (const [speed, minutes] of [[4, 3], [2, 4]]) {
        await control('speed', speed);
        await control('minutes', minutes);
        await click('leg');
      }
    }
    if (level.n === 8) {
      await control('angleA', 100);
      await control('angleB', 76);
      await click('intersection');
    }
    if (level.n === 10) {
      await control('heading', 200);
      await control('minutes', '14,93');
      await click('leg');
    }
    if (await find('#adjust[open]').count()) await hit('#adjust summary');
    for (const index of Object.keys(level.fields).keys()) {
      const field = find('#sheet [data-field]');
      const name = await field.getAttribute('data-field');
      const value = values[level.n - 1][name];
      if (name === 'fix') assert.match(await field.inputValue(), /;/);
      else if (await field.evaluate(element => element.tagName === 'SELECT')) await choose(field, value);
      else await fill(field, typeof value === 'number' ? Number(value.toFixed(2)) : value);
      if (level.n === 6 && index === 1) {
        const text = await field.inputValue();
        await reload(`#sheet [data-field="${name}"]`);
        assert.equal(await field.inputValue(), text);
        assert.equal((await saved('game5:state')).current, level.id);
        await shot('giua');
      }
      await hit('#sheet button[type=submit]');
    }
    assert.equal(await find('#levels .done').count(), level.n, level.id);
    if ([7, 8, 10].includes(level.n)) assert.ok(await find('#moment img').isVisible());
  }
  const ending = (await saved('game3:state'))?.ending === 'seal' ? 'B' : 'A';
  assert.equal(await find('#reportTitle').innerText(), data.endings[ending].title);
  await shot('ket');
  await hit('#result details:first-of-type summary');
  await hit('#result details:last-of-type summary');
  await choose('#result select', `12. ${data.levels.at(-1).title}`);
  assert.equal(await find('#result [aria-live]').innerText(), data.levels.at(-1).finding);
  await hit('#result details:last-of-type summary');
  await playBench(ui, 'game5', route, async index => {
    await hit('[data-bench=sheet]');
    await hit('[data-bench=resume]');
    assert.ok(await find('.watch-plot svg').isVisible());
    if (index === 4 || index === 6) {
      for (const via of ['A','B','C','D']) {
        await choose('[data-entry=via]', via);
        assert.ok(await find('.watch-plot .course').isVisible());
        if (index === 6 && via === 'C') assert.match(await find('.watch-plot figcaption').innerText(), /99,50 m/);
      }
    }
  });
  assert.equal(await find('#reportTitle').innerText(), data.endings[ending].title);
  assert.ok((await saved('game5:state')).won);
}
