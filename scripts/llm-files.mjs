// Gọi một model qua 9router, tách khối "=== FILE: path ===" và ghi ra đĩa. Khoá đọc từ IMG_KEY (không ghi vào repo).
// Dùng: node scripts/llm-files.mjs <prompt.md> [--model cc/claude-sonnet-5-5] [--effort low] [--max 20000] [--ctx file ...]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const a = process.argv.slice(2);
const prompt = readFileSync(resolve(root, a[0]), 'utf8');
const opt = (n, d) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : d; };
const ctxFiles = []; const ci = a.indexOf('--ctx'); if (ci >= 0) for (let i = ci + 1; i < a.length && !a[i].startsWith('--'); i++) ctxFiles.push(a[i]);
const key = process.env.IMG_KEY; if (!key) { console.error('Thiếu IMG_KEY'); process.exit(1); }
const ctx = ctxFiles.map((f) => `\n\n--- TỆP ${f} ---\n${readFileSync(resolve(root, f), 'utf8')}`).join('');
const body = {
  model: opt('--model', 'cc/claude-sonnet-5-5'), stream: true, max_tokens: Number(opt('--max', 20000)),
  reasoning_effort: opt('--effort', 'low'),
  messages: [
    { role: 'system', content: 'Bạn là kỹ sư/nhà thiết kế cao cấp. Chỉ trả về các khối tệp theo định dạng yêu cầu, không giải thích ngoài tệp.' },
    { role: 'user', content: prompt + ctx },
  ],
};
const res = await fetch('http://localhost:20128/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify(body) });
if (!res.ok) { console.error('HTTP', res.status, await res.text()); process.exit(1); }
let text = '', buf = '', lastLog = 0;
const t0 = Date.now();
const dec = new TextDecoder();
for await (const chunk of res.body) {
  buf += dec.decode(chunk, { stream: true });
  let i;
  while ((i = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
    if (!line.startsWith('data:') || line.includes('[DONE]')) continue;
    try { const j = JSON.parse(line.slice(5)); if (j.error) console.error('API lỗi', JSON.stringify(j.error).slice(0, 300)); const fr = j.choices?.[0]?.finish_reason; if (fr) console.log('finish', fr); text += j.choices?.[0]?.delta?.content || ''; if (text.length - lastLog >= 3000) { lastLog = text.length; console.log('stream', text.length, 'ky tu', Math.round((Date.now() - t0) / 1000) + 's'); } } catch { /* dòng dở */ }
  }
}
const stripFence = (t) => t.replace(/^\s*```[a-z]*\r?\n/, '').replace(/\r?\n```\s*$/, '').replace(/\s+$/, '');
const re = /=== FILE: (.+?) ===\r?\n([\s\S]*?)(?==== FILE: |=== END ===|$)/g;
let m, n = 0;
while ((m = re.exec(text))) {
  const p = m[1].trim(); const out = resolve(root, p);
  if (!out.startsWith(root)) { console.error('bỏ qua đường dẫn ngoài repo', p); continue; }
  mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, stripFence(m[2]) + '\n'); console.log('ghi', p, m[2].length); n++;
}
if (!n) { console.error('Không có tệp nào. Độ dài trả lời', text.length); writeFileSync(resolve(root, 'assets-src/llm-last.txt'), text); process.exit(2); }
