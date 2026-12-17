import { audio } from '../../shared/audio.js';
import { prefs } from '../../shared/prefs.js';
import { key, slider, stepper, clamp, valid, times } from '../controls.js';
import { staticLevel } from './logic.js';

export function tuner({ input, track }) {
  const { channels, peaks, width, reference, teeth, dialRange: [low, high], unit } = input;
  const position = dial => (dial - low) / (high - low);
  const peakAt = dial => peaks.find(([value]) => value === dial);
  const interference = dial => staticLevel(Math.min(...peaks.map(([value]) => Math.abs(dial - value))), 0, 5);

  function scope(dial, edges) {
    const ticks = times(high - low + 1, index => {
      const major = index % 10 === 0;
      const left = 20 + index * 10;
      return `<path d="M${left} 92v${major ? 19 : index % 5 ? 6 : 11}"/>${major ? `<text x="${left}" y="130">${index + low}</text>` : ''}`;
    });
    const level = 5 + interference(dial) * 12;
    const wave = times(601, index => {
      const noise = Math.sin(index * 19 + dial) * Math.sin(index * 7.8) * level;
      return `${index + 20},${(72 + noise).toFixed(1)} `;
    });
    const comb = peaks.map(([value, count]) => {
      const left = 20 + (value - low) * 10;
      return `<g transform="translate(${left} 72)" class="${edges.includes(value) ? 'flagged' : ''}">
        ${times(count, index => `<path d="M${(index - count / 2) * 10} 0l5 -${index % 2 ? 34 : 29} 5 ${index % 2 ? 34 : 29}"/>`)}
        ${edges.includes(value) ? `<text y="-47">${edges[0] === value ? 'T' : 'P'}</text>` : ''}</g>`;
    }).join('');
    const needle = 20 + position(dial) * 600;
    return `<svg viewBox="0 0 640 142" class="scope" aria-hidden="true">
      <g class="gridlines">${times(13, index => `<path d="M${20 + index * 50} 9v83"/>`)}<path d="M20 24h600M20 48h600M20 72h600"/></g>
      <polyline points="${wave}"/><g class="combs">${comb}</g><g class="ticks">${ticks}</g>
      <g class="needle" transform="translate(${needle},0)"><path d="M0 0V109"/><path d="M-7 1H7L0 14Z"/></g>
      ${peaks.map(([value], index) => {
        const left = index ? 20 + ((value + peaks[index - 1][0]) / 2 - low) * 10 : 0;
        const right = index < peaks.length - 1 ? 20 + ((value + peaks[index + 1][0]) / 2 - low) * 10 : 640;
        return `<rect data-drop="${value}" x="${left}" width="${right - left}" height="142" fill="transparent"/>`;
      }).join('')}
    </svg>`;
  }

  return {
    initial: { dial: reference.dial, edges: [null, null], side: 0, actual: null, moved: false },
    valid: state => valid(state.dial, low, high) && valid(state.side, 0, 1) &&
      Array.isArray(state.edges) && state.edges.length === 2 && state.edges.every(value => value === null || peakAt(value)) &&
      (state.actual === null || channels.includes(state.actual)),
    reference: `<div class="paper ticket"><strong>Thẻ tàu Sáo Nâu</strong>
      <div><span>Trái ${teeth[0]} răng</span><b>${width} vạch</b><span>Phải ${teeth[1]} răng</span></div>
      Thử chuẩn ${reference.actual} ${unit} · Kim chỉ ${reference.dial}</div>`,
    render({ dial, edges, actual, side }) {
      const scale = times(13, index => `<i class="${index === 6 ? 'center' : ''}">${valid(dial + index - 6, low, high) && index % 3 === 0 ? dial + index - 6 : ''}</i>`);
      const knobs = slider('dial', 'Kim tần số', dial, low, high, `<div class="knob" style="--angle:${position(dial) * 300 - 150}deg"><i></i></div>`);
      return `<div class="receiver">
        <div class="radio-head"><i class="screw"></i><span>Sáo Nâu</span><output>${dial} <small>${unit}</small></output><span>${low} – ${high}</span><i class="screw missing"></i></div>
        ${scope(dial, edges)}
        <div class="peak-row">${peaks.map(([value, count]) => key(`peak:${value}`, `<b>${value}</b><small>${count} răng</small>`, edges.includes(value), `Ghim ${value}, ${count} răng`, `data-drop="${value}"`)).join('')}</div>
        <div class="flags">${['Trái', 'Phải'].map((name, index) => key(`side:${index}`, `${name} <b>${edges[index] ?? '···'}</b>`, side === index, '', `data-drag="${index}"`)).join('')}</div>
        <div class="tuning">${stepper('dial', 'tần số', knobs)}<div class="vernier" aria-hidden="true">${scale}</div></div>
        <div class="directory"><b>Danh bạ · ${unit}</b><div>${channels.map(value => key(`channel:${value}`, value, actual === value)).join('')}</div></div>
      </div>`;
    },
    drag: ({ source, down }) => source === 'dial' && ['dial', Math.round(-down / 4)],
    act(state, action, argument, target) {
      if (action === 'dial') {
        if (!state.moved && audio.on && !prefs.get().quiet) audio.ambience('radio');
        state.moved = true;
        state.dial = clamp(state.dial + Number(argument), low, high);
        track.staticBurst([{ noise: true, duration: 0.15 }], 0.1 + interference(state.dial));
        if (audio.on && peakAt(state.dial)) audio.tone(487, 0.15);
      } else if (action === 'side') state.side = Number(argument);
      else if (action === 'channel') state.actual = Number(argument);
      else {
        if (action === 'drop') {
          if (!['0', '1'].includes(argument)) return;
          state.side = Number(argument);
        }
        const value = Number(target ?? argument);
        if (state.edges[1 - state.side] === value) state.edges[1 - state.side] = null;
        state.edges[state.side] = value;
        state.side = 1 - state.side;
        if (audio.on) audio.click();
      }
    },
    status: ({ dial, side, edges }) => `${peakAt(dial) ? `Đỉnh ${peakAt(dial)[1]} răng` : interference(dial) > 0.5 ? 'Nhiễu mạnh' : 'Rè nhẹ'} · ${edges.includes(null) ? `Chọn đỉnh để ghim bờ ${side ? 'phải' : 'trái'}.` : `Hai bờ cách ${edges[1] - edges[0]} vạch. Chỉnh kim bằng núm hoặc nút ±.`}`,
    read: ({ dial, edges, actual }) => ({ dial, edges, actual }),
  };
}
