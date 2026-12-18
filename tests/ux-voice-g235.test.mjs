import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { guides, frameMs } from '../data/game2/guide.js';
import { withWater } from '../data/game2/game2.js';
import { tasks } from '../data/game2/tasks.js';
import { listening, radioCues, readings as radioSamples, tunerLabels, tunerNote } from '../data/game3/listening.js';
import { questions, chartSteps, firstMeasure, offshoreTasks, readings as chartSamples } from '../data/game5/questions.js';
import charts from '../data/game5/charts.json' with { type:'json' };
import offshore from '../data/game5/offshore.json' with { type:'json' };
import radio from '../data/game3/puzzles.json' with { type:'json' };
import coast from '../data/game3/puzzles2.json' with { type:'json' };

const sources = [2,3,5].flatMap(game => [`data/game${game}`,`src/game${game}`].flatMap(folder =>
  readdirSync(folder, { recursive:true }).filter(file => /\.(js|css|json)$/.test(file))
    .map(file => readFileSync(`${folder}/${file}`, 'utf8'))));
const words = text => text.trim().split(/\s+/u).filter(word => /[\p{L}\d]/u.test(word)).length;
const strings = value => typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : [];
const levels = [...radio.puzzles,...coast.puzzles,...charts.levels,...offshore.levels];

const vocabulary = new Map([
  ['vạch', /nét (?:ngắn|nhỏ)|đường kẻ/iu], ['kênh', /số (?:máy|cần) thu/iu],
  ['cụm', /nhóm (?:sóng|răng cưa|chữ)/iu], ['đỉnh', /mũi nhọn|chỗ nhọn/iu],
  ['số giữa', /chia (?:đôi|hai|2)/iu], ['độ lệch', /chênh|số cần bù/iu],
  ['phao', /mốc nổi|vật nổi/iu], ['cam', /miếng (?:số|tròn)/iu],
  ['van', /núm tròn/iu], ['thanh răng', /miếng có các răng/iu],
  ['S', /bậc (?:phía )?tây/iu], ['T', /tháp/iu], ['B0', /chỗ cũ|phao cũ/iu],
  ['B1', /mốc nổi|phao trôi/iu], ['F40', /23:40/u], ['mớn', /phần (?:tàu|thân) chìm/iu],
  ['giao điểm', /chỗ .*gặp nhau/iu], ['tần số', /số (?:máy|cần) thu/iu],
]);

function checkTask(id, text, onScreen = '') {
  assert.ok(words(text) > 0 && words(text) <= 18, `${id}: ${words(text)} từ: ${text}`);
  assert.doesNotMatch(text, /[^\p{L}\p{M}\p{N}\s.,:?!]|\.{2,}/u, `${id}: ký hiệu thay chữ: ${text}`);
  for (const [term, meaning] of vocabulary) {
    const flags = /^[A-Z]/u.test(term) ? 'u' : 'iu';
    if (new RegExp(`(?<![\\p{L}\\p{N}])${term}(?![\\p{L}\\p{N}])`, flags).test(text)) {
      assert.match(`${text} ${onScreen}`, meaning, `${id}: chưa giải thích “${term}”: ${text}`);
    }
  }
}

test('Việc của bạn: 18 từ, nói thành lời, giải nghĩa ngay tại bảng kể cả khi đổi bước', () => {
  assert.equal(Object.keys(tasks).length, 17);
  checkTask('T1 kèm quy tắc', `${listening.T1[1]} ${tunerNote}`, Object.values(tunerLabels).join(' '));
  for (const [id, [task, example, selector, meaning]] of Object.entries(tasks)) {
    checkTask(id, task, meaning);
    assert.ok(selector && example && example !== task, id);
  }
  for (const {id} of [...radio.puzzles, ...coast.puzzles]) {
    const [, lead, ...stages] = listening[id];
    checkTask(id, lead);
    for (const [task] of stages) checkTask(id, task);
    assert.ok(radioSamples[id]?.[1] && radioSamples[id][1] !== lead, id);
  }
  for (const [id, cue] of Object.entries({...radioCues, ...firstMeasure})) checkTask(id, cue);
  for (const {n, fields} of charts.levels) {
    const lead = questions[n-1][2];
    checkTask(`M${n}`, lead);
    for (const [name, text] of Object.entries(chartSteps[n] ?? {})) {
      assert.ok(Object.hasOwn(fields, name), name);
      checkTask(`M${n} ${name}`, text);
    }
    assert.ok(chartSamples[n-1]?.[1] && chartSamples[n-1][1] !== lead, n);
  }
  assert.equal(offshoreTasks.length, offshore.levels.length);
  for (const [index, [task, example]] of offshoreTasks.entries()) {
    checkTask(offshore.levels[index].id, task);
    assert.ok(example && example !== task);
  }
});

