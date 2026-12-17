import { diagram, label, select } from './dom.js';
import { redToTower } from './clocks.js';

const series = (count, draw) => Array.from({length:count}, (_, index) => draw(index)).join('');
const caption = (left, top, value) => `<text x="${left}" y="${top}">${value}</text>`;
const line = (path, ink = false) => `<path class="${ink ? 'ink' : ''}" d="${path}"/>`;
const dot = (left, top, ink = false) => `<circle class="${ink ? 'ink' : ''}" cx="${left}" cy="${top}" r="5"/>`;

function register([target, copy, trace], values) {
  const step = 280 / copy.width;
  const center = column => 20 + (column - .5) * step;
  const mark = (top, positions, notch, ink) => {
    const cut = notch === 'phải' ? 'M300 -14l-9 14 9 14' : 'M20 -14l9 14 -9 14';
    return `<g transform="translate(0 ${top})">${line('M20 -15H300V15H20Z')}${line(cut, ink)}${positions.map(column => dot(center(column), 0, ink)).join('')}</g>`;
  };
  return diagram(320,130,series(copy.width,index => caption(center(index+1),26,index+1)) +
    mark(54,target.holes ?? [target.fixed],target.notch,false) +
    `<g transform="${values.face === 'Lật ngang' ? 'translate(320 0) scale(-1 1)' : ''}">
      ${mark(98,copy.holes ?? [copy.fixed, trace.moving],copy.notch,true)}</g>`);
}

function rays([coast], values) {
  const column = number => 28 + 44 * number;
  return diagram(320,190,series(7, index => line(`M${column(index)} 10V163`) + caption(column(index),182,index)) +
    line('M28 14H292M28 89H292M28 163H292') + caption(13,19,4) + caption(13,94,2) +
    [coast.old,coast.drift].map(([position], index) => {
      const end = index ? values.new : values.old;
      return dot(column(position),89) + caption(column(position),73,index ? 'Mới' : 'Cũ') +
        (end && values.cover !== 'Ngọn cao' ? line(`M28 163L${column(end)} 14`,true) : '');
    }).join('') + (values.cover === 'Ngọn cao' ? '' : dot(28,163)));
}

function flashes([{cycle, pauseAfter}], values) {
  const start = Math.max(0,cycle.indexOf(values.first));
  let left = 21;
  const marks = [...cycle.slice(start), ...cycle.slice(0,start)].map(count => {
    const group = series(count, index => line(`M${left + index * 29} 83v-43h12v43`,true));
    left += count * 29 + (count === pauseAfter ? 56 : 22);
    return group;
  });
  return diagram(320,120,line('M14 83H306') + marks.join(''));
}

function bars(first, second, marks, minimum) {
  const length = 228 / Math.max(minimum,first,second);
  const strip = (value, top, ink) => line(`M18 ${top}h${length * value}v18H18Z`,ink) + caption(280,top+14,value || '…');
  return diagram(320,122,strip(first,22,false) + strip(second,79,true) +
    series(marks + 1,index => line(`M${18 + index * minimum * length / marks} 52v13`)));
}

function track(name, facts, values, shift) {
  const [first, second, third, fourth] = facts;
  if (name === 'burst') {
    const anchors = [values.start, values.second, '', values.last];
    return diagram(320,112,line('M26 58H294') + series(4,index => {
      const left = 48 + index * 75;
      return dot(left,58,true) + caption(left,index % 2 ? 92 : 33,anchors[index] || '…');
    }));
  }
  const positions = name === 'bell' ? [second.time,fourth.time,redToTower(first.time,shift).time,redToTower(third.time,shift).time] :
    name === 'break' ? [redToTower(first.time,shift).time,second.time,values.time,second.time] :
    [first.time,third.time,values.time,third.time];
  const minutes = positions.map(time => time && Number(time.slice(3)) + (time.startsWith('00') ? 60 : 0));
  const low = Math.min(...minutes.filter(Number.isFinite)), high = Math.max(...minutes.filter(Number.isFinite));
  return diagram(320,124,line('M20 47H300M20 79H300',false) + positions.map((time,index) => {
    if (!time || index % 2 && positions[index-1] === time) return '';
    const left = 39 + (minutes[index] - low) * 242 / Math.max(1,high-low);
    return dot(left,index < 2 ? 47 : 79,index >= 2) + caption(left,index < 2 ? 31 : 108,time);
  }).join(''));
}

export function instrument(store, name, draft, tune) {
  const { dossier, points } = store.game;
  const spec = dossier.overlays[name];
  const facts = spec.points.map(id => points.get(id).point.facts);
  const values = {};
  const fields = Object.entries(spec.controls).map(([key, [copy, ...options]]) => {
    values[key] = options.find(value => value === draft[key]);
    return label(copy, select(key, options, values[key], chosen => {
      const value = options.find(option => String(option) === chosen);
      if (key === 'shift') {
        store.send('shift', {value:value ?? 0});
        tune({});
      } else tune({[key]:value ?? null});
    }));
  });
  const render = {
    register, rays, flashes,
    scale: ([bill, rule]) => bars(values.net ?? bill.gross, (values.crew ?? 0) * rule.unit, 5, 100),
    distance: ([chart]) => bars(values.need ?? 0, values.have ?? 0, chart.cells, chart.pace * chart.cells),
    time: () => track(name, facts, values, store.state.shift),
    burst: () => track(name, facts, values, store.state.shift),
  };
  return [render[spec.instrument](facts,values), ...fields];
}
