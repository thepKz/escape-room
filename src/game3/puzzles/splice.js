import { key, valid } from '../controls.js';
import { pieceAt } from './rules.js';

export function splice({ input, results, track }) {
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
    reference: `<div class="paper"><b>Gá ${startPort} = ${start} · Gá ${endPort} = ${end}</b><p>Chạm hai mẩu để đổi chỗ. Soi gương: đảo cả mép và tiếng. Mũi tên ${forward} chỉ chạy xuôi.</p></div>`,
    render({ order, selected, slow }) {
      const rows = order.map((token, index) => {
        const { id, edges, words } = pieceAt(input, token);
        const caption = `<b>${token.replace('-', '−')}</b><span>${edges[0]}</span>${words.join(' ')}<span>${edges[1]}</span>`;
        return `<div class="piece" data-piece="${index}">
          ${key(`piece:${index}`, caption, index === selected, '', `data-drag="${index}" data-drop="${index}"`)}
          ${id === forward ? '<strong>Xuôi</strong>' : key(`flip:${index}`, 'Đảo', token.endsWith('-'), `Đảo mẩu ${id}`)}
          ${key(`listen:${index}`, 'Nghe', undefined, `Nghe mẩu ${id}`, `data-drag="ear${index}" data-drop="ear${index}"`)}
        </div>`;
      }).join('');
      return `<div class="recorder"><div class="reels" aria-hidden="true"><i></i><i></i></div>
        <div class="row">Đầu ${start} ${key('slow', 'Nửa tốc độ', slow)}${key('all', 'Cả dải')} Cuối ${end}</div>${rows}
        <output class="reading">${order.flatMap(token => pieceAt(input, token).words).join(' ')}</output></div>`;
    },
    act(state, action, argument, target, box) {
      const index = Number(argument);
      const { selected, order } = state;
      if (action === 'slow') state.slow = !state.slow;
      if (action === 'drop') {
        if (argument.startsWith('ear')) {
          const from = Number(argument.slice(3));
          const to = Number(target.replace('ear', ''));
          const first = Math.min(from, to);
          track.speech(order.slice(first, Math.max(from, to) + 1), { rate: state.slow ? 0.5 : 1 });
          return `Nghe từ mẩu ${order[first]} đến ${order[Math.max(from, to)]}.`;
        }
        swap(state, index, Number(target.replace('ear', '')));
      }
      if (action === 'piece') {
        if (selected === null) state.selected = index;
        else swap(state, index, selected);
      }
      if (action === 'flip') order[index] = order[index][0] + (order[index][1] === '+' ? '-' : '+');
      if (action === 'all' || action === 'listen') {
        track.speech(action === 'all' ? order : [order[index]], { rate: state.slow ? 0.5 : 1, tick: offset => {
          box.querySelector('.playing')?.classList.remove('playing');
          if (offset !== null) box.querySelector(`[data-piece="${action === 'all' ? offset : index}"]`)?.classList.add('playing');
        } });
      }
    },
    status: ({ order, selected }) => selected === null ? `Nối từ ${start} đến ${end}. Hai mép chạm nhau phải cùng số.` : `Đang giữ ${order[selected]}. Chọn mẩu đổi chỗ.`,
    read: ({ order }) => ({ order }),
  };
}
