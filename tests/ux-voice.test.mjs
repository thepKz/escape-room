import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { lessons, lessonFor } from '../src/game1/instructions.js';
import { filmLabel, filmNumber, instruction, TOOL_META } from '../src/game4/ui-tools.js';
import { shoreCandidates } from '../src/game4/shore.js';

const read = file => readFileSync(file, 'utf8');
const files = (directory, extension) => readdirSync(directory, { recursive:true })
  .filter(name => name.endsWith(extension)).map(name => directory + '/' + name);
const modules = ['game1','game4','home','meta','shared'].flatMap(name => files('src/' + name, '.js'));
const data = ['game1','game4','meta','shared'].flatMap(name => files('data/' + name, '.json'));
const forbidden = /[\u00b7\u2014]|hộp nhập|trọng điểm|chồng theo mép|đặt chồng|nối chỉ|không có máu me|(?<!\p{L})liên(?!\p{L}| (?:quan|tục|lạc|tiếp))/iu;
const count = line => line.match(/[\p{L}\p{N}]+(?:[.:]\d+)?/gu)?.length ?? 0;

const shorthand = /[←→↑↓·×/]/u;
const jargon = ['cạnh','mảnh','khay','liên','cụm','vạch','kênh','bản can','bản dập','nhũ','tịnh tiến'];
const normalize = line => line.normalize('NFC').toLocaleLowerCase('vi').trim();

function checkWords(line, id, introduction = '') {
  assert.ok(line?.trim(), `${id}: thiếu chữ`);
  assert.doesNotMatch(line, shorthand, `${id}: ${line}`);
  for (const term of jargon) {
    const word = new RegExp(`(?<!\\p{L})${term}(?!\\p{L})`, 'u');
    if (!word.test(normalize(line))) continue;
    const firstLine = normalize(introduction || line).split(/[.!?\n]/)[0];
    assert.match(firstLine, new RegExp(`^${term} (?:là|nghĩa là) .+`, 'u'), `${id}: chưa giải nghĩa “${term}”`);
  }
}

function checkLesson(id, { task, example }, labels = [], answers = []) {
  checkWords(task, id);
  assert.ok(count(task) <= 18, `${id}: ${count(task)} từ: ${task}`);
  for (const label of labels) checkWords(label, id, task);
  checkWords(example, id, task);
  assert.ok(count(example) >= 4 && !/[\r\n]/.test(example), `${id}: cần ví dụ một dòng`);
  assert.notEqual(normalize(example), normalize(task), id);
  for (const answer of answers) {
    const value = normalize(String(answer));
    if (value.length > 1) assert.ok(!normalize(example).includes(value), `${id}: ví dụ trùng đáp án ${value}`);
  }
}

test('Việc của bạn: hai cuộn, kể cả đảo màu và bước đọc sau khi dịch ảnh', () => {
  const first = JSON.parse(read('data/game4/frames.json'));
  const shore = JSON.parse(read('data/game4/shore.json'));
  assert.equal(first.levels.length, 12);
  assert.equal(shore.levels.length + shore.levels.filter(level => level.reading).length, 12);
  for (const level of first.levels) {
    const labels = ['anchors','diffs','options','pins','people'].flatMap(key => (level[key] ?? []).map(item => item.label));
    labels.push(...(level.pieces ?? []).map(filmLabel));
    const answers = [...(level.pieces ?? []).map(filmNumber), ...level.frames, ...labels];
    for (const negative of [true,false]) {
      checkLesson(level.id, { task:instruction(level,negative), example:level.example }, labels, answers);
    }
    if (level.id === 'M3') assert.notEqual(instruction(level,true), instruction(level,false));
  }
  for (const tool of Object.values(TOOL_META)) checkWords(tool.label, 'Công cụ');
  for (const level of shore.levels) {
    const labels = level.fields.map(([,label]) => label);
    const answers = Object.values(shoreCandidates(level,first,shore)[0]);
    checkLesson(level.id, level, labels, answers);
    if (level.base) checkLesson(`${level.id} đọc`, level.reading, labels, answers);
  }
});

test('Việc của bạn: so giấy, nối ý, soi đèn và dụng cụ của hai hồ sơ', () => {
  for (const name of ['layers','pair','thread','uv','trail','read']) checkLesson(name,lessons[name]);
  for (const name of ['lam-dao','bac-tay']) {
    const dossier = JSON.parse(read(`data/game1/cases/${name}/case.json`));
    for (const [key, overlay] of Object.entries(dossier.overlays)) {
      const lesson = lessonFor({ dossier }, { page:'overlay', name:key });
      const labels = Object.values(overlay.controls ?? {}).map(([label]) => label);
      checkLesson(`${name} ${key}`,lesson,labels,[...overlay.points, ...overlay.points.map(id => id.split('.')[0])]);
    }
    for (const doc of dossier.documents) for (const point of doc.points) checkWords(point.location,point.id);
  }
});

