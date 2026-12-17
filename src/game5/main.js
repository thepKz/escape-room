import '../shared/theme.css';
import '../shared/density.js';
import './game5.css';
import { registerPwa } from '../shared/pwa.js';
import { mountSafety, dockSafety } from '../shared/safety.js';
import { onboarding } from '../shared/onboarding.js';

document.head.append(Object.assign(document.createElement('link'), { rel:'icon', href:'./icons/icon-192.png' }));
registerPwa();

await mountSafety();
await onboarding(5);
await import('./ui.js');
const header = document.querySelector('#app:not([hidden]) > header');
if (header) dockSafety(header);
