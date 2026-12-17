// Giao diện Game 5: khung, hải đồ, bảng công cụ, phiếu trả lời, gợi ý, màn kết.
import { icons } from '../shared/icons.js';
import { audio } from '../shared/audio.js';
import { playScareFx } from '../shared/scare-fx.js';
import { load, save } from '../shared/storage.js';
import * as G from './geo.js';
import { createChart, revealedFixes, svgEl } from './ui-chart.js';
import { h, panelRuler, panelCompa, panelCompass, panelTide, panelClock, panelPlace } from './ui-tools.js';

const TABS = [
  ['phieu', 'Phiếu', 'P'],
  ['thuoc', 'Thước', 'R'],
  ['compa', 'Compa', 'D'],
  ['laban', 'La bàn', 'C'],
  ['trieu', 'Triều', 'T'],
  ['gio', 'Giờ', 'H'],
  ['dat', 'Đặt và kính', 'K'],
];
const PANELS = { thuoc: panelRuler, compa: panelCompa, laban: panelCompass, trieu: panelTide, gio: panelClock, dat: panelPlace };
const LIGHTS = [['S', 'Bậc Tây'], ['B1', 'Phao B1'], ['D', 'Đèn kho'], ['T', 'Tháp Cát Lam']];
const CHOICES = [
  ['A', 'Chạm R5 lúc 23:50.'],
  ['B', 'Đèn tháp tắt do mất điện.'],
  ['C', 'Tàu theo đường chồng sai đến cách đá 173 m lúc 23:47. Đèn cao tắt cắt cặp dẫn. Đèn thấp Bậc Tây và thuyền nan dẫn tàu vòng, gần nhất 109 m. Thuyền nan 281 m trong 5 phút.'],
  ['D', 'Thuyền nan đi thẳng ra Vũng Khuất, Minh vô can.'],
];
const BRIEF = {
  'G5-01': 'Hải đồ trải trên bàn. Nối Bậc Tây với Tháp Cát Lam: đọc hướng thật đi từ Bậc Tây tới tháp và khoảng cách. Mỗi ô lưới là 100 m.',
  'G5-02': 'Sổ hải trình ghi ba hướng la bàn của Sáo Nâu. Đổi từng hướng sang hướng thật bằng bảng lệch và biến sai 2 độ Đông.',
  'G5-03': 'Dải đỏ chạy nhanh hơn giờ tháp. Đưa từng nhãn đỏ về giờ tháp, rồi tính khoảng từ lúc tàu im tới lúc kéo màn.',
  'G5-04': 'Phao đã trôi từ B0 sang B1. Hai chấm chồng nhau nghĩa là tàu nằm trên đường nối tháp và phao. Dựng đường mới tháp-B1, tìm răng đá nó cắt, và đo độ trôi của phao.',
  'G5-05': 'Thước triều ở chân bậc đọc 2,68 m lúc 21:44. Dùng bảng triều của Sương để tìm nước dâng bão, rồi nước thực lúc 23:47.',
  'G5-06': '23:40, thủy thủ vừa thấy hai đốm trắng chồng nhau. Máy dò sâu đọc 28,6 m tính từ mặt nước. Bảng đo sâu dọc đường chồng nằm bên dưới. Tìm độ sâu hải đồ, khoảng cách tới tháp, rồi đặt điểm tàu.',
  'G5-07': 'Sổ ghi: 23:40 la bàn 102, 4 nút; 23:43 la bàn 102, 2 nút. Dựng điểm tàu lúc 23:47. Phép nếu: giữ đà thì bao lâu tới răng R5, và nước trên đá lúc đó có đủ không.',
  'G5-08': '23:54, tháp đã tối. Ba đèn: A nhóm 3-1-2, B chớp đơn, C cố định (đèn kho, không có trên bản luồng). La bàn cầm tay: A 098, B 074, chỉ cộng biến sai. Nhận ra đèn rồi dựng điểm tàu.',
  'G5-09': 'Thuyền nan rời Bậc Tây lúc 23:52. Tàu áp sát điểm M lúc 23:57: M là đầu mút đoạn từ điểm 23:54 (la bàn 139, 3 nút, 3 phút). Chèo đơn: bền 1,5 nút; nước rút 2,0 nút không quá 6 phút.',
  'G5-10': 'Tín hiệu cuối lúc 00:12:56. Từ M lúc 23:58, la bàn 199, 2 nút. Tính thời gian qua nửa đêm, quãng đường, và đặt điểm Vũng Khuất.',
  'G5-11': 'Mớn Sáo Nâu 2,6 m cộng dự phòng 0,5 m: cần 3,1 m nước. Nước dâng bão 0,40 m. Răng nào qua được, và R1 qua được từ mấy giờ.',
  'G5-12': 'Nối sáu điểm F40, F43, F47, F54, M, V theo giờ. Tìm khoảng cách gần nhất từ đường vết tới răng đá, rồi chọn kết luận.',
};

