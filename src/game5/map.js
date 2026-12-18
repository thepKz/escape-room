import { bearing, distance, project, offsetDeg } from './geo.js';

export const chartMarks = ['F40','F43','F47','F54','M','V'];
export const markNames = { T:'Tháp Cát Lam', S:'Bậc Tây', B0:'Phao cũ', B1:'Phao trôi', MN:'Mũi Đá Nam', M:'Gặp thuyền', V:'Vũng Khuất',
  F40:'Tàu lúc 23:40', F43:'Tàu lúc 23:43', F47:'Tàu lúc 23:47', F54:'Tàu lúc 23:54' };
const landmarks = { 1:['S','T'], 4:['T','B1'], 6:['T','B1'], 7:['F40'], 8:['S','B1'], 9:['S','F54'], 10:['M'] };
const clamp = (value,low,high) => Math.max(low,Math.min(high,value));
const cross = (left,top,size) => `M${left-size} ${top}h${2*size}M${left} ${top-size}v${size*2}`;
const positions = { T:[10,-11],S:[10,17],B0:[9,-10],B1:[8,18],M:[-12,21],V:[10,-12] };

export function visibleMarks(chart, count) {
  const {T,S,B0,B1,MN} = chart.points;
  return {T,S,B0,B1,MN,...Object.fromEntries(chart.hazards.teeth.map(tooth=>[tooth.id,tooth.p])),
    ...Object.fromEntries(chartMarks.slice(0,count).map(id=>[id,chart.fixes[id]]))};
}

function rose(left,top,radius,angle) {
  const ticks = Array.from({length:72},(_,index) => {
    const major = index%9 === 0;
    return `<path transform="rotate(${index*5})" d="M0 ${-radius}v${major?10:index%3?3:6}"/>`;
  }).join('');
  return `<g transform="translate(${left} ${top})" class="rose"><circle r="${radius}"/><circle r="${radius-14}" transform="rotate(2)" stroke-dasharray="1 3"/>${ticks}
    <path d="${cross(0,0,radius-8)}"/><path class="course" d="M0 ${radius}V${-radius}l-4 9h8l-4 -9" transform="rotate(${angle})"/>
    <text y="${-radius-6}" text-anchor="middle">B</text><text x="${radius+4}" y="4">Đ</text></g>`;
}

