// Đo mật độ chữ và số điều khiển đang hiện trong khung nhìn. Dùng: thêm ?debug=density vào URL rồi xem console, hoặc gọi window.__density().
export function measureDensity() {
  const vw = innerWidth, vh = innerHeight;
  let chars = 0;
  const scope = document.activeElement?.closest('dialog[open]') || [...document.querySelectorAll('dialog[open]')].at(-1) || document.body;
  const w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.textContent.trim(); if (!t) continue;
    const p = n.parentElement; if (!p || p.closest('script,style,[hidden]')) continue;
    const cs = getComputedStyle(p);
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
    const r = p.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
    chars += t.length;
  }
  const ctr = [...scope.querySelectorAll('button,a[href],input,select,textarea,[role=tab],[role=radio],summary')].filter((e) => {
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw && cs.visibility !== 'hidden' && cs.display !== 'none';
  });
  return { viewport: `${vw}x${vh}`, chars, controls: ctr.length, smallTargets: ctr.filter((e) => { const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length };
}
if (typeof window !== 'undefined') {
  window.__density = measureDensity;
  if (new URLSearchParams(location.search).get('debug') === 'density') setTimeout(() => console.table(measureDensity()), 1500);
}
