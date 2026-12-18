import { esc, key } from '../controls.js';
import { crossedPairs } from './rules.js';

export function circuit({ input }) {
  const { inputs, outputs, crossings } = input;
  const sockets = [...inputs, ...outputs.map(String)];
  const owner = (wires, socket) => inputs.find(from => wires[from] && (from === socket || String(wires[from]) === socket));

  function connect(state, left, right) {
    const { wires } = state;
    if (!inputs.includes(left)) [left, right] = [right, left];
    if (!inputs.includes(left) || !outputs.includes(Number(right))) return 'Chọn hai đầu ở hai cột khác nhau.';
    const busy = owner(wires, left) || owner(wires, right);
    if (busy) return `Dây ${busy}${wires[busy]} đang giữ ổ. Nhấc dây này trước.`;
    wires[left] = Number(right);
    state.selected = null;
  }

  return {
    initial: { wires: {}, selected: null },
    valid: ({ wires, selected }) => (selected === null || sockets.includes(selected)) && wires && typeof wires === 'object' && !Array.isArray(wires) &&
      Object.entries(wires).every(([from, to]) => inputs.includes(from) && outputs.includes(to)) && new Set(Object.values(wires)).size === Object.keys(wires).length,
    clue: 'C = A + 2, B kề D, E trên D',
    reference: `<div class="paper"><b>Phấn trên nỉ / ${esc(crossings)} cặp chéo</b><p>C dưới A 2 ổ. B kề D. E trên D. Hai dây đảo thứ tự là một cặp chéo.</p></div>
      <p>Chọn ổ chữ rồi ổ số. Có thể kéo từ chữ tới số. Chạm dây hoặc ổ chữ đã nối để nhấc.</p>`,
    render({ wires, selected }) {
      const active = owner(wires, selected);
      const column = list => list.map(id => {
        const source = owner(wires, String(id));
        const activeColumn = selected ? list === outputs : list === inputs;
        const style = source ? 'wired' : '';
        if (!activeColumn && selected !== id) return `<span data-drop="${esc(id)}" class="${style}">${esc(id)}</span>`;
        const remove = source && list === inputs;
        return key(`${remove ? 'remove' : 'port'}:${id}`, id, selected === id,
          remove ? `Nhấc dây ${id}${wires[id]}` : `Ổ ${id}${source ? `, dây ${source}${wires[source]}` : ', trống'}`,
          { 'data-drag': id, 'data-drop': id, class: style });
      }).join('');
      const pairs = crossedPairs(input, wires);
      const cables = inputs.map((from, index) => {
        if (!wires[from]) return '';
        const path = `M0 ${10 + index * 20} L100 ${wires[from] * 20 - 10}`;
        return `<g data-key="remove:${esc(from)}" class="${active === from ? 'active' : ''}"><path d="${path}"/><path d="${path}" style="stroke:var(--wire${index})"/></g>`;
      }).join('');
      return `<div class="patchboard"><div>${column(inputs)}</div>
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${cables}</svg>
        <div>${column(outputs)}</div></div>
        <div class="row plugs">${inputs.filter(from => wires[from]).map(from => `<span>${esc(from)} ${esc(wires[from])}</span>`).join('')}</div>
        <output class="reading">${pairs.length}/${esc(crossings)} cặp ${esc(pairs.join(', '))}</output>`;
    },
    act(state, action, argument, target) {
      if (action === 'drop') return connect(state, argument, target);
      if (action === 'remove') {
        delete state.wires[argument];
        state.selected = null;
      } else if (state.selected === argument) state.selected = null;
      else if (state.selected) return connect(state, state.selected, argument);
      else state.selected = argument;
    },
    status({ wires, selected }) {
      const busy = owner(wires, selected);
      if (busy) return `Ổ đã nối. Chạm dây ${busy}${wires[busy]} để nhấc.`;
      return selected ? `Đã chọn ${selected}. Chọn đầu còn lại.` : 'Chạm hai ổ để nối. Chạm dây hoặc ổ chữ để nhấc.';
    },
    summary: ({ selected }) => selected ? `Nối ${selected} với số nào?` : 'C dưới A 2 ổ.',
    read: state => state.wires,
  };
}
