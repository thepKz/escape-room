import { test } from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/game5/charts.json' with { type:'json' };
import { checkAnswer, endingId, Game5Engine, makeCtx } from '../src/game5/logic.js';
import { validate } from '../data/game5/scripts/validate-game5.mjs';
import { reconstruct } from '../data/game5/scripts/pilot.mjs';
import { pointInPolygon, segmentCrossesHazard } from '../src/game5/geo.js';
import { nearestMark } from '../src/game5/map.js';

test('Phương vị 359,5° và 0,2° gần nhau, khoảng cách không quay vòng', () => {
  const context = makeCtx(data);
  const game = new Game5Engine(data);
  const angles = game.ids.flatMap(id => game.L[id].checks.filter(check=>check.kind==='angle').map(check=>check.input));
  assert.deepEqual(angles,['bearing_deg','true_1','true_2','true_3','bearing_TB1','bearing_B0B1','bearing_A','bearing_B','bearing_S_M']);
  for (const input of angles) {
    const level={answer:{checks:[{input,expect:0.2,tol:0.7}]}};
    assert.ok(checkAnswer(level,{[input]:359.5},context));
    assert.ok(!checkAnswer(level,{[input]:359.49},context));
    assert.ok(!checkAnswer(level,{[input]:''},context));
  }
  assert.ok(!checkAnswer({answer:{checks:[{input:'dist_m',expect:0.2,tol:1}]}},{dist_m:359.5},context));
});

test('Đá tính cả điểm trên biên, chạm đỉnh và trùng cạnh, không tính phần kéo dài', () => {
  const poly=[[0,0],[10,0],[10,10],[0,10]];
  const crosses=(start,end)=>segmentCrossesHazard(start,end,[{id:'đá',poly}]);
  for (const point of [...poly,[10,5],[5,10],[0,4]]) assert.ok(pointInPolygon(point,poly));
  assert.deepEqual(crosses([-1,1],[1,-1]),['đá']);
  assert.deepEqual(crosses([-1,10],[12,10]),['đá']);
  assert.deepEqual(crosses([10,2],[10,2]),['đá']);
  assert.deepEqual(crosses([12,10],[16,10]),[]);
  assert.equal(nearestMark({B0:[0,0],B1:[5,0]},[4,1],2),'B1');
  assert.equal(nearestMark({B0:[0,0]},[10,0],2),undefined);
});

test('CL-1: chỉ nghỉ dài sau nhóm hai, đèn kho không chớp', () => {
  const source = structuredClone(data);
  const {lights} = source.charts[0];
  const signal = lights.find(light => light.id === 'S');
  assert.deepEqual(signal.pattern, [3,1,2]);
  assert.equal(lights.find(light => light.id === 'depot').kind, 'fixed');
  signal.gap_between_s = 4;
  assert.throws(() => validate(source), /Đèn S: quãng tối/);
});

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
