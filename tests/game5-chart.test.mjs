import { test } from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/game5/charts.json' with { type:'json' };
import { checkAnswer, endingId, Game5Engine, makeCtx } from '../src/game5/logic.js';
import { validate } from '../data/game5/scripts/validate-game5.mjs';
import { reconstruct } from '../data/game5/scripts/pilot.mjs';

test('CL-1: dựng sáu điểm từ nhật ký và số đo, bot đi hết đồ thị', () => {
  assert.equal(validate(data),48);
  const changed = structuredClone(data);
  changed.tracks.sao_nau[1].kn = 4;
  assert.throws(()=>validate(changed));
});

test('Không chuẩn hóa giờ sai, không nhận dữ liệu rỗng và điểm ngoài dung sai', () => {
  const context = makeCtx(data);
  const {values} = reconstruct(data);
  const pass = (index,patch) => checkAnswer(data.levels[index],{...values[index],...patch},context);
  assert.ok(!pass(2,{tower_5:'24:12:56'}));
  assert.ok(!pass(4,{surge:''}));
  assert.ok(!pass(5,{fix:[-1047,285]}));
  assert.ok(pass(5,{fix:[-1048,285]}));
  assert.ok(!pass(5,{fix:[-1063,285,0]}));
  assert.ok(!pass(10,{first_ok_R1:'20:106'}));
});

test('Không mở màn từ lưu hỏng; đọc kết cũ hoặc phiên Game 3', () => {
  const storage = {load:()=>({version:1,done:{'G5-12':true},current:'G5-12',hints:null,won:true}),save(){}};
  const game = new Game5Engine(data,{storage});
  assert.equal(game.state.won,false);
  assert.equal(game.progress().done,0);
  assert.equal(endingId(null,null),'A');
  assert.equal(endingId(null,{ending:'seal'}),'B');
  assert.equal(endingId('A',{ending:'seal'}),'A');
});
