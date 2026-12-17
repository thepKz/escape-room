// Cảnh báo nội dung lần đầu + nút "Tôi thấy không ổn" luôn có mặt. Dùng: mountSafety({ onQuiet }).
import { prefs } from './prefs.js';
import { audio } from './audio.js';

export function mountSafety({ onQuiet } = {}) {
  if (document.getElementById('safety-root')) return;
  const root = document.createElement('div');
  root.id = 'safety-root';
  root.innerHTML = `
    <button type="button" class="sf-btn" aria-haspopup="dialog">Tôi thấy không ổn</button>
    <dialog class="sf-dlg" aria-labelledby="sf-t"><form method="dialog">
      <h2 id="sf-t">Bạn ổn chứ?</h2>
      <p>Trò chơi có không khí u tối và vài khoảnh khắc làm người chơi giật mình nhẹ. Không có máu me. Bạn có thể giảm bớt ngay.</p>
      <div class="sf-row">
        <button value="quiet" class="sf-primary">Bật Chế độ yên tĩnh</button>
        <button value="mute">Tắt âm thanh</button>
        <button value="text">Chữ lớn hơn</button>
        <button value="close">Chơi tiếp</button>
      </div></form></dialog>
    <dialog class="sf-dlg sf-notice" aria-labelledby="sf-n"><form method="dialog">
      <h2 id="sf-n">Trước khi bắt đầu</h2>
      <p>Mật Thất Lam kể một đêm bão trên đảo, có tiếng động và vài khoảnh khắc rợn tâm lý. Không máu, không xác. Âm thanh mặc định tắt.</p>
      <div class="sf-row"><button value="ok" class="sf-primary">Tôi hiểu, bắt đầu</button><button value="quiet">Bắt đầu ở Chế độ yên tĩnh</button></div>
    </form></dialog>`;
  const css = document.createElement('style');
  css.textContent = `
    #safety-root .sf-btn{position:fixed;right:calc(12px + env(safe-area-inset-right));bottom:calc(12px + env(safe-area-inset-bottom));z-index:60;min-height:44px;padding:0 14px;border-radius:999px;border:1px solid #1d3a6b;background:#0b1d3aee;color:#9fb3d6;font:13px var(--font-ui,system-ui);cursor:pointer}
    #safety-root .sf-btn:hover,#safety-root .sf-btn:focus-visible{color:#e8f0ff;border-color:#7fb2ff}
    #safety-root .sf-dlg{max-width:min(420px,92vw);border:1px solid #1d3a6b;border-radius:14px;background:#071327;color:#e8f0ff;padding:20px}
    #safety-root .sf-dlg::backdrop{background:#020611cc}
    #safety-root h2{margin:0 0 8px;font:700 20px var(--font-serif,serif)} #safety-root p{margin:0 0 14px;line-height:1.55;color:#c7d6f2}
    #safety-root .sf-row{display:grid;gap:8px} #safety-root .sf-row button{min-height:44px;border-radius:10px;border:1px solid #1d3a6b;background:#0b1d3a;color:#e8f0ff;font:600 14px var(--font-ui,system-ui);cursor:pointer}
    #safety-root .sf-row .sf-primary{background:#2563eb;border-color:#7fb2ff}`;
  document.head.append(css);
  document.body.append(root);

  const [dlg, notice] = root.querySelectorAll('dialog');
  const act = (v) => {
    if (v === 'quiet') { prefs.set({ quiet: true }); onQuiet?.(true); }
    else if (v === 'mute') audio.setOn(false);
    else if (v === 'text') prefs.set({ textScale: Math.min(1.5, prefs.get().textScale + 0.25) });
  };
  root.querySelector('.sf-btn').addEventListener('click', () => dlg.showModal());
  dlg.addEventListener('close', () => act(dlg.returnValue));
  notice.addEventListener('close', () => { prefs.set({ seenNotice: true }); act(notice.returnValue); });
  if (!prefs.get().seenNotice) notice.showModal();
}
