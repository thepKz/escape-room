import { audio } from '../../shared/audio.js';
import { prefs } from '../../shared/prefs.js';
import { esc, key, options, slider, stepper, clamp, valid, times } from '../controls.js';
import { staticLevel } from './logic.js';

export function tuner({ input, track }) {
  const { channels, peaks, width, reference, teeth, dialRange: [low, high], unit } = input;
  const position = dial => (dial - low) / (high - low);
  const peakAt = dial => peaks.find(([value]) => value === dial);
  const interference = dial => staticLevel(Math.min(...peaks.map(([value]) => Math.abs(dial - value))), 0, 5);

  let cursor = 0;
  function scope(dial, edges, side) {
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
        <circle cy="-46" r="${edges.includes(value) ? 11 : 5}"/>
        ${times(count, index => `<path d="M${(index - count / 2) * 10} 0l5 -${index % 2 ? 34 : 29} 5 ${index % 2 ? 34 : 29}"/>`)}
        ${edges.includes(value) ? `<text y="-40">${edges[0] === value ? 'T' : 'P'}</text>` : ''}</g>`;
    }).join('');
    const needle = 20 + position(dial) * 600;
    const [frequency, teethCount] = peaks[cursor];
    return `<div data-plot data-step="cursor" tabindex="0" role="slider" aria-label="Ghim bờ ${side ? 'phải' : 'trái'} bằng Enter hoặc phím cách"
      aria-valuemin="1" aria-valuemax="${peaks.length}" aria-valuenow="${cursor + 1}" aria-valuetext="${esc(frequency)}, ${esc(teethCount)} răng">
    <svg viewBox="0 0 640 142" class="scope" data-pick="peak" aria-hidden="true">
      <g class="gridlines">${times(13, index => `<path d="M${20 + index * 50} 9v83"/>`)}<path d="M20 24h600M20 48h600M20 72h600"/></g>
      <polyline points="${wave}"/><g class="combs">${comb}</g><g class="ticks">${ticks}</g>
      <g class="needle" transform="translate(${needle},0)"><path d="M0 0V109"/><path d="M-7 1H7L0 14Z"/></g>
      ${peaks.map(([value], index) => {
        const center = 20 + (value - low) * 10;
        return `<rect data-key="peak:${esc(value)}" data-drop="${esc(value)}" class="${index === cursor ? 'cursor' : ''}" x="${center - 54}" width="108" height="142" fill="transparent"/>`;
      }).join('')}
    </svg></div>`;
  }

  return {
    initial: { dial: reference.dial, edges: [null, null], side: 0, actual: null, moved: false },
    valid: state => valid(state.dial, low, high) && valid(state.side, 0, 1) &&
      Array.isArray(state.edges) && state.edges.length === 2 && state.edges.every(value => value === null || peakAt(value)) &&
      (state.actual === null || channels.includes(state.actual)),
    clue: `Trái ${teeth[0]} đỉnh / Phải ${teeth[1]} đỉnh`,
    reference: `<div class="paper ticket"><strong>Thẻ tàu Sáo Nâu</strong>
      <div><span>Trái ${esc(teeth[0])} đỉnh</span><b>${esc(width)} vạch</b><span>Phải ${esc(teeth[1])} đỉnh</span></div>
      Thử chuẩn ${esc(reference.actual)} ${esc(unit)} / Kim chỉ ${esc(reference.dial)}</div>
      <p>Chạm đỉnh sóng để ghim hoặc kéo thẻ Trái, Phải lên đỉnh. Dùng phím mũi tên chọn đỉnh rồi nhấn Enter.</p>`,
    render({ dial, edges, actual, side }) {
      const scale = times(13, index => `<i class="${index === 6 ? 'center' : ''}">${valid(dial + index - 6, low, high) && index % 3 === 0 ? dial + index - 6 : ''}</i>`);
      const knobs = slider('dial', 'Kim tần số', dial, low, high, `<div class="knob" style="--angle:${position(dial) * 300 - 150}deg"><i></i></div>`);
      return `<div class="receiver">
        <div class="radio-head"><i class="screw"></i><span>Sáo Nâu</span><output>${dial} <small>${esc(unit)}</small></output><span>${esc(low)} – ${esc(high)}</span><i class="screw missing"></i></div>
        ${scope(dial, edges, side)}
        <div class="flags">${['Trái', 'Phải'].map((name, index) => key(`side:${index}`, edges[index] ? `${name} ${edges[index]}` : name, side === index, '', { 'data-drag': index })).join('')}
          <select data-field="peak" aria-label="Chọn cụm"><option value="">Chọn cụm</option>${options(peaks.map(([value, count]) => [value, `${value}: ${count} đỉnh`]))}</select></div>
        <div class="tuning">${stepper('dial', 'tần số', knobs)}<div class="vernier" aria-hidden="true">${scale}</div></div>
        <label class="directory">Danh bạ<select data-field="channel" aria-label="Danh bạ tần số"><option value="">Chọn kênh</option>${options(channels.map(value => [value, `${value} ${unit}`]), actual)}</select></label>
      </div>`;
    },
    drag: ({ source, down }) => source === 'dial' ? ['dial', Math.round(-down / 4)] : null,
    confirm: (state, name) => name === 'cursor' && `peak:${peaks[cursor][0]}`,
    act(state, action, argument, target) {
      if (action === 'dial') {
        if (!state.moved && audio.on && !prefs.get().quiet) audio.ambience('radio');
        state.moved = true;
        state.dial = clamp(state.dial + Number(argument), low, high);
        track.staticBurst([{ noise: true, duration: 0.15 }], 0.1 + interference(state.dial));
        if (audio.on && peakAt(state.dial)) audio.tone(487, 0.15);
      } else if (action === 'side') state.side = Number(argument);
      else if (action === 'channel') state.actual = target ? Number(target) : null;
      else if (action === 'cursor') cursor = clamp(cursor + Number(argument), 0, peaks.length - 1);
      else {
        if (action === 'drop') {
          if (!['0', '1'].includes(argument)) return;
          state.side = Number(argument);
        }
        const value = Number(target ?? argument);
        if (!peakAt(value)) return;
        cursor = peaks.findIndex(([frequency]) => frequency === value);
        if (state.edges[1 - state.side] === value) state.edges[1 - state.side] = null;
        state.edges[state.side] = value;
        state.side = 1 - state.side;
        if (audio.on) audio.click();
      }
    },
    status: ({ dial, side, edges }) => `${peakAt(dial) ? `Đỉnh ${peakAt(dial)[1]} răng` : interference(dial) > 0.5 ? 'Nhiễu mạnh' : 'Rè nhẹ'} / ${edges.includes(null) ? `Chọn đỉnh để ghim bờ ${side ? 'phải' : 'trái'}.` : `Hai bờ cách ${edges[1] - edges[0]} vạch. Chỉnh kim bằng núm hoặc nút ±.`}`,
    summary: ({ side, edges }) => edges.includes(null) ? `Chọn ${side ? 'Phải' : 'Trái'}` : `${edges[1] - edges[0]} vạch`,
    read: ({ dial, edges, actual }) => ({ dial, edges, actual }),
  };
}
