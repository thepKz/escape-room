import { icons } from '../shared/icons.js';
import { mission, showTrace } from '../game2/mission.js';
import { guides } from '../../data/game2/guide.js';
import { questions, readings, offshoreTasks, corrections, fieldGuide, fixGuide, chartSteps, firstMeasure } from '../../data/game5/questions.js';
import { illuminate, sample } from '../game2/reading.js';
import { audio } from '../shared/audio.js';
import { feedback as respond } from '../game2/feedback.js';
import { asset } from '../shared/assets.js';
import { prefs, reducedMotion } from '../shared/prefs.js';
import { load, save, reset } from '../shared/storage.js';
import { roomPacing } from '../game4/room-pacing.js';
import { playScareFx } from '../shared/scare-fx.js';
import data from '../../data/game5/charts.json';
import offshore from '../../data/game5/offshore.json';
import { Campaign } from '../game4/campaign.js';
import { mountBench } from '../game4/bench.js';
import { checkOffshore, firstMismatch } from './offshore.js';
import { plotter } from './plotter.js';
import { Game5Engine, endingId } from './logic.js';
import { createMap, visibleMarks, markNames } from './map.js';
import { tools, toolbar, guidance, instrument, execute, reading, button, esc, number } from './instruments.js';
import { bearing, distance, fmtTime, parseTime, spanSec } from './geo.js';

const second = { ...offshore, levels: offshore.levels.map((level, index) => ({
  ...level, task:`Việc của bạn: ${offshoreTasks[index][0]}`,
})) };
const campaign = new Campaign('game5', Game5Engine, data, second, checkOffshore);
const game = campaign.first;
const chart = data.charts[0];
const root = document.querySelector('#app');
const find = selector => root.querySelector(selector);
const levelById = id => game.L[id].L;
const state = {quiet:prefs.get().quiet};
const draftKey = 'game5:drafts';
const saved = load(draftKey, null);
const drafts = new Map();
for (const id of game.ids) {
  const entry = saved?.[id];
  if (!entry || !game.isUnlocked(id) || game.state.done[id]) continue;
  const values = {};
  if (Number.isInteger(entry.step) && entry.step>=0 && entry.step<game.L[id].checks.length) values.step=entry.step;
  for (const {input} of game.L[id].checks) if (typeof entry[input]==='string') values[input]=entry[input];
  drafts.set(id,values);
}
const persist = () => save(draftKey,Object.fromEntries(drafts));
const reduced = () => state.quiet || reducedMotion();
const timers = [];
const counts = [0,0,0,0,0,0,1,3,4,5,0,6];
const lightNames = { S:'S / Bậc Tây',B1:'B1 / Phao',depot:'Đèn kho',T:'T / Tháp' };
const manager = roomPacing('game5', {
  active: () => !root.hidden && !game.state.won,
  moments:data.moments, objects:['cove'], onScare:playMoment,
});

root.innerHTML = `
  <header><h1>Hải Đồ Đêm Bão</h1>
    <details id="voyage"><summary aria-label="Chọn màn và cài đặt">${icons.list}<span id="progress"></span></summary><div>
    <nav id="levels" aria-label="Các màn"></nav>
    <div class="row"><a href="index.html" aria-label="Về trang chính">${icons.back}</a>${button('quiet','Yên tĩnh')}${button('audio',icons.mute,'aria-label="Bật tiếng"')}${button('home',icons.fit,'title="Vừa bản đồ" aria-label="Đặt lại tầm nhìn"')}</div></div></details>
    ${button('restart','<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 4v6h6M4 10a8 8 0 1 1 2 8"/></svg>','title="Chơi lại" aria-label="Chơi lại"')}</header>
  <section id="table" aria-label="Hải đồ CL-1">
    <div class="map-top"><button data-trace>Xem dấu</button>
      ${button('zoomOut','−','aria-label="Thu nhỏ"')}${button('zoomIn','+','aria-label="Phóng to"')}</div>
    <div id="sea"><svg id="chart" role="group" aria-label="Hải đồ. Kéo để dịch, chụm để phóng. Mũi tên dịch bản đồ, giữ Shift để chọn mốc rồi nhấn Enter." tabindex="0"></svg></div>
  </section>
  <aside id="desk" aria-label="Bàn định vị">
    <section id="brief"></section>
    <div id="moment" role="status" hidden></div>
    <section id="station"><div id="tools" role="group" aria-label="Dụng cụ"></div>
    <div id="instrument"></div></section>
    <form id="sheet" autocomplete="off"></form><p id="feedback" role="status"></p>
  </aside>
  <dialog id="instructions" aria-labelledby="infoTitle"></dialog>
  <dialog id="result" aria-labelledby="reportTitle"></dialog>
  <dialog id="reset" aria-labelledby="reset-title"><h2 id="reset-title">Xoá cả hai hải đồ?</h2><p>Mọi số đo và màn đã làm sẽ mất.</p><div class="row">${button('cancel','Giữ ván')}${button('confirm','Chơi lại')}</div></dialog>`;

