import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const read = file => readFileSync(file, 'utf8');
const files = (directory, extension) => readdirSync(directory, { recursive:true })
  .filter(name => name.endsWith(extension)).map(name => directory + '/' + name);
const modules = ['game1','game4','home','meta','shared'].flatMap(name => files('src/' + name, '.js'));
const data = ['game1','game4','meta','shared'].flatMap(name => files('data/' + name, '.json'));
const forbidden = /[\u00b7\u2014]|hộp nhập|trọng điểm|chồng theo mép|đặt chồng|nối chỉ|không có máu me|(?<!\p{L})liên(?!\p{L}| (?:quan|tục|lạc|tiếp))/iu;
const count = line => line.match(/[\p{L}\p{N}]+(?:[.:]\d+)?/gu)?.length ?? 0;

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
