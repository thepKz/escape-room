import { asset } from '../shared/assets.js';
import { readShadow } from './logic.js';

const xy = ([left, top]) => `${left * 150} ${top * 100}`;
const at = point => `translate(${xy(point)})`;
const line = (start, end) => `<path d="M${xy(start)} L${xy(end)}"/>`;
const dot = point => `<circle cx="${point[0] * 150}" cy="${point[1] * 100}" r="1"/>`;
const shift = (point, transform) => [point[0] + (transform?.dx ?? 0), point[1] + (transform?.dy ?? 0)];

export function rays(level) {
  return Array.from({ length: level.streaks.count }, (_, index) => {
    const radians = (100 + index * level.streaks.spacingDeg) * Math.PI / 180;
    return [level.center[0] + Math.cos(radians) * .2, level.center[1] + Math.sin(radians) * .3];
  });
}

export function shadowReading(shadow) {
  const { ratio, angle } = readShadow(shadow);
  return `${shadow.label}: ${ratio.toFixed(2)} lần chiều cao, góc ${angle.toFixed(1)} độ`;
}

export const filmBase = frame => frame.pinhole ? 'I13' : frame.img;

export function trace(frame, level, state, draft) {
  const { transform, id } = frame;
  const pair = id === 'F10' || id === 'F11';
  const print = level.outline && level.frames.includes(id);
  const dark = id === 'F11';
  const background = print ? 'I02' : frame.base ?? filmBase(frame);
  let layer = '', labels = '';
  if (pair) {
    layer += `<rect width="150" height="100" fill="#291d12" opacity=".23"/>`;
    if (dark) layer += `<g transform="${at(frame.tower)}"><path fill="#211810" d="M-5 3V-2Q0 -5 5 -2V3Z"/><path stroke="#4e453b" stroke-width=".45" d="M-3 3V-2M0 3V-2M3 3V-2"/></g>`;
    else layer += `<g stroke="var(--brass)" stroke-width=".4" fill="none" opacity=".75" transform="${at([.46,.33])}"><path d="M-6 3Q-8 0 -6 -3M6 -3Q8 0 6 3M8 -4Q10 0 8 4"/></g>`;
    layer += `<path fill="#2b241e" d="M48 64Q51 57 55 61L57 71L51 74L46 71Z"/>`;
    layer += `<g stroke="#e3d3b4" stroke-width=".16" opacity=".39">${Array.from({ length: 134 }, (_, index) =>
      `<path d="M${(index * 73 + (dark ? 7 : 1)) % 153} ${(index * index * 19 + (dark ? 12 : 5)) % 101}l-1.1 5"/>`).join('')}</g>`;
  }
  if (frame.window && level.id === 'M3' && state.z >= 3) {
    layer += `<g transform="${at(frame.window)}"><path stroke="#231d18" stroke-width=".9" d="M0 -14V14M-13 0H13"/></g>`;
  }
  if (state.overlay && level.anchors) {
    const base = level.frames[0];
    layer += level.anchors.map(point => `<g transform="${at(point[base])}" stroke="${dark ? 'var(--lamp)' : '#e3ca97'}" stroke-width=".38" fill="none"><path d="M-4 0H4M0 -4V4"/><circle r="2.1"/></g>`).join('');
    if (!dark) layer += level.diffs.map(diff => `<circle transform="${at(diff.at)}" r="${diff.r * 100}" fill="none" stroke="${draft.mark === diff.id ? 'var(--lamp)' : '#dfd0b2'}" stroke-width=".55" stroke-dasharray="${draft.mark === diff.id ? 'none' : '1 1'}"/>`).join('');
  }
  if (print) {
    const { scale, stud, round, sharp } = level.outline;
    layer += `<g stroke="#fff0b9" fill="none" stroke-width=".55">${[scale,stud].map(point => `<path transform="${at(point)}" d="M-4 0H4M0 -4V4"/>`).join('')}
      <path transform="${at(round)}" stroke="#e9d5ac" d="M-4 14Q3 17 9 13Q14 8 8 -7Q1 -13 -7 -9Q-12 -4 -10 7L-5 8Z"/>
      ${id === 'F17' ? `<path transform="${at(sharp)}" fill="#29211a" fill-opacity=".87" d="M-5 14Q3 17 9 13Q14 8 8 -7Q1 -13 -7 -9Q-12 -4 -10 7L-5 8Z"/>` : ''}</g>`;
    labels = `<svg viewBox="0 0 150 100" aria-hidden="true" fill="var(--developed)">
      <text transform="${at(round)}" x="-16">A</text>
      ${id === 'F17' ? `<text transform="${at(sharp)}" x="14">B</text>` : ''}</svg>`;
  }
  if (level.shadows?.[id]) layer += level.shadows[id].map(shadow =>
    `<g stroke="var(--lamp)" stroke-width=".5" fill="var(--lamp)">${line(shadow.start, shadow.end)}${dot(shadow.start)}${dot(shadow.end)}</g>`).join('');
  if (level.streaks && dark) {
    layer += `<g fill="var(--developed)" stroke="var(--developed)" stroke-width=".72">${dot(level.center)}${rays(level).map(point => line(level.center, point) + dot(point)).join('')}</g>`;
  }
  if (frame.pinhole && state.redlight) layer += `<rect width="150" height="100" fill="var(--wine-dark)"/><g fill="var(--flame)">${frame.dust.map(dot).join('')}</g>`;
  return `<div class="g4-registered" style="transform:translate(${(transform?.dx ?? 0)*100}%,${(transform?.dy ?? 0)*100}%)">
    <div class="g4-emulsion"><img draggable="false" alt="" src="${asset(`img/g4-${background}.webp`)}"><svg viewBox="0 0 150 100" aria-hidden="true">${layer}</svg></div>${labels}</div>`;
}

export function probePoints(frame, level, tool) {
  if (!level.frames.includes(frame.id)) return [];
  if (level.shadows && tool === 'shadowRuler') return level.shadows[frame.id].flatMap(shadow => [shadow.start, shadow.end]).map(point => shift(point, frame.transform));
  if (level.streaks) return (tool === 'counter' ? rays(level) : [level.center, ...rays(level)]).map(point => shift(point,frame.transform));
  if (frame.pinhole && tool === 'counter') return [frame.pinhole, ...frame.dust];
  return [];
}

export function inspection(frame, level) {
  if (!level.frames.includes(frame.id)) return [.5,.5];
  if (level.streaks) return [.66,.24];
  if (frame.id === 'F11' && level.id === 'M3') return frame.tower;
  return frame.pinhole ?? frame.glare ?? frame.window ?? [.5,.5];
}