const task = mission(5);
find('#voyage .row').append(find('[data-act=restart]'));
find('#table').before(task);
find('[data-trace]').onclick = () => showTrace(guides[5].traces.chart);
const chartMap = createMap(find('#chart'),chart,state,onPlace);
find('#desk').addEventListener('focusin', event => {
  if (event.target.matches('[data-field]')) event.currentTarget.classList.toggle('writing', event.target.matches('input'));
});
find('#desk').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.classList.remove('writing');
});
find('#desk').addEventListener('toggle', event => {
  if (event.target.id === 'adjust' && !event.target.open) event.currentTarget.classList.remove('writing');
}, true);
function onPlace(commit,mark) {
  state.error='';
  if (commit && state.tool === 'ruler' && state.level.n === 1) {
    const [start, end] = state.pair;
    const match = (place, name) => place && distance(place, state.marks[name]) < 1;
    if (match(start, 'S') && match(end, 'T')) {
      save('game5:firstMeasure', true);
      state.teach = false;
      chartMap.draw();
      find('#brief p').textContent = firstMeasure.measured;
    } else if (state.teach) {
      find('#brief p').textContent = !end && match(start, 'S') ? firstMeasure.next : firstMeasure.retry;
      if (!match(start, 'S') || end) state.pair = [];
      chartMap.draw();
    }
  }
  if (mark) {
    renderTool();
    find('#adjust').open=true;
    find('#reading').textContent=`${mark}: ${markNames[mark] ?? (mark.startsWith('R')?'Răng đá':'Tàu')}`;
    return;
  }
  if (state.tool==='sight') {
    state.settings.heading=bearing(state.marks.T,state.ship).toFixed(1);
    state.settings.range=Math.round(distance(state.marks.T,state.ship));
    if (commit) renderTool();
  }
  if (commit && ['ruler','dividers'].includes(state.tool) && state.level.n >= 4) renderTool();
  if (commit && ['fix','plot'].includes(state.tool)) savePoint();
  updateReading();
}

function clearMoment() {
  for (const timer of timers.splice(0)) clearTimeout(timer);
  state.blink=null;
  find('#moment').hidden=true;
  find('#brief').hidden=false;
  find('#sea').removeAttribute('data-scene');
}

function playMoment(moment,{quiet}) {
  clearMoment();
  const scene = find('#moment');
  const signal = moment.id==='signal';
  const shutter = moment.id==='shutter';
  const symbols = signal ? [3,1,2] : shutter ? [2] : [1];
  scene.innerHTML = `<img alt="" src="${asset(moment.image)}">
    <div><span class="signals" aria-hidden="true">${symbols.map(count=>`<span>${'<i></i>'.repeat(count)}</span>`).join('')}</span>${esc(moment.caption)}</div>
    ${button('dismiss',icons.close,'aria-label="Đóng chú thích"')}`;
  find('#brief').hidden=true;
  scene.dataset.scene=moment.id;
  scene.hidden=false;
  scene.toggleAttribute('data-still', quiet);
  if (quiet) {
    state.blink = signal?chart.points.S:shutter?chart.fixes.F47:chart.fixes.V;
    chartMap.draw(); return;
  }
  find('#sea').dataset.scene=moment.id;
  playScareFx(moment);
  const later = (callback,delay) => timers.push(setTimeout(callback,delay));
  if (signal) {
    const light = chart.lights.find(item=>item.kind==='group');
    for (let cycle=0;cycle<2;cycle++) {
      let elapsed = cycle * light.period_s;
      for (const group of light.pattern) {
        for (let pulse=0;pulse<group;pulse++) {
          later(()=>{
            state.blink=chart.points.S; chartMap.draw();
            if (audio.on && !reduced()) audio.tone(147,.6,'sine',.12);
          },elapsed*1000);
          later(()=>{state.blink=null; chartMap.draw();},(elapsed+light.on_s)*1000);
          elapsed+=light.on_s+light.gap_in_group_s;
        }
        elapsed+=light.gap_between_s-light.gap_in_group_s;
      }
    }
  } else state.blink=shutter?chart.fixes.F47:chart.fixes.V;
  chartMap.draw();
  later(()=>{clearMoment();chartMap.draw();},signal?42000:6000);
}