const nf = (id, label, unit) => ({ id, label, unit, type: 'num' });
const bf = (id, label) => ({ id, label, type: 'bool' });

function fieldsFor(engine, ch0, id) {
  const lv = engine.L[id].L;
  const teeth = ch0.hazards.teeth.map((t) => [t.id, t.id]);
  switch (id) {
    case 'G5-01': return [nf('bearing_deg', 'Hướng thật từ Bậc Tây tới tháp', '°'), nf('dist_m', 'Khoảng cách', 'm')];
    case 'G5-02': return [1, 2, 3].map((i) => nf('true_' + i, `Hướng thật của la bàn ${lv.data.compass[i - 1]}`, '°'));
    case 'G5-03': return [
      ...lv.data.red_labels.map(([n, t], i) => ({ id: 'tower_' + (i + 1), label: `${n} (đỏ ${t}) sang giờ tháp`, type: 'time' })),
      nf('gap_silent_to_shutter_s', 'Từ giờ tháp tàu im tới giờ tháp kéo màn', 'giây'),
    ];
    case 'G5-04': return [nf('bearing_TB1', 'Hướng thật tháp tới phao B1', '°'), { id: 'tooth', label: 'Răng đá nằm trên đường mới', type: 'select', opts: teeth }, nf('dist_B0B1', 'Phao trôi: khoảng B0 tới B1', 'm'), nf('bearing_B0B1', 'Phao trôi: hướng B0 tới B1', '°')];
    case 'G5-05': return [nf('table_2144', 'Bảng triều 21:44', 'm'), nf('surge', 'Nước dâng bão', 'm'), nf('table_2347', 'Bảng triều 23:47', 'm'), nf('real_2347', 'Nước thực 23:47', 'm')];
    case 'G5-06': return [nf('chart_depth', 'Độ sâu hải đồ', 'm'), nf('profile_dist', 'Khoảng cách tới tháp', 'm'), { id: 'fix', label: 'Điểm tàu 23:40', type: 'plot' }];
    case 'G5-07': return [{ id: 'fix', label: 'Điểm tàu 23:47', type: 'plot' }, nf('dist_to_R5', 'Khoảng tới R5', 'm'), nf('eta_s', 'Thời gian tới R5 nếu giữ 2 nút', 'giây'), nf('water_over_R5', 'Nước trên R5 lúc tới', 'm'), bf('grounds', 'Tàu chạm đáy nếu giữ đà?')];
    case 'G5-08': return [{ id: 'light_A', label: 'Đèn A là', type: 'select', opts: LIGHTS }, { id: 'light_B', label: 'Đèn B là', type: 'select', opts: LIGHTS }, nf('bearing_A', 'Hướng thật tới đèn A', '°'), nf('bearing_B', 'Hướng thật tới đèn B', '°'), { id: 'fix', label: 'Điểm tàu 23:54', type: 'plot' }, nf('drift_m', 'Trôi từ điểm 23:47', 'm')];
    case 'G5-09': return [nf('bearing_S_M', 'Hướng thật từ Bậc Tây tới M', '°'), nf('dist_m', 'Khoảng S tới M', 'm'), nf('speed_kn', 'Tốc độ chèo cần', 'nút'), bf('needs_sprint', 'Phải chèo nước rút?')];
    case 'G5-10': return [nf('span_min', 'Thời gian 23:58 tới 00:12:56', 'phút'), nf('dist_m', 'Quãng đường', 'm'), { id: 'fix', label: 'Điểm Vũng Khuất', type: 'plot' }];
    case 'G5-11': return [...teeth.map(([k]) => bf('passable_' + k, `Sáo Nâu qua được ${k}?`)), { id: 'first_ok_R1', label: 'R1 qua được từ giờ', type: 'time', ph: 'HH:MM' }];
    case 'G5-12': return [nf('nearest_approach', 'Khoảng gần nhất tới răng đá', 'm'), { id: 'choice', label: 'Kết luận', type: 'select', opts: CHOICES.map(([k, t]) => [k, `${k}. ${t}`]) }];
    default: return [];
  }
}

