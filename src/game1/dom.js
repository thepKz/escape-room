import { icons } from '../shared/icons.js';

const paths = {
  photo: 'M3 5h18v14H3zM3 16l6-6 6 6 3-3 3 3M16 9h1',
  strip: 'M2 5h20v14H2zM2 13h4l3-5 4 9 3-6 2 2h4',
  chart: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6 3V6',
  voice: 'M3 4h18v13h-8l-6 4v-4H3zM7 9h10m-10 4h6',
  settings: 'M3 7h4m4 0h10M3 17h10m4 0h4M7 4v6h4V4zM13 14v6h4v-6z',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
  layers: 'm2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  desk: 'M3 4h18v14H3zM8 21h8M12 18v3M7 8h3v6H7zM14 8h3m-3 5h3',
  plus: 'M5 12h14M12 5v14', minus: 'M5 12h14',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  pin: 'M8 3h8l-1 7 4 4H5l4-4zM12 14v7',
};

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [attr, value] of Object.entries(props)) {
    if (attr.startsWith('aria-') || attr.startsWith('data-') || attr === 'role') node.setAttribute(attr, value);
    else node[attr] = value;
  }
  node.append(...children.flat(Infinity).filter(child => child != null && child !== false));
  return node;
}

export function ico(name) {
  const icon = el('i', { 'aria-hidden': 'true' });
  icon.innerHTML = icons[name] ?? `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`;
  return icon;
}

export const button = (label, onclick, className = 'control', props = {}) =>
  el('button', { type: 'button', className, onclick, ...props }, label);
export const row = (...items) => el('div', { className: 'row' }, items);
export const text = (copy, className = '') => el('p', { className }, copy);
export const title = copy => el('h3', {}, copy);
export const fold = (label, ...body) => el('details', {}, el('summary', {}, label), body);
export const label = (name, control) => el('label', { className: 'field' }, name, control);
export function select(name, entries, value, onchange, placeholder = 'Chọn…') {
  const field = el('select', { name, onchange: () => onchange(field.value) },
    placeholder && el('option', { value: '' }, placeholder), entries.map(entry => {
      const [key, copy] = Array.isArray(entry) ? entry : [entry, entry];
      return el('option', { value: String(key) }, copy);
    }));
  field.value = value ?? '';
  return field;
}

export function timeInput(name, value, oninput) {
  const input = el('input', { type: 'text', inputMode: 'numeric', placeholder: 'hh:mm', name,
    value: value ?? '', maxLength: 5, autocomplete: 'off', oninput: () => {
      if (/^\d{3,4}$/.test(input.value)) input.value = input.value.slice(0, 2) + ':' + input.value.slice(2);
      oninput(input.value);
    } });
  return input;
}

export function diagram(width, height, contents) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = contents;
  return svg;
}
