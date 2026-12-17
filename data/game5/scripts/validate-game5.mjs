import assert from 'node:assert/strict';
import data from '../charts.json' with { type:'json' };
import { checkAnswer, Game5Engine, PRE } from '../../../src/game5/logic.js';
import { distance, offsetDeg, firstOk, onLine } from '../../../src/game5/geo.js';
import { reconstruct } from './pilot.mjs';

function candidates(field, value, chart, level) {
  if (typeof value === 'boolean') return [true,false];
  if (field === 'fix') return Object.values(chart.fixes);
  if (field === 'tooth') return chart.hazards.teeth.map(tooth => tooth.id);
  if (field.startsWith('light_')) return chart.lights.map(light => light.id);
  if (field === 'choice') return level.options.map(option => option.id);
  if (field.startsWith('tower_')) return ['23:30','23:43','23:45','23:47','00:12:56','00:16:56','23:34','23:49','23:51'];
  if (field === 'first_ok_R1') return ['21:20','21:44','21:46','22:20','23:20'];
  if (/^(true_|bearing)/.test(field)) return [value,(value+180)%360,(value+15)%360,(value+358)%360].slice(0,field==='bearing_B0B1'?3:4);
  return [value,0,value*2,value/2];
}

function validateSignal(chart, observation) {
  const signal = chart.lights.find(light => light.id === 'S');
  assert.equal(signal.kind, 'group');
  assert.deepEqual(signal.pattern, observation.pattern);
  assert.equal(signal.period_s, 21);
  const groups = signal.pattern.length;
  const flashes = signal.pattern.reduce((sum, count) => sum + count, 0);
  const lit = flashes * signal.on_s;
  const inside = (flashes - groups) * signal.gap_in_group_s;
  const between = (groups - 1) * signal.gap_between_s;
  const lastGap = signal.period_s - lit - inside - between;
  assert.deepEqual([signal.on_s, signal.gap_in_group_s, signal.gap_between_s, lastGap],
    [1, 1, 3, 6], 'Đèn S: quãng tối dài nhất phải nằm sau nhóm hai');
}

export function validate(source) {
  const bot = new Game5Engine(source,{storage:{load(){},save(){}}});
  const chart = source.charts[0];
  validateSignal(chart, source.levels.find(level => level.id === 'G5-08').data);
  const {values,track} = reconstruct(source);
  assert.equal(bot.ids.length,12);
  assert.deepEqual(bot.skipped,[]);
  assert.deepEqual(source.bible_anchors,{vessel_silent:'23:43',shutter:'23:47',low_light_3_1_2:'23:48',skiff_leaves:'23:52',pickup:'23:58',last_signal:'00:12:56',last_signal_red:'00:16:56'});
  assert.equal(Object.values(source.endings).length,2);
  assert.equal(Math.abs(offsetDeg(track[0],chart.points.T,chart.points.B1))<=.25,true);
  for (const [index,name] of ['F40','F43','F47','F54','M','V'].entries()) assert.ok(distance(chart.fixes[name],track[index]) < 10,name);
  const teeth = chart.hazards.teeth;
  assert.equal(teeth.filter(tooth => onLine(chart.points.T,chart.points.B1,[tooth],10)).length,1);
  assert.equal(teeth.filter(tooth => firstOk(source.tide,tooth.depth,source.constants.need_water_m,source.constants.surge_m)).length,1);
  const moments = [];
  let domains = 0;
  for (const level of source.levels) {
    const { id } = level;
    const answer = values[level.n-1];
    assert.ok(level.status==='full' && level.goal && level.finding && level.traps.length && level.tool,id);
    assert.equal(new Set(level.hints).size,3,id);
    assert.deepEqual(level.needs,PRE[id]);
    assert.deepEqual(Object.keys(level.fields),bot.L[id].checks.map(check=>check.input));
    assert.ok(bot.isUnlocked(id),id);
    assert.ok(checkAnswer(level,answer,bot.ctx),`${id} ${JSON.stringify(answer)}`);
    for (const [field,value] of Object.entries(answer)) {
      const options = candidates(field,value,chart,level);
      const passing = options.filter(candidate => checkAnswer(level,{...answer,[field]:candidate},bot.ctx));
      assert.equal(passing.length,1,`${id}/${field}`);
      domains++;
    }
    bot.dispatch({type:'openChart',id});
    const {fix,...entries} = answer;
    if (fix) moments.push(...bot.dispatch({type:'plotLeg',id,point:fix}));
    moments.push(...bot.dispatch({type:'answer',id,values:entries}));
    assert.ok(bot.state.done[id],id);
  }
  assert.deepEqual(moments.filter(event=>event.kind==='chill').map(event=>event.moment),[1,2,3]);
  assert.ok(bot.state.won);
  return domains;
}

if (import.meta.main) console.log(`Game 5: bot 12/12, ${validate(data)} trường độc lập, mỗi miền ứng viên có một nghiệm; sáu điểm và ba sự kiện khớp.`);
