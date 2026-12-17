// Icon nét đơn, 24x24, kế thừa currentColor. Không dùng emoji.
const p = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const icons = {
  hand: p('<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5V4a1.5 1.5 0 0 1 3 0v6m0-3a1.5 1.5 0 0 1 3 0v5.5m0-3a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-4.7-2.3L4 15.5a1.6 1.6 0 0 1 2.5-2L8 15"/>'),
  uv: p('<path d="M9 3h6l-1 6h-4zM10 9l-2 12h8l-2-12M3 5l2 1M21 5l-2 1M12 1v1"/>'),
  thread: p('<circle cx="5.5" cy="6" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M8 7c6 0 2 10 8 10.5"/>'),
  note: p('<path d="M5 3h14v12l-6 6H5z"/><path d="M13 21v-6h6"/>'),
  list: p('<path d="M4 6h16M4 12h16M4 18h10"/>'),
  fit: p('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  lens: p('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l6 6"/>'),
  back: p('<path d="M15 5l-7 7 7 7"/>'),
  arrow: p('<path d="M9 5l7 7-7 7"/>'),
  close: p('<path d="M6 6l12 12M18 6L6 18"/>'),
  check: p('<path d="M5 12l5 5 9-10"/>'),
  bulb: p('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'),
  sound: p('<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'),
  mute: p('<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>'),
};
