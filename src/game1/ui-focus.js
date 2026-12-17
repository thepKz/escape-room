import { FocusPanel } from './focus.js';
import { h } from './dom.js';

export function createFocusUI({ c, tools, store, root, toast, onChange }) {
  const s = store.s, F = s.focus;
  const panel = new FocusPanel(c, { revealed: () => tools.opened, overlays: () => s.overlays });

  for (const [k, v] of Object.entries(F.threads ?? {})) panel.threads.set(k, v.map((t) => [...t]));
  for (const [k, v] of Object.entries(F.answers ?? {})) panel.answers.set(k, { ...v });
  for (const [k, v] of Object.entries(F.hints ?? {})) panel.hints.set(k, v);
  for (const [k, v] of Object.entries(F.best ?? {})) panel.best.set(k, v);
  for (const id of F.cleared ?? []) panel.cleared.add(id);

  const total = h('span', { className: 'fp-total' });
  const dump = () => {
    s.focus = {
      threads: Object.fromEntries(panel.threads), answers: Object.fromEntries(panel.answers),
      hints: Object.fromEntries(panel.hints), best: Object.fromEntries(panel.best), cleared: [...panel.cleared],
    };
    total.textContent = `Điểm ${panel.total()}/${c.scoring.max}`;
    store.persist();
    onChange?.();
  };
  panel.onChange = dump;

  const list = h('div', { className: 'fp-list' });
  const sel = h('select', { 'aria-label': 'Trọng điểm nhận sợi chỉ' }, c.focuses.map((f) => h('option', { value: f.id, textContent: `${f.id} · ${f.title}` })));
  const imp = h('button', { type: 'button', className: 'btn', textContent: 'Nạp chỉ từ bàn', onclick: () => {
    const id = sel.value, cur = () => panel.threads.get(id) ?? [];
    let n = 0, err = null;
    for (const t of s.threads) {
      if (cur().some((x) => x.join('|') === t.join('|'))) continue;
      err = panel.addThread(id, ...t);
      if (err) break;
      n++;
    }
    toast(n ? `Đã nạp ${n} sợi chỉ.` : (err ?? 'Không có sợi chỉ mới.'));
    dump(); refresh();
  } });
  root.append(h('div', { className: 'fp-bar' }, total, sel, imp), list);

  function refresh() { panel.render(list); total.textContent = `Điểm ${panel.total()}/${c.scoring.max}`; }
  // Nút gợi ý, nối, gỡ, nhập đáp án đều đổi trạng thái trong panel: lưu sau mỗi tương tác.
  for (const ev of ['click', 'change', 'input']) list.addEventListener(ev, () => setTimeout(dump, 0));
  refresh();
  return { panel, refresh };
}