function tolText(c) {
  if (!c) return '';
  if (c.kind === 'num') return c.tol > 0 ? `dung sai ±${String(c.tol).replace('.', ',')}` : 'số nguyên chính xác';
  if (c.kind === 'time') return `dung sai ±${c.tol} phút`;
  if (c.kind === 'pt') return `dung sai ${c.tol} m quanh điểm chuẩn`;
  return '';
}

export function mountUI(root, engine, data, opts = {}) {
  const ch0 = data.charts[0];
  const ids = engine.ids;
  root.replaceChildren();
  if (!ids.length) {
    root.append(h('p', { class: 'say' }, 'Chưa có dữ liệu màn chơi.'));
    return { restart() {} };
  }
  const S = {
    tab: 'phieu', view: engine.state.won ? 'end' : 'play', used: {},
    ruler: { a: [-600, -300], b: [-600, -100], pick: 0 },
    compa: { a: [-600, -300], b: [-400, -300], pick: 0, text: '' },
    kept: [], cand: { from: 'T', brg: 0, d: 0, p: null }, sight: { a: 'T', b: 'B1' },
    tideOff: 0, compass: 100, quiet: !!load('game5:quiet', false),
    hints: load('game5:hints', {}) || {}, vals: {}, fail: {}, msg: '',
  };
  const cur = () => (engine.state.current && engine.L[engine.state.current] ? engine.state.current : ids[0]);

  function marks() {
    const m = {};
    const add = (id, name, p) => { if (p) m[id] = { label: name, p }; };
    const P = ch0.points;
    add('T', 'Tháp Cát Lam', P.T); add('BT', 'Cửa Bến Trong', P.BT); add('B0', 'Phao B0 (cũ)', P.B0);
    add('B1', 'Phao B1', P.B1); add('S', 'Bậc Tây', P.S); add('GH', 'Đầu ghềnh', P.GH); add('MN', 'Mũi Đá Nam', P.MN);
    for (const t of ch0.hazards.teeth) add(t.id, 'Răng ' + t.id, t.p);
    const rv = revealedFixes(data, engine.state.done);
    for (const k of Object.keys(rv)) add(k, 'Điểm ' + k, rv[k]);
    const pl = engine.state.plots[cur()]?.fix;
    if (pl) add('fix', 'Điểm tàu đã đặt', pl);
    return m;
  }
  const meas = (ev) => {
    const r = engine.dispatch({ type: 'measure', ...ev }).find((f) => f.kind === 'reveal');
    return r ? r.value : null;
  };

  // ---- khung ----
  const back = h('a', { class: 'btn ghost icon', href: opts.home || 'index.html', 'aria-label': 'Về trang chủ' });
  back.innerHTML = icons.back;
  const menuBtn = h('button', { type: 'button', class: 'btn lvbtn', 'aria-haspopup': 'dialog', onclick: () => openSheet() });
  const sndBtn = h('button', { type: 'button', class: 'btn ghost icon', onclick: async () => { await audio.setOn(!audio.on); audio.click(); renderHeader(); } });
  const header = h('header', { class: 'g5-head' }, back, h('h1', { class: 'ttl' }, 'Hải Đồ Đêm Bão'), menuBtn, sndBtn);
  const prog = h('div', { class: 'g5-prog', role: 'progressbar', 'aria-label': 'Tiến độ màn', 'aria-valuemin': '0' });
  const progTxt = h('span', { class: 'ptxt' });

  const view = h('div', { class: 'chart-view', tabindex: '0', role: 'group', 'aria-label': 'Hải đồ. Mũi tên để kéo, cộng và trừ để thu phóng.' });
  const chart = createChart(view, data, { model: overlayModel, done: () => engine.state.done, onTap, onHandle });
  const zoom = h('div', { class: 'zoom' },
    h('button', { type: 'button', class: 'btn icon', 'aria-label': 'Phóng to', onclick: () => chart.pz.zoomBy(1.3) }, '+'),
    h('button', { type: 'button', class: 'btn icon', 'aria-label': 'Thu nhỏ', onclick: () => chart.pz.zoomBy(1 / 1.3) }, '\u2212'),
    (() => { const b = h('button', { type: 'button', class: 'btn icon', 'aria-label': 'Vừa khung', onclick: () => chart.fit() }); b.innerHTML = icons.fit; return b; })());
  const wrap = h('div', { class: 'chart-wrap' }, view, zoom);

  const tabs = h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Công cụ' });
  const say = h('p', { class: 'say', role: 'status', 'aria-live': 'polite' });
  const body = h('div', { class: 'dock-body' });
  const dock = h('aside', { class: 'dock' }, tabs, say, body);
  const main = h('main', { class: 'g5-main' }, wrap, dock);
  const sheet = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Danh sách màn và cài đặt', hidden: true });
  const chillBox = h('div', { class: 'g5-chill', role: 'status', hidden: true });
  root.append(h('div', { class: 'g5' }, header, prog, main), sheet, chillBox);

  let curPanel = null;

  function overlayModel() {
    const lines = [];
    if (S.used.thuoc) lines.push({ id: 'ruler', kind: 'ruler', a: S.ruler.a, b: S.ruler.b, active: S.tab === 'thuoc' });
    if (S.used.compa) lines.push({ id: 'compa', kind: 'compa', a: S.compa.a, b: S.compa.b, text: S.compa.text, active: S.tab === 'compa' });
    for (const k of S.kept) lines.push({ kind: 'kept', a: k.a, b: k.b });
    const id = cur();
    const pl = engine.state.plots[id]?.fix;
    const tol = engine.L[id].checks.find((c) => c.input === 'fix')?.tol;
    return { lines, plots: pl ? [{ p: pl, tol }] : [], cand: S.tab === 'dat' ? S.cand.p : null };
  }
  function snap(pt, tol) {
    let best = null;
    let bd = 30 * tol;
    for (const m of Object.values(marks())) {
      const d = G.distance(pt, m.p);
      if (d < bd) { bd = d; best = m.p; }
    }
    return best ? [best[0], best[1]] : [Math.round(pt[0]), Math.round(pt[1])];
  }
  function onTap(pt, tol) {
    const p = snap(pt, tol);
    if (S.tab === 'thuoc' || S.tab === 'compa') {
      const T = S.tab === 'thuoc' ? S.ruler : S.compa;
      if (T.pick === 0) T.a = p; else T.b = p;
      T.pick ^= 1;
      curPanel?.upd?.();
    } else if (S.tab === 'dat') curPanel?.tap?.(p);
  }
  function onHandle(hid, pt) {
    const [k, w] = hid.split(':');
    const T = k === 'ruler' ? S.ruler : S.compa;
    T[w] = [Math.round(pt[0] * 10) / 10, Math.round(pt[1] * 10) / 10];
    curPanel?.upd?.();
  }

  const X = {
    engine, data, S, marks, meas,
    overlay: () => chart.refresh(),
    say: (t) => { S.msg = t; say.textContent = t; },
    plot(p) {
      const id = cur();
      applyFx(engine.dispatch({ type: 'plotLeg', id, name: 'fix', point: [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10] }), id);
      render();
    },
  };

  // ---- hiệu ứng ----
  function applyFx(fx, id) {
    const unlocked = [];
    for (const f of fx) {
      if (f.kind === 'say') {
        S.msg = f.text;
        if (f.failed) { S.fail[id] = f.failed; S.msg += ` (${f.failed.length} ô chưa đúng)`; audio.fail(); }
      } else if (f.kind === 'hint') {
        (S.hints[id] ||= [])[f.index - 1] = f.text;
        save('game5:hints', S.hints);
        S.msg = `Gợi ý bậc ${f.index}.`;
      } else if (f.kind === 'chill') chill(f.moment);
      else if (f.kind === 'levelDone') { S.fail[id] = []; audio.success(); S.msg = 'Đúng. Màn đã xong.'; }
      else if (f.kind === 'unlock') unlocked.push(f.id);
      else if (f.kind === 'win') S.view = 'end';
    }
    if (unlocked.length) S.msg += ' Mở khoá màn ' + unlocked.map((i) => i.slice(3)).join(', ') + '.';
  }

  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let chillTimer = 0;
  function dots(groups, quiet) {
    const box = h('div', { class: 'dots', 'aria-hidden': 'true' });
    let i = 0;
    for (const n of groups) {
      const g = h('span', { class: 'dgrp' });
      for (let k = 0; k < n; k++) {
        const d = h('span', { class: 'dot ' + (quiet || reduced() ? 'on' : 'blink') });
        d.style.animationDelay = `${i * 0.5}s`;
        i++;
        g.append(d);
      }
      box.append(g);
    }
    return box;
  }
  function chill(m) {
    const q = S.quiet;
    playScareFx({ id: 'g5-m' + m, level: 'L' + [1, 2, 2][m - 1] }, { quiet: q });
    let text = '';
    let vis = null;
    if (m === 1) { text = 'Hai chấm chồng nhau. Đèn cao tắt lúc 23:47. Còn 2:48 tới Răng R5, nước đang phủ đá.'; vis = dots([2], q); }
    else if (m === 2) { text = q ? 'Đèn Bậc Tây: ba chấm, một chấm, hai chấm.' : 'Đèn Bậc Tây: ba, một, hai.'; vis = dots([3, 1, 2], q); }
    else { text = q ? '00:12:56 - 00:13:02' : 'Một chấm sáng sáu giây tại Vũng Khuất, 00:12:56. Dấu thứ tư tới 00:13:02.'; vis = h('div', { class: 'dots', 'aria-hidden': 'true' }, h('span', { class: 'dot ' + (q || reduced() ? 'on' : 'glow') })); }
    const close = h('button', { type: 'button', class: 'btn ghost', onclick: hideChill }, 'Đóng');
    chillBox.replaceChildren(vis, h('p', {}, text), close);
    chillBox.hidden = false;
    clearTimeout(chillTimer);
    chillTimer = setTimeout(hideChill, q ? 3200 : 6500);
  }
  function hideChill() { chillBox.hidden = true; clearTimeout(chillTimer); }

  // ---- hiển thị ----
  function renderHeader() {
    const id = cur();
    const p = engine.progress();
    menuBtn.textContent = `Màn ${id.slice(3)} · ${engine.L[id].L.title}`;
    prog.setAttribute('aria-valuemax', String(p.total));
    prog.setAttribute('aria-valuenow', String(p.done));
    prog.setAttribute('aria-valuetext', `${p.done} trên ${p.total} màn`);
    prog.replaceChildren(...ids.map((i) => h('span', { class: 'seg' + (engine.state.done[i] ? ' done' : '') + (i === id ? ' cur' : '') })), progTxt);
    progTxt.textContent = `${p.done}/${p.total}`;
    sndBtn.innerHTML = audio.on ? icons.sound : icons.mute;
    sndBtn.setAttribute('aria-pressed', String(audio.on));
    sndBtn.setAttribute('aria-label', audio.on ? 'Tắt âm thanh' : 'Bật âm thanh');
  }
  function renderTabs() {
    tabs.replaceChildren(...TABS.map(([k, t, key]) => h('button', { type: 'button', role: 'tab', class: 'tab' + (S.tab === k ? ' on' : ''), 'aria-selected': String(S.tab === k), 'aria-keyshortcuts': key, onclick: () => setTab(k) }, t)));
  }
  function setTab(k) {
    S.tab = k;
    renderTabs();
    renderBody();
    chart.refresh();
  }

  function hintsBlock(id) {
    const k = engine.state.hints[id] || 0;
    const texts = (S.hints[id] || []).filter(Boolean);
    return h('div', { class: 'hints' },
      h('button', { type: 'button', class: 'btn', disabled: k >= 3 || !!engine.state.done[id], onclick: () => { applyFx(engine.dispatch({ type: 'hint', id }), id); render(); } }, `Gợi ý (${k}/3)`),
      texts.length ? h('ol', {}, ...(S.hints[id] || []).map((t, i) => (t ? h('li', {}, h('b', {}, `Bậc ${i + 1}: `), t) : null))) : null);
  }
  function extras(id) {
    if (id === 'G5-06') {
      const t = h('div', { class: 'devtab', role: 'table', 'aria-label': 'Bảng đo sâu dọc đường chồng' });
      for (const [d, z] of ch0.profiles['285'].rows) t.append(h('span', { role: 'row' }, `${d} m: ${z} m`));
      return h('div', {}, h('p', { class: 'lab' }, 'Đo sâu dọc đường chồng (cách tháp: độ sâu)'), t);
    }
    if (id === 'G5-08') {
      const row = (name, g, txt) => h('div', { class: 'lrow' }, h('span', { class: 'lname' }, name), dots(g, true), h('span', { class: 'ltxt' }, txt));
      return h('div', { class: 'lights' }, row('Đèn A', [3, 1, 2], 'nhóm ba, một, hai'), row('Đèn B', [1], 'chớp đơn'), row('Đèn C', [], 'sáng cố định'));
    }
    return null;
  }

  function panelAnswer() {
    const id = cur();
    const lv = engine.L[id];
    const st = engine.state;
    const done = !!st.done[id];
    const fields = fieldsFor(engine, ch0, id);
    const vals = (S.vals[id] ||= {});
    const failed = S.fail[id];
    const submit = () => {
      const out = {};
      for (const f of fields) {
        const raw = String(vals[f.id] ?? '').trim();
        if (f.type === 'plot' || raw === '') continue;
        if (f.type === 'num') { const v = Number(raw.replace(',', '.')); if (Number.isFinite(v)) out[f.id] = v; }
        else if (f.type === 'bool') out[f.id] = raw === 'true';
        else out[f.id] = raw;
      }
      applyFx(engine.dispatch({ type: 'answer', id, values: out }), id);
      render();
    };
    const form = h('form', { class: 'fields', onsubmit: (e) => { e.preventDefault(); submit(); } });
    for (const f of fields) {
      const state = done ? 'ok' : failed ? (failed.includes(f.id) ? 'bad' : 'ok') : '';
      const c = lv.checks.find((k) => k.input === f.id);
      const tt = tolText(c);
      let ctl;
      if (f.type === 'plot') {
        const has = !!st.plots[id]?.fix;
        ctl = h('output', { class: 'plotst' }, has ? 'Đã đặt điểm.' : 'Chưa đặt: dùng tab Đặt và kính, hoặc chạm hải đồ.');
      } else if (f.type === 'bool' || f.type === 'select') {
        ctl = h('select', { class: 'sel', 'aria-label': f.label, onchange: (e) => { vals[f.id] = e.target.value; } },
          h('option', { value: '' }, 'Chưa chọn'),
          ...(f.type === 'bool' ? [['true', 'Đúng'], ['false', 'Sai']] : f.opts).map(([v, t]) => h('option', { value: v }, t)));
        ctl.value = vals[f.id] ?? '';
      } else {
        ctl = h('input', { type: 'text', class: 'txt', inputmode: f.type === 'num' ? 'decimal' : 'text', placeholder: f.ph || (f.type === 'time' ? 'HH:MM:SS' : ''), 'aria-label': f.label, value: vals[f.id] ?? '', oninput: (e) => { vals[f.id] = e.target.value; } });
      }
      form.append(h('label', { class: 'fld ' + state },
        h('span', { class: 'lab' }, f.label, f.unit ? ` (${f.unit})` : ''), ctl,
        tt ? h('span', { class: 'tol' }, tt) : null,
        state ? h('span', { class: 'mark' }, state === 'ok' ? 'Đúng' : 'Chưa đúng') : null));
    }
    form.append(h('div', { class: 'btns' },
      done ? null : h('button', { type: 'submit', class: 'btn primary' }, 'Kiểm'),
      done ? h('button', { type: 'button', class: 'btn primary', onclick: next }, 'Màn kế') : null));
    return h('div', { class: 'ans' },
      h('h2', { class: 'lvt' }, `Màn ${id.slice(3)} · ${lv.L.title}`),
      h('p', { class: 'brief' }, BRIEF[id] || lv.L.goal || ''),
      extras(id), form, hintsBlock(id));
  }

  function endPanel() {
    const f = ch0.fixes;
    const track = ['F40', 'F43', 'F47', 'F54', 'M', 'V'].map((k) => f[k]);
    const near = Math.round(G.nearestApproach(track, ch0.hazards.teeth));
    const ending = readEnding();
    const lines = ['Phao trôi, đường chồng đi qua Răng Lược.', `Đèn cao tắt 23:47. Tàu qua cách răng gần nhất ${near} m.`, 'Minh lên tàu 23:58. Tín hiệu cuối 00:12:56.'];
    const extra = ending === 'B' ? 'Dấu chọn thứ tư 00:13:02. Phần sau đã niêm.' : 'Việc giữ phiếu và động tác che đèn đã nêu trong biên bản.';
    let seal = null;
    if (ending === 'B') {
      seal = svgEl('svg', { viewBox: '0 0 120 80', class: 'env', role: 'img', 'aria-label': 'Phong bì xanh đã niêm' });
      seal.append(svgEl('rect', { x: 6, y: 10, width: 108, height: 62, rx: 6, class: 'p' }), svgEl('path', { d: 'M6 14 L60 46 L114 14', class: 'f' }), svgEl('circle', { cx: 60, cy: 46, r: 8, class: 's' }));
    }
    return h('section', { class: 'end' },
      h('h2', { class: 'lvt' }, 'Hải đồ đã khép'),
      h('p', { class: 'brief' }, ending === 'B' ? 'Hải đồ giữ riêng, phong bì xanh đã niêm.' : 'Hải đồ ghim vào biên bản.'),
      h('ol', { class: 'endl' }, ...[...lines, extra].map((t) => h('li', {}, t))), seal,
      h('div', { class: 'btns' },
        h('button', { type: 'button', class: 'btn', onclick: () => { S.view = 'play'; render(); } }, 'Xem lại các màn'),
        h('button', { type: 'button', class: 'btn ghost', onclick: replay }, 'Chơi lại')));
  }
  function readEnding() {
    let v = load('mtl.g3.ending', null);
    if (v !== 'A' && v !== 'B') {
      try { v = JSON.parse(localStorage.getItem('mtl.g3.ending')); } catch { v = null; }
    }
    return v === 'B' ? 'B' : 'A';
  }

  function renderBody() {
    body.replaceChildren();
    curPanel = null;
    if (S.view === 'end') { body.append(endPanel()); return; }
    if (S.tab === 'phieu') body.append(panelAnswer());
    else {
      curPanel = PANELS[S.tab](X);
      body.append(curPanel.el);
    }
  }
  function render() {
    renderHeader();
    renderTabs();
    renderBody();
    say.textContent = S.msg;
    chart.redraw();
    chart.refresh();
    if (S.view === 'end') chart.focusMeters(-1130, -1130, 60, 360, 24);
  }

  // ---- điều hướng ----
  function enter(id) { applyFx(engine.dispatch({ type: 'openChart', id }), id); }
  function goto(id) {
    enter(id);
    S.view = 'play';
    S.tab = 'phieu';
    S.cand = { from: 'T', brg: 0, d: 0, p: null };
    closeSheet();
    render();
  }
  function next() {
    const n = ids.find((i) => !engine.state.done[i] && engine.isUnlocked(i));
    if (n) goto(n); else { S.view = engine.state.won ? 'end' : 'play'; render(); }
  }
  function replay() {
    if (!confirm('Chơi lại từ đầu? Tiến độ hiện tại sẽ bị xoá và không khôi phục được.')) return;
    if (opts.onReplay) opts.onReplay(); else engine.reset();
    restart();
  }
  function restart() {
    S.hints = {}; S.vals = {}; S.fail = {}; S.kept = []; S.used = {}; S.msg = '';
    S.view = 'play'; S.tab = 'phieu'; S.cand = { from: 'T', brg: 0, d: 0, p: null };
    save('game5:hints', S.hints);
    closeSheet();
    enter(ids[0]);
    render();
    chart.fit();
  }

  function openSheet() {
    const p = engine.progress();
    const list = h('ul', { class: 'lvlist' }, ...ids.map((id) => {
      const ok = engine.isUnlocked(id);
      const dn = !!engine.state.done[id];
      return h('li', {}, h('button', { type: 'button', class: 'lvrow' + (id === cur() ? ' cur' : ''), disabled: !ok, onclick: () => goto(id) },
        h('span', { class: 'n' }, id.slice(3)), h('span', { class: 't' }, engine.L[id].L.title), h('span', { class: 's' }, dn ? 'Xong' : ok ? 'Mở' : 'Khoá')));
    }));
    const q = h('button', { type: 'button', class: 'btn', 'aria-pressed': String(S.quiet), onclick: (e) => { S.quiet = !S.quiet; save('game5:quiet', S.quiet); e.currentTarget.setAttribute('aria-pressed', String(S.quiet)); e.currentTarget.textContent = `Chế độ yên tĩnh: ${S.quiet ? 'bật' : 'tắt'}`; } }, `Chế độ yên tĩnh: ${S.quiet ? 'bật' : 'tắt'}`);
    const x = h('button', { type: 'button', class: 'btn ghost icon', 'aria-label': 'Đóng', onclick: closeSheet });
    x.innerHTML = icons.close;
    sheet.replaceChildren(h('div', { class: 'sheet-in' },
      h('div', { class: 'sheet-h' }, h('h2', {}, `Các màn (${p.done}/${p.total})`), x),
      list,
      h('div', { class: 'btns' }, q, h('button', { type: 'button', class: 'btn ghost', onclick: replay }, 'Chơi lại'))));
    sheet.hidden = false;
    x.focus();
  }
  function closeSheet() { sheet.hidden = true; }

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { closeSheet(); return; }
    const t = e.target;
    if (t.closest?.('input,select,textarea') || !sheet.hidden) return;
    if (e.key.length === 1) {
      const tab = TABS.find((x) => x[2] === e.key.toUpperCase());
      if (tab) { setTab(tab[0]); e.preventDefault(); return; }
    }
    if (!view.contains(t) && curPanel?.key?.(e)) e.preventDefault();
  });

  enter(cur());
  render();
  return { restart };
}
