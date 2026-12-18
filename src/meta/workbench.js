import { icons } from '../shared/icons.js';
import { gameNames } from '../shared/crossref.js';
import { back, title, reference, pad, drawerIcons } from './board.js';
import { information } from './reader.js';
import { tape, decipher, fragments, signals, columns, cells, people, items, minutes, deductions, copyMinute } from './puzzles.js';

function optionList(options, label = value => value) {
  return `<option value="">Chọn</option>${options.map(value => `<option value="${value}">${label(value)}</option>`).join('')}`;
}

function sourceLabel(board, source) {
  const pair = board.links.find(link => link.id === source.link);
  return `<div class="pair">${reference(pair.from)} / ${reference(pair.to)}</div>`;
}

function chronometer(board, stage) {
  return `<section>${information('Đối chiếu hai đồng hồ', [
    `<p>Ngăn băng đóng đúng một phút sau lúc hai mạn áp sát. Hai đồng hồ chạy đều.</p>${sourceLabel(board, stage.sources[0])}`,
    '<p>Đổi đầu băng về giờ tháp. Tính số phút từ đó đến khi đóng ngăn rồi vặn lùi bảng chữ cái từng ấy nấc.</p>',
  ])}
    <dl class="ticks">
      <dt>Chuông / tháp</dt><dd>23:${tape.bell}</dd>
      <dt>Chuông / đỏ</dt><dd>23:${tape.redBell}</dd>
      <dt>Đầu băng / đỏ</dt><dd>23:${tape.redStart}</dd>
      <dt>Áp sát / tháp</dt><dd>23:${tape.alongside}</dd>
    </dl>
  </section>
  <section>
    <div class="cipher"><span>${tape.cipher}</span><output id="plain" for="shift">${decipher(0)}</output></div>
    <div class="measurements">
      <label>Đỏ nhanh (phút)<input name="fast" type="number" min="0" max="59" inputmode="numeric" required></label>
      <label>Đóng ngăn <span>23 :</span><input name="minute" aria-label="Phút đóng ngăn, giờ tháp" type="number" min="0" max="59" inputmode="numeric" required></label>
      <label>Lùi Caesar <output id="turns" for="shift">0</output><input id="shift" name="shift" type="range" min="0" max="25" value="0"></label>
    </div>
  </section>`;
}

function chart(board, stage) {
  const clues = fragments.map((fragment, index) => `<h3>${stage.sources[index].label}</h3><p>${fragment.text}</p>${sourceLabel(board, stage.sources[index])}`);
  return `<section>${information('Ba mảnh giấy can', [
    '<p>Chọn một ô bằng ba mảnh giấy can. Mỗi khối bốn ô có cùng cách bố trí hiệu đèn. Chạm ô hoặc dùng phím mũi tên để di chuyển.</p>', ...clues,
  ])}
    <h2>Hải đồ CL-1</h2>
    <div class="key">${signals.map((signal, index) => `<span>${['Tây bắc', 'Đông bắc', 'Tây nam', 'Đông nam'][index]} / ${signal}</span>`).join('')}</div>
    <label>Cột<select required name="column">${optionList([...columns])}</select></label>
    <label>Hàng<select required name="row">${optionList(Array.from({length: 8}, (_, index) => index + 1))}</select></label>
    <output id="plot" aria-live="polite">Chưa chọn ô</output>
    </section>
    <section class="map">
      <div class="chart" role="grid" tabindex="0" aria-label="Hải đồ CL-1, dùng phím mũi tên để chọn ô" aria-activedescendant="cell-A1">
        <div aria-hidden="true"><span></span>${Array.from(columns, col => `<span>${col}</span>`).join('')}</div>
        ${Array.from(columns, (_, row) => `<div role="row"><span aria-hidden="true">${row + 1}</span>
          ${cells.slice(row * 8, row * 8 + 8).map(({ col, id, signal }) => `<data role="gridcell" id="cell-${id}" data-cell="${id}" value="${id}"
            class="${row % 2 ? 'south' : ''} ${col % 2 ? 'east' : ''}" aria-label="${id} / ${signal}" title="${id} / ${signal}"></data>`).join('')}</div>`).join('')}
      </div>
    </section>`;
}

function roster() {
  return `<section>${information('Sáu dòng đầu ca', [
      '<p>Từ 20:01 đến 20:06, mỗi phút ghi một người và một vật. Không ai, không vật nào lặp lại trên sổ gốc.</p>',
      ...deductions.map((rule, index) => `<h3>${gameNames[index]}</h3><p>${rule.text}</p>`),
      `<p>Phiếu thứ bảy là bản in lại mang dấu đỏ <strong>20:${pad(copyMinute)}</strong>. Dùng độ lệch đã đo ở ngăn A.</p>`,
    ])}
      <label>Người<select name="person">${people.map(person => `<option>${person}</option>`).join('')}</select></label>
      ${people.map((person, index) => `<div class="entry-row" ${index ? 'hidden' : ''}>
        <label>Vật<select name="object" aria-label="Vật của ${person}">${optionList(items)}</select></label>
        <label>Giờ tháp<select name="stamp" aria-label="Giờ của ${person}">${optionList(minutes, value => `20:${pad(value)}`)}</select></label></div>`).join('')}
    </section>
    <section>
      <dl class="ticks" id="ledger">${people.map(person => `<dt>${person}</dt><dd><span>–</span><span>–</span></dd>`).join('')}</dl>
      <label>Ai bị đếm hai lần? <select name="duplicate">${optionList(people)}</select></label>
    </section>`;
}

const puzzles = { A: chronometer, B: chart, C: roster };