function dispatch(event) {
  const events = game.dispatch({id:state.level.id,...event});
  for (const effect of events) {
    if (effect.kind!=='chill') continue;
    const moment=data.moments[effect.moment-1];
    if (!manager.emit(moment.id)) playMoment(moment,{quiet:true});
  }
  return events;
}

function header() {
  find('header h1').textContent = state.level.n === 1 ? 'Hải Đồ Đêm Bão' : 'Hải đồ';
  find('#progress').textContent=`${game.progress().done}/12`;
  find('[data-act="quiet"]').setAttribute('aria-pressed',state.quiet);
  const sound = find('[data-act="audio"]');
  sound.setAttribute('aria-label',audio.on?'Tắt tiếng':'Bật tiếng');
  sound.innerHTML=audio.on?icons.sound:icons.mute;
  find('#levels').innerHTML=data.levels.map(level=>{
    const done=game.state.done[level.id];
    const current=state.level.id===level.id;
    return button('go',String(level.n).padStart(2,'0'),`data-id="${level.id}" aria-label="Màn ${level.n}: ${esc(level.title)}${done?', đã xong':''}" ${current?'aria-current="step"':''} ${done?'class="done"':''} ${game.isUnlocked(level.id)?'':'disabled'}`);
  }).join('');
}

function open(id) {
  if (!game.isUnlocked(id)) return;
  clearMoment();
  const level=levelById(id);
  const done=game.state.done[id];
  const count=done?({6:1,7:3,8:4,9:5,10:6}[level.n]??counts[level.n-1]):counts[level.n-1];
  const marks=visibleMarks(chart,count);
  const origin=({7:'F40',9:'F54',10:'M'})[level.n]??'S';
  Object.assign(state,{
    teach:level.n === 1 && !done && !load('game5:firstMeasure', false),
    level, marks, tool:level.n === 4 ? 'ruler' : level.tool, startMark:origin, nextLight:'markA', selected:null, pair:[], course:0, leg:[], rays:[], notes:'', error:'',
    pin:game.state.plots[id]?.fix??null, closest:null, old:false, ship:level.n===6?[-850,150]:[-400,85],
    settings:{compass:102,minute:level.n===5?'21:44':level.n===6?'23:40':'23:47',surge:level.n>=6 ? 0.4 : 0,
      time:'23:34',face:'red',start:level.n===10?'23:58':'23:30',end:level.n===10?'00:12:56':'23:47',
      heading:0,range:400,origin,speed:2,minutes:1,markA:'S',markB:'B1',angleA:0,angleB:0,segment:'0',rock:'R1'},
  });
  dispatch({type:'openChart'});
  find('#voyage').open=false;
  const [goal, , prompt] = questions[level.n-1];
  task.update({ goal, nextHint:level.hints[0] });
  find('[data-trace]').hidden = level.n !== 1;
  find('#chart').dataset.level = level.n;
  const photo = `<img decoding="async" alt="" src="${asset(level.image)}">`;
  find('#brief').innerHTML=`${level.n === 10 ? `<span class="cove-print">${photo}</span>` : photo}
    <div><h2>Việc của bạn</h2><p>${esc(prompt)}</p></div>${button('info','i','title="Cách đo" aria-label="Cách đo"')}`;
  find('#feedback').textContent='';
  header(); renderTool(false); renderSheet(); chartMap.home();
  if (level.n === 10) {
    const cove = find('.cove-print');
    manager.cue('cove', () => cove);
  }
  find('#desk').scrollTop=0; window.scrollTo(0,0);
}

