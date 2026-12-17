import * as geo from './geo.js';
import { chartMarks, markNames, sightOffset } from './map.js';

export const tools = {
  ruler:['Thước song song','R'], dividers:['Compa','D'], compass:['La bàn','C'],
  tide:['Bảng triều','T'], clock:['Đồng hồ','H'], sight:['Kính ngắm','K'],
  plot:['Đi đường','P'], fix:['Giao điểm','F'], route:['Khoảng hở','G'],
};
export const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
export const number = value => Number(String(value).replace(',','.'));
export const button = (action,text,attrs='') => `<button type="button" data-act="${action}" ${attrs}>${text}</button>`;
const input = (name,label,value,attrs='inputmode="decimal"') => `<label>${label}<input data-control="${name}" value="${esc(value)}" ${attrs}></label>`;
const menu = (name,label,entries,current) => `<label>${label}<select data-control="${name}">${entries.map(([value,text])=>`<option value="${value}" ${value===current?'selected':''}>${text}</option>`).join('')}</select></label>`;
const signed = value => value>0?`+${value}`:String(value);
const fixed = value => value.toFixed(2).replace('.',',');
const format = point => point?.map(Math.round).join(' ; ') ?? 'chưa đặt';
const list = rows => `<div class="records">${rows.map(([key,value])=>`<span>${key}<b>${value}</b></span>`).join('')}</div>`;
const validTime = time => /^([01]?\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time);
const depthTable = data => list(data.charts[0].hazards.teeth.map(tooth=>[tooth.id,`${signed(tooth.depth)} m`]));

export function instrument(state,data) {
  const {tool, settings, level} = state;
  const available = Object.keys(state.marks).map(id=>[id,`${id} · ${markNames[id] || (id[0]==='R'?'Răng đá':'Tàu')}`]);
  let controls;
  switch (tool) {
    case 'ruler': case 'dividers':
      controls = `<p>Chạm hai điểm hoặc chọn mốc. Kéo đầu đo để chỉnh.</p>
        <div class="row">${menu('from','Từ',available,settings.from)}${menu('to','Đến',available,settings.to)}${button('join','Nối mốc')}</div>
        ${tool==='ruler'?`<div class="row">${button('left','−1°')}${button('right','+1°')}${button('reverse','Đảo chiều')}</div>`:''}`;
      break;
    case 'compass':
      controls = `<div class="row">${input('compass','Hướng la bàn (°)',settings.compass)}${button('minus','−1°')}${button('plus','+1°')}</div>
        <p>Hướng thật = la bàn + lệch tàu + 2° Đông. Nội suy rồi làm tròn lệch.</p>
        ${list(data.deviation_card.map(([direction,delta])=>[`${direction}°`,signed(delta)]))}`;
      break;
    case 'tide':
      controls = `<p>Triều 1–2–3–3–2–1. Nội suy giữa hai mốc :20.</p>
        <div class="row">${input('minute','Giờ tháp',settings.minute,'placeholder="HH:MM"')}${input('surge','Dâng (m)',settings.surge)}</div>
        <label>18:20 đến 00:20<input type="range" min="0" max="360" step="1" data-control="tideSlider" value="${geo.spanSec('18:20',settings.minute)/60}"></label>
        ${list(data.tide.marks.map(([stamp,value])=>[stamp,fixed(value)]))}
        ${level.n===11 || level.n===7?depthTable(data):''}`;
      break;
    case 'clock':
      controls = `<div class="row">${input('time','Giờ đọc',settings.time,'placeholder="HH:MM:SS"')}${menu('face','Mặt đồng hồ',[['red','Đỏ'],['tower','Tháp']],settings.face)}</div>
        <div class="row">${input('start','Từ',settings.start,'placeholder="HH:MM"')}${input('end','Đến',settings.end,'placeholder="HH:MM:SS"')}</div>
        <label>Giờ trên mặt đã chọn<input type="range" data-control="clockSlider" min="0" max="3600" value="${geo.spanSec('23:20',settings.time)}"></label>`;
      break;
    case 'sight':
      controls = `<p>Kéo tàu màu vàng hoặc đặt theo hướng thật từ T. Hai đốm trùng khi cùng phương vị.</p>
        <div class="row">${input('heading','Hướng (°)',settings.heading)}${input('range','Tầm (m)',settings.range)}${button('sail','Đặt tàu')}</div>
        <div class="row">${button('buoy',`Phao ${state.old?'B0':'B1'} · đổi`)}${button('nearer','−10 m')}${button('farther','+10 m')}${level.n===6?button('locate','Ghim vị trí'):''}</div>
        ${level.n===6?`<p>Mặt cắt 285°: cách tháp / sâu (m)</p>${list(data.charts[0].profiles[285].rows)}`:''}`;
      break;
    case 'plot':
      controls = `<p>Quãng đường = nút × phút × 30,87. Nối tiếp từ điểm vừa đặt hoặc chọn mốc mới.</p>
        <div class="row">${menu('origin','Đi từ',state.leg.length?[['last','Điểm vừa đặt'],...available]:available,settings.origin)}${input('heading','Hướng thật (°)',settings.heading)}</div>
        <div class="row">${input('speed','Nút',settings.speed)}${input('minutes','Phút',settings.minutes)}${button('leg','Đi tiếp')}</div>
        <div class="row">${button('clearLeg','Xoá nét')}${state.pin && level.n===9 ? button('skiff','Đo từ S'):''}</div>`;
      break;
    case 'fix':
      controls = `<p>Bậc Tây: 3–1–2. Phao: chớp đơn. Kho: sáng liên tục. Nhập hai hướng thật từ tàu đến mốc.</p>
        ${['A','B'].map(letter=>`<div class="row">${menu('mark'+letter,`Đèn ${letter}`,available,settings['mark'+letter])}${input('angle'+letter,'Hướng (°)',settings['angle'+letter])}</div>`).join('')}
        ${button('intersection','Dựng giao điểm')}`;
      break;
    case 'route': {
      const names = chartMarks.filter(id=>state.marks[id]);
      const segments = names.slice(1).map((end,index)=>[String(index),`${names[index]} đến ${end}`]);
      const rocks = data.charts[0].hazards.teeth.map(tooth=>[tooth.id,tooth.id]);
      controls = segments.length ? `<div class="row">${menu('segment','Đoạn tàu',segments,settings.segment)}${menu('rock','Đá',rocks,settings.rock)}${button('closest','Đo')}</div>` : '<p>Chưa đủ hai điểm tàu đã xác nhận.</p>';
      break;
    }
  }
  return `${controls}<output id="reading" aria-live="polite">${reading(state,data)}</output>`;
}

