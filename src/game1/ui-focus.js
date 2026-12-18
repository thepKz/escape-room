import { button, el, fold, ico, label, row, select, text, timeInput, title } from './dom.js';
import { layerNames } from './ui-overlay.js';
import { audience, correction } from './turns.js';

const verbs = { 'khớp': 'khớp với', 'bác': 'trái với', 'trước': 'xảy ra trước' };
const relations = { 'khớp':'giống nhau', 'bác':'trái nhau', 'trước':'dòng đầu xảy ra trước' };
const edgeText = ([from, relation, to]) => `${from} ${verbs[relation]} ${to}`;
const fieldValues = (focus, answer) => Object.keys(focus.fields).map(name => answer[name]).join(' / ');

function threadList(ui) {
  return ui.store.game.sheet(ui.store.state).threads.map((edge, index) => el('div', { className: 'wire' },
    el('span', { className: `verb-${edge[1]}` }, edgeText(edge)),
    button('Gỡ', () => {
      ui.store.send('remove', { value: index });
      ui.refresh();
    }, 'minor', { 'aria-label': `Gỡ dây ${index + 1}` })));
}

export function thread(ui, view) {
  const { current, points, dossier, sheet, threadError } = ui.store.game;
  const { store } = ui, { state } = store;
  const focus = current(state);
  const options = [...state.opened].sort().map(id => [id, `${id}: ${points.get(id).point.location}`]);
  const preview = el('div', { className: 'comparison' });
  function compare() {
    preview.replaceChildren();
    for (const id of [from.value, to.value]) {
      if (!id) continue;
      const { doc, point } = points.get(id);
      preview.append(button([el('strong', {}, `${id}: ${doc.title}`), store.active === 'lam-dao' && text(point.text)],
        () => ui.openDoc(doc.id, id), 'jump'));
    }
    store.send('view', { value: { page: 'thread', from: from.value, relation: relation.value, to: to.value, pair:view.pair } });
  }
  const from = select('from', options, view.from ?? state.pin, compare);
  const to = select('to', options, view.to, compare);
  const relation = select('relation', dossier.scoring.relations.map(name => [name, relations[name]]), view.relation, compare);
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
  const complete = count === dossier.scoring.threadsPerFocus;
  if (!complete && view.pair && from.value && to.value) {
    return [row(label('Hai dòng này', relation), button('Đổi chỗ', () => ui.go('thread', {
      pair:true, from:to.value, to:from.value, relation:relation.value,
    }, true), 'minor')), preview, button([ico('thread'), 'Nối hai dòng'], connect, 'primary', { id:'connect' })];
  }
  return [title(`${focus.id}: ${focus.title}`),
    store.active === 'bac-tay' ? button('Mục cần nối', () => ui.message(focus.title,
      [el('ul', {}, focus.slots.map(slot => el('li', {}, slot))), text('Mỗi mục một cặp. Nếu nói về thời gian, chọn việc xảy ra trước làm dòng đầu.')], [['Trở lại']])) :
    fold('Mục cần nối', text(focus.question), el('ul', {}, focus.slots.map(slot => el('li', {}, slot))),
      text('Chọn hai dòng rồi cho biết dòng đầu có khớp với dòng sau không. Chỉ khi chúng khớp nhau mới được đổi chỗ.'),
      text('Mỗi ý cần một cặp. Bạn nối theo thứ tự nào cũng được.')),
    count > 0 && fold(`Đã nối ${count} cặp`, threadList(ui)),
    options.length < 2 ? [text('Bạn cần đọc ít nhất hai dòng rồi mới nối được.'), button('Mở hồ sơ', () => ui.go('list'), 'primary')] :
      sheet(state).threads.length < dossier.scoring.threadsPerFocus && [
        label('Dòng đầu', from), label('Hai dòng này', relation), label('Dòng sau', to), fold('Đọc hai dòng', preview),
        button([ico('thread'), 'Nối hai dòng'], connect, 'primary', { id: 'connect' })],
    complete && store.game.grade(state).extra.length > 0 && text(correction(store.game,state), 'warning'),
    button(complete ? 'Trả lời' : 'Về phiếu', () => ui.go('focus', { answer:complete }), complete ? 'primary' : 'control')];
}

