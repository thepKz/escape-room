import { gameNames } from '../shared/crossref.js';
import { load, save } from '../shared/storage.js';
import { importJournal, journalKey, journalJSON, maxFileBytes, maxLength } from './archive.js';
import { back, title, information } from './board.js';

const labels = ['Cả năm trò chơi', ...gameNames];
let notes, localOnly = false;

export function download(blob, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

export function journal(desk) {
  desk.innerHTML = `${back}${title('Nhật ký điều tra')}
    <div class="bench">
      <section>
        <form id="entry">
          <label>Ghi vào hồ sơ<select name="game">${labels.map((label, index) => `<option value="${index}">${label}</option>`).join('')}</select></label>
          <label>Ghi chép<textarea name="text" rows="5" maxlength="${maxLength}" required></textarea></label>
          <button class="action" type="submit">Lưu ghi chép</button>
        </form>
        ${information('Về tệp JSON', '<p>Nhật ký riêng có thể chứa lời giải. Tệp JSON chỉ gồm ghi chép, không thay đổi tiến độ. Khi nhập, ghi chép trùng sẽ được bỏ qua.</p>')}
        <div class="tools"><button id="export">Xuất JSON</button><button id="import">Nhập JSON</button>
          <input id="file" type="file" accept="application/json,.json" hidden></div>
        <p role="status"></p>
      </section>
      <section><h2>Ghi chép đã lưu</h2><div id="notes"></div></section>
    </div>`;
  const form = desk.querySelector('form');
  const status = desk.querySelector('[role=status]');
  const list = desk.querySelector('#notes');
  const file = desk.querySelector('#file');
  const stored = load(journalKey, null);
  if (stored !== null && !localOnly) {
    try { notes = importJournal(JSON.stringify(stored)); }
    catch (error) {
      status.textContent = `Không thể đọc nhật ký đã lưu. ${error.message}`;
      for (const button of desk.querySelectorAll('button')) button.disabled = true;
      return;
    }
  }
  if (stored === null && !localOnly) notes = [];

  function render() {
    list.textContent = notes.length ? '' : 'Chưa có ghi chép.';
    notes.forEach((note, index) => {
      const article = document.createElement('article');
      article.innerHTML = `<h3>${labels[note.game]}</h3><p></p><button>Xoá</button>`;
      article.querySelector('p').textContent = note.text;
      article.querySelector('button').onclick = () => {
        if (confirm('Xoá ghi chép này khỏi nhật ký?')) commit(notes.filter((_, position) => position !== index), 'Đã xoá ghi chép.');
      };
      list.prepend(article);
    });
  }

  function commit(next, message) {
    const data = JSON.parse(journalJSON(next));
    notes = next;
    save(journalKey, data);
    localOnly = JSON.stringify(load(journalKey, null)) !== JSON.stringify(data);
    status.textContent = localOnly ? 'Không lưu được trên máy. Hãy xuất JSON trước khi rời trang.' : message;
    render();
  }

  form.onsubmit = event => {
    event.preventDefault();
    try {
      const note = { game: Number(form.elements.game.value), text: form.elements.text.value.trim() };
      if (notes.some(old => old.text === note.text && old.game === note.game)) throw new Error('Ghi chép này đã có trong nhật ký.');
      commit([...notes, note], 'Đã lưu ghi chép.');
      form.elements.text.value = '';
    } catch (error) { status.textContent = error.message; }
  };
  desk.querySelector('#export').onclick = () => download(new Blob([journalJSON(notes)], { type: 'application/json' }), 'nhat-ky-lam-dao.json');
  desk.querySelector('#import').onclick = () => file.click();
  file.onchange = async () => {
    const source = file.files[0];
    if (!source) return;
    file.value = '';
    try {
      if (source.size > maxFileBytes) throw new Error('Tệp quá lớn. Hãy chọn tệp nhỏ hơn 512 KB.');
      const merged = importJournal(await source.text(), notes);
      if (file.isConnected) commit(merged, `Đã thêm ${merged.length - notes.length} ghi chép.`);
    } catch (error) { status.textContent = error.message; }
  };
  render();
}
