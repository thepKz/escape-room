import { icons } from '../shared/icons.js';

const info = '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/></svg>';

const batch = 6;

export function information(label, content, { face = info, style = 'information', id = '', shortcuts = [] } = {}) {
  const pages = Array.isArray(content) ? content : [content];
  return `<button type="button" data-read aria-haspopup="dialog" class="${style}" ${id ? `id="${id}"` : ''} title="${label}" aria-label="${label}">${face}</button>
    <dialog class="reader" aria-label="${label}">
      <header><h2>${label}</h2><button type="button" data-close aria-label="Đóng" autofocus>${icons.close}</button></header>
      ${shortcuts.length ? `<div class="shortcuts">${shortcuts.map(({ title, icon }, index) =>
        `<button type="button" data-page="${index}" aria-pressed="${index === 0}" aria-label="${index + 1}. ${title}" title="${title}" ${index >= batch ? 'hidden' : ''}>${icon}${index + 1}</button>`).join('')}</div>` : ''}
      <div aria-live="polite" aria-atomic="true">${pages.map((page, index) => `<article ${index ? 'hidden' : ''}>${page}</article>`).join('')}</div>
      ${pages.length > 1 ? `<nav aria-label="Lật trang">
        <button type="button" data-turn="-1" aria-label="Trang trước">${icons.back}</button>
        <span aria-live="polite">1 / ${pages.length}</span>
        <button type="button" data-turn="1" aria-label="Trang sau">${icons.arrow}</button></nav>` : ''}
      <div data-safety-slot></div>
    </dialog>`;
}

export function bindReader(desk) {
  desk.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-read')) return button.nextElementSibling.showModal();
    const dialog = button.closest('.reader');
    if (!dialog) return;
    if (button.hasAttribute('data-close')) dialog.close();
    if (button.dataset.turn || button.dataset.page) {
      const pages = [...dialog.querySelectorAll('article')];
      const current = pages.findIndex(page => !page.hidden);
      const next = button.dataset.turn ? (current + Number(button.dataset.turn) + pages.length) % pages.length : Number(button.dataset.page);
      for (const shortcut of dialog.querySelectorAll('[data-page]')) {
        const index = Number(shortcut.dataset.page);
        shortcut.hidden = Math.floor(index / batch) !== Math.floor(next / batch);
        shortcut.setAttribute('aria-pressed', String(index === next));
      }
      pages[current].hidden = true;
      pages[next].hidden = false;
      dialog.querySelector('nav span').textContent = `${next + 1} / ${pages.length}`;
    }
  });
}
