import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import test from 'node:test';
import { journalJSON } from '../src/meta/archive.js';
import { download } from '../src/meta/files.js';
import { changeJournal } from '../src/meta/journal.js';
import { tipAfterSkip } from '../src/shared/onboarding.js';

function stub(context, target, name, value) {
  const original = Object.getOwnPropertyDescriptor(target, name);
  Object.defineProperty(target, name, { value, configurable: true });
  context.after(() => {
    if (original) Object.defineProperty(target, name, original);
    else delete target[name];
  });
}

function storage(context) {
  const records = new Map();
  stub(context, globalThis, 'localStorage', {
    getItem: key => records.get(key) ?? null,
    setItem: (key, value) => records.set(key, value),
  });
  return records;
}

test('Nhật ký đọc, tính và ghi trong khoá; thiếu Web Locks vẫn đọc lại bản mới nhất', async context => {
  const records = storage(context);
  const key = 'matthat-lam:meta:journal';
  const first = { game: 1, text: 'Thẻ thứ nhất' };
  const second = { game: 2, text: 'Thẻ thứ hai' };
  let locked = false;
  stub(context, navigator, 'locks', {
    async request(name, write) {
      assert.equal(name, key);
      records.set(key, journalJSON([first]));
      locked = true;
      const count = write();
      assert.deepEqual(JSON.parse(records.get(key)).notes, [first, second]);
      locked = false;
      return count;
    },
  });
  assert.equal(await changeJournal(notes => {
    assert(locked);
    return [...notes, second];
  }), 1);
  stub(context, navigator, 'locks', undefined);
  records.set(key, journalJSON([second]));
  await changeJournal(notes => [...notes, first]);
  assert.deepEqual(JSON.parse(records.get(key)).notes, [second, first]);
  await assert.rejects(changeJournal(notes => [...notes, { game: 5, text: ' ' }]));
  assert.deepEqual(JSON.parse(records.get(key)).notes, [second, first]);
});

test('Tải tệp: gắn vào DOM khi nhấp, gỡ ngay, thu hồi URL sau 30 giây', context => {
  let attached = false;
  const link = {
    click() { assert(attached); },
    remove() { attached = false; },
  };
  stub(context, globalThis, 'document', {
    createElement(tag) { assert.equal(tag, 'a'); return link; },
    body: { append(node) { assert.equal(node, link); attached = true; } },
  });
  const timer = context.mock.method(globalThis, 'setTimeout', () => {});
  const revoke = context.mock.method(URL, 'revokeObjectURL');
  download(new Blob(['{}']), 'nhat-ky.json');
  assert.equal(link.download, 'nhat-ky.json');
  assert(!attached);
  assert.equal(revoke.mock.callCount(), 0);
  const [release, delay] = timer.mock.calls[0].arguments;
  assert.equal(delay, 30000);
  release();
  assert.deepEqual(revoke.mock.calls[0].arguments, [link.href]);
});

test('Gợi ý sau bỏ qua: dọn thủ công, khi rời trang và khi dùng lần đầu, giữ khi vào bfcache', context => {
  const records = storage(context);
  records.set('matthat-lam:game1:onboarding', '"skipped"');
  stub(context, globalThis, 'window', new EventTarget());
  stub(context, globalThis, 'document', Object.assign(new EventTarget(), { closest: selector => selector === '#dock' }));
  const messages = [];
  const mount = () => tipAfterSkip(1, '#dock', 'Mở hồ sơ', text => messages.push(text));
  function checkClean() {
    assert.equal(getEventListeners(document, 'click').length, 0);
    assert.equal(getEventListeners(window, 'pagehide').length, 0);
  }
  const cleanup = mount();
  cleanup();
  checkClean();
  mount();
  window.dispatchEvent(new Event('pagehide'));
  checkClean();
  document.dispatchEvent(new Event('click'));
  assert.deepEqual(messages, []);
  mount();
  window.dispatchEvent(Object.assign(new Event('pagehide'), { persisted: true }));
  document.dispatchEvent(new Event('click'));
  mount();
  checkClean();
  assert.deepEqual(messages, ['Mở hồ sơ']);
});
