import { esc, key, options, valid } from '../controls.js';
import { strip } from './rules.js';

export function morseStrip({ input, track }) {
  const count = input.runs.length;
  const symbols = Object.entries(input.alphabet);
  const gaps = Object.values(input.gaps);
  let writing = 0;
  let playing = false;

  function waveform(state, runs) {
    const { cursor, cuts, loop } = state;
    const run = runs[cursor];
    const position = `${cursor + 1}/${count} · ${run.side} ${run.cells} ô · ${run.beats} nhịp`;
    return `<div class="pulses" aria-hidden="true">${runs.map(({ cells, side }, index) => `<i data-run="${index}" data-key="run:${index}" data-drag="${index}" data-drop="${index}" class="${side === 'im' ? 'quiet' : ''} ${cursor === index ? 'here' : ''} ${loop.includes(index) ? 'boundary' : ''}" style="flex:${Number(cells)}"></i>`).join('')}</div>
      <input type="range" data-field="cursor" aria-label="Đoạn xung" aria-valuetext="${esc(position)}" min="0" max="${count - 1}" value="${cursor}">
      <div class="row"><output>${esc(position)}</output>
        <select data-field="cut" aria-label="Ngắt tại đoạn này">${options([['', 'Liền nét'], ['|', 'Ngắt chữ |'], ['/', 'Ngắt cụm /']], cuts[cursor])}</select></div>`;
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
    clue: `${input.unit} ô/nhịp · 1 chấm · 3 gạch`,
    reference: `<div class="paper"><b>Phiếu thử · ${esc(input.unit)} ô mỗi nhịp</b><p>Vết bút ở phần im. Tin: 1 chấm, 3 gạch. Nghỉ: 1 nối nét, 3 ngắt chữ, 7 ngắt cụm.</p></div>
      <p>Kéo trên xung để lặp một đoạn. Chọn Liền nét để gỡ dấu. Bảng mã cho phép chép hoặc xóa từng ký tự.</p>`,
    stop(box) {
      playing = false;
      const playButton = box.querySelector('[data-key="play"]');
      if (playButton) playButton.textContent = 'Phát';
    },
    render(state) {
      const runs = strip(input, state.polarity);
      const { cursor, cuts, polarity, groups, loop } = state;
      const pencil = runs.map((run, index) => cuts[index] || (run.side === polarity ? run.mark ?? '?' : '')).join('');
      return `<div class="strip">
        <div class="row">${key('side', `Cực ${polarity}`, polarity === 'im', `Đổi cực, đang ở cực ${polarity}`)}${key('play', playing ? 'Dừng' : loop.length ? 'Bỏ lặp' : 'Phát')}</div>
        ${waveform(state, runs)}
        <div class="pencil">${esc(pencil)}</div>
        <div class="row">${groups.map((text, index) => `<label>Cụm ${index + 1} <input data-field="write:${index}" value="${esc(text)}" autocomplete="off" size="2" maxlength="2"></label>`).join('')}
          <select data-field="type" aria-label="Bảng mã"><option value="">Bảng mã</option><option value="back">Xóa</option>${options(symbols.map(([letter, code]) => [letter, `${letter}   ${code}`]))}</select></div></div>`;
    },
    focus(state, field) { if (field?.startsWith('write:')) writing = Number(field.at(-1)); },
    act(state, action, argument, value, box) {
      const wasPlaying = playing;
      playing = false;
      if (action === 'play') {
        if (wasPlaying || state.loop.length) state.loop = [];
        else play(state, box);
      }
      if (action === 'drop') {
        state.loop = [Number(argument), Number(value)].sort((left, right) => left - right);
        play(state, box);
      }
      if (action === 'side') state.polarity = state.polarity === 'im' ? 'rè' : 'im';
      if (action === 'run') state.cursor = Number(argument);
      if (action === 'cursor') state.cursor = Number(value);
      if (action === 'cut') state.cuts[state.cursor] = value;
      if (action === 'write') {
        state.groups[Number(argument)] = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 2);
        box.querySelector(`[data-field="write:${argument}"]`).value = state.groups[Number(argument)];
      }
      if (action === 'type' && value !== 'back') {
        if (state.groups[writing].length === 2 && state.groups[1 - writing].length < 2) writing = 1 - writing;
        state.groups[writing] = (state.groups[writing] + value).slice(0, 2);
      }
      if (action === 'type' && value === 'back') {
        if (!state.groups[writing]) writing = 1 - writing;
        state.groups[writing] = state.groups[writing].slice(0, -1);
      }
    },
    status: ({ loop }) => loop.length ? `Lặp đoạn ${loop[0] + 1} đến ${loop[1] + 1}.` : 'Đặt dấu vào đoạn nghỉ. Chạm lại để gỡ, chạm bảng để chép.',
    summary: ({ loop }) => loop.length ? `Lặp ${loop[0] + 1}–${loop[1] + 1}` : 'Bốn ký tự',
    read: ({ polarity, cuts, groups }) => ({ polarity, cuts, groups }),
  };
}
