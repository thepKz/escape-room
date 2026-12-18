import { stages } from './puzzles.js';

export const sessionKey = 'meta:session';
export const journalKey = 'meta:journal';
export const maxFileBytes = 512 * 1024;
export const maxLength = 2000;
const maxNotes = 80;
const format = 'matthat-lam:journal:1';

export function restoreSession(saved) {
  const raw = saved?.version === 1 ? saved : {};
  const solved = Number.isInteger(raw.solved) && raw.solved >= 0 && raw.solved <= stages.length ? raw.solved : 0;
  const hints = stages.filter(stage => Array.isArray(raw.hints) && raw.hints.includes(stage.id)).map(stage => stage.id);
  const ending = solved === stages.length && ['send', 'keep'].includes(raw.ending) ? raw.ending : null;
  const endingTurn = ending && Number.isSafeInteger(raw.endingTurn) && raw.endingTurn > 0 ? raw.endingTurn : 0;
  const seconds = Number.isSafeInteger(raw.seconds) && raw.seconds > 0 ? raw.seconds : 0;
  return { version: 1, solved, hints, ending, endingTurn, seconds };
}

export function mergeSession(local, remote) {
  const left = restoreSession(local);
  const right = restoreSession(remote);
  let ending = left.endingTurn > right.endingTurn ? left.ending : right.ending;
  if (left.endingTurn === right.endingTurn) {
    ending = [left.ending, right.ending].includes('keep') ? 'keep' : left.ending ?? right.ending;
  }
  return restoreSession({
    version: 1,
    solved: Math.max(left.solved, right.solved),
    hints: [...left.hints, ...right.hints],
    seconds: Math.max(left.seconds, right.seconds),
    ending,
    endingTurn: Math.max(left.endingTurn, right.endingTurn),
  });
}

function checked(notes) {
  if (!Array.isArray(notes) || notes.length > maxNotes) throw new Error(`Nhật ký chứa tối đa ${maxNotes} ghi chép.`);
  for (const note of notes) {
    if (!note || Object.keys(note).length !== 2 || !Number.isInteger(note.game) || note.game < 0 || note.game > 5 ||
        typeof note.text !== 'string' || !note.text.trim() || note.text.length > maxLength) {
      throw new Error('Ghi chép thiếu nội dung, quá dài hoặc sai định dạng.');
    }
  }
  return notes;
}

export function journalJSON(notes) {
  return JSON.stringify({ format, notes: checked(notes) }, null, 2);
}

export function importJournal(text, current = []) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('Không đọc được JSON. Hãy chọn tệp đã xuất từ nhật ký.'); }
  if (data?.format !== format || Object.keys(data).length !== 2) throw new Error('Đây không phải tệp nhật ký của Hồ sơ chung.');
  const merged = [...current];
  for (const note of checked(data.notes)) {
    if (!merged.some(old => old.game === note.game && old.text === note.text)) merged.push(note);
  }
  return checked(merged);
}

export function shareLines(session) {
  const { seconds, hints } = restoreSession(session);
  const duration = seconds < 600 ? 'Dưới 10 phút' : `Khoảng ${Math.round(seconds / 600) * 10} phút`;
  return ['Mật Thất Lam', 'Hồ sơ chung', 'Năm trò chơi / Ba ngăn đã mở',
    'Huy hiệu: Người giữ hồ sơ', `${duration} / ${hints.length ? '1–3 gợi ý' : 'Không gợi ý'}`,
    'Đêm bão ở Lam Đảo vẫn còn điều chưa nói.'];
}
