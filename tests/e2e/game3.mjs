import assert from 'node:assert/strict';
import data from '../../data/game3/puzzles.json' with { type:'json' };

export default async function play({ open, hit, find, choose, fill, key, touch, shot, saved, reload }) {
  const state = () => saved('game3:state');
  const press = command => hit(`[data-key="${command}"]`);
  const select = (name, value) => choose(`[data-field="${name}"]`, value);
  async function adjust(name, delta) {
    for (let index = 0; index < Math.abs(delta); index++) {
      if (touch) await press(`${name}:${Math.sign(delta)}`);
      else await key(`[data-step="${name}"]`, delta < 0 ? 'ArrowDown' : 'ArrowUp');
    }
  }
  await open('.scope');
  for (const { id, answer, input } of data.puzzles) {
    if (id !== 'T1') await hit(`main [data-id="${id}"]`);
    if (id === 'T1') {
      await hit('[data-mode]');
      assert.equal(await find('[data-field="channel"]').isVisible(), false);
      for (const edge of answer.edges) await press(`peak:${edge}`);
      await hit('[data-stage]');
      await adjust('dial', answer.dial - input.reference.dial);
      await hit('[data-stage]');
      await select('channel', answer.actual);
    }
    if (id === 'T2') {
      await press('side');
      for (const [index, length] of input.runs.entries()) {
        const gap = input.gaps[length / input.unit];
        if (index % 2 && gap) {
          await fill('[data-field=cursor]', index);
          await select('cut', gap);
        }
      }
      for (const char of answer.groups.join('')) await select('type', char);
    }
    if (id === 'T3') {
      for (const [source, target] of Object.entries(answer)) {
        await press(`port:${source}`);
        await press(`port:${target}`);
      }
    }
    if (id === 'T4') {
      await select('slip', answer.slip);
      await adjust('turn', answer.steps[0]);
      await press('side');
      await adjust('turn', answer.steps[1]);
      for (const letter of answer.plain) if (/[A-Z]/.test(letter)) await press('print');
    }
    if (id === 'T5') {
      const pieces = input.pieces.map(piece => piece.id);
      for (const [index, token] of answer.order.entries()) {
        const from = pieces.indexOf(token[0]);
        if (index !== from) {
          await press(`piece:${from}`);
          await press(`piece:${index}`);
          [pieces[index], pieces[from]] = [pieces[from], pieces[index]];
        }
        if (token.endsWith('-')) {
          await press(`piece:${index}`);
          await press('flip');
        }
      }
      await reload('.piece');
      assert.deepEqual((await state()).drafts.T5.order, answer.order);
      await shot('giua');
    }
    if (id === 'T6') {
      await adjust('offset', answer.offset);
      await press('stamp');
      await select('gap', answer.gap);
    }
    if (id === 'T7') {
      await adjust('turn', answer.brass);
      await press('layer:mica');
      await adjust('turn', answer.mica);
      await press('split');
    }
    if (id === 'T8') {
      for (const frame of answer.frames) {
        await select('time', input.frames.find(item => item.id === frame).red);
        await press(`frame:${frame}`);
      }
    }
    if (id === 'T9') for (const [name, level] of Object.entries(answer)) await fill(`[data-field="level:${name}"]`, level);
    await hit('[data-action=submit]');
    assert.ok((await state()).solved.includes(id), id);
  }
  const ending = touch ? 'seal' : 'air';
  await hit(`[data-choice=${ending}]`);
  await hit('#confirm');
  await find('[data-action=restart]').waitFor();
  assert.equal((await state()).ending, ending);
  await shot('ket');
  await hit('[data-action=coast]');
  const close = () => hit('dialog .sheet-head [data-action=close]');
  const adjustBank = async (name, presses) => {
    for (const [slot, count] of presses.entries()) for (let index = 0; index < count; index++) await press(`${name}:${slot}`);
  };
  for (let number = 10; number <= 15; number++) {
    const id = `T${number}`;
    await hit(`${number === 10 ? 'dialog' : 'main'} [data-id=${id}]`);
    await hit('[data-action=info]');
    await close();
    await hit('[data-action=hint]');
    await hit('[data-action=more]');
    await hit('[data-action=more]');
    await close();
    await hit('[data-action=submit]');
    assert.equal((await state()).coast.solved.includes(id), false);
    if (number === 10) await adjustBank('path', [0,1,1,2,1,1]);
    if (number === 11) {
      await adjustBank('levels', [1,2,0,1,2,1]);
      await reload('.coast-bank');
      assert.equal(await find('.coast-lamps[role=group][aria-label$="2, 0, 1, 2, 1, 0"]').count(), 2);
      await hit('[data-action=map]');
      await hit('dialog [data-id=ending]');
      await hit('[data-action=coast]');
      await hit('dialog [data-id=T11]');
    }
    if (number === 12) { await select('digit:1', 7); await select('digit:2', 3); }
    if (number === 13) { await select('start', 11); await select('head', 1); await select('stride', 3); }
    if (number === 14) {
      for (const [field, value] of Object.entries({ offset: 1, reverse: 1, col: 5, row: 6 })) await select(field, value);
    }
    if (number === 15) {
      const positions = await find('.coast-film b:first-of-type').evaluateAll(cells => cells.map(cell => cell.getBoundingClientRect().top));
      assert.equal(positions.length, 26);
      assert.equal(new Set(positions).size, 2, 'Hai nửa phim phải thẳng hàng');
      await select('start', 8);
      await select('delay', 5);
      await select('letters:2', 'N');
      await reload('.coast-film');
      assert.equal(await find('.coast-film [role=group][aria-label]').count(), 26);
      assert.equal(await find('.coast-film .selected').getAttribute('aria-label'), 'Ô 8, phim 1, ảnh chồng 1, ô đầu');
    }
    await hit('[data-action=submit]');
    assert.ok((await state()).coast.solved.includes(id), id);
  }
  await hit('[data-action=log]');
  await close();
  await hit('main [data-id=ending]');
  assert.equal((await state()).firstEnding, ending);
  assert.deepEqual(await saved('game3:progress'), { done:9, total:9 });
}
