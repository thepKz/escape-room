import { instrument, key, pressed, series, two } from './instrument.js';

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
      return key(number, `${two(number)}${chalk ? '<i></i>' : ''}${stain ? '<b></b>' : ''}`,
        `data-drag data-drop="${number}" ${pressed(step === number)} aria-label="${label}" style="grid-row:${4 - Math.floor(index / 6)}"`);
    });
    return `<div class="rack">${key('lime', 'Dấu vôi', `data-drag ${pressed(lime)}`)}${key('oil', 'Vệt dầu', `data-drag ${pressed(oil)}`)}</div>
      <div class="stairs">${steps}</div><output>Chân thang${step ? ` · Đã gài vào bậc ${step}` : ' · Chọn bậc để gài dải đo'}</output>`;
  },
  encode: ({ step }) => step ? two(step) : null,
  submit: 'Bẩy bậc', miss: 'Bậc gang vẫn cứng. Đối chiếu hai hàng vết.',
});
