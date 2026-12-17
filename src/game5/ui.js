import { icons } from '../shared/icons.js';
import { audio } from '../shared/audio.js';
import { asset } from '../shared/assets.js';
import { prefs, reducedMotion } from '../shared/prefs.js';
import { load } from '../shared/storage.js';
import { createScareManager } from '../shared/scare.js';
import { playScareFx } from '../shared/scare-fx.js';
import { timing } from '../../data/shared/scares.json';
import data from '../../data/game5/charts.json';
import { Game5Engine, endingId } from './logic.js';
import { createMap, visibleMarks } from './map.js';
import { tools, instrument, execute, reading, button, esc, number } from './instruments.js';
import { bearing, distance, fmtTime, parseTime, spanSec } from './geo.js';

const game = new Game5Engine(data);
const chart = data.charts[0];
const root = document.querySelector('#app');
const find = selector => root.querySelector(selector);
const levelById = id => game.L[id].L;
const state = {quiet:prefs.get().quiet};
const drafts = new Map();
const reduced = () => state.quiet || reducedMotion();
const timers = [];
const counts = [0,0,0,0,0,0,1,3,4,5,0,6];
const images = ['table','compass','clocks','twodots','tide','fishing','shutter','lowlight','skiff','cove','teeth','sheet'];
const lightNames = { S:'S · Bậc Tây',B1:'B1 · Phao',depot:'Đèn kho',T:'T · Tháp' };
const activeTime = () => data.levels.reduce((total,level) => total + (game.state.done[level.id]?level.minutes:0),0);
const manager = createScareManager({data:{timing,moments:data.moments},game:'game5',playMinutes:activeTime,onScare:playMoment});

root.innerHTML = `
  <header><a href="index.html" aria-label="Về trang chính">${icons.back}</a><h1>Hải Đồ Đêm Bão</h1>
    <span id="progress"></span>${button('quiet','Yên tĩnh')}${button('audio',icons.mute,'aria-label="Bật tiếng"')}${button('restart','Chơi lại')}</header>
  <nav id="levels" aria-label="Các màn"></nav>
  <section id="table" aria-label="Hải đồ CL-1">
    <div class="map-top"><strong>CL-1 · Lam Đảo</strong><span>14–15/11/1999</span>
      ${button('zoomOut','−','aria-label="Thu nhỏ"')}${button('home',icons.fit,'aria-label="Đặt lại tầm nhìn"')}${button('zoomIn','+','aria-label="Phóng to"')}</div>
    <div id="sea"><svg id="chart" role="img" aria-label="Hải đồ. Kéo để dịch, chụm để phóng. Mũi tên dịch bản đồ." tabindex="0"></svg>
      <div id="moment" role="status" hidden></div></div>
    <div class="legend"><span>Đèn</span><span>Răng đá</span><span>Luồng cũ</span><span>Luồng mới</span><span>Tàu</span></div>
  </section>
  <aside id="desk" aria-label="Bàn định vị">
    <section id="brief"></section>
    <section id="station"><label class="chooser">Dụng cụ<select id="tool">${Object.entries(tools).map(([id,[name,key]])=>`<option value="${id}">${name} · ${key}</option>`).join('')}</select></label>
    <div id="instrument"></div></section>
    <form id="sheet" autocomplete="off"></form><p id="feedback" role="status"></p>
  </aside>
  <dialog id="result" aria-labelledby="reportTitle"></dialog>
  <dialog id="reset" aria-labelledby="reset-title"><h2 id="reset-title">Xoá tiến độ hải đồ?</h2><p>Cả số đo và các màn đã làm sẽ được đặt lại.</p><div class="row">${button('cancel','Giữ ván')}${button('confirm','Xoá và chơi lại')}</div></dialog>`;

const chartMap = createMap(find('#chart'),chart,state,commit => {
  state.error='';
  if (state.tool==='sight') {
    state.settings.heading=bearing(state.marks.T,state.ship).toFixed(1);
    state.settings.range=Math.round(distance(state.marks.T,state.ship));
    if (commit) renderTool();
  }
  if (commit && !['sight','ruler','dividers'].includes(state.tool)) savePoint();
  updateReading();
});

