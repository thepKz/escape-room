import { load, save } from '../shared/storage.js';
import { listening, readings } from '../../data/game3/listening.js';
import { illuminate } from '../game2/reading.js';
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
  trace.hidden = id !== 'T1';
  trace.onclick = () => showTrace(guides[3].traces.tape);
  const first = id === 'T1' && !load('game3:peak', false);
  main.classList.toggle('teach14', first);
  let draft;
  function guidance() {
    let text = lead;
    if (current >= 0) text = `${current + 1}/${stages.length} ${stages[current][0]}`;
    else if (id === 'T1' && draft && !draft.edges.includes(null)) {
      const [left, right] = draft.edges;
      text = right - left !== puzzle.input.width ? 'Chọn lại hai cụm cách nhau 12 vạch.'
        : !puzzle.input.channels.includes((left + right)/2 - 4) ? 'Cặp này không có kênh. Thử cặp khác.'
          : draft.dial * 2 !== left + right ? 'Dùng − hoặc + đưa kim vào giữa hai số.' : 'Chọn kênh thấp hơn kim 4.';
    } else if (id === 'T2' && draft?.polarity === 'im') {
      text = draft.cuts.filter(Boolean).length < 3 ? 'Trượt tới đoạn rè để ngắt chữ và cụm.' : 'Tra Bảng mã, chép hai ký tự mỗi cụm.';
    }
    line.textContent = `Việc của bạn: ${text}`;
  }
  main.querySelector('[data-look]').onclick = () => {
    const [zone, example] = readings[id];
    let selector = zone;
    if (id === 'T1' && current === 1) selector = '.radio-head output, .flags';
    if (id === 'T1' && current === 2) selector = '.radio-head output';
    illuminate(main, selector);
    line.hidden = false;
    line.textContent = `Ví dụ: ${example}`;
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
    main.querySelector('.target').hidden = main.classList.contains('coast') && guided;
    mode.textContent = guided ? 'Hiện hết' : 'Từng bước';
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
