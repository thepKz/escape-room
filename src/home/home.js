import { mountSafety, dockSafety } from '../shared/safety.js';
import '../shared/density.js';
import { registerPwa } from '../shared/pwa.js';
import { load, reset } from '../shared/storage.js';

const games = [
  ['Phòng Đèn', 'cover-game2.jpg', 'Tìm đường ra khỏi tháp trước khi nước dâng.', '60–80', 'Vừa'],
  ['Tín Hiệu Cuối', 'cover-game3.jpg', 'Dò sóng để nghe lời nhắn cuối cùng.', '45–70', 'Khó'],
  ['Khung Hình Cuối', 'g4-I01.webp', 'Xếp lại ảnh để tìm cảnh bị cắt.', '45–70', 'Vừa'],
  ['Hải Đồ Đêm Bão', 'g5-cover.webp', 'Lần theo đường tàu đi qua bãi đá.', '45–70', 'Khó'],
];
function progress(number) {
  const key = 'game' + number;
  const saved = load(key + ':state', null);
  const report = load(key + ':progress', null);
  if (report?.total && report.done >= report.total) return 'Đã xong';
  return saved || report?.done ? 'Đang chơi dở' : '';
}
function refresh() {
  const first = progress(1);
  document.querySelector('#first-state').textContent = first;
  document.querySelector('.cta').textContent = first ? 'Chơi tiếp Lam Đảo' : 'Chơi Lam Đảo';
  document.querySelector('#others').innerHTML = games.map(([name, photo, line, minutes, difficulty], index) =>
    `<a class="game" href="game${index + 2}.html">
      <div class="orn-frame ${["orn-oval", "orn-arch", "orn-round"][index % 3]}"><img src="./img/${photo}" loading="lazy" alt=""></div>
      <div><h3>${name}</h3><p>${line}</p><small>${minutes} phút / ${difficulty}</small><span>${progress(index + 2)}</span></div>
    </a>`).join('');
}
document.querySelector('#reset').onclick = () => {
  if (!confirm('Bạn muốn xoá tiến độ cả năm trò chơi?')) return;
  for (let number = 1; number <= 5; number++) {
    reset('game' + number + ':progress');
    reset('game' + number + ':state');
  }
  refresh();
};
registerPwa();
refresh();
addEventListener('pageshow', refresh);
addEventListener('storage', refresh);
mountSafety();
dockSafety(document.querySelector('.mast'));
