import '../shared/theme.css';
import '/src/game2/game2.css';
import { Game2Engine } from './engine.js';
import { GameUI } from './ui.js';
import demo from './data/demo.js';
import layout from '../../data/game2/layout.json';
import { registerPwa } from '../shared/pwa.js';
registerPwa();
import { audio } from '../shared/audio.js';
import { asset } from '../shared/assets.js';

const found = import.meta.glob('../../data/game2/game2.js');
const loader = Object.values(found)[0];
const data = loader ? structuredClone((await loader()).default) : demo;
if (loader) {
  for (const [id, img] of Object.entries(layout.scenes)) if (data.scenes[id]) data.scenes[id].image = asset(img);
  for (const [id, r] of Object.entries(layout.rects)) if (data.hotspots[id]) data.hotspots[id].rect = r;
}

const engine = new Game2Engine(data);
new GameUI(engine, data, document.getElementById('app')).start();

// ponytail: ambience chỉ bật một lần sau chạm đầu; bật tiếng sau đó cần gọi lại ở UI.
addEventListener('pointerdown', () => {
  if (audio.on) audio.ambience('tower');
}, { once: true, capture: true });

// Điện thoại dọc: giữ cảnh ở giữa khi đổi cảnh hoặc xoay màn hình.
const wrap = document.querySelector('.g2-wrap');
if (wrap) {
  const center = () => { wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2; };
  new MutationObserver(center).observe(wrap, { childList: true, subtree: true });
  addEventListener('resize', center);
  requestAnimationFrame(center);
}
