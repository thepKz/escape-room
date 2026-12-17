import { test } from 'node:test';
import assert from 'node:assert/strict';
import { audio } from '../src/shared/audio.js';
import { player } from '../src/game3/audio-extra.js';
import { esc, key, options, slider, ringDrag } from '../src/game3/controls.js';
import { Shell } from '../src/game3/shell.js';
import { finale } from '../src/game3/finale.js';
import data from '../data/game3/puzzles.json' with { type: 'json' };

test('Qua đường cắt góc ±π chỉ đổi một nấc, theo cả hai chiều', () => {
  const rect = { left: 0, top: 0, width: 100, height: 100 };
  for (const direction of [-1, 1]) {
    const drag = { source: 'turn', rect, left: 0, top: 50 + 7 * direction, across: 0, down: -14 * direction };
    assert.deepEqual(ringDrag(drag, 26), ['turn', direction]);
  }
});

test('Dữ liệu trong nhãn, thuộc tính, tùy chọn và nhật ký chỉ là chữ', () => {
  const text = `<b title="'">&</b>`;
  const safe = '&lt;b title=&quot;&#39;&quot;&gt;&amp;&lt;/b&gt;';
  assert.equal(esc(text), safe);
  let log;
  Shell.prototype.log.call({
    data: { intro: text }, game: { state: { solved: ['T1'] }, index: new Map([['T1', { ...data.puzzles[0], title: text, reveal: text }]]) },
    sheet(title, body) { log = body; },
  });
  for (const html of [log, key(text, text, true, text, { title: text }), options([[text, text]]), slider(text, text, 0, 0, 1, '')]) {
    assert.ok(html.includes(safe));
    assert.ok(!html.includes(text));
  }
});

test('Khôi phục bàn phát và kết không tự nghe, lời kể được mã hóa', context => {
  const script = structuredClone(data);
  const text = '<b>Tín hiệu & băng</b>';
  script.decision.publicReport = text;
  const buttons = [{}, {}, {}];
  const shell = {
    data: script, room() {}, track: { speech: context.mock.fn() },
    game: { state: { ending: 'air', firstEnding: 'air', seenEndings: ['air'] }, index: new Map([['T9', data.puzzles.at(-1)]]) },
    main: { querySelectorAll: selector => selector === '[data-part]' ? buttons : [], querySelector: () => buttons[0] },
  };
  Object.defineProperty(navigator, 'userActivation', { configurable: true, value: { isActive: false } });
  try {
    for (const ended of [false, true]) {
      finale(shell, ended);
      assert.ok(shell.main.innerHTML.includes(esc(text)));
      assert.ok(!shell.main.innerHTML.includes(text));
    }
    assert.equal(shell.track.speech.mock.callCount(), 0);
    navigator.userActivation.isActive = true;
    finale(shell, true);
    assert.equal(shell.track.speech.mock.callCount(), 1);
  } finally { delete navigator.userActivation; }
});

function recording(context) {
  const starts = [], detached = [];
  const ready = Promise.withResolvers();
  const engine = {
    state: 'suspended', sampleRate: 1000, resume: () => ready.promise,
    createBuffer: (channels, length) => ({ getChannelData: () => new Float32Array(length) }),
    createGain: () => ({ gain: {}, connect() {}, disconnect() { detached.push('gain'); } }),
    createBufferSource: () => ({ playbackRate: {}, connect: gain => gain,
      start() { starts.push(this); }, stop() {}, disconnect() { detached.push('source'); } }),
    async close() { engine.state = 'closed'; },
  };
  globalThis.document = { hidden: false };
  globalThis.window = { AudioContext: class { constructor() { return engine; } } };
  context.mock.getter(audio, 'on', () => true);
  const track = player();
  context.after(async () => {
    await track.dispose();
    delete globalThis.window;
    delete globalThis.document;
  });
  const play = () => track.staticBurst([{ duration: 0.02, noise: true }]);
  return { starts, detached, ready, engine, track, play };
}

test('Đợi resume, không khởi chạy khi AudioContext vẫn bị treo', async context => {
  const { starts, ready, play, track } = recording(context);
  const burst = play();
  const speech = track.speech(['knock']);
  assert.equal(starts.length, 0);
  ready.resolve();
  await Promise.all([burst, speech]);
  assert.equal(starts.length, 0);
});

test('Dừng khi resume đang chờ; ngắt nguồn và gain khi kết thúc, dừng, hủy', async context => {
  const { starts, detached, ready, play, track, engine } = recording(context);
  const pending = play();
  track.stop();
  engine.state = 'running';
  ready.resolve();
  await pending;
  assert.equal(starts.length, 0);
  await play();
  starts[0].onended();
  await play();
  track.stop();
  await play();
  await track.dispose();
  assert.equal(engine.state, 'closed');
  assert.deepEqual(detached, ['source', 'gain', 'source', 'gain', 'source', 'gain']);
});
