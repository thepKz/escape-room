import { icons } from '../shared/icons.js';
import { gameNames, linkCount } from '../shared/crossref.js';
import { information } from './reader.js';

const covers = ['cover-game1.jpg', 'cover-game2.jpg', 'cover-game3.jpg', 'g4-I24.webp', 'g5-cover.webp'];
const units = ['mục', 'chốt', 'trạm', 'màn', 'màn'];
const glyph = path => `<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
const arrow = glyph('M4 12h16m-6-6 6 6-6 6');
const lock = glyph('M6 10h12v10H6z M8 10V7a4 4 0 0 1 8 0v3 M12 14v2');
export const drawerIcons = {
  A: glyph('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2'),
  B: glyph('M11 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0M10 11l10 10 3-3m-7-1 3-3'),
  C: glyph('M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0Z'),
};
export const moon = glyph('M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z');
export const back = `<a class="back" href="#bang">${icons.back} Hồ sơ chung</a>`;
export const title = text => `<h1 tabindex="-1">${text}</h1>`;
export const pad = number => String(number).padStart(2, '0');

function gameStrip(games) {
  return `<nav class="games" aria-label="Tiến độ năm trò chơi">${games.map(({ game, name, done, total, finished }, index) => `
    <a class="game" href="./game${game}.html" aria-label="${name}, ${done}/${total} ${units[index]}${finished ? ', đã khép' : ', chưa khép'}">
      <img src="./img/${covers[index]}" alt="">
      <span class="serial" aria-hidden="true">${pad(game)}</span>
      <span class="game-name">${name}</span>
      <span class="progress">${finished ? icons.check : ''}${done}/${total}${done === total && !finished ? lock : ''}</span>
      <span class="jump">${arrow}</span>
      <span class="track"><span style="width:${100 * done / total}%"></span></span>
    </a>`).join('')}</nav>`;
}

export function reference(end) {
  const place = end.id === 'seal' ? 'đoạn riêng' : end.id;
  const extra = [null, [/^B/, 'Hồ Sơ Bậc Tây'], [/^W/, 'Hầm nước'], [/^T1[0-5]$/, 'Băng thứ hai'],
    [/^C/, 'Cuộn thứ hai'], [/^H/, 'Hải đồ thứ hai']][end.game];
  const title = extra[0].test(end.id) ? extra[1] : gameNames[end.game - 1];
  return `<a href="./game${end.game}.html">${title} · ${place}</a>`;
}

function threads(links) {
  const pages = links.map(link => `<h3>${icons.thread}${link.title}</h3>
      <div class="pair">${reference(link.from)} ${arrow} ${reference(link.to)}</div>
      <p>${link.opens}</p>`);
  if (!pages.length) pages.push('<p>Tìm cùng một dấu vết trong hai trò chơi. Khi có đủ hai đầu, hồ sơ sẽ tự nối chúng ở đây.</p>');
  return information(links.length ? 'Đối chiếu mối nối' : 'Cách nối', pages, {
    style: links.length ? 'connections thread' : 'connections',
    shortcuts: links.map(link => ({ title: link.title, icon: icons.thread })),
    face: `${icons.thread}<span><strong>${links.length}</strong> / ${linkCount}</span>${icons.arrow}`,
  });
}

function drawer({ id, title: name, solved, open, missing, threshold }) {
  const state = solved ? 'Đã giải' : open ? 'Sẵn sàng' : `${threshold} mối nối${id === 'C' ? ' và đủ năm trò' : ''}`;
  const label = `<span class="symbol">${drawerIcons[id]}</span>${id}`;
  const description = `Ngăn ${id} · ${name}, ${state}`;
  if (open) return `<a class="drawer ready" href="#${id}" title="${description}" aria-label="${description}">${label}${solved ? icons.check : arrow}</a>`;
  return information(`${description}, đang khoá`, missing.map(line => `<p>${line}</p>`), {
    style: 'drawer', face: `${label}<small>${threshold} mối nối</small>${lock}`,
  });
}

export function boardView({ games, links }, status, session) {
  const complete = status.every(stage => stage.solved);
  return `<div class="intro">${title('Hồ sơ chung')}</div>
    ${gameStrip(games)}
    <div class="investigation">
      <section class="connect">
        <h2>Mối nối</h2>
        ${threads(links)}
      </section>
      <section class="drawers">
        <h2>Ngăn bí mật <span>${status.filter(stage => stage.solved).length} / ${status.length}</span></h2>
        ${status.map(drawer).join('')}
        ${complete ? `<a class="action" href="${session.ending ? '#bao-cao' : '#ket'}">${session.ending ? 'Báo cáo cuối' : 'Đọc đoạn kết'} ${arrow}</a>` : ''}
      </section>
    </div>`;
}