test('Chặn câu dài, ký hiệu, mẫu trùng lời giải và thuật ngữ chưa giải nghĩa ngay lần đầu', () => {
  const lesson = { task:'Chọn số trên ảnh.', example:'Ví dụ số 26 nằm bên trái.' };
  assert.throws(() => checkLesson('dài', { ...lesson, task:'đọc '.repeat(19) }), /19 từ/);
  for (const symbol of '←→↑↓·×/') {
    assert.throws(() => checkLesson('lệnh', { ...lesson, task:lesson.task + symbol }));
    assert.throws(() => checkLesson('nhãn', lesson, ['Số 1' + symbol]));
  }
  for (const term of jargon) assert.throws(() => checkLesson('lạ',lesson,[term.toUpperCase()]), /chưa giải nghĩa/);
  checkLesson('rõ', { ...lesson, task:'Khay là chỗ đặt ảnh. Chọn ảnh trong khay.' }, ['Khay']);
  assert.throws(() => checkLesson('muộn', { ...lesson, task:'Xếp vào khay. Khay là chỗ đặt ảnh.' }));
  assert.throws(() => checkLesson('thiếu', { task:lesson.task }));
  assert.throws(() => checkLesson('trùng',lesson,[],[26]), /trùng đáp án/);
});

test('Nhãn nút thao tác và thẻ phim không viết tắt bằng ký hiệu', () => {
  const table = read('src/game4/ui.js');
  for (const [,label] of table.matchAll(/<(?:button|summary)\b[^>]*>(.*?)<\/(?:button|summary)>/gs)) {
    const caption = label.replace(/<[^>]+>/g,'').replace(/\$\{icons\.\w+\}/g,'');
    assert.doesNotMatch(caption, shorthand, caption);
  }
  for (const file of ['ui-reader','ui-overlay','ui-focus']) {
    const source = read(`src/game1/${file}.js`).split('function hints(')[0];
    for (const [,label] of source.matchAll(/(?:button|label|fold)\(['"`]([^'"`\n]*)['"`]/g)) {
      assert.doesNotMatch(label, shorthand, label);
    }
  }
});

test('Chữ trong dữ liệu, câu thoại và nhãn không dùng biệt ngữ', () => {
  const errors = [];
  let checked = 0;
  function check(file, line, button = false) {
    if (typeof line !== 'string' || !line.trim()) return;
    checked++;
    if (forbidden.test(line) || line.split(/[.!?…]/).some(sentence => count(sentence) > 28) || (button && count(line) > 4)) errors.push(file + ': ' + line);
  }
  for (const file of data) JSON.parse(read(file), (_, value) => { check(file, value); return value; });
  for (const file of [...modules, 'index.html', 'meta.html']) {
    const source = read(file).replace(/^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(source.match(forbidden)?.[0] || '', forbidden, file);
    for (const [, line] of source.matchAll(/(?:^|[\s(:,=\[])['"]([^'"\n<>]*[À-ỹ][^'"<>\n]*)['"]/gmu)) check(file, line);
    for (const [, label] of source.matchAll(/(?:\bbutton\(\s*|(?:button|trigger|submit|share|hold|restart)\.textContent\s*=\s*)['"]([^'"\n]+)['"]/g)) check(file, label, true);
    for (const [, label] of source.matchAll(/<button\b[^>]*>([^<>$]+)<\/button>/g)) check(file, label, true);
  }
  console.log(checked + ' đoạn và nhãn');
  assert.deepEqual(errors, []);
});

test('Sáu ảnh có lời giải bằng chữ kể cả khi mất màu', () => {
  const photos = JSON.parse(read('data/game1/traces.json'));
  assert.ok(photos.length >= 6 && photos.length <= 10);
  const manifest = JSON.parse(read('assets-src/manifest.d/lane1-extra.json'));
  for (const { photo, caption, blood } of photos) {
    assert.equal(blood, true);
    assert.ok(caption.length > 25);
    const entry = manifest.images.find(item => item.id === photo);
    assert.ok(readFileSync('public/img/' + entry.out).length > 1000);
  }
});
