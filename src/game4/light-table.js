import { asset } from '../shared/assets.js';
import { clockTable } from './shore.js';

function registration(level, values) {
  const range = length => Array.from({ length }, (_,index) => index);
  const shift = [Number(values.dx || 0), Number(values.dy || 0)];
  const rings = level.over.map(([col,row]) => [col + shift[0], row + shift[1]]);
  const marks = points => points.map(([col,row]) => `<circle cx="${col}" cy="${row}" r=".29"/>`).join('');
  const description = `Chấm: ${level.base.join('; ')}. Vòng: ${rings.join('; ')}.`;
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
      case 'sync': return table([['','Bờ','Mộc','Tháp'], ['Chuông',pairs[0].shore,pairs[0].moc,bell.time], ['Màn',pairs[1].shore,pairs[1].moc,'?']]);
      case 'teeth': return `B${level.start} lúc ${level.stamp} giờ bờ. Cứ ${level.step} lỗ là ${level.cadence} phút.<br>Kéo màn sau ${level.holes[0]} lỗ, đèn rời bậc sau ${level.holes[1]} lỗ.`;
      case 'seam': return `<div class="g4-seams">${Object.entries(level.pieces).map(([key, edges]) =>
        `<b>${key}<br>${(key === values.reverse ? [...edges].reverse() : edges).join(' : ')}</b>`).join('')}</div>`;
      case 'register': return 'Số âm dịch sang trái hoặc lên trên.';
      case 'track': return `Chấm ở B${level.edges[0]}, vòng ở B${level.edges[1]}. B19 lúc 23:52, mỗi phút một ảnh.`;
      case 'expose': {
        const patch = level.patches.find(([seconds]) => seconds === Number(values.seconds));
        return `Nền ${level.fog}. Giữ từ ${level.min} tới ${level.max}.<br>Kho ${patch?.[1] ?? '…'}, tháp ${patch?.[2] ?? '…'}.`;
      }
      case 'pulse': return `Tối từ ${level.split} mm thì sang nhóm mới. Hết bảng quay về đầu.${table([['Chớp', ...level.gaps.map((gap,index) => index + 1)], ['Tối sau (mm)', ...level.gaps]])}`;
      case 'receipt': return `B14 lúc ${pairs[1].moc} giờ Mộc. Mỗi phút một ảnh.${table([['','Ảnh','Mộc','Dấu'], ...Object.entries(level.rows).map(([key,row]) => [key,...row])])}`;
      case 'midnight': return `Bờ ${level.date}.11 lúc ${level.stamp}. Ngâm ${level.rinse} phút.<br>Mộc ${level.frame} ngày ${stamp(level.frame).date} lúc ${stamp(level.frame).time}.`;
      case 'audit': return `Mất tiếng lúc ${level.red} giờ Mộc. Màn khép ở B14, đèn rời bậc ở B${level.edge}.`;
    }
  }
  return (level, values) => {
    const image = level.image === 'I14' ? 'I13' : level.image;
    const photo = `<div class="bench-photo"><img src="${asset(`img/g4-${image}.webp`)}" alt=""></div>`;
    return `<figure class="g4-table">${level.base ? registration(level, values) : photo}<figcaption>${reading(level, values)}</figcaption></figure>`;
  };
}
