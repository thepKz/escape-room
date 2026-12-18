import { guides, frameMs } from '../../data/game2/guide.js';
import { load, save } from '../shared/storage.js';
import { prefs } from '../shared/prefs.js';
import { audio } from '../shared/audio.js';
import { asset } from '../shared/assets.js';

const softKey = 'matthat:soften-blood';
let soft = false;

function syncBlood() {
  const setting = prefs.get().softenBlood;
  if (typeof setting === 'boolean') soft = setting;
  else {
    try { soft = ['1', 'true'].includes(localStorage.getItem(softKey)); } catch {}
  }
  document.documentElement.dataset.softBlood = String(soft);
  for (const button of document.querySelectorAll('[data-soften]')) {
    button.setAttribute('aria-pressed', String(soft));
    button.textContent = soft ? 'Hiện màu' : 'Làm dịu';
  }
}

function toggleBlood() {
  soft = !soft;
  if ('softenBlood' in prefs.get()) prefs.set({ softenBlood: soft });
  else {
    try { localStorage.setItem(softKey, String(soft)); } catch {}
  }
  syncBlood();
}

export async function mountSafety() {
  const { mountSafety: safety } = await import('../shared/safety.js');
  const ready = safety();
  const warning = document.querySelector('#sf-content');
  if (warning?.textContent.includes('Không có máu me')) {
    warning.textContent = 'Có vài tiếng động bất ngờ và vết máu khô. Bạn có thể làm dịu ảnh mà vẫn thấy đủ manh mối.';
  }
  syncBlood();
  prefs.onChange(syncBlood);
  window.addEventListener('storage', event => { if (!event.key || event.key === softKey) syncBlood(); });
  document.addEventListener('click', event => {
    if (event.target.closest('[data-soften]')) toggleBlood();
    if (audio.on && !prefs.get().quiet && event.target.closest('button:not(.sf-btn),summary')) audio.tone(780, .045, 'sine', .045);
  });
  return ready;
}

export async function onboarding(game) {
  const { dockSafety } = await import('../shared/safety.js');
  document.title = guides[game].title;
  const key = `game${game}:story14`;
  const { title, frames, enter } = guides[game];
  const saved = load(key, 0);
  if (saved === frames.length) return;
  let index = Number.isInteger(saved) && frames[saved] ? saved : 0;
  const story = document.createElement('section');
  story.className = 'story14';
  story.innerHTML = `<img src="${asset(`img/${frames[index][0]}`)}" alt=""><nav><a href="./index.html">Về bến</a><button data-skip>Bỏ qua</button></nav>
    <article><small></small><h1>${title}</h1><p aria-live="polite"></p>
    <footer><button data-forward></button><button data-hold>Dừng</button><button data-soften aria-label="Làm dịu hình ảnh máu"></button></footer></article>`;
  document.body.append(story);
  syncBlood();
  dockSafety(story.querySelector('nav'));
  await new Promise(resolve => {
    const forward = story.querySelector('[data-forward]');
    const hold = story.querySelector('[data-hold]');
    let timer, paused = false;
    const advance = () => {
      if (document.hidden || document.querySelector('dialog[open]')) return schedule();
      index++;
      render();
    };
    function schedule() {
      clearTimeout(timer);
      if (!paused) timer = setTimeout(advance, frameMs);
    }
    function render() {
      save(key, index);
      if (index === frames.length) {
        clearTimeout(timer);
        story.remove();
        resolve();
        return;
      }
      const [file, text] = frames[index];
      story.querySelector('img').src = asset(`img/${file}`);
      story.querySelector('small').textContent = `Lam Đảo, 1999  /  ${index + 1} trên ${frames.length}`;
      story.querySelector('p').textContent = text;
      forward.textContent = index === frames.length - 1 ? enter : 'Xem tiếp';
      schedule();
    }
    hold.onclick = () => {
      paused = !paused;
      hold.textContent = paused ? 'Tự chạy' : 'Dừng';
      schedule();
    };
    story.querySelector('[data-skip]').onclick = () => { index = frames.length; render(); };
    forward.onclick = advance;
    render();
    forward.focus();
  });
}

function sheet(title, body) {
  const dialog = document.createElement('dialog');
  dialog.className = 'guide14';
  dialog.setAttribute('aria-label', title);
  dialog.innerHTML = `<div data-safety-slot><h2>${title}</h2><button data-close>Đóng</button></div>${body}`;
  document.body.append(dialog);
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
  return dialog;
}

export function showTrace(trace) {
  const dialog = sheet(trace.title, `<img alt="${trace.observation}" src="${asset(`img/${trace.image}`)}">
    <button data-soften aria-label="Làm dịu hình ảnh máu"></button>
    <p>${trace.observation} ${trace.question}</p><div class="choices14"></div><p role="status"></p>`);
  dialog.dataset.blood = String(trace.blood);
  syncBlood();
  const choices = dialog.querySelector('.choices14');
  trace.options.forEach((choice, index) => {
    const button = document.createElement('button');
    button.textContent = choice;
    button.onclick = () => {
      const correct = index === trace.answer;
      dialog.querySelector('[role=status]').textContent = correct ? trace.inference : 'Dấu này chưa đủ để nói thế. Bạn nhìn lại nhé.';
      if (correct) {
        save(`trace:${trace.image}`, true);
        choices.hidden = true;
        dialog.querySelector('p').hidden = true;
        dialog.querySelector('[data-close]').focus();
      }
    };
    choices.append(button);
  });
}

export function mission(game, { help = true, delegatedHint = false } = {}) {
  const bar = document.createElement('section');
  bar.className = 'mission14';
  bar.innerHTML = `<p aria-live="polite"><span>Bạn đang tìm: </span><strong></strong></p>
    <button data-next>Làm gì tiếp?</button><button data-terms aria-label="Giải nghĩa">?</button>`;
  const terms = bar.querySelector('[data-terms]');
  if (help) terms.onclick = () => sheet('Giải nghĩa', guides[game].terms.map(term => `<p>${term}</p>`).join(''));
  else terms.remove();
  bar.update = ({ goal, nextHint }) => {
    bar.querySelector('strong').textContent = goal;
    if (!delegatedHint) bar.querySelector('[data-next]').onclick = () => sheet('Thử xem nhé', `<p>${nextHint}</p>`);
  };
  return bar;
}
