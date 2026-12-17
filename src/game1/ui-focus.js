import { button, el, fold, ico, label, row, select, text, timeInput, title } from './dom.js';
import { blocked, cost, current, dossier, ended, grade, hintWait, points, sheet, threadError, total } from './game.js';
import { layerNames } from './ui-overlay.js';

const verbs = { 'khớp': 'xác nhận', 'bác': 'bác', 'trước': 'xảy ra trước' };
const edgeText = ([from, relation, to]) => `${from} ${verbs[relation]} ${to}`;
const fieldValues = (focus, answer) => Object.keys(focus.fields).map(name => answer[name]).join(' · ');

function threadList(ui) {
  return sheet(ui.store.state).threads.map((edge, index) => el('div', { className: 'wire' },
    el('span', { className: `verb-${edge[1]}` }, edgeText(edge)),
    button('Gỡ', () => {
      ui.store.send('remove', { value: index });
      ui.refresh();
    }, 'minor', { 'aria-label': `Gỡ dây ${index + 1}` })));
}

export function thread(ui, view) {
  const { store } = ui, { state } = store;
  const focus = current(state);
  const options = [...state.opened].sort().map(id => [id, `${id} · ${points.get(id).point.location}`]);
  const preview = el('div', { className: 'comparison' });
  function compare() {
    preview.replaceChildren();
    for (const id of [from.value, to.value]) {
      if (!id) continue;
      const { doc, point } = points.get(id);
      preview.append(button([el('strong', {}, `${id} · ${doc.title}`), text(point.text)], () => ui.openDoc(doc.id, id), 'jump'));
    }
    store.send('view', { value: { page: 'thread', from: from.value, relation: relation.value, to: to.value } });
  }
  const from = select('from', options, view.from ?? state.pin, compare);
  const to = select('to', options, view.to, compare);
  const relation = select('relation', dossier.scoring.relations.map(name => [name, verbs[name]]), view.relation, compare);
  function connect() {
    const value = [from.value, relation.value, to.value];
    const error = threadError(store.state, value);
    if (error) return ui.toast(error);
    store.send('thread', { value });
    ui.go('thread', {}, true);
    ui.toast(edgeText(value));
  }
  compare();
  const count = sheet(state).threads.length;
  return [title(`${focus.id} · ${focus.title}`),
    fold('Mục cần nối', text(focus.question), el('ul', {}, focus.slots.map(slot => el('li', {}, slot))),
      text('Đọc từ đầu thứ nhất sang đầu thứ hai. Chỉ “xác nhận” được đảo hai đầu. Lời khai và bản chép cùng lời đó chỉ tính một nguồn.'),
      text('Nối một dây cho mỗi mục, không cần đúng thứ tự. Chỉ kiểm khi nộp.')),
    count > 0 && fold(`Đã nối ${count}/${dossier.scoring.threadsPerFocus}`, threadList(ui)),
    options.length < 2 ? [text('Mở ít nhất hai vị trí để kéo chỉ giữa các dòng.'), button('Mở hồ sơ', () => ui.go('list'))] :
      sheet(state).threads.length < dossier.scoring.threadsPerFocus && [
        label('Từ', from), label('Quan hệ', relation), label('Đến', to), fold('Đọc hai dòng', preview),
        button([ico('thread'), 'Nối hai điểm'], connect, 'primary', { id: 'connect' })],
    button('Về phiếu', () => ui.go('focus'))];
}

function fields(ui, focus) {
  const { store } = ui;
  return Object.entries(focus.fields).map(([name, field]) => {
    const saved = sheet(store.state).answer[name];
    const change = value => store.send('answer', { name, value });
    if (field.input === 'time') return label(field.label, timeInput(name, saved, change));
    const [low, high] = dossier.clocks.shiftRange;
    const options = field.options ?? (field.input === 'people' ? dossier.people :
      Array.from({ length: high - low + 1 }, (_, index) => low + index));
    return label(field.label, select(name, options, saved, change));
  });
}

function hints(ui, focus) {
  const { store } = ui;
  const { hints: level } = sheet(store.state);
  const price = dossier.scoring.hintCosts[level];
  const area = el('section', { id: 'hints', tabIndex: -1 }, title(`Gợi ý · ${level}/3`),
    focus.hints.slice(0, level).map((hint, index) => text(`${index + 1}. ${hint}`)));
  if (level === focus.hints.length) {
    area.append(fold('Xem cách dựng từng dây', focus.evidence.map((group, index) =>
      text(`${focus.slots[index]}: ${edgeText(group[0])}.`)),
    text('Lần lượt mở các vị trí này, đối chiếu hai lớp rồi tự điền kết luận.')));
  } else {
    const trigger = button('', () => {
      if (hintWait(store.state)) {
        store.send('request');
        return updateTimers(store.state);
      }
      ui.message('Mở gợi ý?', [text(`Bậc ${level + 1} trừ ${price} điểm. Bạn có thể đọc lại miễn phí.`)],
        [['Để sau'], ['Mở gợi ý', () => { store.send('hint'); ui.refresh(); }, true]]);
    }, 'control', { id: 'hint' });
    area.append(trigger);
  }
  return area;
}

