import '../shared/theme.css';
import '../shared/density.js';
import './game5.css';
import { registerPwa } from '../shared/pwa.js';
import { dockSafety } from '../shared/safety.js';
import { mountSafety, onboarding } from '../game2/mission.js';
import '../game2/mission.css';

document.head.append(Object.assign(document.createElement('link'), { rel:'icon', href:'./icons/icon-192.png' }));
registerPwa();

await mountSafety();
await onboarding(5);
await import('./ui.js');
const header = document.querySelector('#app:not([hidden]) > header');
if (header) dockSafety(header);