function fields(ui, focus) {
  const { sheet, dossier } = ui.store.game;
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
  const { sheet, dossier, hintWait } = ui.store.game;
  const { store } = ui;
  const { hints: level } = sheet(store.state);
  const price = dossier.scoring.hintCosts[level];
  const area = el('section', { id: 'hints', tabIndex: -1 }, title(`Gợi ý / ${level}/3`),
    focus.hints.slice(0, level).map((hint, index) => store.active === 'bac-tay' ?
      button(`Đọc bậc ${index + 1}`, () => ui.message(focus.title, [text(hint)], [['Trở lại']])) : text(`${index + 1}. ${hint}`)));
  if (level === focus.hints.length) {
    area.append(store.active === 'bac-tay' ? button('Xem cách nối', () => ui.message(focus.title,
      focus.evidence.map(group => text(edgeText(group[0]))), [['Trở lại']])) : fold('Xem cách nối', focus.evidence.map((group, index) =>
      text(`${focus.slots[index]}: ${edgeText(group[0])}.`)),
    text('Lần lượt mở các vị trí này, đối chiếu hai lớp rồi tự điền kết luận.')));
  } else {
    const trigger = button('', () => {
      if (hintWait(store.state)) {
        store.send('request');
        return updateTimers(store);
      }
      ui.message('Mở gợi ý?', [text(`Bậc ${level + 1} trừ ${price} điểm. Bạn có thể đọc lại miễn phí.`)],
        [['Để sau'], ['Mở gợi ý', () => {
          store.send('hint'); ui.refresh();
          if (store.active === 'bac-tay') ui.message(focus.title, [text(focus.hints[level])], [['Trở lại']]);
        }, true]]);
    }, 'control', { id: 'hint' });
    area.append(trigger);
  }
  return area;
}

export function updateTimers({ state, game }) {
  const { ended, sheet, hintWait, dossier } = game;
  if (ended(state)) return;
  const submit = document.querySelector('#submit');
  const { wait, hints: level } = sheet(state);
  if (submit) {
    submit.disabled = wait > 0;
    submit.textContent = wait ? `Chờ ${wait} giây` : 'Kiểm tra';
  }
  const hint = document.querySelector('#hint');
  if (hint) {
    const left = hintWait(state);
    const early = state.early !== null;
    hint.disabled = early && left > 0;
    hint.textContent = left ? (early ? `Chờ ${left} giây` : 'Chờ 20 giây') :
      `Gợi ý ${level + 1} (-${dossier.scoring.hintCosts[level]})`;
  }
}

export function focusPanel(ui) {
  const { current, sheet, blocked, dossier } = ui.store.game;
  const { store } = ui, { state } = store;
  const focus = current(state), form = sheet(state);
  function submit() {
    const reason = blocked(store.state);
    if (reason) return ui.toast(reason);
    store.send('submit');
    if (store.state.done === state.done) {
      ui.refresh();
      return ui.toast(correction(store.game, store.state));
    }
    ui.signed(focus);
  }
  const wires = fold(`Chứng cứ / ${form.threads.length}/${dossier.scoring.threadsPerFocus}`,
    row(focus.overlays.map(name => ui.layerButton(name))),
    button([ico('thread'), 'Nối ý'], () => ui.go('thread')),
    store.active === 'bac-tay' ? button('Đọc thêm', () => ui.message(focus.title,
      [el('ul', {}, focus.slots.map(slot => el('li', {}, slot))), text('Mỗi mục một dây. Gỡ dây trong Nối ý.')], [['Trở lại']])) :
    fold('Các cặp', text(focus.question), text('Bạn nối mỗi ý với một cặp dòng nhé.', 'dim'),
      el('ul', {}, focus.slots.map(slot => el('li', {}, slot))), threadList(ui),
      dossier.focuses.slice(0, state.done).map(item => fold(`${item.id} / Đã ký`, text(item.explanation)))));
  const conclusion = fold('Trả lời', fields(ui, focus),
    form.errors > 0 && !store.game.grade(state).complete && text(correction(store.game,state), 'warning'));
  return [
    text(focus.question, 'question'), wires, conclusion,
    fold(`Gợi ý / ${form.hints}/3`, hints(ui, focus)),
    button('Kiểm tra', submit, 'primary', { id: 'submit' }),
  ];
}

