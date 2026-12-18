import sharp from 'sharp';

function luminance(rgb) {
  const [red, green, blue] = rgb.map(value => value / 255).map(value =>
    value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return .2126 * red + .7152 * green + .0722 * blue;
}

function ratio(ink, paper, opacity) {
  const foreground = luminance(paper.map((channel, index) => channel + opacity * (ink[index] - channel)));
  const background = luminance(paper);
  return (Math.max(foreground, background) + .05) / (Math.min(foreground, background) + .05);
}

async function collect(iconSelector) {
  await document.fonts.ready;
  await Promise.all([...document.images].filter(image => image.offsetWidth && image.getBoundingClientRect().top < innerHeight).map(image => image.decode()));
  const scope = document.activeElement.closest('dialog[open]') || document.querySelector('dialog[open]') || document.body;
  const hitTesting = document.createElement('style');
  hitTesting.textContent = 'svg :is(path,polyline,circle), [role=status] { pointer-events:visiblePainted !important; }';
  document.head.append(hitTesting);
  const runs = [];
  const rgb = color => color.match(/[\d.]+/g).map(Number);
  function add(element, rects, label, type) {
    if (element.closest(':disabled') || !element.checkVisibility({ visibilityProperty:true, opacityProperty:true })) return;
    const style = getComputedStyle(element, type === 'placeholder' ? '::placeholder' : null);
    const size = parseFloat(style.fontSize);
    const kind = type === 'icon' ? 'icon' : size >= 24 || (Number(style.fontWeight) >= 700 && size >= 14 * 4 / 3) ? 'large' : 'text';
    const color = type === 'icon' ? (style.stroke === 'none' ? style.fill : style.stroke) : type === 'svg' ? style.fill : style.color;
    const ink = rgb(color);
    let opacity = (ink[3] ?? 1) * (type === 'placeholder' ? Number(style.opacity) : 1);
    for (let parent = element; parent; parent = parent.parentElement) opacity *= Number(getComputedStyle(parent).opacity);
    const halo = type === 'svg' && style.paintOrder.startsWith('stroke') && style.stroke !== 'none' && parseFloat(style.strokeWidth) >= 2 ? rgb(style.stroke) : null;
    const points = [];
    for (const rect of rects) {
      const field = type === 'field' || type === 'placeholder';
      const nativeButton = element.matches('select,input[type=number],input[type=time]') ? 20 : 0;
      const left = Math.max(0, rect.left + (field ? parseFloat(style.paddingLeft) : 0));
      const right = Math.min(innerWidth, rect.right - (field ? parseFloat(style.paddingRight) + nativeButton : 0));
      if (left >= right || rect.bottom <= 0 || rect.top >= innerHeight) continue;
      const columns = Math.ceil((right - left) / 10);
      for (let column = 0; column < columns; column++) {
        const posX = Math.floor(left + (column + .5) * (right - left) / columns);
        for (const part of [.33, .5, .67]) {
          const posY = Math.floor(rect.top + part * rect.height);
          if (posY < 0 || posY >= innerHeight) continue;
          const top = document.elementFromPoint(posX, posY);
          if (style.pointerEvents !== 'none' && !element.contains(top)) continue;
          points.push([posX, posY]);
        }
      }
    }
    if (points.length) runs.push({ kind, ink, opacity, halo, points, label:`${element.localName}.${element.getAttribute('class') || ''} ${label.slice(0,32)}` });
  }
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  const range = new Range();
  for (let node; (node = walker.nextNode());) {
    const element = node.parentElement;
    if (!node.data.trim() || element.closest('script,style,option,svg title')) continue;
    range.selectNodeContents(node);
    add(element, range.getClientRects(), node.data.trim(), element.closest('svg') ? 'svg' : 'text');
  }
  for (const icon of scope.querySelectorAll(iconSelector)) {
    const parent = icon.closest('button,a,summary') || icon.parentElement;
    add(icon, icon.getClientRects(), parent.getAttribute('aria-label') || parent.className || parent.localName, 'icon');
  }
  for (const field of scope.querySelectorAll('input:not([type=range],[type=checkbox],[type=radio]),textarea,select')) {
    const placeholder = field.matches(':placeholder-shown');
    if (field.value || placeholder || field.selectedOptions?.length) add(field, field.getClientRects(), field.name, placeholder ? 'placeholder' : 'field');
  }
  hitTesting.remove();
  return runs;
}

const icons = 'svg[viewBox="0 0 24 24"]';
const hideInk = `*, *::placeholder { -webkit-text-fill-color: transparent !important; text-shadow: none !important;
  caret-color: transparent !important; text-decoration-color: transparent !important; }
  ${icons} { visibility: hidden !important; } svg text { fill: transparent !important; }`;

export async function measure(page) {
  const runs = await page.evaluate(collect, icons);
  const background = await page.screenshot({ style:hideInk, scale:'css', animations:'disabled' });
  const { data, info } = await sharp(background).removeAlpha().raw().toBuffer({ resolveWithObject:true });
  return runs.map(({ kind, label, ink, opacity, halo, points }) => {
    let lowest = Infinity, location;
    for (const [posX, posY] of points) {
      const index = (posY * info.width + posX) * 3;
      const paper = halo || [...data.subarray(index, index + 3)];
      const value = ratio(ink, paper, opacity);
      if (value < lowest) {
        lowest = value;
        location = `${posX},${posY} ${ink}/${paper}`;
      }
    }
    return { kind, label, lowest, location, limit:kind === 'text' ? 4.5 : 3 };
  });
}
