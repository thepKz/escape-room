import { gameNames } from '../shared/crossref.js';
import { load, save } from '../shared/storage.js';
import { importJournal, journalKey, journalJSON, maxFileBytes, maxLength } from './archive.js';
import { back, title } from './board.js';
import { information } from './reader.js';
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
      <section id="notes"></section>
    </div>`;
  const form = desk.querySelector('form');
  const status = desk.querySelector('[role=status]');
  const list = desk.querySelector('#notes');
  const file = desk.querySelector('#file');

  function refresh(message = '') {
    const reading = list.querySelector('dialog[open]');
    reading?.close();
    list.replaceChildren();
    let notes;
    try {
      notes = snapshot().notes;
      const blob = new Blob([journalJSON(notes)], { type: 'application/json' });
      bindFile(desk.querySelector('#export'), blob, 'nhat-ky-lam-dao.json', status);
      for (const button of desk.querySelectorAll('button:not(dialog button)')) button.disabled = false;
      status.textContent = pending ? 'Không lưu được trên máy. Hãy xuất JSON trước khi rời trang.' : message;
    } catch (error) {
      status.textContent = error.message;
      for (const button of desk.querySelectorAll('button:not(dialog button)')) button.disabled = true;
      return;
    }
    if (!notes.length) {
      list.textContent = 'Chưa có ghi chép.';
      if (reading) form.elements.text.focus();
      return;
    }
    const pages = notes.reverse().flatMap((note, index) => {
      const parts = note.text.match(/[\s\S]{1,132}(?:\s|$)|[\s\S]{1,132}/gu);
      return parts.map((text, part) => ({ note, text, label: `${notes.length - index}. ${labels[note.game]}${parts.length > 1 ? ` / ${part + 1}/${parts.length}` : ''}` }));
    });
    list.innerHTML = information('Nhật ký', pages.map(({ label }) => `<h3>${label}</h3><p></p><button>Xoá ghi chép</button>`), {
      face: `Đọc ghi chép (${notes.length})`, style: 'notes-open',
    });
    list.querySelectorAll('article').forEach((article, index) => {
      const { note, text } = pages[index];
      article.querySelector('p').textContent = text;
      article.querySelector('button').onclick = () => {
        if (!confirm('Xoá ghi chép này khỏi nhật ký?')) return;
        article.closest('dialog').close();
        commit(current => difference(current, [note]), 'Đã xoá ghi chép.');
      };
    });
    if (reading) list.querySelector('[data-read]').focus();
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
