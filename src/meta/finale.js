import { back, title } from './board.js';
import { information } from './reader.js';
import { shareLines } from './archive.js';
import { bindFile } from './files.js';
import { linkCount } from '../shared/crossref.js';

export function ending(desk, choose) {
  desk.innerHTML = `${back}<div class="letterpress">${title('Người Thứ Bảy')}
    <p>Đảo chỉ có sáu người. Người thứ bảy cầm bút là bạn.</p>
    ${information('Đọc biên bản', [
      '<p>Gió đã thôi giật cánh cửa kho. Trên bàn còn bảy mẩu giấy. Bạn đặt tờ in giờ đỏ lên dòng trao chìa. Hai vết bấm ghim chồng khít.</p>',
      '<p>Cùng một bàn tay, cùng một phút. Đảo vẫn chỉ có sáu người. Không có ai bước từ tàu lên bậc.</p>',
      '<p>Ở cuối biên bản có một chỗ trống. Người thứ bảy được cầm bút là bạn, người đọc lại đêm ấy sau bão.</p>',
    ])}
    <h2>Bạn đặt bản đối chiếu ở đâu?</h2>
    <div class="tools"><button class="action" data-choice="send">Gửi về bến</button><button data-choice="keep">Để bên sổ trực</button></div>
    </div>`;
  for (const button of desk.querySelectorAll('[data-choice]')) button.onclick = () => choose(button.dataset.choice);
}

async function card(lines) {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 720;
  const pen = canvas.getContext('2d');
  const theme = getComputedStyle(document.documentElement);
  const color = name => theme.getPropertyValue(name).trim();
  pen.fillStyle = color('--bg-1');
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.strokeStyle = color('--blue');
  pen.lineWidth = 2;
  pen.strokeRect(38, 38, 1124, 644);
  pen.lineWidth = 1;
  pen.strokeRect(45, 45, 1110, 630);
  pen.textAlign = 'center';
  const baselines = [140, 268, 354, 422, 478, 610];
  lines.forEach((text, index) => {
    pen.fillStyle = color([0, 3].includes(index) ? '--brass' : '--ink');
    pen.font = index === 1 ? '700 90px Lora, serif' : '34px "Be Vietnam Pro", sans-serif';
    pen.fillText(text, 600, baselines[index], 1040);
  });
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error();
  return blob;
}

export function report(desk, board, session) {
  const lines = shareLines(session);
  const message = lines.join('\n');
  const result = session.ending === 'send'
    ? 'Bản đối chiếu được ghim vào bảng tin ở bến. Sáng hôm sau, bên dưới có thêm nét chữ của một người đi biển: “Xin một bản cho chuyến tới.”'
    : 'Bạn gấp bản đối chiếu vào sổ trực. Ca mới nhặt được nó giữa hai trang dính muối. Từ tối ấy, trên mỗi tờ giấy đều ghi rõ tên đồng hồ.';
  desk.innerHTML = `${back}${title('Báo cáo cuối')}
    <div class="bench"><section><h2>${session.ending === 'send' ? 'Đã gửi về bến' : 'Bên sổ trực'}</h2>${information('Báo cáo bổ sung', `<p>${result}</p>`)}
      <dl class="ticks"><dt>Trò chơi</dt><dd>${board.games.filter(game => game.finished).length} / 5</dd>
      <dt>Mối nối</dt><dd>${board.links.length} / ${linkCount}</dd>
      <dt>Ngăn</dt><dd>3 / 3</dd><dt>Gợi ý</dt><dd>${session.hints.length}</dd></dl>
      <a class="back" href="#ket">Đọc lại đoạn kết</a></section>
      <section id="share-text"><img class="seal" src="./img/ui-hai-dang-emblem.jpg" alt="">
      <div class="tools">${information('Thẻ thành tích', '<pre tabindex="0"></pre>', { face: 'Xem thẻ', style: 'preview' })}
      ${navigator.share ? '<button id="share">Chia sẻ văn bản</button>' : ''}<button id="copy">Sao chép</button><button class="action" id="png" disabled>Tải ảnh</button></div>
      <p role="status"></p></section></div>`;
  const status = desk.querySelector('[role=status]');
  const preview = desk.querySelector('#share-text pre');
  preview.textContent = message;
  desk.querySelector('#copy').onclick = async () => {
    try { await navigator.clipboard.writeText(message); status.textContent = 'Đã sao chép.'; }
    catch {
      preview.closest('dialog').showModal();
      preview.focus();
      window.getSelection().selectAllChildren(preview);
      status.textContent = 'Hãy sao chép văn bản.';
    }
  };
  const png = desk.querySelector('#png');
  card(lines).then(blob => {
    if (png.isConnected) bindFile(png, blob, 'ho-so-chung.png', status);
  }).catch(() => { status.textContent = 'Không tạo được ảnh. Hãy sao chép văn bản.'; });
  if (navigator.share) desk.querySelector('#share').onclick = async () => {
    try { await navigator.share({ text: message }); }
    catch (error) { if (error.name !== 'AbortError') status.textContent = 'Hãy dùng nút sao chép hoặc tải ảnh.'; }
  };
}
