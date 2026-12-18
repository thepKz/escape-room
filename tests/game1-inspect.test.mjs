import test from 'node:test';
import assert from 'node:assert/strict';
import source from '../data/game1/case.json' with { type:'json' };
import { dossier, fresh, play, points, restore } from '../src/game1/game.js';
import { scoreFocus } from '../src/game1/focus.js';

const inspect = (state, id, tool) => play(state, { type:'inspect', id, tool });
const facts = id => points.get(id).point.facts;

test('Đọc nguyên tờ không tự soi, tách góc hoặc bỏ qua hai dấu kín', () => {
  assert.deepEqual(source, dossier);
  let state = fresh();
  for (const doc of dossier.documents) state = inspect(state, doc.id);
  assert.deepEqual([...points.keys()].filter(id => !state.opened.includes(id)), ['D03.b','D10.b','D10.c','D12.b']);
  for (const [focusId, id, tool] of [['F2','D12.b','lens'], ['F4','D03.b','uv']]) {
    const { point, doc } = points.get(id);
    assert.equal(point.detail.tool, tool);
    assert.deepEqual(point.actions, [tool]);
    assert.equal(inspect(state, doc.id, tool === 'lens' ? 'uv' : 'lens'), state);
    const focus = dossier.focuses.find(item => item.id === focusId);
    const threads = focus.evidence.map(group => group[0]);
    const complete = opened => scoreFocus(dossier, focusId, threads, focus.answer, { opened }).complete;
    assert.equal(complete(state.opened), false);
    state = restore(JSON.parse(JSON.stringify(inspect(state, doc.id, tool))));
    assert.equal(complete(state.opened), true);
    assert.ok(focus.evidence.some(group => group.every(edge => edge.includes(id))));
  }
});

test('Chỉ một lượt thẻ mẻ và một giọng thử khớp độc lập với các mốc chung', () => {
  const entries = [...points.values()].map(item => item.point.facts ?? {});
  const card = facts('D02.b');
  const calls = facts('D12.c');
  assert.ok(card.notch && calls.voiceMark);
  const signals = entries.filter(item => item.time && item.notch === card.notch && item.signal === card.signal);
  const voices = entries.filter(item => item.speaker && item.voiceMark === calls.voiceMark);
  const minutes = time => Number(time.slice(0,2)) * 60 + Number(time.slice(3));
  const clock = (time, shift) => new Date((minutes(time) + shift) * 60000).toISOString().slice(11,16);
  const [low, high] = dossier.clocks.shiftRange;
  const shifts = Array.from({ length:high-low+1 }, (_, offset) => low + offset).filter(shift =>
    [['D12.a','D11.a'],['D12.d','D11.b']].every(([red, tower]) => clock(facts(red).time, shift) === facts(tower).time));
  const silence = shifts.flatMap(shift => signals.map(signal => {
    const time = clock(signal.time, shift);
    return { shift, time, order:time < facts('D11.b').time ? 'Trước' : time > facts('D11.b').time ? 'Sau' : 'Cùng lúc' };
  }));
  const messages = shifts.flatMap(shift => voices.filter(voice => voice.speaker === facts('D06.b').speaker &&
    clock(calls.time, shift) === facts('D01.b').time && calls.receiver === facts('D01.b').receiver).map(voice => ({
    speaker:voice.speaker, request:facts('D06.b').request, receiver:calls.receiver, time:clock(calls.time, shift),
  })));
  assert.deepEqual(silence, [dossier.focuses[1].answer]);
  assert.deepEqual(messages, [dossier.focuses[3].answer]);
});
