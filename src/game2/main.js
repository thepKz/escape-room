import '../shared/theme.css';
import './game2.css';
import './mech/instruments.css';
import { Game2Engine } from './engine.js';
import { GameUI } from './ui.js';
import story from '../../data/game2/game2.js';
import layout from '../../data/game2/layout.json';
import { registerPwa } from '../shared/pwa.js';

registerPwa();
const data = structuredClone(story);
for (const [id, image] of Object.entries(layout.scenes)) data.scenes[id].image = image;
for (const [id, rect] of Object.entries(layout.rects)) data.hotspots[id].rect = rect;
const engine = new Game2Engine(data);
new GameUI(engine, data, document.getElementById('app')).start();
