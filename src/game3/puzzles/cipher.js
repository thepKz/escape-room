import { esc, key, options, slider, stepper, valid, ringDrag } from '../controls.js';
import { decipher, wrap } from './rules.js';

export function wheels({ input, results }) {
  const { slips, alphabet } = input;
  const labels = ['lẻ', 'chẵn'];
  const size = alphabet.length;
  const letters = text => text.replace(/[^A-Z]/g, '');
  const source = state => letters(slips[state.slip]);
  const plain = state => {
    let index = 0;
    return slips[state.slip].replace(/[A-Z]/g, () => state.text[index++] ?? '_');
  };

  function plate({ steps, side }, from, to) {
    const rings = steps.map((step, layer) => `<g class="${side === layer ? 'selected' : ''}">
      <circle r="${126 - 27 * layer}"/>
      ${Array.from(alphabet, (letter, index) => `<text transform="rotate(${360 * (index + step) / size}) translate(0 ${-107 + 27 * layer})">${esc(letter)}</text>`).join('')}</g>`).join('');
    return `<svg viewBox="-130 -130 260 260" aria-hidden="true">${rings}<circle r="65"/><path d="M-6 -129h12L0 -121Z"/><text class="window" y="8">${esc(from)} → ${esc(to)}</text></svg>`;
  }

  return {
    initial: { slip: Object.keys(slips)[0], steps: [0, 0], side: 0, cursor: 0, text: '' },
    valid: state => typeof state.slip === 'string' && Object.hasOwn(slips, state.slip) && valid(state.cursor, 0, source(state).length - 1) &&
      valid(state.side, 0, 1) && Array.isArray(state.steps) && state.steps.length === 2 && state.steps.every(step => valid(step, 0, size - 1)) &&
      typeof state.text === 'string' && /^[A-Z_]{0,32}$/.test(state.text),
    clue: `Thẻ xung / ${results.T2.groups.join(' / ')}`,
    reference: `<div class="paper"><b>Thẻ xung / ${esc(results.T2.groups.join(' / '))}</b><p>P rồi số liên. Nấc lẻ trước, chẵn sau. Ghi tiến, đọc lùi. Bỏ qua khe giấy.</p></div>`,
    render(state) {
      const { side, slip, cursor, steps } = state;
      const from = source(state)[cursor];
      const to = letters(decipher(input, slip, steps))[cursor];
      const center = slider('turn', `Bánh ${labels[side]}`, steps[side], 0, size - 1, plate(state, from, to), 'wheel-plate');
      return `<div class="decoder">
        <div class="row"><select aria-label="Liên giấy" data-field="slip">${options(Object.keys(slips).map(id => [id, `Liên ${id}`]), slip)}</select>
          ${key('side', `Bánh ${labels[side]} / ${steps[side]}`, side === 1, `Đổi bánh, đang ở bánh ${labels[side]} nấc ${steps[side]}`)}</div>
        <div class="reading">${esc(slips[slip])}</div>
        ${stepper('turn', 'nấc', center)}
        <div class="print-row"><input type="range" aria-label="Vị trí chữ" data-field="move" min="0" max="${source(state).length - 1}" value="${cursor}">${key('print', `In chữ ${to}`)}</div>
        <label class="transcript">Lời gốc<input data-field="plain" autocomplete="off" spellcheck="false" maxlength="32" value="${state.text ? esc(plain(state)) : ''}"></label>
      </div>`;
    },
    drag: gesture => ringDrag(gesture, size),
    point(state, field, box) {
      if (field.dataset.field !== 'plain' || !field.value) return;
      state.cursor = Math.min(source(state).length - 1, field.value.slice(0, field.selectionStart).replace(/[\s/]/g, '').length);
      const to = letters(decipher(input, state.slip, state.steps))[state.cursor];
      box.querySelector('.window').textContent = `${source(state)[state.cursor]} → ${to}`;
      box.querySelector('[data-key="print"]').textContent = `In chữ ${to}`;
      box.querySelector('[data-field="move"]').value = state.cursor;
    },
    act(state, action, argument, value) {
      const count = source(state).length;
      if (action === 'slip' && state.slip !== value) Object.assign(state, { slip: value, cursor: 0, text: '' });
      if (action === 'side') state.side = 1 - state.side;
      if (action === 'turn') state.steps[state.side] = wrap(state.steps[state.side] + Number(argument), size);
      if (action === 'move') state.cursor = Number(value);
      if (action === 'plain') state.text = value.toUpperCase().replace(/[\s/]/g, '').replace(/[^A-Z_]/g, '_');
      if (action === 'print') {
        const buffer = [...state.text.padEnd(count, '_')];
        buffer[state.cursor] = letters(decipher(input, state.slip, state.steps))[state.cursor];
        state.text = buffer.join('');
        state.cursor = wrap(state.cursor + 1, count);
      }
    },
    status: state => `Chữ ${state.cursor + 1}/${source(state).length} / bánh ${labels[state.cursor % 2]}. In từng chữ hoặc gõ lời gốc.`,
    summary: state => `Chữ ${state.cursor + 1}/${source(state).length} / ${labels[state.cursor % 2]}`,
    read: state => ({ slip: state.slip, steps: state.steps, plain: state.text.length === source(state).length ? plain(state) : '' }),
  };
}
