import { esc, key, signed, valid } from '../controls.js';
import { totals } from './rules.js';

export function mixer({ input, results }) {
  const { tracks, range: [low, high], target } = input;
  const names = Object.keys(tracks);
  const { noise } = results.T8;
  const levels = Object.fromEntries(names.map(name => [name, 0]));
  const row = values => values.map(signed).join('  ');
  function fader(name, state) {
    const value = state.levels[name];
    return `<label class="fader"><b>${esc(name)}</b><span>${esc(row(tracks[name]))}</span>
      <input type="range" data-field="level:${esc(name)}" aria-label="Cần ${esc(name)}" min="${esc(low)}" max="${esc(high)}" value="${value}">
      <output>${signed(value)}</output></label>`;
  }
  return {
    initial: { name: names[0], levels: { ...levels } },
    valid: state => names.includes(state.name) && state.levels && names.every(name => valid(state.levels[name], low, high)),
    clue: `Ban đầu: ${row(noise)}`,
    reference: `<div class="paper"><b>Nền / ${esc(row(noise))}</b><p>Mỗi nấc cộng một hàng. Nấc âm trừ hàng ấy.</p>${names.map(name => `${esc(name)} : ${esc(row(tracks[name]))}`).join('<br>')}</div>`,
    render(state) {
      const sums = totals(tracks, state.levels, noise);
      return `<div class="mixing"><div class="meters ${sums.every((value, index) => value === target[index]) ? 'zero' : ''}">
        ${sums.map((value, index) => `<div><div class="gauge"><i style="--measure:${value * 5}%"></i></div><output aria-label="Số thứ ${index + 1}">${signed(value)}</output></div>`).join('')}
        </div><div class="faders">${names.map(name => fader(name, state)).join('')}</div>
        <div class="row">${key('reset', 'Đặt lại')}</div></div>`;
    },
    act(state, action, argument, value) {
      if (action === 'reset') state.levels = { ...levels };
      if (action === 'level') {
        state.name = argument;
        state.levels[argument] = Number(value);
      }
    },
    summary: state => `${totals(tracks, state.levels, noise).filter(value => value === 0).length}/4 về 0`,
    status: state => totals(tracks, state.levels, noise).every((value, index) => value === target[index]) ? 'Bốn vạch đã về 0. Trên giấy còn một vệt dòng ngang.' : `Một nấc ${state.name} đổi bốn vạch: ${row(tracks[state.name])}.`,
    read: state => state.levels,
  };
}
