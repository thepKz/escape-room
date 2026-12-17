import { gameNames } from '../shared/crossref.js';
import { load, save } from '../shared/storage.js';
import { importJournal, journalKey, journalJSON, maxFileBytes, maxLength } from './archive.js';
import { back, title, information } from './board.js';
import { bindFile } from './files.js';

const labels = ['Cả năm trò chơi', ...gameNames];
const hasNote = (notes, note) => notes.some(old => old.game === note.game && old.text === note.text);
const difference = (notes, others) => notes.filter(note => !hasNote(others, note));
let pending = null;

function snapshot() {
  const stored = load(journalKey, null);
  const saved = stored === null ? [] : importJournal(JSON.stringify(stored));
  const notes = pending ? [...difference(saved, pending.removed), ...difference(pending.added, saved)] : saved;
  return { saved, notes };
}

export async function changeJournal(mutate) {
  function write() {
    const { saved, notes } = snapshot();
    const next = mutate(notes);
    const data = JSON.parse(journalJSON(next));
    save(journalKey, data);
    pending = JSON.stringify(load(journalKey, null)) === JSON.stringify(data) ? null
      : { added: difference(next, saved), removed: difference(saved, next) };
    return next.length - notes.length;
  }
  return navigator.locks?.request ? navigator.locks.request(`matthat-lam:${journalKey}`, write) : write();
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

  function refresh(message = '') {
    list.replaceChildren();
    let notes;
    try {
      notes = snapshot().notes;
      const blob = new Blob([journalJSON(notes)], { type: 'application/json' });
      bindFile(desk.querySelector('#export'), blob, 'nhat-ky-lam-dao.json', status);
      for (const button of desk.querySelectorAll('button')) button.disabled = false;
      status.textContent = pending ? 'Không lưu được trên máy. Hãy xuất JSON trước khi rời trang.' : message;
    } catch (error) {
      status.textContent = `Không thể đọc nhật ký đã lưu. ${error.message}`;
      for (const button of desk.querySelectorAll('button')) button.disabled = true;
      return;
    }
    list.textContent = notes.length ? '' : 'Chưa có ghi chép.';
    for (const note of notes) {
      const article = document.createElement('article');
      article.innerHTML = `<h3>${labels[note.game]}</h3><p></p><button>Xoá</button>`;
      article.querySelector('p').textContent = note.text;
      article.querySelector('button').onclick = () => {
        if (confirm('Xoá ghi chép này khỏi nhật ký?')) commit(current => difference(current, [note]), 'Đã xoá ghi chép.');
      };
      list.prepend(article);
    }
  }

  async function commit(mutate, message) {
    try {
      const added = await changeJournal(mutate);
      if (form.isConnected) refresh(message ?? `Đã thêm ${added} ghi chép.`);
      return true;
    } catch (error) {
      status.textContent = error.message;
      return false;
    }
  }

  form.onsubmit = async event => {
    event.preventDefault();
    const draft = form.elements.text.value;
    const note = { game: Number(form.elements.game.value), text: draft.trim() };
    const saved = await commit(current => {
      if (hasNote(current, note)) throw new Error('Ghi chép này đã có trong nhật ký.');
      return [...current, note];
    }, 'Đã lưu ghi chép.');
    if (saved && form.elements.text.value === draft) form.elements.text.value = '';
  };
  desk.querySelector('#import').onclick = () => file.click();
  file.onchange = async () => {
    const source = file.files[0];
    if (!source) return;
    file.value = '';
    try {
      if (source.size > maxFileBytes) throw new Error('Tệp quá lớn. Hãy chọn tệp nhỏ hơn 512 KB.');
      const text = await source.text();
      if (file.isConnected) await commit(current => importJournal(text, current));
    } catch (error) { status.textContent = error.message; }
  };
  refresh();
  return refresh;
}
