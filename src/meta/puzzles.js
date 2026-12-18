export const stages = [
  {
    id: 'A', title: 'Mười Một Phút', threshold: 2,
    sources: [
      { label: 'Mốc đồng bộ', links: ['chuong-thu', 'tiep-diem', 'ban-sao'], help: 'Đối chiếu giờ trong Hồ Sơ và cuộn phim, hoặc ghép dải thu với một trong hai trò đầu.' },
    ],
    hint: 'Chuông chỉ reo một lần. Giờ đỏ chạy nhanh bao nhiêu phút thì bạn trừ đi bấy nhiêu.',
  },
  {
    id: 'B', title: 'Chìa Ba Mảnh', threshold: 6,
    sources: [
      { label: 'Vĩ tuyến', links: ['hai-cham', 'thang-ngoai'], help: 'So hải đồ với giấy can của Hồ Sơ hoặc lối ra Phòng Đèn.' },
      { label: 'Kinh tuyến', links: ['cuon-phu', 'nut-noi'], help: 'So cuộn thu với hải đồ hoặc phiếu gọi trong Hồ Sơ.' },
      { label: 'Hiệu đèn', links: ['nhip', 'lien-giay'], help: 'Đối chiếu Phòng Đèn và Tín Hiệu Cuối qua trống chớp hoặc điện văn.' },
    ],
    hint: 'Tìm bốn ô mà hai dải cùng đi qua. Đếm số chớp sau lần nghỉ lâu nhất rồi so với bảng.',
  },
  {
    id: 'C', title: 'Người Thứ Bảy', threshold: 10, sources: [],
    hint: 'Bạn nhớ tiếng chuông ở ngăn A chứ? Đổi giờ đỏ thành giờ tháp rồi xếp sáu vật theo thời gian.',
  },
];

export function stageStatus({ games, links }, session) {
  const found = new Set(links.map(link => link.id));
  let previous = true;
  return stages.map((stage, index) => {
    const missing = [];
    if (!previous) missing.push(`Giải ngăn ${stages[index - 1].id} trước.`);
    if (links.length < stage.threshold) missing.push(`Cần thêm ${stage.threshold - links.length} mối nối.`);
    const sources = stage.sources.map(source => {
      const link = source.links.find(id => found.has(id));
      if (!link) missing.push(source.help);
      return { ...source, link };
    });
    if (stage.id === 'C') {
      const pending = games.filter(game => !game.finished || game.done !== game.total);
      if (pending.length) missing.push(`Khép đủ năm trò chơi. Còn: ${pending.map(game => game.name).join(', ')}.`);
    }
    const open = missing.length === 0;
    const solved = open && session.solved > index;
    previous = solved;
    return { ...stage, sources, missing, open, solved };
  });
}

export const tape = { bell: 30, redBell: 34, redStart: 51, alongside: 57, delay: 1, cipher: 'XZ YRLY MLYR' };
export const offset = tape.redBell - tape.bell;

export function decipher(shift) {
  return tape.cipher.replace(/[A-Z]/g, letter => String.fromCharCode(65 + (letter.charCodeAt(0) - 65 + 26 - shift) % 26));
}

export function checkTape({ fast, minute, shift }) {
  return fast === offset && minute === tape.alongside + tape.delay &&
    shift === minute - (tape.redStart - fast) && decipher(shift) === 'MO NGAN BANG';
}

export const signals = ['1-3-2', '2-3-1', '3-1-2', '2-1-3'];
export const columns = 'ABCDEFGH';
export const cells = Array.from({ length: 64 }, (_, index) => {
  const row = Math.floor(index / 8), col = index % 8;
  return { id: `${columns[col]}${row + 1}`, row, col, signal: signals[2 * (row % 2) + col % 2] };
});

export const fragments = [
  { text: 'Từ mép bắc, bỏ qua hai cặp hàng. Lấy cặp kế về phía nam.', test: cell => Math.floor(cell.row / 2) === 2 },
  { text: 'Từ mép đông, bỏ qua một cặp cột. Lấy cặp kế về phía tây.', test: cell => Math.floor(cell.col / 2) === 2 },
  { text: 'Bắt đầu sau khoảng nghỉ dài, đọc vòng: I / II / nghỉ dài / III.', test: cell => cell.signal === '3-1-2' },
];

