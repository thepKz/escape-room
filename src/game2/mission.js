import { guides, frameMs } from '../../data/game2/guide.js';
import { load, save } from '../shared/storage.js';
import { prefs } from '../shared/prefs.js';
import { audio } from '../shared/audio.js';
import { feedback, muteIfQuiet } from './feedback.js';
import { asset } from '../shared/assets.js';

let createMission;

function syncBlood() {
  const soft = prefs.get().softenBlood;
  for (const button of document.querySelectorAll('[data-soften]')) {
    button.setAttribute('aria-pressed', String(soft));
    button.textContent = soft ? 'Hiện màu' : 'Làm dịu';
  }
}

export async function mountSafety() {
  muteIfQuiet();
  prefs.onChange(muteIfQuiet);
  const { mountSafety: safety } = await import('../shared/safety.js');
  createMission = (await import('../shared/mission.js')).mission;
  await safety();
  syncBlood();
  prefs.onChange(syncBlood);
  document.addEventListener('click', event => {
    if (event.target.closest('[data-soften]')) prefs.set({ softenBlood:!prefs.get().softenBlood });
    const button = event.target.closest('button:not(.sf-btn),summary');
    if (button && !button.matches('.primary, [data-act], [data-action=submit], .slot, .g2-spot, .choices14 button') && audio.on && !prefs.get().quiet) audio.tone(780, .045, 'sine', .045);
  });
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
  dialog.querySelector('img').dataset.blood = String(trace.blood);
  syncBlood();
  const choices = dialog.querySelector('.choices14');
  trace.options.forEach((choice, index) => {
    const button = document.createElement('button');
    button.textContent = choice;
    button.onclick = () => {
      const correct = index === trace.answer;
      feedback(correct ? 'ok' : 'wrong');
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
  const { strip:bar, update } = createMission();
  bar.classList.add('mission14');
  const next = bar.querySelector('button');
  next.dataset.next = '';
  if (help) {
    const terms = document.createElement('button');
    terms.dataset.terms = '';
    terms.setAttribute('aria-label', 'Giải nghĩa');
    terms.textContent = '?';
    terms.onclick = () => sheet('Giải nghĩa', guides[game].terms.map(term => `<p>${term}</p>`).join(''));
    bar.append(terms);
  }
  bar.update = ({ goal, nextHint }) => {
    update({ goal, hint:nextHint });
    if (delegatedHint) next.onclick = null;
  };
  return bar;
}
