import { Shell } from './shell.js';
import { createDial } from './puzzles/dial.js';
import { audio } from '../shared/audio.js';

const dialPuzzle = (cfg, signal) => (box, ctx) => {
  const d = createDial({ ...cfg, onLock: () => ctx.solve(signal) });
  box.append(d.el);
  return d;
};

const puzzles = [
  {
    id: 'tan-so',
    title: 'Dò tần số',
    room: '/img/g3-may-thu.jpg',
    brief: 'Bão làm lệch máy thu. Xoay núm đến khi tiếng nhiễu tan và có giọng nói.',
    requires: [],
    hints: [
      'Tín hiệu nằm ở khoảng giữa dải sóng, không sát hai đầu.',
      'Con số bắt đầu bằng 6 và gần 6200.',
      'Tần số đúng là 6240 kHz, sai số tối đa 15.',
    ],
    mount: dialPuzzle(
      { min: 3000, max: 9000, step: 5, target: 6240, tolerance: 15, label: 'kHz' },
      'Tần số 6240 kHz: giọng nói đứt quãng, lặp lại một dãy số.'
    ),
  },
  // ponytail: câu đố mẫu thứ hai chỉ để thử dây chuyền khoá; thay bằng câu đố thật khi có.
  {
    id: 'giai-ma',
    title: 'Giải mã băng ghi',
    room: '/img/g3-may-ghi-am.jpg',
    brief: 'Băng ghi phát chậm hơn thường lệ. Chỉnh tốc độ để nghe rõ lời.',
    requires: ['tan-so'],
    hints: [
      'Dãy số vừa thu cho biết con số cần tìm nằm trong khoảng 200 đến 300.',
      'Số đúng gần 270.',
      'Đặt đúng 273 Hz, sai số tối đa 2.',
    ],
    mount: dialPuzzle(
      { min: 100, max: 500, step: 1, target: 273, tolerance: 2, label: 'Hz' },
      'Băng ghi ở 273 Hz: đài phát thứ hai nằm ở ngọn hải đăng.'
    ),
  },
];

new Shell(document.getElementById('app'), puzzles);

const EVT = ['pointerdown', 'keydown'];
const start = () => {
  EVT.forEach((t) => removeEventListener(t, start));
  audio.ambience('radio');
  if (audio.on) audio.setOn(true);
};
EVT.forEach((t) => addEventListener(t, start));
