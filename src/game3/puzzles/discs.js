import { esc, key, ringDrag, slider, stepper, times, valid } from '../controls.js';
import { overlap, wrap } from './rules.js';

export function discs({ input, results }) {
  const { size, sectorSize, dark, litPort } = input;
  const names = { brass: 'Đồng', mica: 'Mica' };
  const required = [results.T3[litPort], Number(results.T4.slip)];
  function dial({ metal, film, lit }, split) {
    return `<svg viewBox="-150 -150 300 300" aria-hidden="true"><circle r="147"/><circle r="116"/><circle r="52"/>
      ${times(size, index => {
        const angle = index * 360 / size;
        return `<g transform="rotate(${angle})">
          <path d="M0 -113V-53" transform="rotate(${-180 / size})" class="${index % sectorSize ? 'minor' : ''}"/>
          <text transform="translate(0 -130) rotate(${-angle})" dy="5">${index}</text>
          ${split ? `<circle cy="-98" r="9" class="${metal.includes(index) ? 'metal' : ''}"/><circle cy="-70" r="9" class="${film.includes(index) ? 'film' : ''}"/>` : `<circle cy="-84" r="13" class="${lit.includes(index) ? 'lit' : ''}"/>`}
          ${required.includes(index) ? '<path d="M-6 -117h12"/>' : dark.includes(index) ? '<path d="M-5 -121l10 8m0 -8l-10 8"/>' : ''}
        </g>`;
      })}<text dy="6">${split ? 'Hai lớp' : `${lit.length} sáng`}</text></svg>`;
  }
  return {
    initial: { brass: 0, mica: 0, layer: 'brass', split: false },
    valid: state => Object.hasOwn(names, state.layer) && typeof state.split === 'boolean' && Object.keys(names).every(layer => valid(state[layer], 0, size - 1)),
    clue: `Ô sáng ${required.join(', ')}. Ô tối ${dark.join(', ')}.`,
    reference: `<div class="paper"><b>Ổ ${esc(litPort)} = ${esc(required[0])} / Liên ${esc(results.T4.slip)}</b><p>Sáng: ${esc(required.join(' và '))}. Tối: ${esc(dark.join(' và '))}. Ba cung phải có 1, 2, 3 chớp, mỗi số một lần.</p></div>`,
    render(state) {
      const { brass, mica, layer, split } = state;
      const holes = overlap(input, brass, mica);
      const wheel = slider('turn', names[layer], state[layer], 0, size - 1, dial(holes, split), 'disc-plate');
      return `<div class="discs-unit"><div class="row">
        ${Object.entries(names).map(([id, name]) => key(`layer:${id}`, `${name} ${state[id]}`, id === layer)).join('')}
        ${key('split', 'Tách lớp', split)}</div>
        ${stepper('turn', 'nấc', wheel)}
        <div class="sectors">${holes.pulse.map((count, index) => `<div>${times(sectorSize, step => {
          const position = index * sectorSize + step;
          return `<span class="${holes.lit.includes(position) ? 'lit' : ''}">${position}</span>`;
        })}<b aria-label="${count} chớp">${count}</b></div>`).join('')}</div>
        <output class="reading">${split ? `Đồng ${holes.metal.join(' ')}<br>Mica ${holes.film.join(' ')}` : `Ô sáng: ${holes.lit.join(', ')}`}</output>
      </div>`;
    },
    drag: gesture => ringDrag(gesture, size),
    act(state, action, argument) {
      if (action === 'layer') state.layer = argument;
      if (action === 'turn') state[state.layer] = wrap(state[state.layer] + Number(argument), size);
      if (action === 'split') state.split = !state.split;
    },
    status: () => 'Chọn đĩa rồi xoay. Đồng ở ngoài, mica ở trong. Lỗ trùng nhau mới sáng. Đếm từ ô 0 theo chiều kim.',
    summary: ({ split }) => split ? '' : 'Mỗi phần sáng 1, 2 hoặc 3 ô.',
    read: ({ brass, mica }) => ({ brass, mica }),
  };
}
