import { load, save } from '../shared/storage.js';
import { listening, radioCues, readings, tunerLabels, tunerNote } from '../../data/game3/listening.js';
import { illuminate, sample } from '../game2/reading.js';
import { showTrace } from '../game2/mission.js';
import { guides } from '../../data/game2/guide.js';

export function steps(main, puzzle) {
  const { id } = puzzle;
  const [, lead, ...stages] = listening[id];
  const storage = `game3:step:${id}`;
  const saved = load(storage, -1);
  let current = Number.isInteger(saved) && stages[saved] ? saved : -1;
  const primary = main.querySelector('[data-action=submit]');
  const line = main.querySelector('.lead14 span');
  const rule = main.querySelector('.lead14 small');
  const target = main.querySelector('.target');
  const clue = target.textContent;
  const mode = main.querySelector('[data-mode]');
  mode.hidden = stages.length === 1;
  const next = main.querySelector('[data-stage]');
  const back = main.querySelector('[data-back]');
  const trace = main.querySelector('[data-tape]');
  trace.hidden = id !== 'T1';
  trace.onclick = () => showTrace(guides[3].traces.tape);
  const first = id === 'T1' && !load('game3:peak', false);
  main.classList.toggle('teach14', first);
  let draft;
  function guidance() {
    let text = lead;
    rule.hidden = true;
    if (current >= 0) text = stages[current][0];
    else if (id === 'T1' && draft && !draft.edges.includes(null)) {
      const [left, right] = draft.edges;
      const { peaks, teeth, width, channels } = puzzle.input;
      if (draft.edges.some((edge, index) => !peaks.some(([value, count]) => edge === value && count === teeth[index]))) text = radioCues.wrongTeeth;
      else if (right - left !== width) text = radioCues.wrongGap;
      else if (!channels.includes((left + right)/2 - 4)) text = radioCues.missing;
      else text = draft.dial * 2 !== left + right ? radioCues.tune : radioCues.channel;
    } else if (id === 'T1') {
      rule.hidden = false;
      rule.textContent = tunerNote;
    } else if (id === 'T2' && draft?.polarity === 'im') {
      text = draft.cuts.filter(Boolean).length < 3 ? radioCues.cut : radioCues.write;
    }
    if (id === 'T1') target.textContent = (text === radioCues.tune || current === 1) ? tunerLabels.middle : clue;
    line.textContent = `Việc của bạn: ${text}`;
  }
  main.querySelector('[data-look]').onclick = () => {
    const [zone, example] = readings[id];
    let selector = zone;
    if (id === 'T1' && current === 1) selector = '.radio-head output, .flags';
    if (id === 'T1' && current === 2) selector = '.radio-head output';
    illuminate(main, selector);
    line.parentElement.hidden = false;
    sample(line, example);
  };

  function filter() {
    const active = stages[current]?.[1].split(' ');
    for (const node of main.querySelectorAll('.bench :is(button,input,select,[data-step])')) {
      const command = node.dataset.key || node.dataset.field || node.dataset.step || '';
      const name = command.split(':')[0];
      const hide = !!active && !active.includes(name) && !active.includes(command);
      if (node.matches('[data-plot]')) {
        node.inert = hide;
        continue;
      }
      (node.closest('label') || node).classList.toggle('out14', hide);
    }
  }
  function set(index) {
    current = index;
    save(storage, index);
    const guided = index >= 0;
    guidance();
    target.hidden = (main.classList.contains('coast') && guided) || (id === 'T1' && index === 2);
    mode.textContent = guided ? 'Hiện hết' : 'Từng bước';
    next.textContent = `Sang bước ${index + 2}`;
    mode.setAttribute('aria-pressed', String(guided));
    primary.hidden = guided && index + 1 < stages.length;
    back.hidden = index <= 0;
    next.hidden = !primary.hidden;
    filter();
    if (document.activeElement === document.body || document.activeElement?.hidden) mode.focus({ preventScroll:true });
  }
  set(current);
  mode.onclick = () => set(current < 0 ? 0 : -1);
  next.onclick = () => {
    set(current + 1);
    if (next.hidden) primary.focus({ preventScroll:true });
  };
  back.onclick = () => set(current - 1);
  return state => {
    draft = state;
    guidance();
    if (id === 'T1' && draft.edges.some(value => value != null)) {
      save('game3:peak', true);
      main.classList.remove('teach14');
    }
    filter();
  };
}
