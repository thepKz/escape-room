import { icons } from '../shared/icons.js';
import { gameNames, linkCount } from '../shared/crossref.js';

const covers = ['cover-game1.jpg', 'cover-game2.jpg', 'cover-game3.jpg', 'g4-I24.webp', 'g5-cover.webp'];
const units = ['mục', 'chốt', 'trạm', 'màn', 'màn'];
const glyph = path => `<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
const arrow = glyph('M4 12h16m-6-6 6 6-6 6');
const lock = glyph('M6 10h12v10H6z M8 10V7a4 4 0 0 1 8 0v3 M12 14v2');
export const moon = glyph('M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z');
export const back = `<a class="back" href="#bang">${icons.back} Hồ sơ chung</a>`;
export const title = text => `<h1 tabindex="-1">${text}</h1>`;
export const pad = number => String(number).padStart(2, '0');

function gameStrip(games) {
  return `<nav class="games" aria-label="Tiến độ năm trò chơi">${games.map(({ game, name, done, total, finished }, index) => `
    <a class="game" href="./game${game}.html">
      <img src="./img/${covers[index]}" alt="">
      <span class="serial" aria-hidden="true">${pad(game)}</span>
      <span class="game-name">${name}</span>
      <span class="progress">${finished ? icons.check : ''}${done}/${total} ${units[index]}${done === total && !finished ? ' · Chưa khép' : ''}</span>
      <span class="jump">${arrow}</span>
      <span class="track"><span style="width:${100 * done / total}%"></span></span>
    </a>`).join('')}</nav>`;
}

export function reference(end) {
  const place = end.id === 'seal' ? 'đoạn riêng' : end.id;
  return `<a href="./game${end.game}.html">${gameNames[end.game - 1]} · ${place}</a>`;
}

function threads(links) {
  if (!links.length) return `<div class="empty">
    <svg aria-hidden="true" viewBox="0 0 150 100" fill="none" stroke="currentColor">
      <path stroke-dasharray="4 4" d="M20 77 76 28l49 35"/>
      ${[[20, 77], [76, 28], [125, 63]].map(([left, top]) => `<circle cx="${left}" cy="${top}" r="9"/><circle cx="${left}" cy="${top}" r="3" fill="currentColor"/>`).join('')}
    </svg>
    <div><h3>Chưa có mối nối</h3>
    <p>Tìm cùng một dấu vết trong hai trò chơi. Khi có đủ hai đầu, hồ sơ sẽ tự nối chúng ở đây.</p></div>
  </div>`;
  return links.map(link => `<details class="thread">
      <summary>${icons.thread}<span>${link.title}</span>${icons.back}</summary>
      <div class="pair">${reference(link.from)} ${arrow} ${reference(link.to)}</div>
      <p>${link.opens}</p>
    </details>`).join('');
}

function drawer({ id, title: name, solved, open, missing, threshold }) {
  const state = solved ? 'Đã giải' : open ? 'Sẵn sàng' : `${threshold} mối nối${id === 'C' ? ' và đủ năm trò' : ''}`;
  const label = `<span class="letter">${id}</span><span>${name}<small>${state}</small></span>`;
  if (open) return `<a class="drawer ready" href="#${id}">${label}${solved ? icons.check : arrow}</a>`;
  return `<details><summary class="drawer" aria-label="${name}, đang khoá. Xem điều kiện">${label}${lock}</summary>
    <ul class="missing">${missing.map(line => `<li>${line}</li>`).join('')}</ul></details>`;
}

export function boardView({ games, links }, status, session) {
  const complete = status.every(stage => stage.solved);
  return `<div class="intro">${title('Hồ sơ chung')}
      <p>Lam Đảo, đêm 14 tháng 11 năm 1999</p>
    </div>
    ${gameStrip(games)}
    <div class="investigation">
      <section class="connect">
        <h2>Mối nối <span>${links.length} / ${linkCount}</span></h2>
        ${threads(links)}
      </section>
      <section class="drawers">
        <h2>Ba ngăn bí mật <span>${status.filter(stage => stage.solved).length} / ${status.length}</span></h2>
        ${status.map(drawer).join('')}
        ${complete ? `<a class="action" href="${session.ending ? '#bao-cao' : '#ket'}">${session.ending ? 'Báo cáo cuối' : 'Đọc đoạn kết'} ${arrow}</a>` : ''}
      </section>
    </div>`;
}
