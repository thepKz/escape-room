import assert from 'node:assert/strict';
import { tape, offset, checkChart, cells, people, checkRoster, copyMinute } from '../../src/meta/puzzles.js';

export default async function play({ open, hit, key, choose, fill, shot, saved, reload, touch }) {
  const submit = () => touch ? hit('#puzzle button[type=submit]') : key('#puzzle button[type=submit]', 'Enter');
  const session = () => saved('meta:session');
  await open('.thread');
  await hit('[href="#A"]');
  const minute = tape.alongside + tape.delay;
  await fill('[name=fast]', offset);
  await fill('[name=minute]', minute);
  await fill('#shift', minute - (tape.redStart - offset));
  await submit();
  await hit('#desk .action[href="#bang"]');
  await hit('[href="#B"]');
  await reload('#puzzle');
  assert.equal((await session()).solved, 1);
  const cell = cells.find(item => checkChart({ cell:item.id }));
  await hit(`[value=${cell.id}]`);
  await shot('giua');
  await submit();
  await hit('#desk .action[href="#bang"]');
  await hit('[href="#C"]');
  const objects = ['Ổ khoá hầm', 'Chìa tháp', 'Máy ảnh', 'Thước triều', 'Ống thiếc', 'Bát'];
  const stamps = [5,4,2,3,6,1];
  const duplicate = people[stamps.indexOf(copyMinute - offset)];
  assert.ok(checkRoster({ objects, stamps, duplicate }));
  for (const [index, person] of people.entries()) {
    await choose(`select[aria-label="Vật của ${person}"]`, objects[index]);
    await choose(`select[aria-label="Giờ của ${person}"]`, stamps[index]);
  }
  await choose('[name=duplicate]', duplicate);
  await submit();
  await hit('[href="#ket"]', '.letterpress');
  const choice = touch ? 'send' : 'keep';
  await hit(`[data-choice=${choice}]`, '#share-text');
  assert.equal((await session()).ending, choice);
  await shot('ket');
}
