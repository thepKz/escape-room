import '../shared/theme.css';
import '../shared/density.js';
import './game4.css';
import data from '../../data/game4/frames.json';
import reel from '../../data/game4/shore.json';
import { Campaign } from './campaign.js';
import { mountBench } from './bench.js';
import { lightTable } from './light-table.js';
import { checkShore, wrongField } from './shore.js';
import { Game4Engine } from './logic.js';
import { createUI } from './ui.js';
import { registerPwa } from '../shared/pwa.js';
import { audio } from '../shared/audio.js';
import { icons } from '../shared/icons.js';
import { mountSafety, dockSafety } from '../shared/safety.js';
import { story } from '../shared/mission.js';
import stories from '../../data/shared/stories.json' with { type:'json' };

document.head.append(Object.assign(document.createElement('link'), { rel:'icon', href:'./icons/icon-192.png' }));
registerPwa();
await mountSafety();
await story('film', stories.film);

const campaign = new Campaign('game4', Game4Engine, data, reel, checkShore);
const engine = campaign.first;
const ui = createUI(document.getElementById('app'), engine, data, campaign);

// Nền âm sau lần chạm đầu (trình duyệt chặn tự phát).
const startAmbience = () => { if (audio.on) audio.ambience('quiet'); };
addEventListener('pointerdown', startAmbience, { once: true });
addEventListener('keydown', startAmbience, { once: true });

const slot = ui.slot;

const back = document.createElement('a');
back.className = 'btn ghost';
back.href = 'index.html';
back.setAttribute('aria-label', 'Về trang chính');
back.innerHTML = `${icons.back}<span>Về</span>`;

const restart = document.createElement('button');
restart.type = 'button';
restart.className = 'btn ghost';
restart.textContent = 'Chơi lại';

// Xoá tiến độ không hoàn tác: bấm hai lần.
let armed = false;
let timer = 0;
restart.addEventListener('click', () => {
  if (!armed) {
    armed = true;
    restart.textContent = 'Xác nhận xoá';
    timer = setTimeout(() => { armed = false; restart.textContent = 'Chơi lại'; }, 3500);
    return;
  }
  clearTimeout(timer);
  armed = false;
  restart.textContent = 'Chơi lại';
  engine.reset();
  ui.reset();
});

slot.append(back, restart);
const firstHeader = document.querySelector('.g4-top');
dockSafety(firstHeader);
mountBench(campaign, { firstTitle:'Cuộn đầu', firstHeader, evidence:lightTable(data, reel), report:ui.report,
  diagnose:(level, values) => wrongField(level, values, data, reel) });
