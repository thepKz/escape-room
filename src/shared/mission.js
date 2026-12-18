import { prefs, reducedMotion } from './prefs.js';
import { audio } from './audio.js';
import { load, save } from './storage.js';
import './mission.css';

export function mission() {
  const strip = document.createElement('section');
  strip.className = 'mission';
  strip.innerHTML = '<p aria-live="polite"><span>Bạn đang tìm: </span><strong></strong></p><button type="button" aria-haspopup="dialog">Làm gì tiếp?</button>';
  const goalText = strip.querySelector('strong');
  const help = strip.querySelector('button');
  return {
    strip,
    update({ goal, hint, label = 'Quay lại', act, task, target, example, onHelp }) {
      strip.hidden = !goal;
      if (!goal) return;
      goalText.textContent = goal;
      if (onHelp) {
        help.onclick = onHelp;
        return;
      }
      help.onclick = () => {
        const dialog = document.createElement('dialog');
        dialog.className = 'task-hint sf-dlg';
        dialog.setAttribute('aria-label', 'Gợi ý đầu tiên');
        dialog.innerHTML = '<h2>Thử cách này nhé</h2><p></p><form method="dialog" class="sf-row"><button class="sf-primary" value="go"></button><button>Để sau</button></form>';
        if (task) {
          dialog.setAttribute('aria-label', 'Việc của bạn');
          dialog.querySelector('h2').textContent = 'Việc của bạn';
          const sentence = document.createElement('p');
          sentence.textContent = typeof task === 'function' ? task() : task;
          dialog.querySelector('p').before(sentence);
        }
        dialog.querySelector('p:last-of-type').textContent = typeof hint === 'function' ? hint() : hint;
        if (example) {
          const detail = document.createElement('details');
          detail.innerHTML = '<summary>Xem mẫu</summary><p></p>';
          detail.querySelector('p').textContent = example;
          dialog.querySelector('form').before(detail);
        }
        dialog.querySelector('.sf-primary').textContent = target ? 'Nhìn vào đâu?' : label;
        dialog.querySelector('button:last-child').hidden = !act && !target;
        dialog.onclose = () => {
          dialog.remove();
          if (dialog.returnValue !== 'go') return;
          act?.();
          if (target) spotlight(target());
        };
        document.body.append(dialog);
        dialog.showModal();
      };
    },
  };
}

export function spotlight(target) {
  if (!target) return;
  for (let parent = target.parentElement; parent; parent = parent.parentElement) {
    if (parent.tagName === 'DETAILS' && parent.firstElementChild !== target) parent.open = true;
  }
  document.querySelector('[data-spotlight]')?.removeAttribute('data-spotlight');
  target.dataset.spotlight = 'true';
  if (target.tabIndex < 0) target.tabIndex = -1;
  target.focus({ preventScroll:true });
  target.scrollIntoView({ block:'nearest', inline:'nearest' });
  target.addEventListener('blur', () => target.removeAttribute('data-spotlight'), { once:true });
}

export function guide(target, instruction) {
  document.querySelectorAll('[data-guide]').forEach(node => node.removeAttribute('data-guide'));
  const line = document.querySelector('.guide-line');
  if (line) line.remove();
  if (!target) return;
  target.dataset.guide = 'true';
  if (!instruction) return;
  const tip = document.createElement('p');
  tip.className = 'guide-line';
  tip.textContent = instruction;
  target.before(tip);
}

export function feedback(message, success = true) {
  if (!message || prefs.get().quiet) return;
  if (audio.on) audio.tone(success ? 622 : 294, .13, 'sine', .065);
}

export async function story(key, scenes) {
  const saved = 'story:' + key;
  if (load(saved, false)) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'story';
  dialog.setAttribute('aria-labelledby', 'scene-name');
  dialog.innerHTML = '<img alt=""><div class="story-bar"><button type="button" data-skip>Bỏ qua</button><span data-safety-slot></span></div><div class="scene" aria-live="polite"><h2 id="scene-name"></h2><p></p></div><footer><span></span><button data-hold>Tạm dừng</button><button data-next></button></footer>';
  const get = selector => dialog.querySelector(selector);
  let index = -1, timer, paused = reducedMotion();
  const hold = get('[data-hold]');
  const tick = () => {
    clearTimeout(timer);
    hold.textContent = paused ? 'Tự chạy' : 'Tạm dừng';
    if (!paused && !document.hidden && !document.querySelector('.sf-dlg[open]')) timer = setTimeout(next, 45000 / scenes.length);
  };
  function next() {
    if (++index === scenes.length) return dialog.close();
    const [photo, name, line] = scenes[index];
    get('img').src = new URL(import.meta.env.BASE_URL + 'img/' + photo, document.baseURI);
    get('h2').textContent = name;
    get('p').textContent = line;
    get('footer span').textContent = (index + 1) + ' / ' + scenes.length;
    get('[data-next]').textContent = index === scenes.length - 1 ? 'Vào chơi' : 'Tiếp theo';
    tick();
  }
  document.body.append(dialog);
  get('[data-skip]').onclick = () => dialog.close();
  get('[data-next]').onclick = next;
  hold.onclick = () => { paused = !paused; tick(); };
  document.addEventListener('visibilitychange', tick);
  document.addEventListener('safety:change', tick);
  next();
  dialog.showModal();
  get('[data-next]').focus({ preventScroll:true });
  await new Promise(resolve => dialog.addEventListener('close', resolve, { once: true }));
  clearTimeout(timer);
  document.removeEventListener('visibilitychange', tick);
  document.removeEventListener('safety:change', tick);
  save(saved, true);
  dialog.remove();
}
