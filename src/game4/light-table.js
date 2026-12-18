import { asset } from '../shared/assets.js';
import { clockTable } from './shore.js';

function registration(level, values) {
  const range = length => Array.from({ length }, (_,index) => index);
  const shift = [Number(values.dx || 0), Number(values.dy || 0)];
  const rings = level.over.map(([col,row]) => [col + shift[0], row + shift[1]]);
  const marks = points => points.map(([col,row]) => `<circle cx="${col}" cy="${row}" r=".29"/>`).join('');
  const description = `Tâm: ${level.base.join('; ')}. Vòng: ${rings.join('; ')}.`;
  return `<svg viewBox="-1.6 -1.6 17.4 12.4" role="img" aria-label="${description}">
    <defs><pattern id="grain-grid" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M1 0H0V1" fill="none" stroke="var(--ink-dim)" stroke-width=".035"/></pattern></defs>
    <rect width="15" height="10" fill="url(#grain-grid)"/>
    <g font-size=".55" text-anchor="middle" fill="var(--ink)">${range(16).map(col => `<text x="${col}" y="-.65">${col}</text>`).join('')}
    ${range(11).map(row => `<text x="-1" y="${row + .18}">${row}</text>`).join('')}</g>
    <g fill="var(--lamp)" stroke="var(--bg-0)" stroke-width=".16">${marks(level.base)}</g>
    <g fill="none" stroke="var(--cyan)" stroke-width=".094">${marks(rings)}</g></svg>`;
}

const table = rows => `<table>${rows.map((row,index) => {
  const tag = index ? 'td' : 'th';
  return `<tr>${row.map(value => `<${tag}>${value}</${tag}>`).join('')}</tr>`;
}).join('')}</table>`;

export function lightTable(first, reel) {
  const { pairs, stamp, bell } = clockTable(first, reel);
  function reading(level, values) {
    switch (level.kind) {
      case 'sync': return table([['Tháp','Mộc','Bờ'], [bell.time, pairs[0].moc, pairs[0].shore], ['Màn', pairs[1].moc, pairs[1].shore]]);
      case 'teeth': return `B${level.start} / ${level.stamp} bờ / ${level.step} lỗ/khung/${level.cadence} phút<br>Màn +${level.holes[0]} lỗ / Rời +${level.holes[1]} lỗ`;
      case 'seam': return `<div class="g4-seams">${Object.entries(level.pieces).map(([key, edges]) =>
        `<b>${key}<br>${(key === values.reverse ? [...edges].reverse() : edges).join(' : ')}</b>`).join('')}</div>`;
      case 'register': return 'Tâm: gốc / Vòng: bản in';
      case 'track': return `Tâm B${level.edges[0]} / Vòng B${level.edges[1]} / B19 lúc 23:52`;
      case 'expose': {
        const patch = level.patches.find(([seconds]) => seconds === Number(values.seconds));
        return `Nền ${level.fog} / Giữ từ ${level.min} tới ${level.max}<br>Kho ${patch?.[1] ?? '…'} / Tháp ${patch?.[2] ?? '…'}`;
      }
      case 'pulse': return `Từ ${level.split} mm: tách nhóm${table([['Chớp', ...level.gaps.map((gap,index) => index + 1)], ['Tối sau (mm)', ...level.gaps]])}`;
      case 'receipt': return `B14 / Mộc ${pairs[1].moc} / 1′/cạnh${table([['','Cạnh','Mộc','Dấu'], ...Object.entries(level.rows).map(([key,row]) => [key,...row])])}`;
      case 'midnight': return `Bờ ${level.date}/11 ${level.stamp} / Ngâm ${level.rinse} phút<br>${level.frame} ${stamp(level.frame).date} ${stamp(level.frame).time}`;
      case 'audit': return `Im: đỏ ${level.red} / Màn: B14<br>Rời: B${level.edge} / Mộc = đỏ`;
    }
  }
  return (level, values) => {
    const image = level.image === 'I14' ? 'I13' : level.image;
    const photo = `<div class="bench-photo"><img src="${asset(`img/g4-${image}.webp`)}" alt=""></div>`;
    return `<figure class="g4-table">${level.base ? registration(level, values) : photo}<figcaption>${reading(level, values)}</figcaption></figure>`;
  };
}