function instructions() {
  const { level }=state;
  const frameNote=level.n===7 && load('game4:progress',null)?.done ? '<p>F11 / Dấu in 23:51. Đỉnh tháp tối, cửa kho còn sáng.</p>':'';
  const depot=frameNote || state.tool==='fix' ? `<img class="depot" src="${asset('img/g5-depot-light.webp')}" alt="Đèn cửa kho sáng liên tục trong mưa">` : '';
  const modal=find('#instructions');
  const field=game.L[level.id].checks[draft().step??0].input;
  const guide=field==='fix'?fixGuide[level.n]:fieldGuide[field];
  modal.innerHTML=`<h2 id="infoTitle">${esc(level.title)}</h2>${guide?`<p>${esc(guide)}</p>`:''}
    ${button('resetTool','Đặt lại dụng cụ')}<p>${esc(questions[level.n-1][1])} ${esc(level.goal)}</p>${depot}${frameNote}
    ${guidance(state,data)}<h3>CL-1 / Lam Đảo / 14–15/11/1999</h3>
    <div class="legend"><span>Đèn</span><span>Răng đá</span><span>Luồng cũ</span><span>Luồng mới</span><span>Tàu</span></div>
    <p>${Object.keys(state.marks).filter(id=>markNames[id]).map(id=>`${id}: ${markNames[id]}`).join(' / ')}</p>
    <p>Mỗi ô rộng 100 m. Chạm để chọn mốc. Trên bàn phím, dùng Shift và phím mũi tên trên hải đồ, rồi Enter.</p>
    <p>${Object.values(tools).map(([name,key])=>`${key}: ${name}`).join(' / ')}</p>
    ${level.options?.map(option=>`<p>${option.id}. ${esc(option.label)}</p>`).join('') ?? ''}
    ${hints()}${button('closeInfo','Đóng','class="primary"')}`;
  modal.showModal();
}

function renderTool(expanded=find('#adjust')?.open) {
  find('#tools').innerHTML=toolbar(state.tool);
  find('#picker14').onchange = event => changeTool(event.target.value);
  find('#instrument').innerHTML=instrument(state,data);
  if (expanded && find('#adjust')) find('#adjust').open=true;
  for (const field of root.querySelectorAll('select[data-control]')) {
    if (field.dataset.control in state.settings) field.value=state.settings[field.dataset.control];
  }
}

function updateReading() {
  find('#reading').innerHTML=reading(state,data);
}

function draft() {
  const id=state.level.id;
  if (!drafts.has(id)) drafts.set(id,{});
  return drafts.get(id);
}

function savePoint() {
  const box=find('[data-field="fix"]');
  if (!state.pin || !state.level.fields.fix || game.state.done[state.level.id]) return;
  dispatch({type:'plotLeg',point:state.pin});
  draft().fix=state.pin.map(Math.round).join(' ; ');
  persist();
  if (!box) return;
  box.value=draft().fix;
  box.removeAttribute('aria-invalid');
}

function fieldMarkup(check) {
  const field=check.input;
  const common=`data-field="${field}"`;
  const label=esc(state.level.fields[field]);
  const value=draft()[field]??'';
  let options;
  if (check.kind==='bool') options=[['true','Có'],['false','Không']];
  if (field.startsWith('light_')) options=Object.entries(lightNames);
  if (field==='tooth') options=chart.hazards.teeth.map(tooth=>[tooth.id,tooth.id]);
  if (field==='choice') options=state.level.options.map(option=>[option.id,`${option.id}. ${esc(option.label)}`]);
  if (options) return `<label>${label}<select ${common}><option value="">Chọn…</option>${options.map(([id,text])=>`<option value="${id}" ${id===value?'selected':''}>${text}</option>`).join('')}</select></label>`;
  if (check.kind==='pt') return `<label class="coordinates">${label} (Đông ; Bắc)<input ${common} value="${esc(draft().fix??state.pin?.map(Math.round).join(' ; ')??'')}" placeholder="Đặt trên bản đồ hoặc nhập x ; y"></label>`;
  return `<label>${label}<input ${common} value="${esc(value)}" ${['angle','num'].includes(check.kind)?'inputmode="decimal"':'placeholder="HH:MM:SS"'}></label>`;
}

function hints() {
  const used=game.state.hints[state.level.id]??0;
  return used?`<ol>${state.level.hints.slice(0,used).map(text=>`<li>${esc(text)}</li>`).join('')}</ol>`:'';
}

function stepTo(index) {
  draft().step=index;
  persist();
  renderSheet();
  find('#sheet [data-field]').focus();
}

