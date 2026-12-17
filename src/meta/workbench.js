import { icons } from '../shared/icons.js';
import { gameNames } from '../shared/crossref.js';
import { back, title, reference, pad, drawerIcons, information } from './board.js';
import { tape, decipher, fragments, signals, columns, cells, people, items, minutes, deductions, copyMinute } from './puzzles.js';

function optionList(options, label = value => value) {
  return `<option value="">Chọn</option>${options.map(value => `<option value="${value}">${label(value)}</option>`).join('')}`;
}

function sourceLabel(board, source) {
  const pair = board.links.find(link => link.id === source.link);
  return `<div class="pair">${reference(pair.from)} / ${reference(pair.to)}</div>`;
}

function chronometer(board, stage) {
  return `<section>${information('Đối chiếu hai đồng hồ', `${sourceLabel(board, stage.sources[0])}
    <p>Ngăn băng đóng đúng một phút sau lúc hai mạn áp sát. Hai đồng hồ chạy đều.</p>
    <p>Đổi đầu băng về giờ tháp. Tính số phút từ đó đến khi đóng ngăn rồi vặn lùi bảng chữ cái từng ấy nấc.</p>`)}
    <dl class="ticks">
      <dt>Chuông · tháp</dt><dd>23:${tape.bell}</dd>
      <dt>Chuông · đỏ</dt><dd>23:${tape.redBell}</dd>
      <dt>Đầu băng · đỏ</dt><dd>23:${tape.redStart}</dd>
      <dt>Áp sát · tháp</dt><dd>23:${tape.alongside}</dd>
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
  return `<section>${information('Ba mảnh giấy can', `<h2>Điểm gặp trên lưới phụ</h2>
    <p>Chọn một ô bằng ba mảnh giấy can. Mỗi khối bốn ô có cùng cách bố trí hiệu đèn.</p>
    ${fragments.map((fragment, index) => `<div class="fragment"><h3>${stage.sources[index].label}</h3><p>${fragment.text}</p>${sourceLabel(board, stage.sources[index])}</div>`).join('')}`)}
    <h2>Hải đồ CL-1</h2>
    <div class="key">${signals.map((signal, index) => `<span>${['Tây bắc', 'Đông bắc', 'Tây nam', 'Đông nam'][index]} · ${signal}</span>`).join('')}</div>
    <label>Cột<select required name="column">${optionList([...columns])}</select></label>
    <label>Hàng<select required name="row">${optionList(Array.from({length: 8}, (_, index) => index + 1))}</select></label>
    <output id="plot" aria-live="polite">Chưa chọn ô</output>
    </section>
    <section class="map">
      <div class="chart" aria-hidden="true">
        <span></span>${Array.from(columns, col => `<span>${col}</span>`).join('')}
        ${cells.map(({ row, col, id, signal }) => `${col === 0 ? `<span>${row + 1}</span>` : ''}
          <span data-cell="${id}" class="${row % 2 ? 'south' : ''} ${col % 2 ? 'east' : ''}" title="${id} · ${signal}"></span>`).join('')}
      </div>
    </section>`;
}

function roster() {
  return `<section>${information('Sáu dòng đầu ca', `<h2>Sáu dòng đầu ca</h2>
      <p>Từ 20:01 đến 20:06, mỗi phút ghi một người và một vật. Không ai, không vật nào lặp lại trên sổ gốc.</p>
      ${deductions.map((rule, index) => `<div class="fragment"><h3>${gameNames[index]}</h3><p>${rule.text}</p></div>`).join('')}
      <p>Phiếu thứ bảy là bản in lại mang dấu đỏ <strong>20:${pad(copyMinute)}</strong>. Dùng độ lệch đã đo ở ngăn A.</p>`)}
      <h2>Sổ điểm danh</h2>
      <label>Người<select name="person">${people.map(person => `<option>${person}</option>`).join('')}</select></label>
      ${people.map((person, index) => `<div class="entry-row" ${index ? 'hidden' : ''}>
        <label>Vật<select name="object" aria-label="Vật của ${person}">${optionList(items)}</select></label>
        <label>Giờ tháp<select name="stamp" aria-label="Giờ của ${person}">${optionList(minutes, value => `20:${pad(value)}`)}</select></label></div>`).join('')}
    </section>
    <section>
      <dl class="ticks" id="ledger">${people.map(person => `<dt>${person}</dt><dd>—</dd>`).join('')}</dl>
      <label>Ai bị đếm hai lần? <select name="duplicate">${optionList(people)}</select></label>
    </section>`;
}

const puzzles = { A: chronometer, B: chart, C: roster };

export function workbench(board, stage) {
  const heading = `${back}${title(`${drawerIcons[stage.id]}${stage.title}`)}`;
  if (!stage.open) return `${heading}<p>Ngăn đang khoá.</p>${information('Điều kiện mở', stage.missing.map(line => `<p>${line}</p>`).join(''))}`;
  if (stage.solved) {
    const findings = { A: 'Đầu và cuối băng đã khớp. Dấu đỏ nhanh bốn phút. Hãy giữ độ lệch này cho sổ điểm danh.', B: 'Ba mảnh cùng chỉ một ô trên lưới phụ. Tờ cuối trong ngăn là một bản sao sổ đầu ca.', C: 'Đủ sáu dòng. Phiếu rời đã tìm được dòng gốc.' };
    return `${heading}<p>${findings[stage.id]}</p><a class="action" href="${stage.id === 'C' ? '#ket' : '#bang'}">${stage.id === 'C' ? 'Đọc đoạn kết' : 'Về bảng điều tra'}</a>`;
  }
  return `${heading}<form id="puzzle">
    <div class="bench">${puzzles[stage.id](board, stage)}</div>
    <div class="tools">
      <button type="submit" class="action">Kiểm tra</button>
      <button type="button" id="hint" aria-label="Gợi ý" title="Gợi ý" aria-expanded="false">${icons.bulb}</button>
    </div>
    <p id="help" hidden>${stage.hint}</p>
    <p id="error" role="alert"></p>
  </form>`;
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
  if (stage.id === 'B') form.querySelector('.chart').onclick = event => {
    const cell = event.target.dataset.cell;
    if (!cell) return;
    fields.column.value = cell[0];
    fields.row.value = cell[1];
    fields.column.dispatchEvent(new Event('input', { bubbles: true }));
  };
  form.oninput = () => {
    error.textContent = '';
    if (stage.id === 'A') {
      fields.turns.value = fields.shift.value;
      fields.plain.value = decipher(Number(fields.shift.value));
    }
    if (stage.id === 'B') {
      const selected = cells.find(cell => cell.id === fields.column.value + fields.row.value);
      fields.plot.value = selected ? `${selected.id} · ${selected.signal}` : 'Chưa chọn ô';
      form.querySelectorAll('[data-cell]').forEach(node => node.classList.toggle('marked', node.dataset.cell === selected?.id));
    }
    if (stage.id === 'C') {
      const index = fields.person.selectedIndex;
      showPerson(index);
      const stamp = fields.stamp[index].value;
      ledger[index].textContent = `${fields.object[index].value || '—'} · ${stamp ? `20:${pad(stamp)}` : '—'}`;
    }
  };
  form.querySelector('#hint').onclick = event => {
    const help = form.querySelector('#help');
    help.hidden = !help.hidden;
    event.currentTarget.setAttribute('aria-expanded', String(!help.hidden));
    if (!help.hidden) onHint();
  };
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
        error.textContent = 'Chọn người bị đếm hai lần.';
        fields.duplicate.focus();
        return;
      }
    }
    const answer = stage.id === 'A'
      ? { fast: Number(values.get('fast')), minute: Number(values.get('minute')), shift: Number(values.get('shift')) }
        : stage.id === 'B' ? { cell: values.get('column') + values.get('row') }
        : { objects: values.getAll('object'), stamps: values.getAll('stamp').map(Number), duplicate: values.get('duplicate') };
    if (!onSubmit(answer)) {
      const messages = { A: 'Hai mốc chưa khớp. Kiểm lại hệ giờ trước khi xoay.', B: 'Ô này chưa khớp cả ba mảnh. Thử lại từ hai mép hải đồ.', C: 'Các dòng chưa khớp. Kiểm tra vật, phút trùng và dấu giờ trên phiếu rời.' };
      form.querySelector('#error').textContent = messages[stage.id];
    }
  };
}
