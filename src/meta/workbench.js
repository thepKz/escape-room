import { icons } from '../shared/icons.js';
import { gameNames } from '../shared/crossref.js';
import { back, title, reference, pad } from './board.js';
import { tape, decipher, fragments, signals, columns, cells, people, items, minutes, deductions, copyMinute } from './puzzles.js';

function optionList(options, label = value => value) {
  return `<option value="">Chọn</option>${options.map(value => `<option value="${value}">${label(value)}</option>`).join('')}`;
}

function sourceLabel(board, source) {
  const pair = board.links.find(link => link.id === source.link);
  return `<div class="pair">${reference(pair.from)} / ${reference(pair.to)}</div>`;
}

function chronometer(board, stage) {
  return `<section><h2>Hai mặt đồng hồ</h2>
    ${sourceLabel(board, stage.sources[0])}
    <dl class="ticks">
      <dt>Chuông thử, giờ tháp</dt><dd>23:${tape.bell}</dd>
      <dt>Cùng chuông, giờ đỏ</dt><dd>23:${tape.redBell}</dd>
      <dt>Đầu băng, giờ đỏ</dt><dd>23:${tape.redStart}</dd>
      <dt>Hai mạn áp sát, giờ tháp</dt><dd>23:${tape.alongside}</dd>
    </dl>
    <p>Ngăn băng đóng đúng một phút sau lúc hai mạn áp sát. Hai đồng hồ chạy đều.</p>
    <p>Đổi đầu băng về giờ tháp. Tính số phút từ đó đến khi đóng ngăn rồi vặn lùi bảng chữ cái từng ấy nấc.</p>
  </section>
  <section><h2>Ngăn băng cuối</h2>
    <div class="cipher"><span>${tape.cipher}</span><output id="plain" for="shift">${decipher(0)}</output></div>
    <div class="measurements">
      <label>Giờ đỏ nhanh bao nhiêu phút?<input name="fast" type="number" min="0" max="59" inputmode="numeric" required></label>
      <label>Giờ đóng ngăn <span>23 giờ</span><input name="minute" aria-label="Phút đóng ngăn, giờ tháp" type="number" min="0" max="59" inputmode="numeric" required></label>
      <label>Vặn lùi Caesar <output id="turns" for="shift">0</output><input id="shift" name="shift" type="range" min="0" max="25" value="0"></label>
    </div>
  </section>`;
}

function chart(board, stage) {
  return `<section><h2>Điểm gặp trên lưới phụ</h2>
    <p>Chọn một ô bằng ba mảnh giấy can. Mỗi khối bốn ô có cùng cách bố trí hiệu đèn.</p>
    ${fragments.map((fragment, index) => `<div class="fragment"><h3>${stage.sources[index].label}</h3><p>${fragment.text}</p>${sourceLabel(board, stage.sources[index])}</div>`).join('')}
    </section>
    <section class="map"><h2>Hải đồ CL-1</h2>
      <div class="key">${signals.map((signal, index) => `<span>${['Tây bắc', 'Đông bắc', 'Tây nam', 'Đông nam'][index]} · ${signal}</span>`).join('')}</div>
      <div class="chart" role="radiogroup" aria-label="Lưới tám hàng, bắc ở trên, đông bên phải">
        <span></span>${Array.from(columns, col => `<span>${col}</span>`).join('')}
        ${cells.map(({ row, col, id, signal }) => `${col === 0 ? `<span>${row + 1}</span>` : ''}
          <label class="${row % 2 ? 'south' : ''} ${col % 2 ? 'east' : ''}" title="${id} · ${signal}">
            <input type="radio" name="cell" value="${id}" required aria-label="${id}, nhịp ${signal}"><span></span>
          </label>`).join('')}
      </div>
      <output id="plot" aria-live="polite">Chưa chọn ô</output>
    </section>`;
}