function renderSheet() {
  const level=state.level;
  const id=level.id;
  const form=find('#sheet');
  if (game.state.done[id]) {
    find('#brief p').textContent='Đã ghi xong.';
    const next=game.ids.find(target=>!game.state.done[target] && game.isUnlocked(target));
    form.innerHTML=`<details><summary>Đã ghi sổ</summary><p>${esc(level.finding)}</p>
      ${level.link?`<a href="game${level.link[0]}.html">${esc(level.link[1])}</a>`:''}</details>
      ${next?button('go',`Màn ${levelById(next).n}`,`data-id="${next}" class="primary"`):button('report','Xem báo cáo','class="primary"')}`;
    return;
  }
  const used=game.state.hints[id]??0;
  const {checks}=game.L[id];
  const step=draft().step??0;
  const field=checks[step].input;
  find('#brief p').textContent = chartSteps[level.n]?.[field] ?? questions[level.n-1][2];
  form.innerHTML=`${fieldMarkup(checks[step])}
    <div class="row">${step?button('prev',icons.back,'aria-label="Ô trước"'):''}
    ${button('look','Nhìn vào đâu')}
    ${button('hint',`${icons.bulb} ${used}/3`,`aria-label="Gợi ý ${used}/3" title="Gợi ý"`)}
    <button type="submit" class="primary">${step+1<checks.length?`Ghi ô ${step+1}`:'Kiểm tra'}</button></div><div id="advice" aria-live="polite"></div>`;
}

function saveDraft(field) {
  find('#feedback').textContent='';
  const name=field.dataset.field;
  draft()[name]=field.value;
  persist();
  field.removeAttribute('aria-invalid');
  if (name==='light_A') dispatch({type:'light',value:field.value});
}

function submit(event) {
  event.preventDefault();
  const step=draft().step??0;
  const {checks}=game.L[state.level.id];
  const entry=find('#sheet [data-field]');
  if (!entry.value.trim()) {
    respond('wrong');
    entry.setAttribute('aria-invalid','true');
    find('#feedback').textContent='Điền ô này trước khi tiếp tục.';
    entry.focus(); return;
  }
  saveDraft(entry);
  if (step+1<checks.length) return stepTo(step+1);
  const values={};
  for (const check of checks) {
    const field=check.input;
    const text=draft()[field]?.trim()??'';
    if (check.kind==='pt') {
      const coords=text.split(/[;,]/).map(part=>part.trim());
      if (coords.length===2 && coords.every(part=>part && Number.isFinite(Number(part)))) {
        state.pin=coords.map(Number); dispatch({type:'plotLeg',point:state.pin}); chartMap.draw();
      } else values[field]=false;
    } else if (text) values[field]=check.kind==='bool'?text==='true':['angle','num'].includes(check.kind)?number(text):text;
  }
  const effects=dispatch({type:'answer',values});
  const failure=effects.find(effect=>effect.failed);
  const feedback=find('#feedback');
  if (failure) {
    const field=failure.failed[0];
    const failedStep = checks.findIndex(check=>check.input===field);
    stepTo(failedStep);
    find(`[data-field="${field}"]`).setAttribute('aria-invalid','true');
    const label = state.level.fields[field];
    const slip = field === 'dist_m' && state.level.n === 1 && values.dist_m === Math.round(state.course)
      ? 'Bạn ghi độ vào ô mét.' : corrections[state.level.n-1][failedStep];
    feedback.textContent=`${label}: ${slip}`;
    feedback.scrollIntoView({block:'nearest'});
    respond('wrong');
    return;
  }
  if (!game.state.done[state.level.id]) return;
  drafts.delete(state.level.id); persist();
  respond('ok');
  feedback.textContent='';
  header(); renderSheet();
  if (game.state.won) report();
  else find('#sheet button').focus();
}