export function workbench(board, stage) {
  const heading = `${back}${title(`${drawerIcons[stage.id]}${stage.title}`)}`;
  if (!stage.open) return `${heading}<p>Ngăn đang khoá.</p>${information('Điều kiện mở', stage.missing.map(line => `<p>${line}</p>`))}`;
  if (stage.solved) {
    const findings = { A: 'Đầu và cuối băng đã khớp. Dấu đỏ nhanh bốn phút. Hãy giữ độ lệch này cho sổ điểm danh.', B: 'Ba mảnh cùng chỉ một ô trên lưới phụ. Tờ cuối trong ngăn là một bản sao sổ đầu ca.', C: 'Đủ sáu dòng. Phiếu rời đã tìm được dòng gốc.' };
    return `${heading}<p>${findings[stage.id]}</p><a class="action" href="${stage.id === 'C' ? '#ket' : '#bang'}">${stage.id === 'C' ? 'Đọc đoạn kết' : 'Về bảng điều tra'}</a>`;
  }
  return `${heading}<form id="puzzle">
    <div class="bench">${puzzles[stage.id](board, stage)}</div>
    <div class="tools">
      <button type="submit" class="action">Kiểm tra</button>
      ${information('Gợi ý', `<p>${stage.hint}</p>`, { id: 'hint', face: icons.bulb })}
    </div>
    <p id="error" role="alert"></p>
  </form>`;
}

function bindChart(form) {
  const grid = form.querySelector('.chart');
  const fields = form.elements;
  function select(cell) {
    fields.column.value = columns[cell.col];
    fields.row.value = String(cell.row + 1);
    grid.focus({ preventScroll: true });
    grid.dispatchEvent(new Event('input', { bubbles: true }));
    grid.querySelector('.marked').scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  grid.onclick = event => {
    const cell = cells.find(item => item.id === event.target.dataset.cell);
    if (cell) select(cell);
  };
  grid.onkeydown = event => {
    const cell = cells.find(item => item.id === fields.column.value + fields.row.value) ?? cells[0];
    const { row, col } = cell;
    const moves = {
      ArrowLeft: [row, col - 1], ArrowRight: [row, col + 1], ArrowUp: [row - 1, col], ArrowDown: [row + 1, col],
      Home: [row, 0], End: [row, 7], ' ': [row, col], Enter: [row, col],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    select(cells.find(item => item.row === move[0] && item.col === move[1]) ?? cell);
  };
  return () => {
    const selected = cells.find(cell => cell.id === fields.column.value + fields.row.value);
    fields.plot.value = selected ? `${selected.id} / ${selected.signal}` : 'Chưa chọn ô';
    grid.setAttribute('aria-activedescendant', `cell-${selected?.id ?? 'A1'}`);
    for (const node of grid.querySelectorAll('[data-cell]')) {
      const active = node.dataset.cell === selected?.id;
      node.classList.toggle('marked', active);
      node.setAttribute('aria-selected', String(active));
    }
  };
}

export function bindPuzzle(form, stage, onHint, onSubmit) {
  const fields = form.elements;
  const error = form.querySelector('#error');
  const rows = [...form.querySelectorAll('.entry-row')];
  const ledger = form.querySelectorAll('#ledger dd');
  function showPerson(index) {
    fields.person.selectedIndex = index;
    rows.forEach((row, position) => { row.hidden = position !== index; });
  }
  const updateChart = stage.id === 'B' && bindChart(form);
  form.oninput = () => {
    error.textContent = '';
    if (stage.id === 'A') {
      fields.turns.value = fields.shift.value;
      fields.plain.value = decipher(Number(fields.shift.value));
    }
    if (updateChart) updateChart();
    if (stage.id === 'C') {
      const index = fields.person.selectedIndex;
      showPerson(index);
      const stamp = fields.stamp[index].value;
      ledger[index].firstElementChild.textContent = fields.object[index].value || '–';
      ledger[index].lastElementChild.textContent = stamp ? pad(stamp) : '–';
    }
  };
  let stepping = false;
  form.onkeydown = event => { stepping = event.target.name === 'stamp' && event.key.startsWith('Arrow'); };
  form.onpointerdown = () => { stepping = false; };
  form.onchange = event => {
    if (stepping || event.target.name !== 'stamp' || !event.target.value) return;
    const index = fields.person.selectedIndex;
    const next = index + 1;
    if (fields.object[index].value && next < rows.length && !fields.object[next].value) {
      showPerson(next);
      fields.object[next].focus({ preventScroll: true });
    }
  };
  form.querySelector('#hint').onclick = onHint;
  form.onsubmit = event => {
    event.preventDefault();
    const values = new FormData(form);
    if (stage.id === 'C') {
      const missing = rows.findIndex((row, index) => !fields.object[index].value || !fields.stamp[index].value);
      if (missing >= 0) {
        showPerson(missing);
        error.textContent = `Điền đủ dòng của ${people[missing]}.`;
        (fields.object[missing].value ? fields.stamp : fields.object)[missing].focus();
        return;
      }
      if (!fields.duplicate.value) {
        error.textContent = 'Chọn tên lặp.';
        fields.duplicate.focus();
        return;
      }
    }
    const answer = stage.id === 'A'
      ? { fast: Number(values.get('fast')), minute: Number(values.get('minute')), shift: Number(values.get('shift')) }
        : stage.id === 'B' ? { cell: values.get('column') + values.get('row') }
        : { objects: values.getAll('object'), stamps: values.getAll('stamp').map(Number), duplicate: values.get('duplicate') };
    if (!onSubmit(answer)) {
      const messages = { A: 'Kiểm lại giờ tháp.', B: 'Ô chưa khớp ba mảnh.', C: 'Sổ chưa khớp.' };
      form.querySelector('#error').textContent = messages[stage.id];
    }
  };
}