function evidence(ui, edge) {
  const { points } = ui.store.game;
  const [from, , to] = edge;
  return fold(edgeText(edge), [from, to].map(id => {
    const { doc, point } = points.get(id);
    return button(`${id} / ${point.text}`, () => ui.openDoc(doc.id, id), 'jump');
  }));
}

export function report(ui) {
  const { state } = ui.store;
  const { ended, total, points, dossier, grade, cost } = ui.store.game;
  if (!ended(state)) return focusPanel(ui);
  const score = total(state);
  const rank = score === 100 ? 'S' : score >= 90 ? 'A' : score >= 80 ? 'B' : 'C';
  const summary = el('div', { className:'finale' }, title(`${score}/${dossier.scoring.max} điểm / Hạng ${rank}`), text(dossier.ending, 'question'));
  const recipient = button(state.audience ? 'Lời kết' : 'Chọn người nghe', ui.sendStory, 'minor', { id:'recipient', title:audience[state.audience]?.[1] ?? '' });
  if (ui.store.active === 'bac-tay') return [summary, recipient,
    button('Chọn hồ sơ', ui.chooseCase, 'primary', { id:'next-case' }),
    fold('Sáu bản sửa', dossier.focuses.map((focus, index) => button(`${focus.id} / ${focus.title}`, () => {
      const form = state.sheets[index];
      ui.message(focus.title, [text(`${grade(state,index).score - cost(form)} điểm / Sai ${form.errors} lần / ${form.hints} gợi ý`),
        text(focus.explanation)], [['Xem dây', () => ui.message(focus.title, form.threads.map(edge => text(edgeText(edge))), [['Trở lại']])], ['Trở lại']]);
    },'jump'))),
    row(button('Xem lại bàn', () => ui.go('desk')), el('a', { className:'control', href:'./index.html' }, 'Về trang chủ'))];
  const missed = [...points.keys()].filter(id => !state.opened.includes(id));
  const lies = [['Bùi Viễn', 'D04.a', 0], ['Đỗ Kha', 'D05.a', 2], ['Tạ Thu Yên', 'D03.a', 3]];
  return [
    summary, recipient, button(['Mở Bậc Tây', ico('arrow')], ui.chooseCase, 'primary', { id:'next-case' }),
    fold('Chi tiết', title('Kết quả từng câu'),
    dossier.focuses.map((focus, index) => {
      const form = state.sheets[index];
      const result = grade(state, index);
      const misses = form.first?.missing.map(item => item.field ? focus.fields[item.field].label : focus.slots[item.group]);
      return fold(`${focus.id} / ${focus.title} / ${result.score - cost(form)} điểm`,
        text(`Đúng: ${fieldValues(focus, form.answer)}`),
        text(form.first ? `Sai ${form.errors} lần. Lần đầu: ${fieldValues(focus, form.first.answer)}. Chưa khớp: ${misses.join(', ')}.` : 'Đúng ngay lần đầu.'),
        text(`${form.hints} gợi ý / trừ ${cost(form)} điểm.`));
    }),
    title('Chuỗi bằng chứng'),
    dossier.focuses.map((focus, index) => fold(`${focus.id} / ${focus.overlays.map(name => layerNames[name]).join(', ')}`,
      grade(state, index).matched.map(edge => evidence(ui, edge)), text(focus.explanation))),
    title('Ba lời nói dối'),
    lies.map(([name, id, index]) => [el('strong', {}, name), text(`“${points.get(id).point.text}”`), text(dossier.focuses[index].explanation, 'dim')]),
    title('Thứ bỏ sót'),
    missed.length ? missed.map(id => fold(`${id} / ${points.get(id).doc.title}`, text(points.get(id).point.text))) : text('Bạn đã mở cả 38 vị trí.'),
    title('Câu chuyện thật'), text(dossier.focuses[1].explanation), text(dossier.focuses[4].explanation),
    row(button('Xem lại bàn', () => ui.go('desk')), el('a', { className: 'control', href: './index.html' }, 'Về trang chủ'))),
  ];
}