export function reading(state,data) {
  const {tool,pair,settings,course,ship,pin} = state;
  if (state.error) return esc(state.error);
  switch (tool) {
    case 'ruler': case 'dividers':
      if (pair.length!==2) return pair.length?'Chọn điểm đến.':'Chưa nối mốc.';
      return `${geo.distance(...pair).toFixed(1)} m · ${course.toFixed(1)}° thật · ${((course+358)%360).toFixed(1)}° từ`;
    case 'compass': {
      const degrees = number(settings.compass);
      if (!String(settings.compass).trim() || !(degrees>=0 && degrees<=360)) return 'Nhập hướng từ 0 đến 360°.';
      const converted = geo.c2t(degrees,data.deviation_card,data.constants.variation_deg_E);
      return `Lệch ${signed(geo.angleDiff(Math.round(degrees)+2,converted))}° · Thật ${converted}°`;
    }
    case 'clock': {
      if (![settings.time,settings.start,settings.end].every(validTime)) return 'Nhập giờ HH:MM hoặc HH:MM:SS.';
      const red = settings.face==='red';
      const other = geo.fmtTime(geo.parseTime(settings.time)+(red?-1:1)*data.constants.red_ahead_s);
      const gap = geo.spanSec(settings.start,settings.end);
      return `${red?'Tháp':'Đỏ'} ${other} · Chênh ${gap} giây (${fixed(gap/60)} phút)`;
    }
    case 'tide': {
      if (!validTime(settings.minute) || geo.spanSec('18:20',settings.minute)>21600 || !Number.isFinite(number(settings.surge))) return 'Kiểm tra giờ và số đo nước dâng.';
      const tide = geo.tideAt(data.tide,settings.minute);
      return `Bảng ${fixed(tide)} m · Nước thực ${fixed(tide+number(settings.surge))} m`;
    }
    case 'sight': {
      const angle = sightOffset(state);
      const offset = Math.max(-44,Math.min(44,angle*4));
      return `<span class="scope" style="--offset:${offset}%"><i></i><i></i></span>Lệch ${fixed(angle)}° · ${format(ship)}`;
    }
    case 'fix': case 'plot': {
      if (!pin) return 'Chưa có vị trí.';
      const origin = state.marks.F47;
      const drift = tool==='fix' && origin ? ` · Trôi ${geo.distance(pin,origin).toFixed(1)} m` : '';
      return `${format(pin)}${drift}${state.notes ? ' · '+esc(state.notes) : ''}`;
    }
    case 'route': return state.closest?`Cách ${geo.distance(...state.closest).toFixed(1)} m`:'Chọn đoạn và răng đá.';
  }
}

