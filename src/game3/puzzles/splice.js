import { esc, options, valid } from '../controls.js';
import { pieceAt } from './rules.js';

export function splice({ input, results, track, onReverse }) {
  const { pieces, startPort, endPort, forward } = input;
  const start = results.T3[startPort];
  const end = results.T3[endPort];
  const range = index => valid(index, 0, pieces.length - 1);
  function swap(state, first, second) {
    const { order } = state;
    [order[first], order[second]] = [order[second], order[first]];
    state.selected = null;
  }

  return {
    initial: { order: pieces.map(piece => piece.id + '+'), selected: null, slow: false },
    valid: ({ order, selected, slow }) => (selected === null || range(selected)) && typeof slow === 'boolean' &&
      Array.isArray(order) && order.length === pieces.length && order.every(token => typeof token === 'string' && pieceAt(input, token)) &&
      new Set(order.map(token => token[0])).size === pieces.length && order.includes(forward + '+'),
    clue: `Đầu ${start} / Cuối ${end}`,
    reference: `<div class="paper"><b>Gá ${esc(startPort)} = ${esc(start)} / Gá ${esc(endPort)} = ${esc(end)}</b><p>Chạm hai mẩu để đổi chỗ. Soi gương: đảo cả mép và tiếng. Mũi tên ${esc(forward)} chỉ chạy xuôi.</p></div>
      <p>Chọn mẩu rồi chọn Đảo. Chọn Nghe để phát một mẩu, đoạn nối tiếp hoặc cả dải.</p>`,
    render({ order, selected, slow }) {
      const rows = order.map((token, index) => {
        const { edges, words } = pieceAt(input, token);
        return `<button class="piece" data-key="piece:${index}" data-piece="${index}" data-drag="${index}" data-drop="${index}" aria-pressed="${selected === index}">
          <b>${esc(token.replace('-', '−'))}</b><span>${esc(edges[0])}</span>${esc(words.join(' '))}<span>${esc(edges[1])}</span></button>`;
      }).join('');
      const ranges = order.flatMap((token, first) => order.slice(first).map((last, index) =>
        [`${first}:${first + index}`, index ? `${token} đến ${last}` : `Mẩu ${token}`]));
      const canFlip = selected !== null && !order[selected].startsWith(forward);
      return `<div class="recorder"><div class="reels" aria-hidden="true"><i></i><i></i></div>
        ${rows}<div class="row">
          <button data-key="flip" ${canFlip ? '' : 'disabled'}>Đảo ${selected === null ? '' : esc(order[selected][0])}</button>
          <select data-field="listen" aria-label="Nghe băng"><option value="">Nghe / ${slow ? '0,5' : '1'}×</option>
            <option value="slow">${slow ? 'Tốc độ thường' : 'Nửa tốc độ'}</option><option value="all">Cả dải</option>${options(ranges)}</select>
        </div></div>`;
    },
    act(state, action, argument, target, box) {
      const index = Number(argument);
      const { selected, order } = state;
      if (action === 'drop') swap(state, index, Number(target));
      if (action === 'piece') {
        if (selected === null) state.selected = index;
        else swap(state, index, selected);
      }
      if (action === 'flip' && selected !== null && !order[selected].startsWith(forward)) {
        order[selected] = order[selected][0] + (order[selected][1] === '+' ? '-' : '+');
        if (order[selected].endsWith('-')) onReverse?.();
        state.selected = null;
      }
      if (action === 'listen') {
        if (target === 'slow') { state.slow = !state.slow; return; }
        const [first, last] = target === 'all' ? [0, order.length - 1] : target.split(':').map(Number);
        track.speech(order.slice(first, last + 1), { rate: state.slow ? 0.5 : 1, tick: offset => {
          box.querySelector('.playing')?.classList.remove('playing');
          if (offset !== null) box.querySelector(`[data-piece="${first + offset}"]`)?.classList.add('playing');
        } });
      }
    },
    status: ({ order, selected }) => {
      const instruction = selected === null ? `Nối từ ${start} đến ${end}. Hai mép chạm nhau phải cùng số.` : `Đang giữ ${order[selected]}. Chọn mẩu đổi chỗ.`;
      return `${instruction} Bản chép: ${order.flatMap(token => pieceAt(input, token).words).join(' ')}`;
    },
    summary: ({ order, selected }) => selected === null ? 'Chọn một đoạn' : `Đã chọn ${order[selected]}`,
    read: ({ order }) => ({ order }),
  };
}
