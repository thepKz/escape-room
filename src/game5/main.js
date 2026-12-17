import '../shared/theme.css';
import './game5.css';
import data from '../../data/game5/charts.json';
import { registerPwa } from '../shared/pwa.js';
import { Game5Engine } from './logic.js';
import { mountUI } from './ui.js';

registerPwa();

const engine = new Game5Engine(data);
mountUI(document.getElementById('app'), engine, data, {
  home: 'index.html',
  onReplay: () => engine.reset(),
});
