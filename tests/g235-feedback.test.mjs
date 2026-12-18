import test from 'node:test';
import assert from 'node:assert/strict';
import { feedback, muteIfQuiet } from '../src/game2/feedback.js';
import { prefs } from '../src/shared/prefs.js';
import { audio } from '../src/shared/audio.js';

test('Đúng, sai và nhận vật khác âm, khác rung; yên tĩnh chặn cả hai', context => {
  const pulses = [];
  const tones = [];
  const old = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { configurable:true, value:{ vibrate:pulse => pulses.push(pulse) } });
  context.after(() => {
    if (old) Object.defineProperty(globalThis, 'navigator', old);
    else delete globalThis.navigator;
  });
  context.mock.getter(audio, 'on', () => true);
  context.mock.method(audio, 'tone', frequency => tones.push(frequency));
  const hush = context.mock.method(audio, 'hush', () => {});
  const stop = prefs.onChange(muteIfQuiet);
  context.after(stop);
  const events = ['ok','wrong','item'];
  const signatures = events.map(event => {
    feedback(event);
    assert.ok(tones.length && pulses.length);
    return [tones.splice(0).join(), String(pulses.pop())];
  });
  for (const index of [0,1]) assert.equal(new Set(signatures.map(pair => pair[index])).size, events.length);
  prefs.set({ quiet:true });
  assert.equal(hush.mock.callCount(),1);
  for (const event of events) feedback(event);
  assert.deepEqual({ pulses,tones },{ pulses:[],tones:[] });
  prefs.set({ quiet:false });
  delete navigator.vibrate;
  assert.doesNotThrow(() => feedback('ok'));
  assert.ok(tones.length);
});