export function updateTimers(state) {
  if (ended(state)) return;
  const submit = document.querySelector('#submit');
  const { wait, hints: level } = sheet(state);
  if (submit) {
    submit.disabled = wait > 0;
    submit.textContent = wait ? `Thử lại sau ${wait} giây` : 'Nộp bản sửa';
  }
  const hint = document.querySelector('#hint');
  if (hint) {
    const left = hintWait(state);
    const early = state.early !== null;
    hint.disabled = early && left > 0;
    hint.textContent = left ? (early ? `Chờ ${left} giây` : 'Xin sớm · chờ 20 giây') :
      `Mở bậc ${level + 1} · trừ ${dossier.scoring.hintCosts[level]} điểm`;
  }
}

export function focusPanel(ui) {
  const { store } = ui, { state } = store;
  const focus = current(state), form = sheet(state);
  function submit() {
    const reason = blocked(store.state);
    if (reason) return ui.toast(reason);
    store.send('submit');
    if (store.state.done === state.done) {
      ui.refresh();
      return ui.toast(`Chưa khớp. ${focus.retry}`);
    }
    ui.signed(focus);
  }
  const short = ['Ai nhận phiếu báo trôi 06 đầu tiên?', 'Sáo Nâu im trước hay sau khi màn kín?',
    'Vì sao ngọn cao biến mất?', 'Ai gọi, từ đâu và lúc nào?', 'Vì sao người trực khép màn?'];
  const wires = fold(`Chứng cứ · ${form.threads.length}/${dossier.scoring.threadsPerFocus}`,
    row(focus.overlays.map(name => ui.layerButton(name))),
    button([ico('thread'), 'Nối chỉ'], () => ui.go('thread')),
    fold('Xem yêu cầu', text(focus.question), text('Mỗi mục cần một dây riêng, không cần theo thứ tự.', 'dim'),
      el('ul', {}, focus.slots.map(slot => el('li', {}, slot))), threadList(ui),
      dossier.focuses.slice(0, state.done).map(item => fold(`${item.id} · Đã ký`, text(item.explanation)))));
  const conclusion = fold('Kết luận', fields(ui, focus),
    form.errors > 0 && text(`Chưa khớp ${form.errors} lần. ${focus.retry}`, 'warning'));
  return [
    text(short[state.done], 'question'), wires, conclusion,
    fold(`Gợi ý · ${form.hints}/3`, hints(ui, focus)),
    button('Nộp bản sửa', submit, 'primary', { id: 'submit' }),
  ];
}

function evidence(ui, edge) {
  const [from, , to] = edge;
  return fold(edgeText(edge), [from, to].map(id => {
    const { doc, point } = points.get(id);
    return button(`${id} · ${point.text}`, () => ui.openDoc(doc.id, id), 'jump');
  }));
}

export function report(ui) {
  const { state } = ui.store;
  if (!ended(state)) return focusPanel(ui);
  const score = total(state);
  const rank = score === 100 ? 'S' : score >= 90 ? 'A' : score >= 80 ? 'B' : 'C';
  const missed = [...points.keys()].filter(id => !state.opened.includes(id));
  const lies = [['Bùi Viễn', 'D04.a', 0], ['Đỗ Kha', 'D05.a', 2], ['Tạ Thu Yên', 'D03.a', 3]];
  return [
    el('div', { className: 'finale' }, title(`${score}/${dossier.scoring.max} điểm · Hạng ${rank}`), text(dossier.ending, 'question')),
    fold('Chi tiết', title('Kết quả từng trọng điểm'),
    dossier.focuses.map((focus, index) => {
      const form = state.sheets[index];
      const result = grade(state, index);
      const misses = form.first?.missing.map(item => item.field ? focus.fields[item.field].label : focus.slots[item.group]);
      return fold(`${focus.id} · ${focus.title} · ${result.score - cost(form)} điểm`,
        text(`Đúng: ${fieldValues(focus, form.answer)}`),
        text(form.first ? `Sai ${form.errors} lần. Lần đầu: ${fieldValues(focus, form.first.answer)}. Chưa khớp: ${misses.join(', ')}.` : 'Đúng ngay lần đầu.'),
        text(`${form.hints} gợi ý · trừ ${cost(form)} điểm.`));
    }),
    title('Chuỗi bằng chứng'),
    dossier.focuses.map((focus, index) => fold(`${focus.id} · ${focus.overlays.map(name => layerNames[name]).join(', ')}`,
      grade(state, index).matched.map(edge => evidence(ui, edge)), text(focus.explanation))),
    title('Ba lời nói dối'),
    lies.map(([name, id, index]) => [el('strong', {}, name), text(`“${points.get(id).point.text}”`), text(dossier.focuses[index].explanation, 'dim')]),
    title('Thứ bỏ sót'),
    missed.length ? missed.map(id => fold(`${id} · ${points.get(id).doc.title}`, text(points.get(id).point.text))) : text('Bạn đã mở cả 38 vị trí.'),
    title('Câu chuyện thật'), text(dossier.focuses[1].explanation), text(dossier.focuses[4].explanation),
    row(button('Xem lại bàn', () => ui.go('desk')), el('a', { className: 'control', href: './index.html' }, 'Về trang chủ'))),
  ];
}
