import { instrument, key, art } from './instrument.js';

const spine = [1, 3, 2];
const teeth = (flipped) => flipped ? [3, 1, 2] : [2, 1, 3];

export default instrument({
  initial: false,
  move: (flipped) => !flipped,
  view(flipped) {
    const top = teeth(flipped);
    return `<div class="keyway">${art('nua-rang')}${spine.map((height, index) =>
      `<div><b style="--h:${top[index]}">${top[index]}</b><i style="--h:${height}">${height}</i></div>`).join('')}${art('nua-song')}</div>
      <output>Tổng từng rãnh: ${spine.map((height, index) => height + top[index]).join(', ')}</output>
      ${key('flip', 'Lật thanh răng', 'data-drag data-swipe')}`;
  },
  encode: (flipped) => teeth(flipped).join(''),
  submit: 'Thử chìa', miss: 'Mặt chìa chưa phẳng. Giữ sống cố định và đổi đầu thanh răng.',
});
