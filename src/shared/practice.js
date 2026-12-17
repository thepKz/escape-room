import { icons } from './icons.js';

function gesture(area, done, signal, pinch = false) {
  const fingers = new Map();
  let origin;
  const distance = () => {
    const [first, second] = [...fingers.values()];
    return Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY);
  };
  area.addEventListener('pointerdown', event => {
    fingers.set(event.pointerId, event);
    area.setPointerCapture(event.pointerId);
    if (fingers.size === 2) origin = distance();
  }, { signal });
  area.addEventListener('pointermove', event => {
    if (!fingers.has(event.pointerId)) return;
    if (pinch) {
      fingers.set(event.pointerId, event);
      if (fingers.size === 2 && distance() > origin + 12) done();
    } else if (Math.abs(event.clientX - fingers.get(event.pointerId).clientX) > 32) done();
  }, { signal });
  area.addEventListener('lostpointercapture', event => fingers.delete(event.pointerId), { signal });
  if (pinch) area.addEventListener('wheel', event => {
    if (event.deltaY < 0) { event.preventDefault(); done(); }
  }, { signal, passive: false });
}

export function practice(desk, step, done, signal, muted) {
  const group = document.createElement('div');
  group.className = 'practice-tools';
  const note = document.createElement('span');
  note.setAttribute('role', 'status');
  desk.append(group, note);
  const say = text => { note.textContent = text; };
  function button(label, onClick = done, icon = '') {
    const control = document.createElement('button');
    control.type = 'button';
    control.innerHTML = icon;
    control.append(label);
    control.addEventListener('click', onClick, { signal });
    group.append(control);
    return control;
  }
  function pair(first, second, hint, icon = '') {
    let selected = false;
    const select = button(first, () => {
      selected = true;
      select.setAttribute('aria-pressed', 'true');
      target.focus();
      say(hint);
    }, icon);
    const target = button(second, () => selected ? done() : say(`Chọn ${first} trước.`));
    return { select, target };
  }
  function rotate(start, increment, unit) {
    const output = document.createElement('output');
    let value = start;
    const update = () => { output.textContent = `${value}${unit} / ${start + increment}${unit}`; };
    update();
    group.append(output);
    button('+', () => { value += increment; update(); if (value === start + increment) done(); });
    button('−', () => { value = Math.max(0, value - increment); update(); });
    gesture(group, done, signal);
  }
  switch (step.successEvent) {
    case 'paper:opened':
      button('Giấy tập · Gấp đôi', done, icons.note).dataset.practice = 'paper'; break;
    case 'paper:zoomed':
    case 'stamp:zoomed': {
      const paper = step.successEvent === 'paper:zoomed';
      group.dataset.practice = paper ? 'paper-corner' : 'stamp';
      say(paper ? 'Nếp gấp nằm ở góc phải.' : 'Dấu in trên âm bản: 16:20');
      button('+', done).setAttribute('aria-label', 'Phóng to');
      gesture(group, done, signal, true);
      break;
    }
    case 'ink:focused':
    case 'ink:revealed': {
      const lens = step.successEvent === 'ink:focused';
      group.dataset.practice = lens ? 'lens' : 'uv';
      const { target } = pair(lens ? 'Kính lúp' : 'UV', lens ? 'Dòng chữ mờ' : 'Nếp gấp', 'Chọn vùng cần soi.', lens ? '' : icons.uv);
      group.addEventListener('pointermove', event => {
        if (group.querySelector('[aria-pressed=true]') && document.elementFromPoint(event.clientX, event.clientY) === target) done();
      }, { signal });
      if (!lens) button('UV tức thì');
      break;
    }
    case 'pins:linked':
    case 'ruler:placed': {
      const pins = step.successEvent === 'pins:linked';
      group.dataset.practice = pins ? 'pins' : 'points';
      pair('A', 'B', pins ? 'Đã ghim A. Chọn B để nối.' : 'Đã đặt đầu A. Chọn B.');
      break;
    }
    case 'case:started': button('Bắt đầu hồ sơ', done, icons.thread).dataset.practice = 'start'; break;
    case 'door:inspected': button('Vệt sáng trên cửa').dataset.practice = 'door'; break;
    case 'key:collected': button('Cất chìa khoá', done, icons.hand).dataset.practice = 'key'; break;
    case 'door:unlocked': {
      const { select, target } = pair('Chìa trong túi', 'Ổ khoá', 'Đã cầm chìa. Chọn ổ khoá.');
      select.dataset.practice = 'pocket-key';
      select.draggable = true;
      select.ondragstart = event => event.dataTransfer.setData('text/plain', 'key');
      target.ondragover = event => event.preventDefault();
      target.ondrop = event => { if (event.dataTransfer.getData('text/plain') === 'key') done(); };
      break;
    }
    case 'room:turned':
      group.dataset.practice = 'room';
      button('Trái', done, icons.back); button('Phải', done, icons.arrow);
      gesture(group, done, signal); break;
    case 'wicks:shown': button('Đèn dầu · 3 bấc').dataset.practice = 'hint-lamp'; break;
    case 'dial:aligned': group.dataset.practice = 'dial'; rotate(89, 1, ''); break;
    case 'morse:dot-dash': {
      group.dataset.practice = 'morse';
      const { select, target } = pair('Chấm', 'Gạch', 'Đã nhận chấm. Tiếp theo là gạch.');
      const key = button('Phím Morse', () => {});
      let start;
      key.onpointerdown = () => { start = performance.now(); };
      key.onpointerup = () => (performance.now() - start > 350 ? target : select).click();
      say('Tín hiệu: chấm, gạch.'); break;
    }
    case 'wheel:advanced': group.dataset.practice = 'wheel'; rotate(0, 1, ''); break;
    case 'transcript:opened':
      if (muted) say('Bản chép: chấm, gạch.');
      button('Bản chép', done, icons.note).dataset.practice = 'transcript'; break;
    case 'frame:chosen':
      group.dataset.practice = 'film';
      button('01', () => say('Chọn khung kế tiếp.')); button('02'); button('03', () => say('Lùi một khung.')); break;
    case 'frame:inverted': button('Đảo âm bản').dataset.practice = 'negative'; break;
    case 'stamp:read':
      group.dataset.practice = 'reading';
      say('Dấu in: 16:20'); button('16:20'); button('16:02', () => say('Xem lại phút trên dấu in: 16:20.')); break;
    case 'ruler:selected': button('Thước').dataset.practice = 'ruler'; break;
    case 'angle:aligned': group.dataset.practice = 'angle'; rotate(75, 15, '°'); break;
    case 'reading:saved': button('Lưu 90° vào sổ', done, icons.note).dataset.practice = 'record'; break;
  }
}