function clearMoment() {
  for (const timer of timers.splice(0)) clearTimeout(timer);
  state.blink=null;
  find('#moment').hidden=true;
  find('#sea').removeAttribute('data-scene');
}

function playMoment(moment,{quiet}) {
  clearMoment();
  const scene = find('#moment');
  const signal = moment.id==='signal';
  const shutter = moment.id==='shutter';
  const symbols = signal ? [3,1,2] : shutter ? [2] : [1];
  scene.innerHTML = `<span class="signals">${symbols.map(count=>`<span>${'<i></i>'.repeat(count)}</span>`).join('')}</span>${esc(moment.caption)}${button('dismiss',icons.close,'aria-label="Đóng chú thích"')}`;
  scene.hidden=false;
  find('#sea').dataset.scene=moment.id;
  if (quiet) {
    state.blink = signal?chart.points.S:shutter?chart.fixes.F47:chart.fixes.V;
    chartMap.draw(); return;
  }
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
    manager.setQuiet(reduced());
    const moment=data.moments[effect.moment-1];
    if (!manager.emit(moment.id)) playMoment(moment,{quiet:true});
  }
  return events;
}

function header() {
  find('#progress').textContent=`${game.progress().done}/12 màn`;
  find('[data-act="quiet"]').setAttribute('aria-pressed',state.quiet);
  const sound = find('[data-act="audio"]');
  sound.setAttribute('aria-label',audio.on?'Tắt tiếng':'Bật tiếng');
  sound.innerHTML=audio.on?icons.sound:icons.mute;
  find('#levels').innerHTML=data.levels.map(level=>{
    const done=game.state.done[level.id];
    const current=state.level.id===level.id;
    return button('go',String(level.n).padStart(2,'0'),`data-id="${level.id}" aria-label="Màn ${level.n}: ${esc(level.title)}${done?', đã xong':''}" ${current?'aria-current="step"':''} ${done?'class="done"':''} ${game.isUnlocked(level.id)?'':'disabled'}`);
  }).join('');
  const current=find('#levels [aria-current]');
  find('#levels').scrollLeft=current.offsetLeft-find('#levels').clientWidth/2;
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
    level, marks, tool:level.tool, startMark:origin, pair:[], course:0, leg:[], rays:[], notes:'', error:'',
    pin:game.state.plots[id]?.fix??null, closest:null, old:false, ship:level.n===6?[-850,150]:[-400,85],
    settings:{from:'S',to:'T',compass:102,minute:level.n===5?'21:44':level.n===6?'23:40':'23:47',surge:level.n>=6 ? 0.4 : 0,
      time:'23:34',face:'red',start:level.n===10?'23:58':'23:30',end:level.n===10?'00:12:56':'23:47',
      heading:0,range:400,origin,speed:2,minutes:1,markA:'S',markB:'B1',angleA:0,angleB:0,segment:'0',rock:'R1'},
  });
  dispatch({type:'openChart'});
  const frameNote=level.n===7 && load('game4:progress',null)?.done ? '<p>F11 · Dấu in 23:51. Đỉnh tháp tối, cửa kho còn sáng.</p>':'';
  find('#brief').innerHTML=`<img loading="lazy" decoding="async" alt="" src="${asset(`img/g5-l${String(level.n).padStart(2,'0')}-${images[level.n-1]}.webp`)}">
    <h2>${esc(level.title)}</h2><p>${esc(level.goal)}</p>${frameNote}`;
  find('#feedback').textContent='';
  header(); renderTool(); renderSheet(); chartMap.home();
  find('#desk').scrollTop=0; window.scrollTo(0,0);
}

