import * as geo from './geo.js';
import { asset } from '../shared/assets.js';
import { chartMarks, markNames, sightOffset } from './map.js';

export const tools = {
  ruler:['Đo hướng','R'], dividers:['Đo khoảng cách','D'], compass:['Đổi hướng','C'],
  tide:['Xem mực nước','T'], clock:['So giờ','H'], sight:['Ngắm phao','K'],
  plot:['Vẽ đường','P'], fix:['Nối hai tia','F'], route:['Đo tới đá','G'],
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

const photos = {
  ruler:'img/g5-tool-ruler.webp', dividers:'img/g5-tool-dividers.webp', compass:'img/g5-tool-compass.webp',
  sight:'img/g5-tool-sight.webp', clock:'img/g5-tool-clock.webp', tide:'img/g5-tool-tidetable.webp',
};
const glyphs = {
  fix:'M2 3l20 18M22 3 2 21M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0',
  plot:'M3 19 7 9l8 5 5-11m-7 2 7-2 1 7',
  route:'M2 18 9 5l12 8M9 5v14m-3-3 3 3 3-3',
};
const symbol = id => photos[id] ? `<img src="${asset(photos[id])}" alt="" decoding="async" draggable="false">`
  : `<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="${glyphs[id]}"/></svg>`;

export function toolbar(current) {
  return `<label><select aria-label="Dụng cụ" id="picker14">${Object.entries(tools).map(([id,[label]]) =>
    `<option value="${id}" ${id===current?'selected':''}>${label}</option>`).join('')}</select></label>`;
}

export function guidance(state,data) {
  const {tool,level} = state;
  const text = {
    ruler:'Chạm hai mốc trên hải đồ. Kéo đầu đo để chỉnh.', dividers:'Chạm hai điểm rồi kéo đầu đo để chỉnh.',
    compass:'Hướng thật = la bàn + lệch tàu + 2° Đông. Nội suy rồi làm tròn lệch.',
    tide:'Triều 1–2–3–3–2–1. Nội suy giữa hai mốc :20.',
    clock:'Đổi giờ giữa mặt đỏ và tháp. Nhập hai giờ để tính khoảng cách thời gian.',
    sight:'Kéo tàu màu vàng hoặc đặt theo hướng thật từ T. Hai đốm trùng khi cùng phương vị.',
    plot:'Quãng đường = nút × phút × 30,87. Nối tiếp từ điểm vừa đặt hoặc chạm mốc mới.',
    fix:'Bậc Tây: 3–1–2. Phao: chớp đơn. Kho: sáng liên tục. Chạm lần lượt hai mốc A và B. Nhập hai hướng thật từ tàu đến mốc.',
    route:'Chạm một răng đá trên hải đồ rồi đo khoảng cách tới đoạn tàu.',
  };
  let table='';
  if (tool==='compass') table=list(data.deviation_card.map(([direction,delta])=>[`${direction}°`,signed(delta)]));
  if (tool==='tide') table=list(data.tide.marks.map(([stamp,value])=>[stamp,fixed(value)]))+([7,11].includes(level.n)?depthTable(data):'');
  if (tool==='sight' && level.n===6) table=`<p>Mặt cắt 285°: cách tháp / sâu (m)</p>${list(data.charts[0].profiles[285].rows)}`;
  return `<h3>${tools[tool].join(' / ')}</h3><p>${text[tool]}</p>${table}`;
}

export function instrument(state,data) {
  const {tool, settings, level} = state;
  let controls;
  switch (tool) {
    case 'ruler': case 'dividers':
      controls = tool==='ruler'?`<div class="row">${button('left','−1°')}${button('right','+1°')}${button('reverse','Đảo chiều')}</div>`:'';
      if (level.n >= 4) {
        const names = [['','Chọn điểm'], ...Object.keys(state.marks).map(id => [id,`${id}: ${markNames[id] ?? 'Đá'}`])];
        controls = `<div class="row">${['Từ mốc','Đến mốc'].map((label,index) => {
          const selected = Object.keys(state.marks).find(id => state.marks[id] === state.pair[index]);
          return menu(`point${index}`,label,names,selected);
        }).join('')}</div>${controls}`;
      }
      break;
    case 'compass':
      controls = `<div class="row">${input('compass','La bàn (°)',settings.compass)}${button('minus','−1°')}${button('plus','+1°')}</div>`;
      break;
    case 'tide':
      controls = `<div class="row">${input('minute','Giờ tháp',settings.minute,'placeholder="HH:MM"')}${input('surge','Dâng (m)',settings.surge)}</div>
        <label>18:20 đến 00:20<input type="range" min="0" max="360" step="1" data-control="tideSlider" value="${geo.spanSec('18:20',settings.minute)/60}"></label>`;
      break;
    case 'clock':
      controls = `<div class="row">${input('time','Giờ đọc',settings.time,'placeholder="HH:MM:SS"')}${menu('face','Mặt đồng hồ',[['red','Đỏ'],['tower','Tháp']],settings.face)}</div>
        <div class="row">${input('start','Từ',settings.start,'placeholder="HH:MM"')}${input('end','Đến',settings.end,'placeholder="HH:MM:SS"')}</div>
        <label>Giờ đang đọc<input type="range" data-control="clockSlider" min="0" max="3600" value="${geo.spanSec('23:20',settings.time)}"></label>`;
      break;
    case 'sight':
      controls = `<div class="row">${input('heading','Hướng (°)',settings.heading)}${input('range','Tầm (m)',settings.range)}${button('sail','Đặt tàu')}</div>
        <div class="row">${button('buoy',`Đổi sang ${state.old?'B1':'B0'}`)}${button('nearer','Gần 10 m')}${button('farther','Xa 10 m')}${level.n===6?button('locate','Ghim vị trí'):''}</div>`;
      break;
    case 'plot':
      controls = `<div class="row"><strong>Từ ${settings.origin==='last'?'điểm vừa đặt':settings.origin}</strong>${input('heading','Hướng thật (°)',settings.heading)}</div>
        <div class="row">${input('speed','Nút',settings.speed)}${input('minutes','Phút',settings.minutes)}${button('leg','Đi tiếp')}</div>
        <div class="row">${button('clearLeg','Xoá nét')}${state.pin && level.n===9 ? button('skiff','Đo từ Bậc Tây'):''}</div>`;
      break;
    case 'fix':
      controls = `<div class="row">${['A','B'].map(letter=>input('angle'+letter,`${letter} / ${settings['mark'+letter]} (°)`,settings['angle'+letter])).join('')}</div>
        ${button('intersection','Dựng giao điểm')}`;
      break;
    case 'route': {
      const names = chartMarks.filter(id=>state.marks[id]);
      const segments = names.slice(1).map((end,index)=>[String(index),`${names[index]} đến ${end}`]);
      controls = segments.length ? `<div class="row">${menu('segment','Đoạn tàu',segments,settings.segment)}${button('closest',`Đo tới ${settings.rock}`)}</div>` : '<p>Chưa đủ hai điểm tàu đã xác nhận.</p>';
      break;
    }
  }
  return `${controls ? `<details id="adjust"><summary>${symbol(tool)}Chỉnh</summary>${controls}</details>` : ''}<output id="reading" aria-live="polite">${reading(state,data)}</output>`;
}

export function reading(state,data) {
  const {tool,pair,settings,course,ship,pin} = state;
  if (state.error) return esc(state.error);
  switch (tool) {
    case 'ruler': case 'dividers':
      if (pair.length!==2) return pair.length?'Chọn điểm đến.':'Chạm hai mốc.';
      if (state.level.n === 1) return `${Math.round(course)}° / ${Math.round(geo.distance(...pair))} m`;
      return `${course.toFixed(1)}° / ${geo.distance(...pair).toFixed(1)} m`;
    case 'compass': {
      const degrees = number(settings.compass);
      if (!String(settings.compass).trim() || !(degrees>=0 && degrees<=360)) return 'Nhập hướng từ 0 đến 360°.';
      const converted = geo.c2t(degrees,data.deviation_card,data.constants.variation_deg_E);
      return `La bàn ${degrees}° / Thật ${converted}°`;
    }
    case 'clock': {
      if (![settings.time,settings.start,settings.end].every(validTime)) return 'Nhập giờ HH:MM hoặc HH:MM:SS.';
      const red = settings.face==='red';
      const other = geo.fmtTime(geo.parseTime(settings.time)+(red?-1:1)*data.constants.red_ahead_s);
      const gap = geo.spanSec(settings.start,settings.end);
      return `${red?'Tháp':'Đỏ'} ${other} / ${gap} s`;
    }
    case 'tide': {
      if (!validTime(settings.minute) || geo.spanSec('18:20',settings.minute)>21600 || !Number.isFinite(number(settings.surge))) return 'Kiểm tra giờ và số đo nước dâng.';
      const tide = geo.tideAt(data.tide,settings.minute);
      return `Bảng ${fixed(tide)} m / Nước thực ${fixed(tide+number(settings.surge))} m`;
    }
    case 'sight': {
      const angle = sightOffset(state);
      const offset = Math.max(-44,Math.min(44,angle*4));
      return `<span class="scope" style="--offset:${offset}%"><i></i><i></i></span>Lệch ${fixed(angle)}° / ${format(ship)}`;
    }
    case 'fix': case 'plot': {
      if (!pin) return 'Chưa có vị trí.';
      const origin = state.marks.F47;
      const drift = tool==='fix' && origin ? ` / Trôi ${geo.distance(pin,origin).toFixed(1)} m` : '';
      if (state.level.n === 7 && state.notes) return esc(state.notes);
      return `${format(pin)}${drift}${state.notes ? ' / '+esc(state.notes) : ''}`;
    }
    case 'route': return state.closest?`Cách ${geo.distance(...state.closest).toFixed(1)} m`:'Chọn đoạn và răng đá.';
  }
}

export function execute(action,state,chartMap) {
  const {settings,marks,pair} = state;
  const read = key => number(settings[key]);
  const within = (key,max) => String(settings[key]).trim() && read(key)>=0 && read(key)<=max;
  const invalid = (label,max) => {state.error=`${label}: nhập số từ 0 đến ${max} nhé.`; return true;};
  switch (action) {
    case 'left': case 'right': case 'reverse': {
      if (pair.length!==2) {state.error='Chạm hai điểm rồi xoay nhé.';break;}
      const delta = action==='reverse'?180:action==='left'?-1:1;
      state.course=(state.course+360+delta)%360;
      if (action==='reverse') pair.reverse();
      else pair[1]=geo.project(pair[0],state.course,geo.distance(...pair));
      break;
    }
    case 'minus': case 'plus': settings.compass=(360+Math.round(read('compass'))+(action==='minus'?-1:1))%360; break;
    case 'buoy': state.old=!state.old; break;
    case 'nearer': case 'farther': case 'sail': {
      if (!within('heading',360)) return invalid('Hướng',360);
      if (!within('range',2000)) return invalid('Tầm',2000);
      const adjust = action==='sail'?0:action==='nearer'?-10:10;
      settings.range=Math.max(1,Math.min(2000,read('range')+adjust));
      state.ship=geo.project(marks.T,read('heading'),settings.range); break;
    }
    case 'locate': state.pin=state.ship; break;
    case 'intersection': {
      if (!within('angleA',360)) return invalid('Hướng A',360);
      if (!within('angleB',360)) return invalid('Hướng B',360);
      state.rays=[[marks[settings.markA],read('angleA')],[marks[settings.markB],read('angleB')]];
      const point = settings.markA!==settings.markB && geo.fix2(...state.rays.flat());
      if (!point || state.rays.some(([mark,angle])=>Math.abs(geo.angleDiff(geo.bearing(point,mark),angle))>.1)) {
        state.error='Hai hướng chưa giao nhau phía tàu. Kiểm tra mốc và chiều ngắm.'; break;
      }
      state.pin=point; break;
    }
    case 'clearLeg': state.leg=[]; state.pin=null; settings.origin=state.startMark; state.notes=''; break;
    case 'leg': {
      if (!within('heading',360)) return invalid('Hướng thật',360);
      if (!within('speed',20)) return invalid('Nút',20);
      if (!within('minutes',60)) return invalid('Phút',60);
      if (settings.origin!=='last') state.leg=[marks[settings.origin]];
      const origin = state.leg.at(-1);
      state.pin=geo.dr(origin,read('heading'),read('speed'),read('minutes'));
      state.leg.push(state.pin);
      settings.origin='last';
      state.notes=`${geo.distance(origin,state.pin).toFixed(1)} m`;
      if (state.level.n===7) {
        const gap = geo.distance(state.pin,marks.R5);
        state.notes=`R5: ${gap.toFixed(1)} m / ${Math.round(geo.etaSeconds(state.pin,marks.R5,2))} s ở 2 nút`;
      }
      break;
    }
    case 'skiff': {
      const gap = geo.distance(marks.S,state.pin);
      state.notes=`${geo.bearing(marks.S,state.pin).toFixed(1)}° / ${gap.toFixed(1)} m / ${fixed(geo.speedKn(gap,5))} nút trong 5 phút`; break;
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