export function checkChart({ cell }) {
  const selected = cells.find(option => option.id === cell);
  return !!selected && fragments.every(fragment => fragment.test(selected));
}

export const people = ['Kha', 'Minh', 'Mộc', 'Sương', 'Viễn', 'Yên'];
export const items = ['Bát', 'Chìa tháp', 'Máy ảnh', 'Ống thiếc', 'Ổ khoá hầm', 'Thước triều'];
export const minutes = [1, 2, 3, 4, 5, 6];
export const copyMinute = 8;

export const deductions = [
  { text: 'Bát được đặt xuống đúng một phút trước khi máy ảnh ra cửa. Ống thiếc ở dòng cuối theo giờ tháp.',
    test: ({ times }) => times['Bát'] + 1 === times['Máy ảnh'] && times['Ống thiếc'] === 6 },
  { text: 'Kha khoá cửa hầm đúng một phút sau khi có người nhận chìa tháp.',
    test: ({ times, owners }) => owners['Ổ khoá hầm'] === 'Kha' && times['Ổ khoá hầm'] === times['Chìa tháp'] + 1 },
  { text: 'Yên xếp bát. Chìa tháp được trao ở phút thứ tư sau tám giờ tối.',
    test: ({ times, owners }) => owners['Bát'] === 'Yên' && times['Chìa tháp'] === 4 },
  { text: 'Mộc cầm máy ảnh. Đúng một phút sau, thước triều có vạch đầu ca.',
    test: ({ times, owners }) => owners['Máy ảnh'] === 'Mộc' && times['Thước triều'] === times['Máy ảnh'] + 1 },
  { text: 'Sương đánh vạch thước triều. Viễn lấy bản luồng từ ống thiếc.',
    test: ({ owners }) => owners['Thước triều'] === 'Sương' && owners['Ống thiếc'] === 'Viễn' },
];

function isPermutation(list, domain) {
  return Array.isArray(list) && list.length === domain.length && domain.every(value => list.includes(value));
}

export function rosterIssue({ objects, stamps, duplicate }) {
  if (!isPermutation(objects, items)) return 'Kiểm tra cột vật nhé. Mỗi vật chỉ xuất hiện một lần.';
  if (!isPermutation(stamps, minutes)) return 'Mỗi phút chỉ có một người. Bạn so lại cột giờ nhé.';
  const times = {}, owners = {};
  objects.forEach((item, index) => {
    times[item] = stamps[index];
    owners[item] = people[index];
  });
  const conflict = deductions.find(rule => !rule.test({ times, owners }));
  if (conflict) return `Sổ lệch ở đây: ${conflict.text}`;
  if (duplicate !== people[stamps.indexOf(copyMinute - offset)]) return 'Tên bị đếm hai lần chưa khớp. Trừ độ lệch giờ đỏ trên phiếu rời nhé.';
  return '';
}

export function checkRoster(answer) {
  return !rosterIssue(answer);
}

export function correction(id, answer) {
  if (id === 'C') return rosterIssue(answer);
  if (id === 'B') {
    const cell = cells.find(entry => entry.id === answer.cell);
    if (!cell) return 'Bạn chọn cả cột lẫn hàng nhé.';
    if (!fragments[0].test(cell)) return 'Hàng này lệch rồi. Đếm từng cặp từ mép bắc nhé.';
    if (!fragments[1].test(cell)) return 'Cột này lệch rồi. Đếm từ mép đông sang trái nhé.';
    return 'Đúng cặp hàng và cột rồi. Đếm nhịp ngay sau khoảng nghỉ dài nhé.';
  }
  if (answer.fast !== offset) return 'So hai dòng chuông, lấy phút đỏ trừ phút tháp nhé.';
  if (answer.minute !== tape.alongside + tape.delay) return 'Ngăn đóng sau khi áp sát một phút, theo giờ tháp.';
  return 'Bạn đổi đầu băng sang giờ tháp rồi đếm tới lúc đóng ngăn để lùi chữ nhé.';
}

const judges = { A: checkTape, B: checkChart, C: checkRoster };

export function submit(board, session, id, answer) {
  const stage = stageStatus(board, session).find(entry => entry.id === id);
  if (!stage?.open || stage.solved || !answer || !judges[id](answer)) return session;
  return { ...session, solved: session.solved + 1 };
}