function report() {
  let legacy;
  try { legacy=localStorage.getItem('mtl.g3.ending')?.replaceAll('"',''); } catch {}
  const chosen=endingId(legacy,load('game3:state',null));
  const ending=data.endings[chosen];
  const sum=counts=>Object.values(counts).reduce((total,count)=>total+count,0);
  const modal=find('#result');
  modal.innerHTML=`<h2 id="reportTitle">${esc(ending.title)}</h2>
    <button type="button" class="primary" data-open-second>Hải đồ thứ hai / ${campaign.state.solved.length}/${offshore.levels.length}</button>
    <div class="final-chart"><img alt="" src="${asset('img/g5-end-chart.webp')}"><svg aria-label="Sáu điểm tàu và đoạn chèo S tới M" role="img"></svg></div>
    <details name="report-notes"><summary>Mốc cuối</summary><p>Phao trôi, đường chồng đi qua Răng Lược.</p><p>Đèn cao tắt 23:47. Tàu qua cách răng gần nhất 109 m.</p>
    <p>Minh lên tàu 23:58. Tín hiệu cuối 00:12:56.</p></details>
    <div class="envelope"><img decoding="async" alt="" src="${asset(ending.image)}"><p>${esc(ending.line)}</p></div>
    <p>12/12 / ${sum(game.state.hints)} gợi ý / ${sum(game.state.attempts)-12} lần sai</p>
    <details name="report-notes"><summary>Sổ hải trình</summary>
      <select aria-label="Xem lại màn">${data.levels.map(level=>`<option>${level.n}. ${esc(level.title)}</option>`).join('')}</select>
      <p aria-live="polite">${esc(data.levels[0].finding)}</p></details>
    ${button('close','Về bản I')}`;
  const chapter = modal.querySelector('select');
  chapter.addEventListener('change', () => {
    chapter.nextElementSibling.textContent = data.levels[chapter.selectedIndex].finding;
  });
  modal.showModal();
  const finalMap=createMap(modal.querySelector('svg'),chart,{...state,marks:visibleMarks(chart,6),level:data.levels.at(-1),pin:null,blink:null,closest:null,tool:'route'},()=>{});
  finalMap.home();
  modal.addEventListener('close', finalMap.destroy, {once:true});
}

function changeTool(tool) {
  state.tool=tool; state.notes='';state.error='';
  renderTool(true);chartMap.draw();
  find('#picker14').focus({preventScroll:true});
}

function action(name,id) {
  state.error='';
  switch(name) {
    case 'audio':
      if (!audio.on && state.quiet) prefs.set({quiet:false});
      audio.setOn(!audio.on).then(()=>{if(audio.on) audio.ambience('quiet'); header();}); break;
    case 'quiet': prefs.set({quiet:!state.quiet}); break;
    case 'restart': find('#reset').showModal();break;
    case 'cancel': find('#reset').close();break;
    case 'confirm': find('#reset').close();game.reset();manager.reset();drafts.clear();reset(draftKey);open(game.ids[0]);break;
    case 'info': instructions();break;
    case 'look': {
      const [zone, example] = readings[state.level.n-1];
      const pick = state.level.n === 1 && state.pair.length < 2
        ? `[data-mark="${state.pair.length ? 'T' : 'S'}"]` : zone;
      sample(find('#brief p'), example);
      illuminate(root, find(pick) ? pick : '#reading');
      break;
    }
    case 'closeInfo': find('#instructions').close();break;
    case 'tool': changeTool(id);break;
    case 'resetTool': {
      const tool = state.tool;
      find('#instructions').close();
      open(state.level.id);
      changeTool(tool);
      break;
    }
    case 'prev': find('#feedback').textContent='';stepTo(draft().step-1);break;
    case 'go':
      open(id);
      find('#brief h2').tabIndex=-1;
      find('#brief h2').focus({preventScroll:true});
      break;
    case 'home': find('#voyage').open=false;chartMap.home();find('#chart').focus();break;
    case 'zoomIn': chartMap.zoom(.8);break;
    case 'zoomOut': chartMap.zoom(1.25);break;
    case 'dismiss': clearMoment();chartMap.draw();find('#chart').focus({preventScroll:true});break;
    case 'hint':
      dispatch({type:'hint'});renderSheet();
      find('#advice').innerHTML=hints();
      find('#sheet [data-act=hint]').focus({preventScroll:true});
      find('#sheet ol')?.scrollIntoView({block:'nearest'});break;
    case 'report': report();break;
    case 'close': find('#result').close();break;
    default:
      if (execute(name,state,chartMap)) {
        if (state.error) respond('wrong');
        else if (['leg','locate','intersection','sail','closest'].includes(name)) respond('ok');
        if (['leg','locate','intersection'].includes(name) && !state.error) savePoint();
        if (name==='clearLeg' && state.level.fields.fix) {
          draft().fix=''; persist();
          if (find('[data-field="fix"]')) find('[data-field="fix"]').value='';
        }
        renderTool();
        find(`[data-act="${name}"]`)?.focus({preventScroll:true});
      }
  }
}

