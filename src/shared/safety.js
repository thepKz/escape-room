import { prefs } from './prefs.js';
import { audio } from './audio.js';
import { icons } from './icons.js';
import { clearScareFx } from './scare-fx.js';
import './safety.css';

let ready, trigger, settings, home;

function trapTab(event) {
  const dialog = event.target.closest('dialog[open]');
  if (!dialog || event.key !== 'Tab') return;
  const items = [...dialog.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]')]
    .filter(node => node.tabIndex >= 0 && !node.matches(':disabled') && !node.closest('[inert]') && node.getClientRects().length);
  const first = items[0], last = items.at(-1);
  if (!items.includes(event.target) || event.target === (event.shiftKey ? first : last)) {
    event.preventDefault();
    (event.shiftKey ? last : first)?.focus();
  }
}

function placeTrigger() {
  if (!home || settings.open) return;
  const active = document.activeElement?.closest('dialog[open]') || [...document.querySelectorAll('#app dialog[open]')].at(-1);
  if (active?.classList.contains('sf-notice')) return;
  const slot = active?.querySelector('[data-safety-slot]') || active || home;
  if (trigger.parentElement !== slot) slot.append(trigger);
}

export function dockSafety(container) {
  home = container;
  placeTrigger();
}

function sync() {
  const current = prefs.get();
  for (const button of settings.querySelectorAll('[data-pref]')) {
    const enabled = button.dataset.pref === 'sound' ? audio.on : current[button.dataset.pref];
    button.setAttribute('aria-pressed', String(enabled));
    button.querySelector('span').textContent = enabled ? 'Bật' : 'Tắt';
  }
  settings.querySelector('select').value = current.textScale;
}

function openSafety() {
  if (settings.open) return;
  if (audio.on) audio.hush();
  clearScareFx();
  sync();
  settings.showModal();
  document.dispatchEvent(new Event('safety:change'));
}

export function mountSafety() {
  if (ready) return ready;
  const root = document.createElement('div');
  root.id = 'safety-root';
  root.innerHTML = `
    <button type="button" class="sf-btn" aria-label="Tôi thấy không ổn" title="Tôi thấy không ổn (Shift + H)" aria-haspopup="dialog">${icons.hand}<span>Tôi thấy không ổn</span></button>
    <dialog class="sf-dlg" data-screen="S22" aria-labelledby="sf-t" aria-describedby="sf-info">
      <h2 id="sf-t">Bạn ổn chứ?</h2>
      <p id="sf-info">Đã tạm dừng và tắt tiếng. Chế độ yên tĩnh giữ lại manh mối, bỏ hiệu ứng gây giật mình.</p>
      <form method="dialog" class="sf-row">
        <button type="button" data-pref="quiet">Chế độ yên tĩnh <span></span></button>
        <button type="button" data-pref="reduceMotion">Giảm chuyển động <span></span></button>
        <button type="button" data-pref="sound">Âm thanh <span></span></button>
        <label>Cỡ chữ <select><option value="1">100%</option><option value="1.25">125%</option><option value="1.5">150%</option></select></label>
        <button class="sf-primary">Chơi tiếp</button>
      </form>
    </dialog>
    <dialog class="sf-dlg sf-notice" data-screen="S02" aria-labelledby="sf-n" aria-describedby="sf-content">
      <h2 id="sf-n">Trước khi bắt đầu</h2>
      <p id="sf-content">Mật Thất Lam kể về một đêm bão trên đảo. Một vài hình ảnh và tiếng động có thể làm bạn giật mình. Không có máu me.</p>
      <p>Không cần âm thanh để giải đố. Nút bàn tay giúp bạn tạm dừng, chỉnh chữ và giảm chuyển động.</p>
      <form method="dialog" class="sf-row"><button value="ok" class="sf-primary">Tôi hiểu, vào chơi</button><button value="quiet">Vào chế độ yên tĩnh</button></form>
    </dialog>`;
  document.body.append(root);
  trigger = root.querySelector('.sf-btn');
  home = root;
  settings = root.querySelector('dialog');
  const notice = root.querySelector('.sf-notice');
  trigger.onclick = openSafety;
  settings.onclose = () => document.dispatchEvent(new Event('safety:change'));
  settings.querySelector('select').onchange = event => prefs.set({ textScale: Number(event.target.value) });
  settings.onclick = event => {
    const key = event.target.closest('[data-pref]')?.dataset.pref;
    if (!key) return;
    if (key === 'sound') {
      if (audio.on) audio.hush();
      else audio.setOn(true);
      sync();
      document.dispatchEvent(new Event('safety:change'));
    } else prefs.set({ [key]: !prefs.get()[key] });
  };
  prefs.onChange(sync);
  document.addEventListener('focusin', placeTrigger);
  document.addEventListener('close', placeTrigger, true);
  document.addEventListener('keydown', event => {
    trapTab(event);
    if (event.target.closest('#safety-root, .practice')) {
      event.stopPropagation();
      return;
    }
    if (event.shiftKey && event.key.toLowerCase() === 'h' && !event.target.matches('input, textarea, select')) {
      event.preventDefault();
      event.stopPropagation();
      openSafety();
    }
  }, true);
  ready = new Promise(resolve => {
    if (prefs.get().seenNotice) return resolve();
    notice.addEventListener('cancel', (event) => event.preventDefault());
    notice.onclose = () => {
      if (notice.returnValue === 'quiet') audio.hush();
      prefs.set({ seenNotice: true, quiet: notice.returnValue === 'quiet' || prefs.get().quiet });
      resolve();
    };
    notice.showModal();
  });
  return ready;
}
