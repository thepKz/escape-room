import assert from 'node:assert/strict';
import data from '../../data/game2/game2.js';

export default async function play({ page, open, hit, find, key, fill, touch, shot, saved, step, reload }) {
  const act = name => hit(`[data-act="${name}"]`);
  const state = () => saved('game2:state');
  async function spot(id) {
    await hit(`.g2-spot[data-id="${id}"]`);
    while (await find('.g2-zoom').count()) await hit(await find('.join').count() ? '.join' : find('.slot:enabled').first());
  }
  async function range(index, value) {
    const slider = find('input[type=range]').nth(index);
    if (touch) await fill(slider, value);
    else {
      const delta = value - Number(await slider.inputValue());
      for (let turn = 0; turn < Math.abs(delta); turn++) await key(slider, delta < 0 ? 'ArrowLeft' : 'ArrowRight');
    }
  }
  async function cistern() {
    await spot('len-ham-nuoc');
    const inside = await state();
    assert.equal(inside.scene, 'ham-may');
    assert.equal(inside.subscene, 'ham-nuoc');
    assert.equal(await find('.g2-stage').getAttribute('data-scene'), 'ham-nuoc');
    await find('.g2-bg').evaluate(image => image.decode());
    await hit('.g2-tools button[aria-label="Tìm vật"]');
    await hit('.find button[aria-label="Đóng"]');
    await spot('W2');
    await spot('ve-may');
    await spot('len-ham-nuoc');
    await spot('W1');
    await hit('.g2-tools button:first-child');
    await hit('.bag button[aria-label="Đóng"]');
    for (const [id, actions] of [['W3','01122012011220'],['W4','00122233'],['W6','011222233']]) {
      if (id === 'W6') await spot('W5');
      await spot(id);
      await hit('.g2-lockdlg button[aria-label="Cách chơi"]');
      await hit('.g2-zoom button[aria-label="Đóng"]');
      await hit('.g2-lockdlg button[aria-label="Gợi ý"]');
      for (let index = 0; index < 3; index++) {
        await page.clock.fastForward(350);
        await hit('.hint button.primary');
      }
      await hit('.hint button[aria-label="Đóng"]');
      await act('submit');
      assert.equal((await state()).counters[`wrong:${id}`], 1);
      await act(actions[0]);
      const draft = (await saved('game2:drafts'))[id];
      await reload(`.g2-spot[data-id=${id}]`);
      await spot(id);
      assert.deepEqual((await saved('game2:drafts'))[id], draft);
      for (const action of actions.slice(1)) await act(action);
      await act('submit');
      assert.equal((await state()).flags[`done:${id}`], true);
    }
    assert.match(await find('.g2-journal p').textContent(), /tay trái của Yên/);
    assert.deepEqual(await saved('game2:progress'), { done:4, total:14 });
    await spot('ve-may');
    assert.equal((await state()).subscene, undefined);
  }
  await page.clock.install();
  await open('.g2-spot');
  await hit('.mission14 [data-next]');
  await hit('.task-hint .sf-primary');
  await hit('.g2-tools [aria-label="Chỉ chỗ chạm"]');
  assert.equal(await find('.g2-stage.reveal').count(), 1);
  await page.clock.fastForward(2100);
  assert.equal(await find('.g2-stage.reveal').count(), 0);
  const doors = { S1:'len-thang-xoan', N1:'len-phong-nhat-ky', D1:'len-buong-den' };
  for (const [id, { answer }] of Object.entries(data.locks)) {
    if (id === 'S1') await cistern();
    if (id === 'H3') await page.clock.fastForward(10 * 60000);
    if (doors[id]) await spot(doors[id]);
    if (id === 'N1') {
      const before = await state();
      await reload('.g2-spot[data-id=N1]');
      const after = await state();
      assert.equal(after.scene, before.scene);
      assert.deepEqual(after.flags, before.flags);
      await shot('giua');
    }
    await spot(id);
    await find(`dialog[data-lock=${id}]`).waitFor();
    if (id === 'H1') {
      for (const [index, number] of [...answer].entries()) {
        for (let turn = 0; turn < Number(number); turn++) await act(`up${index}`);
      }
    }
    if (id === 'H2') await act(answer);
    if (id === 'H3') await range(0, Number(answer.slice(0,2)) - 2);
    if (id === 'H4') {
      if (!touch) await step('kéo đĩa', () => find(`[data-act=${answer[1]}]`).dragTo(find('[data-drop="1"]')));
      await act(answer[0]);
      if (touch) await act(answer[1]);
    }
    if (id === 'S1') {
      await act('lime');
      await act('oil');
      await hit(`[data-step="${answer}"]`);
    }
    if (id === 'S2' || id === 'N3') for (const symbol of answer) await act(symbol);
    if (id === 'S3') await act('flip');
    if (id === 'N1') {
      await act('mirror');
      await act(answer);
    }
    if (id === 'N2') {
      await range(0, Number(answer.slice(2,4)));
      await range(1, Number(answer.slice(6)));
    }
    if (id === 'N4') {
      for (const symbol of answer.slice(0,4)) await act(symbol);
      for (const [index, number] of answer.slice(4).match(/../g).entries()) await fill(`[data-act=gap${index}]`, number);
    }
    if (id === 'D1') await range(0, Number(answer));
    if (id === 'D2') {
      await act('pin');
      for (const symbol of answer) await act(symbol);
    }
    if (id === 'D3') {
      for (const [index, value] of [...answer].entries()) {
        if (value === '1' || value === 'K') await act(`${Math.floor(index / 3)}:${index % 3}`);
      }
    }
    await act('submit');
    assert.equal(await find('[data-lock]').count(), 0, id);
    if (await find('.join').count()) await hit('.join');
    if (id === 'H3') await find('.g2-stage.gentle[data-moment=M06]').waitFor();
  }
  await hit(find('.exit .g2-mbody button').nth(Number(touch)));
  await find(`[data-ending="${touch ? 'khan-xo' : 'got-khuyet'}"]`).waitFor();
  assert.ok((await state()).flags.won);
  await shot('ket');
}
