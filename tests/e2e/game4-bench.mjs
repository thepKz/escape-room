import assert from 'node:assert/strict';

export async function playBench(ui, game, route, inspect) {
  const { find, hit, choose, fill, reload, saved, result, page } = ui;
  const start = result.steps;
  const click = action => hit(`[data-bench="${action}"]`);
  const submit = () => hit('.case-bench button[type=submit]');
  const state = async () => (await saved(`${game}:state`)).campaign;
  const input = async (name, value) => {
    const target = find(`[data-entry="${name}"]`);
    if (await target.evaluate(field => field.tagName === 'SELECT')) await choose(target, value);
    else await fill(target, value);
  };
  assert.equal((await state()).version, 2);
  assert.deepEqual(await saved(`${game}:progress`), { done:12, total:22 });
  await hit('[data-open-second]');
  await click('resume');
  await click('hints');
  await click('more');
  await click('earlier');
  await click('more');
  await click('more');
  await click('resume');
  for (const [index, record] of route.entries()) {
    if (index) await click('next');
    if (inspect) await inspect(index);
    const entries = Object.entries(record);
    for (const [name,value] of entries) {
      await input(name, value);
      if (index === 3 && name === entries[1][0]) {
        const before = await state();
        await reload(`[data-entry="${name}"]`);
        assert.ok(await find('.bench-bar .sf-btn').isVisible());
        await click('prev');
        await click('next');
        await click('back');
        await hit('[data-open-second]');
        assert.deepEqual((await state()).draft, before.draft);
        assert.equal(await find(`[data-entry="${name}"]`).inputValue(), String(value));
        if (process.env.LANE_SHOTS) await page.screenshot({path:`docs/astra2/${result.id}-second.png`});
      }
    }
    if (index === 0) {
      const [name, value] = entries.find(([key]) => key === 'gap' || key === 'heading');
      await input(name, '999');
      await submit();
      assert.equal((await state()).solved.length, 0);
      assert.equal(await find('.bench-task.wrong').count(),1);
      await input(name, value);
    }
    await submit();
    assert.equal((await state()).solved.length, index + 1);
  }
  await click('finish');
  assert.deepEqual(await saved(`${game}:progress`), { done:22,total:22 });
  await reload('[data-bench=review]');
  assert.ok(await find('.bench-bar .sf-btn').isVisible());
  await click('back');
  assert.equal((await state()).active,'first');
  console.log(`${result.id} · phần hai ${result.steps - start} bước · 22/22`);
}
