import assert from 'node:assert/strict';
import test from 'node:test';
import guide from '../data/shared/onboarding.json' with { type: 'json' };
import { instruction, sequence } from '../src/shared/onboarding.js';
import { prefs } from '../src/shared/prefs.js';
import { createScareManager } from '../src/shared/scare.js';
import { playScareFx } from '../src/shared/scare-fx.js';

const records = new Map();
globalThis.localStorage = { getItem:key=>records.get(key) ?? null, setItem:(key,value)=>records.set(key,value) };
for (const { game,screen,steps } of guide.games) {
  test(`G${game} · chỉ nhận đúng sự kiện, đổi chỉ dẫn, lưu riêng khi xong hoặc bỏ qua`, () => {
    const flow = sequence(game);
    assert.equal(flow.emit('sai:buoc'),undefined);
    let current = flow.emit(`${screen}:ready`);
    for (const step of steps) {
      assert.equal(current,step);
      assert.equal(flow.emit(step.trigger),undefined);
      assert.equal(instruction(step,'mouse'),step.mouseText ?? step.text);
      assert.equal(instruction(step,'touch'),step.text);
      assert.equal(instruction(step,'buttons'),step.buttonText ?? step.text);
      current = flow.emit(step.successEvent);
    }
    assert.ok(flow.done);
    assert.ok(sequence(game).done);
    records.delete(`matthat-lam:game${game}:onboarding`);
    const skip = sequence(game);
    skip.emit(`${screen}:ready`);
    skip.skip();
    assert.ok(sequence(game).done);
    assert.equal(skip.emit(steps[0].successEvent),undefined);
  });
}

test('Tuỳ chọn đổi trực tiếp: không chạy hiệu ứng L3 khi yên tĩnh hoặc giảm chuyển động', () => {
  let effects = 0, captions = 0;
  const manager = createScareManager({ game:2, playMinutes:()=>90,
    data:{timing:{onceOnly:false}, moments:[{game:2,id:'flash',level:'L3',trigger:{event:'test'}}]},
    onScare: (moment, options) => {
      if (options.quiet) captions++;
      playScareFx(moment,{ ...options,handlers:{ flash:()=>effects++ } });
    },
  });
  prefs.set({quiet:true});
  for (let count=0; count<1000; count++) manager.emit('test');
  prefs.set({quiet:false,reduceMotion:true});
  manager.emit('test');
  assert.equal(captions,1001);
  assert.equal(effects,0);
  prefs.set({reduceMotion:false});
  manager.emit('test');
  assert.equal(effects,1);
});
