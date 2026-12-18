import { instrument, key, series, pressed } from './instrument.js';

const notes = { C: 'Cao', V: 'Vừa', T: 'Trầm' };
const tape = ['C', 'T', 'C', 'TV', '', 'V', 'T', '', 'T'];

export default instrument({
  initial: { struck: '', crossed: [] },
  move(state, action) {
    if (action === 'mark') return { ...state, marking: !state.marking };
    if (action.startsWith('echo')) {
      const crossed = state.crossed.includes(action) ? state.crossed.filter((mark) => mark !== action) : [...state.crossed, action];
      return { ...state, crossed };
    }
    if (action === 'undo') return { ...state, struck: state.struck.slice(0, -1) };
    return state.struck.length < 4 ? { ...state, struck: state.struck + action } : state;
  },
  view({ struck, crossed, marking }) {
    const record = tape.map((chord, index) => `<div>${index + 1}${[...chord].map((note) => {
      const action = `echo${index}${note}`;
      if (!marking) return `<span class="${crossed.includes(action) ? 'crossed' : ''}">${notes[note]}</span>`;
      return key(action, notes[note], `${pressed(crossed.includes(action))} aria-label="Ô ${index + 1}, gạch ${notes[note]}"`);
    }).join('') || '<span>Im</span>'}</div>`).join('');
    return `${key('mark', marking ? 'Gõ tiếng gốc' : 'Gạch tiếng lặp', !!marking)}
      <div class="tape">${record}</div>${marking ? '' : `<div class="bells">${Object.entries(notes).map(([note, label]) =>
        key(note, `<i></i>${label}`, 'data-drag')).join('')}</div>
      <div class="rack score" data-drop="score">${series(4, (index) => `<b>${notes[struck[index]] || '…'}</b>`)}${key('undo', 'Bỏ tiếng cuối')}</div>`}`;
  },
  encode: ({ struck }) => struck.length === 4 ? struck : null,
  submit: 'Thử nhịp', miss: ({ struck }) => struck[2] === 'C' ? 'Cao ở ô 3 là tiếng dội của ô 1.'
    : struck[2] === 'T' ? 'Ô 4 chỉ có Trầm là tiếng dội.' : 'Đọc từ ô 1, giữ cả tiếng gốc ở ô 4.',
});
