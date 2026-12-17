import '../shared/theme.css';
import '../shared/density.js';
import './game5.css';
import { registerPwa } from '../shared/pwa.js';
import { mountSafety, dockSafety } from '../shared/safety.js';
import { onboarding } from '../shared/onboarding.js';

registerPwa();

await mountSafety();
await onboarding(5);
await import('./ui.js');
dockSafety(document.querySelector('#app > header'));
