export function bindDrag(root, drop, signal, selector = '[data-drag]') {
  let drag;
  let suppressClick = false;
  const listen = (type, handler) => root.addEventListener(type, handler, { signal, capture: true });
  function cancel() {
    drag?.source.classList.remove('dragging');
    drag?.over?.classList.remove('landing');
    drag = null;
  }
  listen('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    const source = event.target.closest(selector);
    if (source && !source.disabled) {
      drag = { source, id: event.pointerId, left: event.clientX, top: event.clientY };
    }
  });
  listen('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.active && Math.hypot(event.clientX - drag.left, event.clientY - drag.top) < 6) return;
    if (!drag.active) {
      drag.active = true;
      drag.source.setPointerCapture(event.pointerId);
      drag.source.classList.add('dragging');
    }
    drag.over?.classList.remove('landing');
    drag.over = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-drop]');
    if (drag.over && root.contains(drag.over)) drag.over.classList.add('landing');
    else drag.over = null;
  });
  listen('pointerup', (event) => {
    if (drag?.id !== event.pointerId) return;
    const { active, source, top, left } = drag;
    const over = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-drop]');
    cancel();
    if (!active) return;
    suppressClick = true;
    drop(source, root.contains(over) ? over : null, { dx: event.clientX - left, dy: event.clientY - top });
  });
  listen('click', (event) => {
    if (suppressClick && event.detail) {
      event.stopImmediatePropagation();
      event.preventDefault();
      suppressClick = false;
    }
  });
  listen('pointercancel', cancel);
  listen('lostpointercapture', event => {
    if (event.target === drag?.source && event.pointerId === drag.id) cancel();
  });
  signal.addEventListener('abort', cancel, { once: true });
}
