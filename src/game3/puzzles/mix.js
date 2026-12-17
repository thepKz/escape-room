import { clamp, key, signed, slider, times, valid } from '../controls.js';
import { totals } from './rules.js';

export function mixer({ input, results }) {
  const { tracks, range: [low, high], target } = input;
  const names = Object.keys(tracks);
  const { noise } = results.T8;
  const levels = Object.fromEntries(names.map(name => [name, 0]));
  const count = high - low + 1;
  const row = values => values.map(signed).join('  ');
  function fader(name, state) {
    const value = state.levels[name];
    const scale = times(count, index => key(`set:${name}${index}`, signed(index + low), value === index + low, `Cần ${name} mức ${signed(index + low)}`));
    const lever = slider(name, `Cần ${name}`, value, low, high, `<i style="--level:${(value - low) / (high - low) * 100}%"></i>`, 'class="lever" aria-orientation="vertical"');
    return `<div class="fader">${key(`track:${name}`, name, state.name === name)}
      ${key(`${name}:-1`, '−', undefined, `Giảm ${name}`)}<div class="rail">${lever}<div>${scale}</div></div>
      ${key(`${name}:1`, '+', undefined, `Tăng ${name}`)}<span>${row(tracks[name])}</span></div>`;
  }
  return {
    initial: { name: names[0], levels: { ...levels } },
    valid: state => names.includes(state.name) && state.levels && names.every(name => valid(state.levels[name], low, high)),
    reference: `<div class="paper"><b>Nền · ${row(noise)}</b><p>Mỗi nấc cộng một hàng. Nấc âm trừ hàng ấy.</p>${names.map(name => `${name} : ${row(tracks[name])}`).join('<br>')}</div>`,
    render(state) {
      const sums = totals(tracks, state.levels, noise);
      return `<div class="mixing"><div class="meters ${sums.every((value, index) => value === target[index]) ? 'zero' : ''}">
        ${sums.map((value, index) => `<div>Vạch ${index + 1}<div class="gauge"><i style="--measure:${value * 5}%"></i></div><output>${signed(value)}</output></div>`).join('')}
        </div><div class="faders">${names.map(name => fader(name, state)).join('')}</div>
        <div class="row">${key('reset', 'Thử lại')}</div></div>`;
    },
    drag: ({ source, down, rect }) => [source, Math.round(-down * count / rect.height)],
    act(state, action, argument) {
      if (action === 'track') state.name = argument;
      else if (action === 'reset') state.levels = { ...levels };
      else if (action === 'set') {
        state.name = argument[0];
        state.levels[state.name] = low + Number(argument[1]);
      } else {
        state.name = action;
        state.levels[action] = clamp(state.levels[action] + Number(argument), low, high);
      }
    },
    status: state => totals(tracks, state.levels, noise).every((value, index) => value === target[index]) ? 'Bốn vạch đã về 0. Trên giấy còn một vệt dòng ngang.' : `Một nấc ${state.name} đổi bốn vạch: ${row(tracks[state.name])}.`,
    read: state => state.levels,
  };
}
