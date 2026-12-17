import { registerPwa } from '../shared/pwa.js';
registerPwa();
import { load, reset } from '../shared/storage.js';

const GAMES = [
  { id: 'game1', href: 'game1.html', no: '01', title: 'Hồ Sơ Lam Đảo', kind: 'Bàn điều tra', time: '60–90 phút',
    text: 'Mười bốn tài liệu trên bàn. Đèn UV, chồng giấy, sợi chỉ. Bác từng lời khai bằng bằng chứng.' },
  { id: 'game2', href: 'game2.html', no: '02', title: 'Phòng Đèn', kind: 'Thoát phòng', time: '60–80 phút',
    text: 'Bốn tầng trong hải đăng, nước đang dâng. Tìm đồ, ghép vật, tái hiện lại đêm đèn tắt.' },
  { id: 'game3', href: 'game3.html', no: '03', title: 'Tín Hiệu Cuối', kind: 'Giải mã', time: '45–70 phút',
    text: 'Đài vô tuyến vẫn còn ghi. Vặn tần số, giải Morse, nghe lại điều chưa ai nghe.' },
];
const root = document.getElementById('games');
for (const g of GAMES) {
  const st = load(g.id + ':progress', { done: 0, total: 0 });
  const pct = st.total ? Math.round((st.done / st.total) * 100) : 0;
  const a = document.createElement('a');
  a.className = 'game'; a.href = g.href;
  a.innerHTML = `<img src="./img/cover-${g.id}.jpg" alt="" loading="lazy">
    <div class="body"><span class="no">${g.no} · ${g.kind}</span><h2>${g.title}</h2><p>${g.text}</p>
    <div class="meta"><span>${g.time}</span><div class="bar" role="progressbar" aria-label="Tiến độ ${g.title}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><span>${pct ? pct + '%' : 'Chưa chơi'}</span></div></div>`;
  root.appendChild(a);
}
document.getElementById('reset').addEventListener('click', () => {
  if (!confirm('Xoá toàn bộ tiến độ của cả ba trò chơi?')) return;
  for (const g of GAMES) { reset(g.id + ':progress'); reset(g.id + ':state'); }
  location.reload();
});
