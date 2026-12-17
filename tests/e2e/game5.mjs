import assert from 'node:assert/strict';
import data from '../../data/game5/charts.json' with { type:'json' };
import { reconstruct } from '../../data/game5/scripts/pilot.mjs';

export default async function play({ open, hit, find, fill, choose, reload, shot, saved }) {
  const { values } = reconstruct(data);
  const control = (key, value) => fill(`[data-control="${key}"]`, value);
  const click = action => hit(`[data-act="${action}"]`);
  await open('#chart');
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
}
