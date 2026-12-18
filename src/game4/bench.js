import { mission, feedback } from '../shared/mission.js';
import { dockSafety } from '../shared/safety.js';
import { icons } from '../shared/icons.js';
import { esc } from './ui-tools.js';
import './bench.css';

function control([name, label, spec], value = '') {
  const common = `data-entry="${name}" required autocomplete="off"`;
  const field = Array.isArray(spec) ? `<select ${common}><option value="">Chọn</option>${spec.map(option =>
    `<option ${String(option) === value ? 'selected' : ''}>${esc(option)}</option>`).join('')}</select>` :
    `<input ${common} value="${esc(value)}" maxlength="24" inputmode="${spec === 'letters' ? 'text' : spec === 'decimal' ? 'decimal' : 'numeric'}">`;
  return `<label>${esc(label)}${field}</label>`;
}

const button = (name, label, primary = false) => `<button class="btn ${primary ? 'primary' : ''}" type="button" data-bench="${name}">${label}</button>`;
const sum = values => Object.values(values).reduce((total, count) => total + count, 0);

export function mountBench(campaign, { firstTitle, firstHeader, evidence, report, diagnose }) {
  const book = campaign.book;
  const app = document.querySelector('#app');
  const desk = document.createElement('section');
  desk.className = 'case-bench';
  desk.hidden = true;
  desk.innerHTML = `<div class="bench-bar">${button('back', icons.back + firstTitle)}<h1>${book.title}</h1></div><div class="bench-body"></div>`;
  app.after(desk);
  const content = desk.querySelector('.bench-body');
  const top = desk.querySelector('.bench-bar');
  const help = mission();
  top.after(help.strip);
  const heading = () => `<h2 tabindex="-1">${campaign.level.title}</h2>`;
  const updateHelp = () => {
    const level = campaign.level;
    const { dx, dy } = campaign.values;
    const step = level.reading && dx && dy ? level.reading : level;
    const task = content.querySelector('.bench-task');
    if (task) task.textContent = step.task;
    help.update({ goal: content.querySelector('form') ? level.title.toLocaleLowerCase('vi') : '', hint: level?.hints?.[0],
      task:diagnose && step.task, example:step.example, target:diagnose && (() => content.querySelector('.bench-evidence')) });
  };
  const mount = html => {
    content.innerHTML = html;
    updateHelp();
    desk.scrollTop = 0;
    const target = content.querySelector('form') ? content.querySelector('[data-entry]') : content.querySelector('h2');
    target?.focus({ preventScroll:true });
  };
  function page(title, message, actions) {
    mount(`<div class="bench-page"><h2 tabindex="-1">${title}</h2><p>${message}</p><div class="bench-row">${actions}</div></div>`);
  }
  function finish() {
    const { done, total } = campaign.progress();
    const { hints, mistakes } = campaign.state;
    page(`${done}/${total} màn`, `${book.ending}</p><p>${sum(hints)} gợi ý / ${sum(mistakes)} lần sai`,
      button('review', 'Xem lại') + '<a class="btn primary" href="index.html">Về trang chính</a>');
  }
  const progress = () => `<div class="bench-progress">${book.levels.map((level, index) =>
    `<i class="${index < campaign.state.solved.length ? 'signed' : index === campaign.state.index ? 'current' : ''}"></i>`).join('')}</div>`;
  function render() {
    const { level, state, values } = campaign;
    const used = state.hints[level.id] || 0;
    const previous = state.index ? button('prev', diagnose ? 'Quay lại' : icons.back + '<span>Trước</span>') : '';
    const notes = level.sheet ? button('sheet', icons.note + 'Sổ') : '';
    const last = state.index === book.levels.length - 1;
    const sheet = campaign.reviewing ? `<p class="bench-finding">${level.finding}</p>
      <div class="bench-row">${previous}${button(last ? 'finish' : 'next', last ? 'Tổng kết' : diagnose ? 'Màn sau' : 'Tiếp' + icons.arrow, true)}</div>` :
      `<form><p class="bench-task" aria-live="polite">${level.task}</p>
       <div class="bench-fields">${level.fields.map(field => control(field, values[field[0]])).join('')}</div>
       <div class="bench-row">${previous}${button('hints', diagnose ? 'Gợi ý' : `${icons.bulb}Gợi ý ${used}/3`)}<button class="btn primary" type="submit">Kiểm tra</button></div></form>`;
    mount(`<div class="bench-layout"><div class="bench-evidence">${evidence(level, values)}</div>
      <div class="bench-sheet">${progress()}<div class="bench-rank">${state.index + 1}/${book.levels.length} / D${level.difficulty}${notes}</div>${heading()}${sheet}</div></div>`);
  }

  function showHint(number) {
    const count = campaign.state.hints[campaign.level.id];
    const more = number < 3 ? button('more', number < count ? 'Tiếp' : 'Mở gợi ý') : '';
    page(`Gợi ý ${number}/3`, campaign.level.hints[number - 1],
      (number > 1 ? button('earlier', 'Trước') : '') + more + button('resume', 'Trở lại', true));
  }

  function start() {
    if (!campaign.switchTo('second')) return;
    for (const modal of app.querySelectorAll('dialog[open]')) modal.close();
    app.hidden = app.inert = true;
    desk.hidden = false;
    dockSafety(top);
    if (campaign.complete && campaign.state.index === book.levels.length - 1) finish();
    else if (!campaign.state.solved.length && !Object.keys(campaign.values).length && !campaign.state.hints[campaign.level.id]) {
      page(campaign.level.title, book.intro, button('resume', 'Bắt đầu', true));
    } else render();
  }

  let hintNumber;
  desk.addEventListener('click', event => {
    const action = event.target.closest('[data-bench]')?.dataset.bench;
    switch (action) {
      case 'back':
        campaign.switchTo('first');
        desk.hidden = true;
        app.inert = app.hidden = false;
        dockSafety(firstHeader);
        report();
        break;
      case 'prev': case 'next':
        if (campaign.go(campaign.state.index + (action === 'next' ? 1 : -1))) render();
        break;
      case 'resume': case 'review': render(); break;
      case 'sheet': page('Sổ đo', campaign.level.sheet, button('resume', 'Trở lại', true)); break;
      case 'finish': finish(); break;
      case 'hints':
        if (!campaign.state.hints[campaign.level.id]) campaign.hint();
        hintNumber = campaign.state.hints[campaign.level.id];
        showHint(hintNumber);
        break;
      case 'more':
        if (hintNumber === campaign.state.hints[campaign.level.id]) campaign.hint();
        showHint(++hintNumber);
        break;
      case 'earlier': showHint(--hintNumber); break;
    }
  });
  desk.addEventListener('input', event => {
    const { dataset, value } = event.target;
    if (!campaign.edit(dataset.entry, value)) return;
    const task = content.querySelector('.bench-task');
    task.classList.remove('wrong');
    updateHelp();
    const scene = content.querySelector('.bench-evidence');
    const updated = evidence(campaign.level, campaign.values);
    if (scene.innerHTML !== updated) scene.innerHTML = updated;
  });
  desk.addEventListener('submit', event => {
    event.preventDefault();
    if (campaign.submit()) { feedback('Đúng rồi'); render(); }
    else {
      const task = content.querySelector('.bench-task');
      const wrong = diagnose?.(campaign.level, campaign.values);
      task.textContent = (wrong ? `Xem lại ô “${wrong[1]}”. ` : '') + campaign.level.trap;
      feedback(task.textContent, false);
      task.classList.add('wrong');
      content.querySelector(wrong ? `[data-entry="${wrong[0]}"]` : '[data-entry]').focus();
    }
  });
  app.addEventListener('click', event => {
    if (event.target.closest('[data-open-second]')) start();
  });
  if (campaign.state.active === 'second') start();
}
