import { instrument, key, pressed, series, slide, two } from './instrument.js';

export default instrument({
  initial: { lime: false, oil: false, step: 0 },
  move(state, action, target) {
    if (action === 'lime' || action === 'oil') return { ...state, [action]: !state[action] };
    return { ...state, step: Number(target ?? action) };
  },
  view({ lime, oil, step }) {
    const steps = series(24, (index) => {
      const number = index + 1;
      const chalk = lime && number % 5 === 2;
      const stain = oil && number % 6 === 5;
      const label = `Bậc ${number}${chalk ? ', vôi' : ''}${stain ? ', dầu' : ''}`;
      return `<span data-step="${number}" data-drop="${number}" class="${step === number ? 'marked' : ''}" role="img" aria-label="${label}" style="grid-row:${4 - Math.floor(index / 6)}">
        ${two(number)}${chalk ? '<i></i>' : ''}${stain ? '<b></b>' : ''}</span>`;
    });
    return `<div class="rack">${key('lime', 'Dấu vôi', `data-drag ${pressed(lime)}`)}${key('oil', 'Vệt dầu', `data-drag ${pressed(oil)}`)}</div>
      <div data-reading><div class="stairs">${steps}</div><output>${step ? `Bậc ${step}` : 'Chân thang'}</output></div>
      ${slide('step', 'Gài dải đo', step, 0, 24)}`;
  },
  encode: ({ step }) => step ? two(step) : null,
  submit: 'Bẩy bậc', miss: ({ step }) => step % 5 === 2 ? 'Bậc này có vôi mà thiếu dầu.'
    : step % 6 === 5 ? 'Bậc này có dầu mà thiếu vôi.' : 'Bậc này không có dấu nào.',
});
