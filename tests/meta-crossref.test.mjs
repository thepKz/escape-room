import test from 'node:test';
import assert from 'node:assert/strict';
import catalogue from '../data/meta/links.json' with { type: 'json' };
import { validate } from '../data/meta/scripts/validate-meta.mjs';
import { crossref, readGames } from '../src/shared/crossref.js';
import { playFive } from './meta-fixtures.mjs';
import { importJournal, journalJSON, restoreSession, shareLines } from '../src/meta/archive.js';
import { stageStatus } from '../src/meta/puzzles.js';

test('Danh mục: đối chiếu từng nguồn, từ chối sai ID, vòng, trường thừa và lời giải', () => {
  assert.equal(validate(), 18);
  const changed = patch => [{ ...catalogue[0], ...patch }, ...catalogue.slice(1)];
  assert.throws(() => validate(changed({ from: { game: 1, id: 'D99' } })), /Không có nguồn/);
  assert.throws(() => validate(changed({ from: catalogue[0].to, to: catalogue[0].from })), /Vòng/);
  assert.throws(() => validate(changed({ answer: 'không hiển thị' })));
  assert.throws(() => validate(changed({ title: 'Giờ 23:47' })), /lộ đáp án/);
  assert.throws(() => validate(changed({ opens: 'Minh còn sống.' })), /lộ đáp án/);
});

test('Chỉ đọc mười khoá; tiến độ tổng hợp, phiên cũ và dữ liệu hỏng không cấp chứng cứ', () => {
  const keys = [];
  const empty = readGames(key => keys.push(key) && null);
  assert.deepEqual(keys, [1, 2, 3, 4, 5].flatMap(game => [`game${game}:state`, `game${game}:progress`]));
  assert.equal(crossref(empty).links.length, 0);
  const saves = playFive();
  const progressOnly = crossref(saves.map(({ progress }) => ({ progress })));
  assert(progressOnly.games.every(row => row.done === row.total && !row.finished));
  assert.equal(progressOnly.links.length, 0);
  for (const { state } of saves) {
    state.v = -1;
    state.version = 'mới hơn';
  }
  assert.equal(crossref(saves).links.length, 0);
  assert.equal(crossref([{}, {}, { state: 'sai' }, null, false]).links.length, 0);
});

test('Cả hai đầu là bắt buộc, không sửa đầu vào, không mở bằng lần thử sai hoặc màn chưa tới', () => {
  const saves = playFive();
  const copy = structuredClone(saves);
  const { links } = crossref(saves);
  assert.deepEqual(links, catalogue);
  assert.deepEqual(saves, copy);
  for (const link of links) {
    for (const { game, id } of [link.from, link.to]) {
      const partial = structuredClone(saves);
      const { state } = partial[game - 1];
      if (game === 1) state.opened = state.opened.filter(point => point !== id);
      if (game === 2) state.flags[`done:${id}`] = false;
      if (game === 3) {
        state.solved = state.solved.filter(point => point !== id);
        state.seenEndings = state.seenEndings.filter(end => end !== id);
      }
      if (game === 4) state.answers[id].ok = false;
      if (game === 5) state.done[id] = false;
      assert(!crossref(partial).links.includes(link), link.id);
    }
  }
  saves[2].state.solved.shift();
  saves[3].state.answers.M1.ok = false;
  saves[4].state.done['G5-01'] = false;
  assert(crossref(saves).links.every(link => link.to.game === 2));
  assert(!stageStatus(crossref(saves), { solved: 3 }).some(stage => stage.solved));
});

test('Nhật ký nhập gộp nguyên tử, chống trùng, từ chối dữ liệu tiến độ', () => {
  const note = { game: 4, text: 'Cửa kho <giữ nguyên>\nGhi chú.' };
  const original = [note];
  const next = [note, { game: 0, text: 'Đối chiếu.' }];
  assert.deepEqual(importJournal(journalJSON(next), original), next);
  assert.deepEqual(original, [note]);
  assert.throws(() => importJournal('{'));
  const raw = JSON.parse(journalJSON(original));
  assert.throws(() => importJournal(JSON.stringify({ ...raw, solved: 3 })));
  for (const bad of [{ ...note, game: 6 }, { ...note, text: ' ' }, { ...note, text: 'a'.repeat(2001) }, { ...note, stage: 'C' }]) {
    assert.throws(() => importJournal(JSON.stringify({ ...raw, notes: [note, bad] }), original));
  }
  assert.deepEqual(original, [note]);
});

test('Thẻ chia sẻ chỉ dùng danh sách cho phép, không có tên, nhánh, giờ, đáp án hoặc nội dung riêng', () => {
  const session = { version: 1, solved: 3, seconds: 961, hints: ['A', 'A', 'B'], ending: 'send', notes: ['bí mật 23:58'] };
  const lines = shareLines(session);
  assert.deepEqual(lines, shareLines({ ...session, ending: 'keep', notes: ['Minh'] }));
  assert.match(lines.join(' '), /20 phút · 1–3 gợi ý/);
  assert.doesNotMatch(lines.join(' '), /Yên|Minh|Mộc|Sương|Viễn|Kha|\d\d:\d\d|3-1-2|E6|bí mật|bến|đồng ký|người thứ bảy|send|keep|MO NGAN/i);
  assert.equal(restoreSession({ version: 2, solved: 3 }).solved, 0);
  assert.equal(restoreSession({ version: 1, solved: 1, ending: 'keep' }).ending, null);
});