function renderTool() {
  find('#tool').value=state.tool;
  find('#instrument').innerHTML=instrument(state,data);
  for (const field of root.querySelectorAll('select[data-control]')) field.value=state.settings[field.dataset.control];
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
  if (!box || !state.pin) return;
  dispatch({type:'plotLeg',point:state.pin});
  box.value=state.pin.map(Math.round).join(' ; ');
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
  if (field==='choice') return `<fieldset><legend>${label}</legend>${state.level.options.map(option=>`<label class="option"><input type="radio" name="conclusion" ${common} value="${option.id}" ${value===option.id?'checked':''}>${option.id}. ${esc(option.label)}</label>`).join('')}</fieldset>`;
  if (options) return `<label>${label}<select ${common}><option value="">Chọn…</option>${options.map(([id,text])=>`<option value="${id}" ${id===value?'selected':''}>${text}</option>`).join('')}</select></label>`;
  if (check.kind==='pt') return `<label class="coordinates">${label} (Đông ; Bắc)<input ${common} value="${state.pin?.map(Math.round).join(' ; ')??''}" placeholder="Đặt trên bản đồ hoặc nhập x ; y"></label>`;
  return `<label>${label}<input ${common} value="${esc(value)}" ${check.kind==='num'?'inputmode="decimal"':'placeholder="HH:MM:SS"'}></label>`;
}

function renderSheet() {
  const level=state.level;
  const id=level.id;
  const form=find('#sheet');
  if (game.state.done[id]) {
    const next=game.ids.find(target=>!game.state.done[target] && game.isUnlocked(target));
    form.innerHTML=`<h3>Đã ghi vào sổ</h3><p>${esc(level.finding)}</p>
      ${next?button('go',`Tiếp: ${esc(levelById(next).title)}`,`data-id="${next}" class="primary"`):button('report','Xem phiếu hải đồ','class="primary"')}
      ${level.link?`<a href="game${level.link[0]}.html">${esc(level.link[1])}</a>`:''}`;
    return;
  }
  const used=game.state.hints[id]??0;
  form.innerHTML=`<h3>Phiếu đo</h3><div class="fields">${game.L[id].checks.map(fieldMarkup).join('')}</div>
    ${used?`<ol>${level.hints.slice(0,used).map(text=>`<li>${esc(text)}</li>`).join('')}</ol>`:''}
    <div class="row">${button('hint',`${icons.bulb} Gợi ý ${used}/3`,used===3?'disabled':'')}<button type="submit" class="primary">Kiểm phiếu</button></div>`;
}

function saveDraft(field) {
  find('#feedback').textContent='';
  const name=field.dataset.field;
  draft()[name]=field.value;
  field.removeAttribute('aria-invalid');
  if (name==='light_A') dispatch({type:'light',value:field.value});
}

function submit(event) {
  event.preventDefault();
  const values={};
  for (const check of game.L[state.level.id].checks) {
    const field=check.input;
    const text=find(`[data-field="${field}"]${field==='choice'?':checked':''}`)?.value.trim()??'';
    if (check.kind==='pt') {
      const coords=text.split(/[;,]/).map(part=>part.trim());
      if (coords.length===2 && coords.every(part=>part && Number.isFinite(Number(part)))) {
        state.pin=coords.map(Number); savePoint(); chartMap.draw();
      } else values[field]=false;
    } else if (text) values[field]=check.kind==='bool'?text==='true':check.kind==='num'?number(text):text;
  }
  const effects=dispatch({type:'answer',values});
  const failure=effects.find(effect=>effect.failed);
  const feedback=find('#feedback');
  if (failure) {
    for (const field of failure.failed) find(`[data-field="${field}"]`).setAttribute('aria-invalid','true');
    feedback.textContent=`Cần xem lại: ${failure.failed.map(field=>state.level.fields[field]).join(', ')}.`;
    feedback.scrollIntoView({block:'nearest'});
    if (!state.quiet) audio.fail();
    return;
  }
  if (!game.state.done[state.level.id]) return;
  if (!state.quiet) audio.success();
  feedback.textContent='';
  header(); renderSheet();
  if (game.state.won) report();
  else find('#sheet button').scrollIntoView({block:'nearest'});
}

