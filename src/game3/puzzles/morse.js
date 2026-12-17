import { clamp, key, times, valid } from '../controls.js';
import { strip } from './rules.js';

export function morseStrip({ input, track }) {
  const count = input.runs.length;
  const symbols = Object.entries(input.alphabet);
  const gaps = Object.values(input.gaps);
  let writing = 0;
  let playing = false;

  function waveform(state, runs) {
    const { cursor, cuts, loop } = state;
    const first = clamp(cursor - 3, 0, count - 7);
    return `<div class="pulses" aria-hidden="true">${runs.map(({ cells, side }, index) => `<i data-run="${index}" class="${side === 'im' ? 'quiet' : ''} ${cursor === index ? 'here' : ''} ${loop.includes(index) ? 'boundary' : ''}" style="flex:${cells}"></i>`).join('')}</div>
      <div class="runs">${times(7, index => {
        const selected = first + index;
        const run = runs[selected];
        return key(`run:${selected}`, `<small>${selected + 1}</small><b>${run.side}</b>${run.cells}${cuts[selected]}`, selected === cursor, `Đoạn ${selected + 1}, ${run.side} ${run.cells} ô ${cuts[selected]}`, `data-drag="${selected}" data-drop="${selected}"`);
      })}</div>`;
  }

  function play(state, box) {
    const [start, end] = state.loop.length ? state.loop : [0, count - 1];
    const segments = strip(input, state.polarity).map(({ cells, side }, index) => ({ index, noise: side === 'rè', duration: cells * 0.085 }));
    playing = true;
    track.staticBurst(segments.slice(start, end + 1), 0.9, index => {
      box.querySelector('.playing')?.classList.remove('playing');
      if (index !== null) box.querySelector(`[data-run="${index}"]`)?.classList.add('playing');
      else {
        playing = false;
        box.querySelector('[data-key="play"]').textContent = 'Phát';
      }
    }, !!state.loop.length);
  }

  return {
    initial: { cursor: 0, polarity: 'rè', groups: ['', ''], cuts: Array(count).fill(''), loop: [] },
    valid: state => valid(state.cursor, 0, count - 1) && ['im', 'rè'].includes(state.polarity) &&
      Array.isArray(state.cuts) && state.cuts.length === count && state.cuts.every(cut => gaps.includes(cut)) &&
      Array.isArray(state.loop) && [0, 2].includes(state.loop.length) && state.loop.every(index => valid(index, 0, count - 1)) &&
      Array.isArray(state.groups) && state.groups.length === 2 && state.groups.every(text => typeof text === 'string' && /^[A-Z0-9]{0,2}$/.test(text)),
    reference: `<div class="paper"><b>Phiếu thử · ${input.unit} ô mỗi nhịp</b><p>Vết bút ở phần im. Tin: 1 chấm, 3 gạch. Nghỉ: 1 nối nét, 3 ngắt chữ, 7 ngắt cụm.</p></div>`,
    render(state) {
      const runs = strip(input, state.polarity);
      const { cursor, cuts, polarity, groups, loop } = state;
      const pencil = runs.map((run, index) => cuts[index] || (run.side === polarity ? run.mark ?? '?' : '')).join('');
      return `<div class="strip">
        <div class="row">${['im', 'rè'].map(side => key(`side:${side}`, `Cực ${side}`, polarity === side)).join('')}${key('play', playing ? 'Dừng' : 'Phát')}${loop.length ? key('clear', 'Bỏ lặp') : ''}</div>
        ${waveform(state, runs)}
        <div class="row">${key('next:-1', 'Lùi')}<output>${cursor + 1}/${count} · ${runs[cursor].side} ${runs[cursor].cells} ô · ${runs[cursor].beats} nhịp</output>${key('next:1', 'Tới')}</div>
        <div class="row">${key('cut:|', 'Ngắt chữ |', cuts[cursor] === '|')}${key('cut:/', 'Ngắt cụm /', cuts[cursor] === '/')}</div>
        <div class="pencil">${pencil}</div>
        <div class="row">${groups.map((text, index) => `<label>Cụm ${index + 1} <input data-field="write:${index}" value="${text}" autocomplete="off" size="2" maxlength="4"></label>`).join('')}${key('back', 'Xóa')}</div>
        <div class="alphabet">${symbols.map(([letter, code]) => key(`type:${letter}`, `<b>${letter}</b><span>${code}</span>`)).join('')}</div></div>`;
    },
    focus(state, field) { if (field?.startsWith('write:')) writing = Number(field.at(-1)); },
    act(state, action, argument, value, box) {
      const wasPlaying = playing;
      playing = false;
      if (action === 'play' && !wasPlaying) play(state, box);
      if (action === 'drop') {
        state.loop = [Number(argument), Number(value)].sort((left, right) => left - right);
        play(state, box);
      }
      if (action === 'clear') state.loop = [];
      if (action === 'side') state.polarity = argument;
      if (action === 'run') state.cursor = Number(argument);
      if (action === 'next') state.cursor = clamp(state.cursor + Number(argument), 0, count - 1);
      if (action === 'cut') state.cuts[state.cursor] = state.cuts[state.cursor] === argument ? '' : argument;
      if (action === 'write') {
        state.groups[Number(argument)] = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 2);
        box.querySelector(`[data-field="write:${argument}"]`).value = state.groups[Number(argument)];
      }
      if (action === 'type') {
        if (state.groups[writing].length === 2 && state.groups[1 - writing].length < 2) writing = 1 - writing;
        state.groups[writing] = (state.groups[writing] + argument).slice(0, 2);
      }
      if (action === 'back') {
        if (!state.groups[writing]) writing = 1 - writing;
        state.groups[writing] = state.groups[writing].slice(0, -1);
      }
    },
    status: ({ loop }) => loop.length ? `Lặp đoạn ${loop[0] + 1} đến ${loop[1] + 1}.` : 'Đặt dấu vào đoạn nghỉ. Chạm lại để gỡ, chạm bảng để chép.',
    read: ({ polarity, cuts, groups }) => ({ polarity, cuts, groups }),
  };
}