test('Luật lời dẫn từ chối câu cũ, chữ tắt đứng riêng và ký hiệu', () => {
  for (const text of ['Chạm S rồi T.', 'Chọn cặp cách 12 vạch có kênh bằng số giữa trừ 4.',
    'Chạm '.repeat(19), ...['←','→','·','/','×','...'].map(sign => `Đo ${sign} ghi.`),
    ...Array.from(vocabulary.keys(), term => `Chọn ${term}.`)]) {
    assert.throws(() => checkTask('thử', text), assert.AssertionError, text);
  }
  checkTask('thử', 'Chọn phao.', 'Phao là mốc nổi.');
  checkTask('thử', 'Thử đèn trên tháp nhé.');
});

test('Lời kể, câu hỏi, phản hồi và gợi ý: mỗi câu tối đa 28 từ', () => {
  const lines = strings([guides, listening, questions, withWater, levels.map(({goal, hints, prompt, task, finding, sheet, reveal, rules}) =>
    [goal, hints, prompt, task, finding, sheet, reveal, rules]), radio.intro, coast.intro, offshore.intro]);
  const sentences = lines.flatMap(line => line.split(/[.?!]+(?:\s+|$)/u));
  assert.deepEqual(sentences.filter(sentence => words(sentence) > 28), []);
  assert.equal(Object.keys(listening).length, radio.puzzles.length + coast.puzzles.length);
  assert.equal(questions.length, charts.levels.length);
  for (const [, question] of questions) assert.match(question, /\?$/);
});

test('Giải nghĩa từ nghề và bỏ chữ cụt trên nút', () => {
  for (const [game,terms] of [[2,['kim','phao','cam']],[3,['kim','tần số','mẫu băng','Morse']],[5,['phao','phiếu','độ lệch','hải đồ']]]) {
    for (const term of terms) assert.ok(guides[game].terms.some(text => text.toLowerCase().includes(term.toLowerCase()) && words(text) > 5), term);
  }
  const labels = [];
  for (const source of sources) {
    assert.doesNotMatch(source, /[\u00b7\u2014]|Đổi hai m[ẫẩ]u|Dán băng|Kiểm phiếu|Mở ngăn kéo tủ/u);
    for (const match of source.matchAll(/<button\b[^>]*>([^<${}]+)<\/button>|\bbutton\('([^']+)',\s*\(|\bbutton\('[\w-]+',\s*'([^'<]+)'/gu)) {
      labels.push(match[1] || match[2] || match[3]);
    }
  }
  assert.ok(labels.length > 25);
  assert.deepEqual(labels.filter(label => words(label) > 4), []);
});

for (const [game, guide] of Object.entries(guides)) {
  test(`Game ${game}: truyện 40-60 giây, không quá 5 lần bấm kể cả cảnh báo`, () => {
    assert.ok(guide.frames.length >= 3 && guide.frames.length <= 5);
    let elapsed = 0, clicks = 1;
    for (const [image, text] of guide.frames) {
      assert.ok(existsSync(`public/img/${image}`), image);
      assert.ok(text.split(/[.!?]+\s+/u).length <= 2);
      elapsed += frameMs;
      clicks++;
    }
    assert.ok(elapsed >= 40000 && elapsed <= 60000 && clicks <= 5);
  });
}

test('Mỗi ảnh máu gắn với quan sát, câu hỏi và suy luận kiểm được khi làm dịu', () => {
  const traces = Object.values(guides).flatMap(guide => Object.values(guide.traces));
  assert.equal(traces.length,6);
  assert.deepEqual(traces.map(item => item.image).sort(), readdirSync('public/img').filter(file => /^g[235].*-trace-/.test(file)).sort());
  for (const trace of traces) {
    assert.equal(trace.blood, true);
    assert.match(trace.observation,/máu/iu);
    assert.match(trace.question,/\?$/);
    assert.ok(trace.options[trace.answer]);
    assert.equal(new Set(trace.options).size, 2);
    assert.ok(words(trace.inference) >= 8);
    assert.doesNotMatch(trace.question, /màu|đỏ/i);
  }
});
