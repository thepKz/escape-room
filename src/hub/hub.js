import { load, reset } from '../shared/storage.js';

const GAMES = [
  { id: 'game1', href: 'game1.html', kind: 'Bàn điều tra', title: 'Hồ Sơ Lam Đảo', time: '60–90 phút',
    text: 'Mười bốn tài liệu trên bàn. Kính lúp, đèn UV, sợi chỉ. Tìm ra ai nói dối.' },
  { id: 'game2', href: 'game2.html', kind: 'Thoát phòng', title: 'Phòng Đèn', time: '60–80 phút',
    text: 'Bốn căn phòng trong hải đăng, bão đang dâng. Tìm đồ, ghép vật, mở khoá.' },
  { id: 'game3', href: 'game3.html', kind: 'Giải mã', title: 'Tín Hiệu Cuối', time: '45–70 phút',
    text: 'Đài vô tuyến vẫn còn phát. Vặn tần số, giải Morse, nghe lại đêm đó.' },
];

const cards = document.getElementById('cards');
for (const g of GAMES) {
  const st = load(g.id + ':progress', { done: 0, total: 1 });
  const pct = Math.round((st.done / Math.max(1, st.total)) * 100);
  const a = document.createElement('a');
  a.className = 'card';
  a.href = g.href;
  a.innerHTML = `
    <div class="art" style="background-image:url(./assets/cover-${g.id}.jpg)"></div>
    <div class="body">
      <span class="kind">${g.kind}</span>
      <h2>${g.title}</h2>
      <p>${g.text}</p>
      <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
      <div class="meta"><span>${g.time}</span><span>${pct ? pct + '%' : 'Chưa chơi'}</span></div>
    </div>`;
  cards.appendChild(a);
}

document.getElementById('reset').addEventListener('click', () => {
  if (!confirm('Xoá toàn bộ tiến độ của cả ba trò chơi?')) return;
  for (const g of GAMES) { reset(g.id + ':progress'); reset(g.id + ':state'); }
  location.reload();
});