root.addEventListener('click',event=>{
  const menu = find('#voyage');
  if (menu.open && !menu.contains(event.target)) menu.open=false;
  const target=event.target.closest('[data-act]');
  if (target) action(target.dataset.act,target.dataset.id);
});
root.addEventListener('input',event=>{
  const field=event.target;
  if (field.dataset.field) {saveDraft(field);return;}
  const name=field.dataset.control;
  if (!name) return;
  state.error='';
  const settings=state.settings;
  if (name==='point0' || name==='point1') {
    const [start,end] = ['point0','point1'].map(key => state.marks[find(`[data-control="${key}"]`).value]);
    state.pair = start ? [start] : [];
    if (start && end) {
      state.pair.push(end);
      state.course=bearing(start,end);
    }
    chartMap.draw();
    updateReading();
    return;
  }
  if (name==='clockSlider' || name==='tideSlider') {
    const clock=name==='clockSlider';
    const key=clock?'time':'minute';
    settings[key]=fmtTime(parseTime(clock?'23:20':'18:20')+Number(field.value)*(clock?1:60)).slice(0,clock?8:5);
    find(`[data-control="${key}"]`).value=settings[key];
  } else {
    settings[name]=field.value;
    if (name==='time' || name==='minute') {
      const clock=name==='time';
      const seconds=spanSec(clock?'23:20':'18:20',field.value);
      if (Number.isFinite(seconds)) find(`[data-control="${clock?'clockSlider':'tideSlider'}"]`).value=seconds/(clock?1:60);
    }
    if (name==='segment' || name==='rock') {state.closest=null;chartMap.draw();}
  }
  updateReading();
});
find('#sheet').addEventListener('submit',submit);
document.addEventListener('keydown',event=>{
  if (root.inert) return;
  if(event.altKey || event.ctrlKey || event.metaKey || event.target.matches('input,select,textarea') || find('dialog[open]')) return;
  const hot=Object.keys(tools).find(name=>tools[name][1]===event.key.toUpperCase());
  if (hot) changeTool(hot);
  if (event.key==='+' || event.key==='=') chartMap.zoom(.8);
  if (event.key==='-') chartMap.zoom(1.25);
  if (event.target===find('#chart') && event.key==='Enter' && state.selected) {
    event.preventDefault();
    onPlace(true,chartMap.place(state.marks[state.selected]));
    return;
  }
  if (!event.key.startsWith('Arrow')) return;
  event.preventDefault();
  const horizontal=Number(event.key==='ArrowRight')-Number(event.key==='ArrowLeft');
  const vertical=Number(event.key==='ArrowUp')-Number(event.key==='ArrowDown');
  if (event.target===find('#chart') && event.shiftKey) {
    const keys=Object.keys(state.marks);
    const direction=horizontal||vertical;
    const index=state.selected?keys.indexOf(state.selected):direction>0?-1:0;
    state.selected=keys[(index+direction+keys.length)%keys.length];
    find('#reading').textContent=`${state.selected} / ${markNames[state.selected] ?? (state.selected.startsWith('R')?'Răng đá':'Tàu')}`;
    return;
  }
  if (horizontal && state.tool==='ruler' && state.pair.length===2 && event.target!==find('#chart')) {
    for(let step=0;step<(event.shiftKey?5:1);step++) action(horizontal>0?'right':'left');
  } else chartMap.pan(horizontal,vertical);
});

function syncPreferences() {
  state.quiet = prefs.get().quiet;
  clearMoment();
  chartMap.draw();
  header();
}
prefs.onChange(syncPreferences);
document.addEventListener('safety:change', syncPreferences);
open(game.state.current??game.ids[0]);
if (game.state.won && campaign.state.active === 'first') report();
mountBench(campaign, { firstTitle:'Bản I', firstHeader:find('header'), evidence:plotter(data, offshore), report });
const bench = document.querySelector('.case-bench');
bench.addEventListener('click', event => {
  if (!event.target.closest('[data-look]')) return;
  const task = bench.querySelector('.bench-task');
  if (task) sample(task, offshoreTasks[campaign.state.index][1]);
  illuminate(bench, '.watch-plot svg, .watch-plot figcaption');
});
bench.addEventListener('submit', () => {
  const message = bench.querySelector('.bench-task.wrong');
  respond(message ? 'wrong' : 'ok', false);
  if (!message) return;
  const field = firstMismatch(campaign.level, campaign.values, data, offshore);
  if (!field) return;
  message.textContent = `${field[1]}: ${campaign.level.trap}`;
  bench.querySelector(`[data-entry="${field[0]}"]`).focus();
});
