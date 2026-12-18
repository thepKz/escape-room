import assert from 'node:assert/strict';
import { checkGuide } from './guide.mjs';
import { tape, offset, checkChart, cells, people, checkRoster, copyMinute } from '../../src/meta/puzzles.js';

async function prepareOtherGames(page) {
  const selected = process.argv.slice(2);
  if (!selected.includes('meta')) return;
  const missing = [1, 2, 3, 4, 5].filter(number => !selected.includes(`game${number}`));
  if (!missing.length) return;
  const { playExpanded } = await import('../meta-fixtures.mjs');
  const fixtures = playExpanded();
  console.log(`Hồ sơ chung · dùng bản lưu mẫu cho trò ngoài lượt kiểm: ${missing.join(', ')}`);
  await page.addInitScript(entries => {
    for (const [key, value] of entries) {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(value));
    }
  }, missing.flatMap(number => Object.entries(fixtures[number - 1]).map(([key, value]) => [`matthat-lam:game${number}:${key}`, value])));
}

export default async function play({ page, open, hit, find, key, choose, fill, shot, saved, reload, touch }) {
  const submit = () => touch ? hit('#puzzle button[type=submit]') : key('#puzzle button[type=submit]', 'Enter');
  const session = () => saved('meta:session');
  await prepareOtherGames(page);
  await open('.thread');
  await hit('.thread');
  assert.equal(await find('dialog[open] [data-page]').count() >= 26, true);
  await hit('dialog[open] [data-turn="-1"]');
  await hit('dialog[open] [data-close]');
  await hit('[href="#A"]');
  await checkGuide({ hit,find });
  const minute = tape.alongside + tape.delay;
  await fill('[name=fast]', offset);
  await fill('[name=minute]', minute);
  await fill('#shift', minute - (tape.redStart - offset));
  await submit();
  await hit('#desk .action[href="#bang"]');
  await hit('[href="#B"]');
  await reload('#puzzle');
  await checkGuide({ hit,find });
  assert.equal((await session()).solved, 1);
  const cell = cells.find(item => checkChart({ cell:item.id }));
  await hit(`[value=${cell.id}]`);
  await shot('giua');
  await submit();
  await hit('#desk .action[href="#bang"]');
  await hit('[href="#C"]');
  await checkGuide({ hit,find });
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
