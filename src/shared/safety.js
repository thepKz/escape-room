import { prefs } from './prefs.js';
import { audio } from './audio.js';
import { icons } from './icons.js';
import { clearScareFx } from './scare-fx.js';
import './safety.css';
import { asset } from './assets.js';

// Nạp trước giấy da và đường kẻ để hộp báo, lời mở đầu không chớp nền trống lúc đầu.
for (const name of ['orn-parchment', 'orn-divider']) new Image().src = asset('img/ui/' + name + '.webp');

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
  if (active?.matches('.sf-notice, .task-hint')) return;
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
      <p id="sf-info">Bạn có thể chơi yên tĩnh mà vẫn tìm đủ manh mối.</p>
      <form method="dialog" class="sf-row">
        <button type="button" data-pref="quiet">Yên tĩnh <span></span></button>
        <button type="button" data-pref="reduceMotion">Giảm chuyển động <span></span></button>
        <label for="sf-blood">Làm dịu hình ảnh máu <button type="button" id="sf-blood" data-pref="softenBlood"><span></span></button></label>
        <button type="button" data-pref="sound">Âm thanh <span></span></button>
        <label>Cỡ chữ <select><option value="1">100%</option><option value="1.25">125%</option><option value="1.5">150%</option></select></label>
        <button class="sf-primary">Chơi tiếp</button>
      </form>
    </dialog>
    <dialog class="sf-dlg sf-notice" data-screen="S02" aria-labelledby="sf-n" aria-describedby="sf-content">
      <h2 id="sf-n">Đêm bão trên đảo</h2>
      <p id="sf-content">Có vết máu và cảnh rợn nhẹ, không có cảnh giết người.</p>
      <p>Chọn làm dịu để xem vết máu bằng ảnh đen trắng. Bạn có thể đổi ở nút bàn tay.</p>
      <form method="dialog" class="sf-row">
        <button value="soft" autofocus class="sf-primary">Làm dịu</button>
        <button value="ok">Giữ nguyên</button>
        <button value="quiet">Chơi yên tĩnh</button>
      </form>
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
      else {
        if (prefs.get().quiet) prefs.set({ quiet: false });
        audio.setOn(true);
      }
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
      placeTrigger();
      if (notice.returnValue === 'quiet') audio.hush();
      prefs.set({ seenNotice: true, softenBlood: notice.returnValue !== 'ok', quiet: notice.returnValue === 'quiet' || prefs.get().quiet });
      resolve();
    };
    notice.showModal();
  });
  return ready;
}
