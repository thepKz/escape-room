const CLOCK = { tower: 'Giờ tháp', red: 'Giờ đỏ' };
const MONO = /Phiếu|Băng|Dải|Hoá đơn|Biên bản/i;
const HINT = 'có chữ phai ở đây';

const el = (t, cls, text) => { const e = document.createElement(t); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const fmtDate = (s) => s.split('-').reverse().join('/');

// Chữ trong [ngoặc vuông] là chú thích của người xử lý hồ sơ: viết tay.
function fill(box, text, hand) {
  for (const part of text.split(/(\[[^\]]*\])/).filter(Boolean)) {
    const s = el('span', part.startsWith('[') ? 'ann' : '', part);
    if (part.startsWith('[')) { s.style.fontFamily = 'var(--font-hand)'; s.style.fontStyle = 'italic'; }
    box.append(s);
  }
  if (hand) box.style.fontFamily = 'var(--font-hand)';
}

// ctx = { tools: ToolState }. Đáp án chỉ vào DOM sau khi tools.isOpen(point.id).
export function renderDocument(doc, ctx) {
  const { tools } = ctx;
  const root = el('article', 'paper');
  root.dataset.id = doc.id;
  root.style.fontFamily = MONO.test(doc.type) ? 'var(--font-mono)' : 'var(--font-serif, Lora, serif)';
  root.append(
    el('div', 'kind', doc.type),
    el('h2', 'title', doc.title),
    el('div', 'author', doc.author),
    el('div', 'when', `${fmtDate(doc.date)} · ${doc.time} · ${CLOCK[doc.clock] ?? doc.clock}`),
    el('p', 'summary', doc.summary),
  );
  const paints = new Map();
  for (const p of doc.points) {
    const box = el('div', 'point');
    box.dataset.id = p.id;
    const loc = el('div', 'loc', p.location);
    const body = el('p', 'body');
    const hand = p.actions[0] === 'hands';
    const go = () => tools.apply(p.id);
    box.addEventListener('click', go);
    box.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    const paint = () => {
      const open = tools.isOpen(p.id);
      box.classList.toggle('open', open);
      body.replaceChildren();
      if (open) {
        fill(body, p.text, hand);
        box.removeAttribute('role'); box.removeAttribute('tabindex'); box.style.cursor = '';
        body.style.opacity = ''; body.style.filter = '';
      } else {
        body.textContent = HINT;
        body.style.opacity = '.35'; body.style.filter = 'blur(1.2px)'; body.style.fontStyle = 'italic';
        box.setAttribute('role', 'button'); box.tabIndex = 0; box.style.cursor = 'pointer';
        box.setAttribute('aria-label', `${p.location}: ${HINT}`);
      }
    };
    paints.set(p.id, paint);
    paint();
    box.append(loc, body);
    root.append(box);
  }
  const offs = [
    tools.on('reveal', ({ id }) => paints.get(id)?.()),
    tools.on('deny', ({ id }) => {
      const b = root.querySelector(`.point[data-id="${id}"]`);
      if (!b) return;
      b.classList.add('deny'); setTimeout(() => b.classList.remove('deny'), 400);
    }),
  ];
  root.dispose = () => offs.forEach((f) => f());
  return root;
}