export function createMap(svg,chart,state,changed) {
  let center, span, size, scale;
  const screen = ([east,north]) => [size.width/2+(east-center[0])*scale,size.height/2-(north-center[1])*scale];
  const world = ([left,top]) => [center[0]+(left-size.width/2)/scale,center[1]-(top-size.height/2)/scale];
  const local = event => [event.clientX-size.left,event.clientY-size.top];
  const line = (start,end,style) => `<path class="${style}" d="M${screen(start)} L${screen(end)}"/>`;
  const path = (points,style) => `<polyline points="${points.map(screen).join(' ')}" class="${style}"/>`;
  const wide = (origin,heading,style) => line(project(origin,heading,2200),project(origin,heading+180,2200),style);
  const point = (coords,style) => `<circle transform="translate(${screen(coords)})" r="6" class="${style}"/>`;

  function home() {
    const [east,north,width] = state.level.view;
    center = [east,north]; span = width;
    draw();
  }

  function zoom(factor,focus = [size.width/2,size.height/2],destination = focus) {
    const keep = world(focus);
    span = clamp(span*factor,180,3000);
    const nextScale = Math.min(size.width,size.height)/span;
    center = [keep[0]-(destination[0]-size.width/2)/nextScale,keep[1]+(destination[1]-size.height/2)/nextScale];
    draw();
  }

  function pan(horizontal,vertical) {
    center = [center[0]+horizontal*span/6,center[1]+vertical*span/6];
    draw();
  }

  function grid() {
    const lines = [];
    const [west,north] = world([0,0]);
    const [east,south] = world([size.width,size.height]);
    const spacing = chart.scale_m_per_cell;
    const interval = scale*spacing < 40 ? 1000 : scale*spacing < 140 ? 500 : 200;
    for(let tick=Math.ceil(west/spacing)*spacing;tick<=east;tick+=spacing) {
      lines.push(line([tick,north],[tick,south],tick===0?'axis':'gridline'));
      if(tick%interval===0) lines.push(`<text x="${screen([tick,0])[0]+3}" y="15">${tick}</text>`);
    }
    for(let tick=Math.ceil(south/spacing)*spacing;tick<=north;tick+=spacing) {
      lines.push(line([west,tick],[east,tick],tick===0?'axis':'gridline'));
      if(tick%interval===0) lines.push(`<text x="5" y="${screen([0,tick])[1]-4}">${tick}</text>`);
    }
    return `<g class="grid">${lines.join('')}</g>`;
  }

  function coast() {
    const coastLine = [[-162,90],[-120,120],[-113,112],[-55,175],[53,190],[94,166],[139,122],[130,53],[173,28],[136,-74],[141,-90],[98,-171],[97,-211],[54,-231],[-53,-435],[-90,-516],[-165,-547],[-208,-628],[-353,-662],[-420,-700],[-374,-639],[-275,-579],[-225,-545],[-231,-525],[-140,-434],[-121,-380],[-113,-295],[-56,-174],[-90,-70],[-87,-15],[-119,55],[-162,90]];
    const contours = [1.14,1.34,1.65].map(factor => path(coastLine.map(([east,north])=>[east*factor,north*factor]),'contour')).join('');
    return `${contours}${path(coastLine,'island')}<text class="island-name" transform="translate(${screen([30,68])}) rotate(-18)" text-anchor="middle">LAM ĐẢO</text>`;
  }

  function marks() {
    const labels = Object.entries(state.marks).map(([id,coords]) => {
      const [left,top] = screen(coords);
      const rock = id.startsWith('R');
      if (state.level.n !== 4 && scale<.38 && (rock && id!=='R1' && id!=='R5' || id==='B0')) return '';
      const [offset,dy] = positions[id] ?? (rock ? [-12,4] : [10,-11]);
      const name = id === 'T' ? 'Tháp' : markNames[id];
      const label = landmarks[state.level.n]?.includes(id) ? `${id}: ${name}` : id;
      const room = label.length * 8 + 12;
      const dx = left + room > size.width ? -Math.abs(offset) : left < room ? Math.abs(offset) : offset;
      const baseline = id === 'B1' && label !== id ? 37 : dy;
      const focus = state.teach && state.tool === 'ruler' && id === (state.pair.length ? 'T' : 'S');
      const icon = rock ? '<path class="rock" d="M-5 0L0 -6L5 0L0 6Z"/>' : `<circle r="5" class="${chartMarks.includes(id)?'ship':'beacon'}"/>`;
      return `<g transform="translate(${left} ${top})" data-mark="${id}"><title>${markNames[id] ?? id}</title>${focus ? '<circle class="aim14" r="21"/>' : ''}${icon}<text x="${dx}" y="${baseline}" text-anchor="${dx<0?'end':'start'}">${label}</text></g>`;
    });
    return `<g class="markers">${labels.join('')}</g>`;
  }

  function drawings() {
    const {T: tower, B0: old, B1: moved, S: step} = chart.points;
    const {tool, pair, pin, course, ship, rays, level} = state;
    const track = chartMarks.map(id=>state.marks[id]).filter(Boolean);
    const lines = [];
    if (level.n>=4 || tool==='sight') {
      lines.push(line(tower,project(tower,bearing(tower,old),1700),'old-line'));
      lines.push(line(tower,project(tower,bearing(tower,moved),1700),'transit'));
    }
    if (track.length>1) lines.push(path(track,'track'));
    if (state.marks.M) lines.push(line(step,state.marks.M,'skiff'));
    if (tool==='sight') {
      const buoy = state.old ? old : moved;
      lines.push(line(ship,tower,'sight'),line(ship,buoy,'sight'),point(ship,'pencil'));
    }
    if (tool==='fix') for (const [mark,angle] of rays) lines.push(wide(mark,angle,'sight'));
    if (['ruler','dividers'].includes(tool) && pair.length) {
      lines.push(point(pair[0],'handle'));
      if (pair[1]) {
        if (tool==='ruler') {
          lines.push(wide(pair[0],course,'parallel'));
          const anchor = project(pair[0],course+90,16/scale);
          lines.push(wide(anchor,course,'parallel'),line(pair[0],anchor,'parallel'));
        } else lines.push(`<circle class="range" transform="translate(${screen(pair[0])})" r="${distance(...pair)*scale}"/>`);
        lines.push(line(...pair,'measured'),point(pair[1],'handle'));
        const [left, top] = screen(pair[1]);
        const value = `${Math.round(course)}° / ${Math.round(distance(...pair))} m`;
        lines.push(`<text class="result14" x="${clamp(left,65,size.width-65)}" y="${clamp(top-32,20,size.height-10)}" text-anchor="middle">${value}</text>`);
      }
    }
    if (tool==='route' && state.closest) lines.push(line(...state.closest,'measured'));
    if (tool==='plot' && state.leg.length>1) lines.push(path(state.leg,'measured'));
    if (pin) lines.push(point(pin,'pencil'));
    if (state.blink) lines.push(point(state.blink,'pulse'));
    return lines.join('');
  }

  function draw() {
    size = svg.getBoundingClientRect();
    if (!size.width || !size.height || !center) return;
    scale = Math.min(size.width,size.height)/span;
    center[0] = clamp(center[0],-1300,380);
    center[1] = clamp(center[1],-1300,580);
    const radius = size.width < 520 ? 32 : 58;
    const unit = span > 1350 ? 250 : span < 350 ? 50 : 100;
    svg.setAttribute('viewBox',`0 0 ${size.width} ${size.height}`);
    svg.innerHTML = `${coast()}${grid()}${drawings()}${marks()}
      ${rose(size.width-radius-30,size.height-radius-30,radius,state.course)}
      <g class="scale" transform="translate(22 ${size.height-23})"><path d="M0 -7V0h${unit*scale}v-7"/><text y="-12">${unit} m</text></g>`;
  }

  function place(coords,handle = -1) {
    const key = nearestMark(state.marks, coords, scale, handle >= 0 ? 28 : 22);
    const nearest = state.marks[key];
    const target = nearest ?? coords.map(Math.round);
    if (key && ['plot','fix','route'].includes(state.tool)) {
      if (state.tool==='plot') state.settings.origin=key;
      if (state.tool==='fix') {
        state.settings[state.nextLight]=key;
        state.nextLight=state.nextLight==='markA'?'markB':'markA';
        state.rays=[];
      }
      if (state.tool==='route' && key.startsWith('R')) {
        state.settings.rock=key;
        state.closest=null;
      }
      draw();
      return key;
    }
    if (state.tool==='sight') state.ship = target;
    else if (state.tool==='ruler' || state.tool==='dividers') {
      if (handle<0) {
        if (state.pair.length>=2) state.pair=[];
        state.pair.push(target);
      } else state.pair[handle]=target;
      if (state.pair.length===2) state.course=bearing(...state.pair);
    } else state.pin = target;
    draw();
  }

  const pointers = new Map();
  const spread = () => distance(...pointers.values());
  const midpoint = () => {
    const [first,second] = pointers.values();
    return first.map((value,index) => (value + second[index])/2);
  };
  let down, handle, dragging;
  svg.addEventListener('pointerdown',event => {
    if (event.button!==0 || pointers.size >= 2) return;
    size = svg.getBoundingClientRect();
    svg.setPointerCapture(event.pointerId);
    const coords = local(event);
    pointers.set(event.pointerId,coords);
    down = coords; dragging = false;
    handle = -1;
    if (['ruler','dividers'].includes(state.tool)) {
      let nearest = 22;
      state.pair.forEach((mark,index) => {
        const gap = distance(screen(mark),coords);
        if (gap < nearest) { nearest = gap; handle = index; }
      });
    }
    if (state.tool==='sight' && distance(screen(state.ship),coords)<22) handle = 0;
    if (pointers.size===2) { handle=-1; dragging=true; }
  });
  svg.addEventListener('pointermove',event => {
    if (!pointers.has(event.pointerId)) return;
    const next=local(event);
    if (pointers.size===2) {
      const lastSpread=spread(), focus=midpoint();
      pointers.set(event.pointerId,next);
      const current=spread();
      if (current && lastSpread) zoom(lastSpread/current,focus,midpoint());
      return;
    }
    pointers.set(event.pointerId,next);
    if (!down || !dragging && distance(next,down)<7) return;
    dragging=true;
    if (handle>=0) { place(world(next),handle); changed(false); }
    else { center[0]-=(next[0]-down[0])/scale; center[1]+=(next[1]-down[1])/scale; draw(); }
    down=next;
  });
  function finish(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (pointers.size) { down=pointers.values().next().value; dragging=true; handle=-1; return; }
    if (event.type==='pointerup' && down && (!dragging || handle>=0)) {
      const mark = place(world(local(event)), dragging ? handle : -1);
      changed(true,mark);
    }
    down=null;
  }
  svg.addEventListener('pointerup',finish);
  svg.addEventListener('pointercancel',finish);
  svg.addEventListener('lostpointercapture',finish);
  svg.addEventListener('wheel',event => {
    event.preventDefault(); size=svg.getBoundingClientRect(); zoom(event.deltaY>0?1.2:1/1.2,local(event));
  },{passive:false});
  const observer = new ResizeObserver(draw);
  observer.observe(svg);
  return {draw,home,zoom,pan,place,destroy:() => observer.disconnect()};
}

export function nearestMark(marks,coords,scale,limit = 14) {
  let best;
  for (const [id,mark] of Object.entries(marks)) {
    const delta = distance(mark,coords)*scale;
    if (delta < limit) { best=id; limit=delta; }
  }
  return best;
}

export function sightOffset(state) {
  return offsetDeg(state.ship,state.marks.T,state.marks[state.old?'B0':'B1']);
}