function roster() {
  return `<section><h2>Sáu dòng đầu ca</h2>
      <p>Từ 20:01 đến 20:06, mỗi phút ghi một người và một vật. Không ai, không vật nào lặp lại trên sổ gốc.</p>
      ${deductions.map((rule, index) => `<div class="fragment"><h3>${gameNames[index]}</h3><p>${rule.text}</p></div>`).join('')}
    </section>
    <section><h2>Sổ điểm danh</h2>
      <table><thead><tr><th>Người</th><th>Vật</th><th>Giờ tháp</th></tr></thead><tbody>${people.map(person => `
        <tr><th scope="row">${person}</th>
          <td><select required name="object" aria-label="Vật của ${person}">${optionList(items)}</select></td>
          <td><select required name="stamp" aria-label="Giờ của ${person}">${optionList(minutes, value => `20:${pad(value)}`)}</select></td></tr>`).join('')}
      </tbody></table>
      <p>Phiếu thứ bảy là bản in lại mang dấu đỏ <strong>20:${pad(copyMinute)}</strong>. Dùng độ lệch đã đo ở ngăn A.</p>
      <label>Ai bị đếm hai lần? <select required name="duplicate">${optionList(people)}</select></label>
    </section>`;
}

const puzzles = { A: chronometer, B: chart, C: roster };

export function workbench(board, stage, session) {
  const heading = `${back}${title(stage.title)}`;
  if (!stage.open) return `${heading}<p>Ngăn đang khoá.</p>${stage.missing.map(line => `<p>${line}</p>`).join('')}`;
  if (stage.solved) {
    const findings = { A: 'Đầu và cuối băng đã khớp. Dấu đỏ nhanh bốn phút. Hãy giữ độ lệch này cho sổ điểm danh.', B: 'Ba mảnh cùng chỉ một ô trên lưới phụ. Tờ cuối trong ngăn là một bản sao sổ đầu ca.', C: 'Đủ sáu dòng. Phiếu rời đã tìm được dòng gốc.' };
    return `${heading}<p>${findings[stage.id]}</p><a class="action" href="${stage.id === 'C' ? '#ket' : '#bang'}">${stage.id === 'C' ? 'Đọc đoạn kết' : 'Về bảng điều tra'}</a>`;
  }
  const hinted = session.hints.includes(stage.id);
  return `${heading}<form id="puzzle">
    <div class="bench">${puzzles[stage.id](board, stage)}</div>
    <div class="tools">
      <button type="submit" class="action">Kiểm tra ngăn ${stage.id}</button>
      <button type="button" id="hint" ${hinted ? 'hidden' : ''}>${icons.bulb} Gợi ý</button>
    </div>
    <p id="help" ${hinted ? '' : 'hidden'}>${stage.hint}</p>
    <p id="error" role="alert"></p>
  </form>`;
}

export function bindPuzzle(form, stage, onHint, onSubmit) {
  const fields = form.elements;
  form.oninput = () => {
    form.querySelector('#error').textContent = '';
    if (stage.id === 'A') {
      fields.turns.value = fields.shift.value;
      fields.plain.value = decipher(Number(fields.shift.value));
    }
    if (stage.id === 'B') fields.plot.value = `Ô đã chọn: ${fields.cell.value}`;
  };
  form.querySelector('#hint').onclick = event => {
    event.currentTarget.hidden = true;
    form.querySelector('#help').hidden = false;
    onHint();
  };
  form.onsubmit = event => {
    event.preventDefault();
    const values = new FormData(form);
    const answer = stage.id === 'A'
      ? { fast: Number(values.get('fast')), minute: Number(values.get('minute')), shift: Number(values.get('shift')) }
      : stage.id === 'B' ? { cell: values.get('cell') }
        : { objects: values.getAll('object'), stamps: values.getAll('stamp').map(Number), duplicate: values.get('duplicate') };
    if (!onSubmit(answer)) {
      const messages = { A: 'Hai mốc chưa khớp. Kiểm lại hệ giờ trước khi xoay.', B: 'Ô này chưa khớp cả ba mảnh. Thử lại từ hai mép hải đồ.', C: 'Các dòng chưa khớp. Kiểm tra vật, phút trùng và dấu giờ trên phiếu rời.' };
      form.querySelector('#error').textContent = messages[stage.id];
    }
  };
}
