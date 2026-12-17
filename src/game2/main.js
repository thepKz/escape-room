import '../shared/theme.css';
import '/src/game2/game2.css';
import { Game2Engine } from './engine.js';
import { GameUI } from './ui.js';
import demo from './data/demo.js';
import { audio } from '../shared/audio.js';

const found = import.meta.glob('../../data/game2/game2.js');
const loader = Object.values(found)[0];
const data = loader ? (await loader()).default : demo;

const engine = new Game2Engine(data);
new GameUI(engine, data, document.getElementById('app')).start();

// ponytail: ambience chỉ bật một lần sau chạm đầu; bật tiếng sau đó cần gọi lại ở UI.
addEventListener('pointerdown', () => {
  if (audio.on) audio.ambience('tower');
}, { once: true, capture: true });
