import test from 'node:test';
import assert from 'node:assert/strict';
import catalogue from '../data/meta/links.json' with { type: 'json' };
import shore from '../data/game4/shore.json' with { type: 'json' };
import chart from '../data/game5/charts.json' with { type: 'json' };
import offshore from '../data/game5/offshore.json' with { type: 'json' };
import { validate } from '../data/meta/scripts/validate-meta.mjs';
import { crossref, readGames } from '../src/shared/crossref.js';
import { playExpanded, playFive } from './meta-fixtures.mjs';
import { importJournal, journalJSON, mergeSession, restoreSession, shareLines } from '../src/meta/archive.js';
import { stageStatus } from '../src/meta/puzzles.js';

test('Danh mục: đối chiếu từng nguồn, từ chối sai ID, vòng, trường thừa và lời giải', () => {
  assert.equal(validate(), 32);
  assert.throws(() => validate(catalogue.slice(0, 25)), /tám dây mới/);
  const changed = patch => [{ ...catalogue[0], ...patch }, ...catalogue.slice(1)];
  assert.throws(() => validate(changed({ from: { game: 1, id: 'D99' } })), /Không có nguồn/);
  assert.throws(() => validate(changed({ from: catalogue[0].to, to: catalogue[0].from })), /Vòng/);
  assert.throws(() => validate(changed({ answer: 'không hiển thị' })));
  assert.throws(() => validate(changed({ title: 'Giờ 23:47' })), /lộ đáp án/);
  assert.throws(() => validate(changed({ opens: 'Minh còn sống.' })), /lộ đáp án/);
});

test('Cuộn và hải đồ thứ hai: từng mối nối trỏ đúng phép đo, không chỉ đúng mã màn', () => {
  const books = { 4: shore, 5: offshore };
  const kinds = {
    'quang-toi': 'pulse', 'hai-ngon': 'track', 'muc-khia': 'tide', 'khac-dem': 'rollover', 'ghe-bac': 'return',
  };
  for (const [id, kind] of Object.entries(kinds)) {
    const { to } = catalogue.find(link => link.id === id);
    assert.equal(books[to.game]?.levels.find(level => level.id === to.id)?.kind, kind, id);
  }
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
  const saves = playExpanded();
  const copy = structuredClone(saves);
  const { links } = crossref(saves);
  assert.deepEqual(links, catalogue);
  assert.deepEqual(saves, copy);
  for (const link of links) {
    for (const { game, id } of [link.from, link.to]) {
      const partial = structuredClone(saves);
      const { state } = partial[game - 1];
      if (game === 1) {
        const file = state.cases[id.startsWith('B') ? 'bac-tay' : 'lam-dao'];
        file.opened = file.opened.filter(point => point !== id);
      }
      if (game === 2) state.flags[`done:${id}`] = false;
      if (game === 3) {
        state.solved = state.solved.filter(point => point !== id);
        state.seenEndings = state.seenEndings.filter(end => end !== id);
        state.coast.solved = state.coast.solved.filter(point => point !== id);
      }
      if (game >= 4 && /^[CH]/.test(id)) state.campaign.solved[Number(id.slice(1)) - 1] = {};
      else if (game === 4) state.answers[id].ok = false;
      else if (game === 5) state.done[id] = false;
      assert(!crossref(partial).links.includes(link), link.id);
    }
  }
  saves[2].state.solved.shift();
  saves[3].state.answers.M1.ok = false;
  saves[4].state.done['G5-01'] = false;
  const remaining = crossref(saves).links.filter(link => link.to.game !== 2);
  assert.deepEqual(remaining.map(link => link.id), ['thuoc']);
  const [{ from, to }] = remaining;
  assert.deepEqual(from, { game: 1, id: 'D07.a' });
  assert.deepEqual(to, { game: 5, id: 'G5-05' });
  assert.equal(chart.levels.find(level => level.id === to.id).link[0], from.game);
  saves[4].state.done['G5-05'] = false;
  assert(crossref(saves).links.every(link => link.to.game === 2));
  assert(!stageStatus(crossref(saves), { solved: 3 }).some(stage => stage.solved));
});

test('Năm tuyến phụ không thay mẫu số, không khoá lại ba ngăn của bản cũ', () => {
  const previous = crossref(playFive());
  assert.deepEqual(previous.links, catalogue.slice(0, 18));
  const saves = playExpanded();
  const expanded = crossref(saves);
  const counts = board => board.games.map(({ done, total, finished }) => [done, total, finished]);
  assert.deepEqual(counts(expanded), counts(previous));
  for (const board of [previous, expanded]) assert(stageStatus(board, { solved: 3 }).every(stage => stage.solved));
  saves[0].state.cases['bac-tay'].caseVersion++;
  saves[1].state.extensionVersion++;
  saves[2].state.coast.revisions.T10++;
  saves[3].state.campaign.version++;
  saves[4].state.campaign.solved[0] = null;
  assert.deepEqual(crossref(saves), previous);
});

