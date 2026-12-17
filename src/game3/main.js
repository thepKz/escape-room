import data from '../../data/game3/puzzles.json';
import { Shell } from './shell.js';
import { mountSafety, dockSafety } from '../shared/safety.js';
import { onboarding } from '../shared/onboarding.js';
import { registerPwa } from '../shared/pwa.js';
import '../shared/density.js';

registerPwa();
await mountSafety();
await onboarding(3);
const shell = new Shell(document.getElementById('app'), data);
dockSafety(document.querySelector('#app > header'));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) shell.silence();
});
window.addEventListener('pagehide', event => {
  if (event.persisted) shell.silence();
  else shell.dispose();
});
