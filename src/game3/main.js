import data from '../../data/game3/puzzles.json';
import { Shell } from './shell.js';
import { mountSafety, dockSafety } from '../shared/safety.js';
import { onboarding } from '../shared/onboarding.js';
import { registerPwa } from '../shared/pwa.js';

registerPwa();
await mountSafety();
await onboarding(3);
new Shell(document.getElementById('app'), data);
dockSafety(document.querySelector('#app > header'));