export function execute(action,state,chartMap) {
  const {settings,marks,pair} = state;
  const read = key => number(settings[key]);
  const within = (key,max) => String(settings[key]).trim() && read(key)>=0 && read(key)<=max;
  const invalid = () => {state.error='Kiểm tra hướng, khoảng cách và thời gian.';};
  switch (action) {
    case 'join':
      if (settings.from===settings.to) {state.error='Chọn hai mốc khác nhau.';break;}
      state.pair=[marks[settings.from],marks[settings.to]];
      state.course=geo.bearing(...state.pair); break;
    case 'left': case 'right': case 'reverse': {
      if (pair.length!==2) {state.error='Nối hai điểm trước khi xoay.';break;}
      const delta = action==='reverse'?180:action==='left'?-1:1;
      state.course=(state.course+360+delta)%360;
      if (action==='reverse') pair.reverse();
      else pair[1]=geo.project(pair[0],state.course,geo.distance(...pair));
      break;
    }
    case 'minus': case 'plus': settings.compass=(360+Math.round(read('compass'))+(action==='minus'?-1:1))%360; break;
    case 'buoy': state.old=!state.old; break;
    case 'nearer': case 'farther': case 'sail': {
      if (!within('heading',360) || !within('range',2000)) return invalid();
      const adjust = action==='sail'?0:action==='nearer'?-10:10;
      settings.range=Math.max(1,Math.min(2000,read('range')+adjust));
      state.ship=geo.project(marks.T,read('heading'),settings.range); break;
    }
    case 'locate': state.pin=state.ship; break;
    case 'intersection': {
      if (!within('angleA',360) || !within('angleB',360)) return invalid();
      state.rays=[[marks[settings.markA],read('angleA')],[marks[settings.markB],read('angleB')]];
      const point = settings.markA!==settings.markB && geo.fix2(...state.rays.flat());
      if (!point || state.rays.some(([mark,angle])=>Math.abs(geo.angleDiff(geo.bearing(point,mark),angle))>.1)) {
        state.error='Hai hướng chưa giao nhau phía tàu. Kiểm tra mốc và chiều ngắm.'; break;
      }
      state.pin=point; break;
    }
    case 'clearLeg': state.leg=[]; state.pin=null; settings.origin=state.startMark; state.notes=''; break;
    case 'leg': {
      if (!within('heading',360) || !within('speed',20) || !within('minutes',60)) return invalid();
      if (settings.origin!=='last') state.leg=[marks[settings.origin]];
      const origin = state.leg.at(-1);
      state.pin=geo.dr(origin,read('heading'),read('speed'),read('minutes'));
      state.leg.push(state.pin);
      settings.origin='last';
      state.notes=`Đoạn ${geo.distance(origin,state.pin).toFixed(1)} m`;
      if (state.level.n===7) {
        const gap = geo.distance(state.pin,marks.R5);
        state.notes+=` · R5 ${gap.toFixed(1)} m, ${Math.round(geo.etaSeconds(state.pin,marks.R5,2))} giây ở 2 nút`;
      }
      break;
    }
    case 'skiff': {
      const gap = geo.distance(marks.S,state.pin);
      state.notes=`${geo.bearing(marks.S,state.pin).toFixed(1)}° · ${gap.toFixed(1)} m · ${fixed(geo.speedKn(gap,5))} nút trong 5 phút`; break;
    }
    case 'closest': {
      const start = marks[chartMarks[read('segment')]];
      const end = marks[chartMarks[read('segment')+1]];
      const target = marks[settings.rock];
      const direction = geo.bearing(start,end);
      const along = geo.distance(start,target)*Math.cos(geo.angleDiff(direction,geo.bearing(start,target))*Math.PI/180);
      state.closest=[target,geo.project(start,direction,Math.min(geo.distance(start,end),Math.max(0,along)))]; break;
    }
    default: return false;
  }
  chartMap.draw();
  return true;
}