test('Đọc đúng hồ sơ lồng, điều kiện chốt, kết băng và thứ tự các phiếu đã ký', () => {
  const saves = playExpanded();
  const [first, second, third, fourth, fifth] = saves.map(save => save.state);
  first.cases['bac-tay'].steps['B09.c'] = 1;
  second.flags['done:W2'] = false;
  third.version = 'cat-lam:1:0';
  delete third.saveSchema;
  third.coast.version++;
  fourth.campaign.solved[5] = { first: '3' };
  fifth.campaign.solved = ['H9', 'H10'];
  const { games } = crossref(saves);
  assert(!games[0].evidence.has('B09.c'));
  assert(games[0].evidence.has('B15.a'));
  assert(games[1].evidence.has('W1') && !games[1].evidence.has('W3'));
  assert(games[2].evidence.has('T15'));
  assert(games[3].evidence.has('C5') && !games[3].evidence.has('C7'));
  assert(!games[4].evidence.has('H9'));
  first.cases['lam-dao'] = { ...first.cases['lam-dao'], opened: [] };
  second.flags['done:H1'] = false;
  third.seenEndings = [];
  fourth.answers.M1.ok = false;
  fifth.done['G5-01'] = false;
  const locked = crossref(saves);
  assert(locked.games.every(game => !game.finished));
  assert(!locked.games[0].evidence.has('B15.a'));
  assert(!locked.games[1].evidence.has('W1'));
  assert(!locked.games[2].evidence.has('T10'));
  assert(!locked.games[3].evidence.has('C1'));
  assert(!locked.games[4].evidence.has('H1'));
});

test('Ngăn C không tin bộ đếm, điểm lạ, điểm trùng hoặc hồ sơ chỉ mở tài liệu', () => {
  const saves = playFive(false);
  const first = saves[0].state;
  first.done = 0;
  assert.equal(crossref(saves).games[0].done, 5);
  first.done = 5;
  first.opened = first.opened.filter(id => id !== 'D14.b').concat('D14.a', 'D99.a');
  const board = crossref(saves);
  assert.equal(board.games[0].done, 4);
  assert(!board.games[0].evidence.has('D99.a'));
  assert(!board.games[0].finished);
  assert(board.links.length >= 10);
  assert(!stageStatus(board, { solved: 3 })[2].open);
  first.opened.push('D14.b');
  delete first.sheets[4].answer.route;
  assert.equal(crossref(saves).games[0].done, 4);
  first.sheets[0].threads = [];
  assert.equal(crossref(saves).games[0].done, 0);
  first.opened = [];
  assert(!crossref(saves).games[0].finished);
});

test('Tiến độ đủ nhưng thiếu bằng chứng hoặc đoạn kết của từng trò đều khoá C', () => {
  const saves = playFive();
  const invalidate = [
    state => { state.opened = []; },
    state => { delete state.flags['ending:got-khuyet']; },
    state => { state.seenEndings = []; },
    state => { delete state.answers.M12; },
    state => { delete state.done['G5-12']; },
  ];
  assert(stageStatus(crossref(saves), { solved: 2 })[2].open);
  invalidate.forEach((change, index) => {
    const copy = structuredClone(saves);
    change(copy[index].state);
    const board = crossref(copy);
    assert(!board.games[index].finished, board.games[index].name);
    assert(!stageStatus(board, { solved: 2 })[2].open);
  });
});

test('Hai thẻ hội tụ bất kể thứ tự ghi, không tính trùng thời gian và vẫn chọn lại được kết', () => {
  const first = { version: 1, solved: 2, seconds: 95, hints: ['B', 'B', 'D'], ending: 'keep', endingTurn: 8 };
  const second = { version: 1, solved: 3, seconds: 80, hints: ['A'], ending: 'send' };
  const merged = mergeSession(first, second);
  assert.deepEqual(merged, { ...second, hints: ['A', 'B'], seconds: 95, endingTurn: 0 });
  assert.deepEqual(mergeSession(second, first), merged);
  assert.deepEqual(mergeSession(merged, merged), merged);
  assert.deepEqual(mergeSession(merged, { ...merged, version: 2, seconds: 800 }), merged);
  const other = { ...second, ending: 'keep', hints: ['C'] };
  assert.deepEqual(mergeSession(merged, other), mergeSession(first, mergeSession(other, second)));
  assert.equal(mergeSession(other, merged).ending, 'keep');
  assert.equal(mergeSession({ ...merged, endingTurn: 1 }, other).ending, 'send');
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
  assert.match(lines.join(' '), /20 phút \/ 1–3 gợi ý/);
  assert.doesNotMatch(lines.join(' '), /Yên|Minh|Mộc|Sương|Viễn|Kha|\d\d:\d\d|3-1-2|E6|bí mật|bến|đồng ký|người thứ bảy|send|keep|MO NGAN/i);
  assert.equal(restoreSession({ version: 2, solved: 3 }).solved, 0);
  assert.equal(restoreSession({ version: 1, solved: 1, ending: 'keep' }).ending, null);
});
