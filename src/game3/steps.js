import { load, save } from '../shared/storage.js';
import { listening } from '../../data/game3/listening.js';
import { showTrace } from '../game2/mission.js';
import { guides } from '../../data/game2/guide.js';

export function steps(main, puzzle) {
  const { id } = puzzle;
  const [, lead, ...stages] = listening[id];
  const storage = `game3:step:${id}`;
  const saved = load(storage, -1);
  let current = Number.isInteger(saved) && stages[saved] ? saved : -1;
  const primary = main.querySelector('[data-action=submit]');
  const line = main.querySelector('.lead14');
  const mode = main.querySelector('[data-mode]');
  mode.hidden = stages.length === 1;
  const next = main.querySelector('[data-stage]');
  const back = main.querySelector('[data-back]');
  const trace = main.querySelector('[data-tape]');
  trace.hidden = !['T1','T5'].includes(id);
  trace.onclick = () => showTrace(guides[3].traces.tape);
  const first = id === 'T1' && !load('game3:peak', false);
  main.classList.toggle('teach14', first);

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
    line.textContent = guided ? `${index + 1}/${stages.length}  ${stages[index][0]}` : lead;
    main.querySelector('.target').hidden = main.classList.contains('coast') && guided;
    mode.textContent = guided ? 'Hiện hết' : 'Thử từng bước';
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
  return draft => {
    if (id === 'T1' && draft.edges.some(value => value != null)) {
      save('game3:peak', true);
      main.classList.remove('teach14');
    }
    filter();
  };
}