function report() {
  let legacy;
  try { legacy=localStorage.getItem('mtl.g3.ending')?.replaceAll('"',''); } catch {}
  const chosen=endingId(legacy,load('game3:state',null));
  const ending=data.endings[chosen];
  const sum=counts=>Object.values(counts).reduce((total,count)=>total+count,0);
  const modal=find('#result');
  modal.innerHTML=`<h2 id="reportTitle">${esc(ending.title)}</h2>
    <div class="final-chart"><svg aria-label="Sáu điểm tàu và đoạn chèo S tới M" role="img"></svg></div>
    <p>Phao trôi, đường chồng đi qua Răng Lược.</p><p>Đèn cao tắt 23:47. Tàu qua cách răng gần nhất 109 m.</p>
    <p>Minh lên tàu 23:58. Tín hiệu cuối 00:12:56.</p>
    <div class="envelope"><img loading="lazy" decoding="async" alt="" src="${asset(`img/g5-end-${chosen.toLowerCase()}.webp`)}"><p>${esc(ending.line)}</p></div>
    <p>12/12 màn · ${sum(game.state.hints)} gợi ý · ${sum(game.state.attempts)-12} lần sai</p>
    <details><summary>Đọc lại sổ hải trình</summary>${data.levels.map(level=>`<p><b>${esc(level.title)}.</b> ${esc(level.finding)}</p>`).join('')}</details>
    ${button('close','Trở về hải đồ','class="primary"')}`;
  modal.showModal();
  const finalMap=createMap(modal.querySelector('svg'),chart,{...state,marks:visibleMarks(chart,6),level:data.levels.at(-1),pin:null,blink:null,closest:null,tool:'route'},()=>{});
  finalMap.home();
}

function changeTool(tool) {
  state.tool=tool; state.notes='';state.error='';
  renderTool();chartMap.draw();
}

function action(name,id) {
  state.error='';
  switch(name) {
    case 'audio': audio.setOn(!audio.on).then(()=>{if(audio.on) audio.ambience('quiet'); header();}); break;
    case 'quiet': prefs.set({quiet:!state.quiet}); break;
    case 'restart': find('#reset').showModal();break;
    case 'cancel': find('#reset').close();break;
    case 'confirm': find('#reset').close();game.reset();manager.reset();drafts.clear();open(game.ids[0]);break;
    case 'go': open(id);break;
    case 'home': chartMap.home();break;
    case 'zoomIn': chartMap.zoom(.8);break;
    case 'zoomOut': chartMap.zoom(1.25);break;
    case 'dismiss': clearMoment();chartMap.draw();break;
    case 'hint': dispatch({type:'hint'});renderSheet();find('#sheet ol')?.scrollIntoView({block:'nearest'});break;
    case 'report': report();break;
    case 'close': find('#result').close();break;
    default:
      if (execute(name,state,chartMap)) {
        if (['leg','locate','intersection'].includes(name) && !state.error) savePoint();
        if (name==='clearLeg' && find('[data-field="fix"]')) find('[data-field="fix"]').value='';
        renderTool();
        find(`[data-act="${name}"]`)?.focus({preventScroll:true});
      }
  }
}

root.addEventListener('click',event=>{
  const target=event.target.closest('[data-act]');
  if (target) action(target.dataset.act,target.dataset.id);
});
root.addEventListener('input',event=>{
  const field=event.target;
  if (field.dataset.field) {saveDraft(field);return;}
  if (field.id==='tool') {changeTool(field.value);return;}
  const name=field.dataset.control;
  if (!name) return;
  state.error='';
  const settings=state.settings;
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
  if(event.altKey || event.ctrlKey || event.metaKey || event.target.matches('input,select,textarea') || find('dialog[open]')) return;
  const hot=Object.keys(tools).find(name=>tools[name][1]===event.key.toUpperCase());
  if (hot) changeTool(hot);
  if (event.key==='+' || event.key==='=') chartMap.zoom(.8);
  if (event.key==='-') chartMap.zoom(1.25);
  if (!event.key.startsWith('Arrow')) return;
  event.preventDefault();
  const horizontal=Number(event.key==='ArrowRight')-Number(event.key==='ArrowLeft');
  const vertical=Number(event.key==='ArrowUp')-Number(event.key==='ArrowDown');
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
if (game.state.won) report();
