// Giao diện Game 4. Gồm bốn vùng vẽ lại độc lập: view, strip, side, nav. Sự kiện uỷ quyền ở root.
import { icons } from '../shared/icons.js';
import { audio } from '../shared/audio.js';
import { asset } from '../shared/assets.js';
import { playScareFx } from '../shared/scare-fx.js';
import { load, save } from '../shared/storage.js';
import { esc, TOOL_META, MARK_MAX, levelTools, OPTS, measure, alignInfo } from './ui-tools.js';

const reducedMq = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const snap = (x) => Number((Math.round(clamp(x, -0.06, 0.06) / 0.002) * 0.002).toFixed(3));
const k = (a, v = '') => `data-act="${a}" data-v="${esc(v)}" data-k="${a}:${esc(v)}"`;

export function createUI(root, engine, data) {
  const FRAMES = new Map(data.frames.map((f) => [f.id, f]));
  const LV = new Map(data.levels.map((l) => [l.id, l]));
  const st = () => engine.state;
  const L = () => LV.get(st().current) ?? data.levels[0];

  const init = () => ({
    cur: 'F01', negative: false, redlight: false, overlay: false, mode: null,
    z: 1, ox: 50, oy: 50, alpha: 0.5, off: [0, 0], marks: [],
    stamps: {}, strips: {}, pins: {}, hints: {}, draft: {}, log: [], chill: '',
    strip: 0, showEnding: false, endPick: null, _s: false,
  });
  const S = { ...init(), quiet: !!load('game4:quiet', false) };
  S.cur = L().frames?.[0] ?? 'F01';

  root.innerHTML = `<div class="g4-app">
<header class="g4-top"><div class="g4-brand"><h1>Khung Hình Cuối</h1><p>Cuộn phim của Lê Mộc</p></div><div class="g4-top-r" data-r="topr"></div><div class="g4-actions" data-slot></div></header>
<nav class="g4-nav" data-r="nav" aria-label="Các màn"></nav>
<section class="g4-main" data-r="view" aria-label="Khung lớn"></section>
<section class="g4-strip" data-r="strip" aria-label="Cuộn phim"></section>
<aside class="g4-side" data-r="side"></aside>
<div class="g4-end" data-r="end" hidden></div>
</div>`;
  const app = root.querySelector('.g4-app');
  const R = (n) => root.querySelector(`[data-r="${n}"]`);
  root.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') e.target.parentElement.classList.add('miss');
  }, true);

  // ---------- phần tử dùng chung ----------
  const phImg = (img, label, cls = '') =>
    `<span class="g4-ph ${cls}"><img src="${asset(`img/g4-${img}.webp`)}" alt="" draggable="false"><em>${esc(label)}</em></span>`;
  const ph = (f, label, cls) => phImg(f.img, label, cls);
  const say = (t) => { S.log = [...S.log.slice(-2), t]; };
  const overlayPair = (lv) => (lv.frames?.length >= 2 ? lv.frames.slice(0, 2) : null);
  const kindOf = (lv) => (lv.pieces ? 'order' : lv.anchors ? 'overlay' : lv.answer.type === 'value' ? 'times' : lv.answer.type === 'set' ? 'pick' : 'choice');
  const dr = (lv) => (S.draft[lv.id] ??= { order: [], vals: {}, sel: [], anchors: [], mark: null, pick: null });
  const choices = (lv) => {
    if (lv.strips) return lv.strips.map((s) => ({ v: s.sec, l: `${s.sec} giây` }));
    if (lv.plates) return lv.plates.map((p) => ({ v: p.id, l: `Dấu ${p.id}`, img: p.img }));
    return OPTS[lv.id] || [];
  };

  // ---------- bộ dựng vùng ----------
  const B = {
    topr() {
      const s = st();
      return `<span class="g4-score">${s.score} điểm</span>
${s.flags.won ? `<button class="btn ghost" ${k('showend')}>Màn kết</button>` : ''}
<button class="btn ghost" ${k('quiet')} aria-pressed="${S.quiet}" aria-label="Chế độ yên tĩnh">Yên tĩnh</button>
<button class="btn ghost g4-sq" ${k('snd')} aria-pressed="${audio.on}" aria-label="${audio.on ? 'Tắt tiếng' : 'Bật tiếng'}">${audio.on ? icons.sound : icons.mute}</button>`;
    },

    nav() {
      const s = st();
      const p = engine.progress();
      const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
      const btns = data.levels.filter((l) => l.answer).map((l) => {
        const done = s.done.includes(l.id);
        const open = s.unlocked.includes(l.id);
        const cls = ['g4-lv', done ? 'done' : '', l.id === s.current ? 'cur' : '', open ? '' : 'lock'].join(' ');
        const state = done ? 'đã xong' : open ? 'đang mở' : 'đang khoá';
        return `<button class="${cls}" ${k('lv', l.id)} aria-label="Màn ${l.id}, ${esc(l.title)}, ${state}" ${l.id === s.current ? 'aria-current="step"' : ''}>${l.id.slice(1)}</button>`;
      }).join('');
      return `<div class="g4-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${p.total}" aria-valuenow="${p.done}" aria-label="Tiến độ các màn"><i style="width:${pct}%"></i></div>
<div class="g4-lvs">${btns}</div><p class="g4-count">${p.done}/${p.total} màn</p>`;
    },

    view() {
      const f = FRAMES.get(S.cur);
      const lv = L();
      const pair = overlayPair(lv);
      const ovf = S.overlay && pair ? FRAMES.get(S.cur === pair[1] ? pair[0] : pair[1]) : null;
      const pin = S.redlight && S.pins[S.cur];
      const m = S.marks;
      let lines = '';
      if ((S.mode === 'shadowRuler' || S.mode === 'angleRuler') && m.length >= 2) {
        const pts = S.mode === 'angleRuler' ? (m.length >= 3 ? [m[1], m[0], m[2]] : [m[1], m[0]]) : m;
        lines = `<svg class="g4-ln" viewBox="0 0 150 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.map((p) => `${p[0] * 150},${p[1] * 100}`).join(' ')}" vector-effect="non-scaling-stroke"/></svg>`;
      }
      const marks = m.map((p, i) => `<i class="g4-mk" style="left:${p[0] * 100}%;top:${p[1] * 100}%"><b>${i + 1}</b></i>`).join('');
      return `<div class="g4-view${S.overlay ? ' drag' : ''}" tabindex="0" role="group" data-k="view" aria-label="Khung ${f.id}, số cạnh ${f.edge}. Phím mũi tên chỉnh điểm hoặc khung chồng, cộng trừ để phóng.">
<div class="g4-zoom"><div class="g4-layer">${ph(f, `Khung ${f.id} · chưa có ảnh`, 'g4-base')}${ovf ? `<div class="g4-ov">${ph(ovf, `Khung ${ovf.id} · chưa có ảnh`)}</div>` : ''}</div>
${pin ? `<i class="g4-pin" style="left:${pin[0] * 100}%;top:${pin[1] * 100}%"></i>` : ''}${lines}${marks}</div>
<span class="g4-badge">${f.id} · cạnh ${esc(f.edge)}</span>
${S.stamps[f.id] ? `<span class="g4-stamp">${esc(S.stamps[f.id])}</span>` : ''}
</div>
<p class="g4-readout" data-readout role="status"></p>
<p class="g4-chill" role="status">${esc(S.chill)}</p>`;
    },

    strip() {
      const lv = L();
      const inLv = new Set(lv.frames || []);
      const seen = new Set(st().framesSeen);
      const items = data.frames.map((f) => {
        const cls = ['g4-fr', f.id === S.cur ? 'cur' : '', inLv.has(f.id) ? 'lv' : '', seen.has(f.id) ? 'seen' : ''].join(' ');
        return `<button class="${cls}" ${k('frame', f.id)} aria-label="Khung ${f.id}, số cạnh ${esc(f.edge)}" ${f.id === S.cur ? 'aria-current="true"' : ''}>${ph(f, f.id)}<span class="g4-edge">${esc(f.edge)}</span></button>`;
      }).join('');
      return `<div class="g4-strip-h"><span>Cuộn 35mm · 24 khung</span>
<span><button class="btn ghost g4-sq" ${k('prev')} aria-label="Khung trước">${icons.back}</button><button class="btn ghost g4-sq g4-flip" ${k('next')} aria-label="Khung sau">${icons.back}</button></span></div>
<div class="g4-reelwrap" data-reel><div class="g4-reel">${items}</div></div>`;
    },

    side() {
      const s = st();
      const lv = L();
      const tl = levelTools(lv);
      const tools = tl.map((t) => {
        if (t === 'zoom') {
          return `<span class="g4-zg" role="group" aria-label="Kính hạt bạc"><button class="g4-tool g4-sqt" ${k('zout')} aria-label="Thu nhỏ">−</button><output>${S.z}×</output><button class="g4-tool g4-sqt" ${k('zin')} aria-label="Phóng to">+</button></span>`;
        }
        const m = TOOL_META[t];
        const act = t === 'stampReader';
        const on = t === 'negative' || t === 'redlight' || t === 'overlay' ? S[t] : S.mode === t;
        return `<button class="g4-tool" ${k('tool', t)} ${act ? '' : `aria-pressed="${on}"`} aria-keyshortcuts="${m.key}" aria-label="${m.label}, phím ${m.key}">${icons[m.icon]}<span>${m.label}</span></button>`;
      }).join('');
      let extra = '';
      if (S.overlay) {
        extra = `<div class="g4-ctl"><label class="g4-sl">Độ mờ<input type="range" min="0" max="100" value="${Math.round(S.alpha * 100)}" ${k('alpha')} aria-label="Độ mờ khung chồng"></label>
<span class="g4-pad" role="group" aria-label="Dời khung chồng"><button class="g4-tool g4-sqt" ${k('nud', 'u')} aria-label="Dời lên">↑</button><button class="g4-tool g4-sqt" ${k('nud', 'l')} aria-label="Dời trái">←</button><button class="g4-tool g4-sqt" ${k('nud', 'd')} aria-label="Dời xuống">↓</button><button class="g4-tool g4-sqt" ${k('nud', 'r')} aria-label="Dời phải">→</button></span></div>`;
      } else if (S.mode) {
        extra = `<div class="g4-ctl"><button class="btn" ${k('midmark')}>Đặt điểm giữa</button><button class="btn ghost" ${k('clearmarks')}>Xoá điểm</button></div>`;
      }
      return `<div class="g4-tools" role="toolbar" aria-label="Công cụ phòng tối">${tools || '<span class="g4-empty">Màn này không cần công cụ.</span>'}</div>${extra}
<div class="g4-panel">${panel(s, lv)}</div>
<p class="g4-log" role="status" aria-live="polite">${S.log.map(esc).join('<br>')}</p>`;
    },

    end() {
      if (!S.showEnding) return '';
      const e = data.endings.find((x) => x.id === S.endPick);
      const opts = data.endings.map((x) => `<button class="btn ${x.id === S.endPick ? 'primary' : ''}" ${k('endpick', x.id)} aria-pressed="${x.id === S.endPick}">${esc(x.label)}</button>`).join('');
      const scene = e ? `<div class="g4-scene">${phImg(e.id === 'A' ? 'I26' : 'I27', e.label)}<p class="g4-line">${esc(e.line)}</p></div>` : '';
      return `<div class="g4-endbox" role="dialog" aria-modal="true" aria-labelledby="g4-et">
<h2 id="g4-et">Phiếu rửa đã ký</h2><p>Cuộn trở về cuộn treo. Gửi bản in đôi F10 + F11 ở đâu?</p>
<div class="g4-endopts">${opts}</div>${scene}
<button class="btn ghost" ${k('endclose')}>Đóng</button></div>`;
    },
  };

  function panel(s, lv) {
    const done = s.done.includes(lv.id);
    let h = `<h2 class="g4-h">${lv.id} · ${esc(lv.title)}</h2>`;
    if (lv.clueCard) h += `<p class="g4-clue">${esc(lv.clueCard)}</p>`;
    if (done) {
      const nx = s.unlocked.find((id) => !s.done.includes(id));
      return `${h}<p class="g4-okline">${icons.check} Màn đã xong.</p>${nx ? `<button class="btn primary" ${k('lv', nx)}>Màn kế: ${nx}</button>` : ''}`;
    }
    const d = dr(lv);
    const kind = kindOf(lv);
    if (kind === 'order') {
      const left = lv.pieces.filter((p) => !d.order.includes(p.frame));
      const byF = new Map(lv.pieces.map((p) => [p.frame, p]));
      h += `<p class="g4-lbl">Mảnh chưa xếp</p><div class="g4-opts">${left.map((p) => `<div class="g4-pc"><button class="g4-opt" ${k('piece', p.frame)} aria-label="Xếp mảnh ${p.id}, cạnh ${esc(p.edgeShown)}${p.upsideDown ? ', nằm ngược' : ''}"><span class="g4-rot${p.upsideDown ? ' up' : ''}">${ph(FRAMES.get(p.frame), `Mảnh ${p.id}`)}</span><b>Cạnh ${esc(p.edgeShown)}</b></button><button class="g4-mini" ${k('pstamp', p.frame)} aria-label="Đọc dấu in mảnh ${p.id}">${icons.note}<span>${S.stamps[p.frame] ? esc(S.stamps[p.frame]) : 'Dấu in'}</span></button></div>`).join('') || '<span class="g4-empty">Đã xếp hết.</span>'}</div>
<p class="g4-lbl">Khay theo thứ tự chụp</p><ol class="g4-tray">${d.order.map((f, i) => `<li><button class="g4-chip" ${k('unpiece', f)} aria-label="Bỏ mảnh ${byF.get(f).id} khỏi vị trí ${i + 1}">${i + 1}. ${byF.get(f).id} ${icons.close}</button></li>`).join('') || '<li class="g4-empty">Trống</li>'}</ol>`;
    } else if (kind === 'times') {
      h += `<p class="g4-lbl">Giờ tháp từng khung (HH:MM)</p><div class="g4-rows">${lv.frames.map((f) => `<div class="g4-row"><b>${f}</b><button class="g4-mini" ${k('pstamp', f)} aria-label="Đọc dấu in khung ${f}">${icons.note}<span>${S.stamps[f] ? esc(S.stamps[f]) : 'Dấu in'}</span></button><input class="g4-in" inputmode="numeric" maxlength="5" placeholder="HH:MM" value="${esc(d.vals[f] || '')}" ${k('time', f)} aria-label="Giờ tháp khung ${f}"></div>`).join('')}</div>`;
    } else if (kind === 'pick') {
      h += `<p class="g4-lbl">Chọn các khung đúng</p><div class="g4-opts">${lv.frames.map((f) => `<button class="g4-opt" ${k('pick', f)} aria-pressed="${d.sel.includes(f)}" aria-label="Chọn khung ${f}">${ph(FRAMES.get(f), f)}<b>${f}</b></button>`).join('')}</div>`;
    } else if (kind === 'overlay') {
      const a = alignInfo(lv, S.off, FRAMES);
      h += `<p class="g4-lbl">Mốc cố định (vật người không dời được)</p><div class="g4-opts g4-list">${lv.anchors.map((x) => `<button class="g4-opt g4-txt" ${k('anc', x.id)} aria-pressed="${d.anchors.includes(x.id)}"><b>${esc(x.label)}</b></button>`).join('')}</div>
<p class="g4-lbl">Vệt lệch thật</p><div class="g4-opts g4-list" role="radiogroup">${lv.diffs.map((x) => `<button class="g4-opt g4-txt" role="radio" aria-checked="${d.mark === x.id}" ${k('mark', x.id)}><b>${esc(x.label)}</b></button>`).join('')}</div>
<p class="${a.ok ? 'g4-okline' : 'g4-warn'}">${a.ok ? 'Hai khung đã khớp.' : 'Hai khung chưa khớp: bật Chồng khung và chỉnh.'}</p>`;
    } else {
      const strips = lv.strips ? new Map(lv.strips.map((x) => [x.sec, x])) : null;
      h += `<p class="g4-lbl">Chọn một</p><div class="g4-opts g4-list" role="radiogroup">${choices(lv).map((o) => {
        const sel = lv.strips ? S.strip === o.v : d.pick === o.v;
        const rv = strips && S.strips[o.v];
        return `<button class="g4-opt g4-choice" role="radio" aria-checked="${sel}" ${k(lv.strips ? 'strip' : 'cpick', o.v)}>${o.img ? phImg(o.img, o.l) : ''}<b>${esc(o.l)}</b>${rv ? `<small>bóng ${rv.shadow.toFixed(2)} · cháy ${rv.clip.toFixed(2)}</small>` : ''}</button>`;
      }).join('')}</div>`;
    }
    const hs = S.hints[lv.id] || [];
    h += `<ol class="g4-hints">${hs.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
<div class="g4-act"><button class="btn" ${k('hint')} ${hs.length >= 3 ? 'disabled' : ''}>${icons.bulb}<span>Gợi ý ${hs.length}/3</span></button><button class="btn primary" ${k('submit')}>${icons.check}<span>Nộp đáp án</span></button></div>`;
    return h;
  }

  // ---------- vẽ ----------
  function paint(names) {
    const ak = document.activeElement?.dataset?.k;
    const sx = root.querySelector('[data-reel]')?.scrollLeft;
    for (const n of names) R(n).innerHTML = B[n]();
    R('end').hidden = !S.showEnding;
    app.classList.toggle('quiet', S.quiet);
    if (names.includes('strip') && sx != null) {
      const r = root.querySelector('[data-reel]');
      if (r) r.scrollLeft = sx;
    }
    if (names.includes('view')) applyView();
    if (ak) [...root.querySelectorAll('[data-k]')].find((x) => x.dataset.k === ak)?.focus({ preventScroll: true });
  }
  function refresh() {
    const names = ['topr', 'nav', 'view', 'side', 'end'];
    if (S._s) { names.push('strip'); S._s = false; }
    paint(names);
  }

  function applyView() {
    const zm = root.querySelector('.g4-zoom');
    if (!zm) return;
    zm.style.setProperty('--z', S.z);
    zm.style.transformOrigin = `${S.ox}% ${S.oy}%`;
    zm.style.transform = `scale(${S.z})`;
    const f = [];
    if (S.negative) f.push('invert(1)');
    if (S.redlight) f.push('sepia(1) hue-rotate(-50deg) saturate(4) contrast(1.3) brightness(.8)');
    const lv = L();
    if (lv.strips && S.strip && S.cur === 'F11') f.push(`brightness(${(0.5 + S.strip * 0.04).toFixed(2)}) contrast(1.1)`);
    zm.querySelector('.g4-layer').style.filter = f.join(' ');
    const ov = zm.querySelector('.g4-ov');
    if (ov) {
      ov.style.opacity = S.alpha;
      ov.style.transform = `translate(${S.off[0] * 100}%,${S.off[1] * 100}%)`;
    }
    const parts = [];
    if (S.overlay) {
      const a = alignInfo(lv, S.off, FRAMES);
      parts.push(`Chồng khung · ${a.txt}${lv.anchors ? (a.ok ? ' · đã khớp' : ' · chưa khớp') : ''}`);
    }
    if (S.mode) parts.push(measure(S.mode, S.marks));
    if (S.z > 1) parts.push(`Phóng ${S.z}×`);
    const ro = root.querySelector('[data-readout]');
    if (ro) ro.textContent = parts.join(' · ');
  }

  // ---------- engine ----------
  function handle(fx) {
    for (const e of fx) {
      switch (e.kind) {
        case 'say': say(e.text); break;
        case 'reveal':
          if (e.what === 'stamp') S.stamps[e.frame] = `${e.date} ${e.time}`;
          else if (e.what === 'strip') S.strips[e.sec] = { shadow: e.shadow, clip: e.clip };
          else if (e.what === 'pinhole') S.pins[e.frame] = e.at;
          else if (e.what === 'level') enterLevel(e.level);
          break;
        case 'levelDone':
          audio.success();
          say(`Xong ${e.level}. +${e.gain} điểm.`);
          break;
        case 'unlock': say(`Mở khoá màn ${e.level}.`); break;
        case 'hint': ((S.hints[e.level] ??= [])[e.n - 1] = e.text); break;
        case 'chill': {
          S.chill = e.text;
          playScareFx({ id: e.id, level: e.level }, { quiet: e.quiet || S.quiet || reducedMq() });
          setTimeout(() => {
            S.chill = '';
            const c = root.querySelector('.g4-chill');
            if (c) c.textContent = '';
          }, 7000);
          break;
        }
        case 'win': S.showEnding = true; break;
        default:
      }
    }
  }
  function enterLevel(id) {
    const lv = LV.get(id);
    S.marks = []; S.mode = null; S.overlay = false; S.off = [0, 0]; S.z = 1; S.strip = 0;
    if (lv?.frames?.length && !lv.frames.includes(S.cur)) S.cur = lv.frames[0];
    S._s = true;
  }
  function run(ev) {
    const fx = engine.dispatch(ev);
    handle(fx);
    refresh();
    return fx;
  }
  const fire = (tool, args = {}, frame = S.cur) =>
    run({ type: 'tool', tool, frame, args: { reducedMotion: S.quiet || reducedMq(), zoom: S.z, ...args } });

  // ---------- thao tác ----------
  function selectFrame(id) {
    if (!FRAMES.has(id)) return;
    S.cur = id; S.marks = []; S._s = true;
    run({ type: 'openFrame', frame: id });
    root.querySelector('.g4-fr.cur')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reducedMq() ? 'auto' : 'smooth' });
  }
  function stepFrame(d) {
    const i = data.frames.findIndex((f) => f.id === S.cur);
    const n = data.frames[clamp(i + d, 0, data.frames.length - 1)];
    if (n.id !== S.cur) selectFrame(n.id);
  }
  function zoom(d) {
    const z = clamp(S.z + d, 1, 8);
    if (z === S.z) return;
    S.z = z;
    if (d > 0) fire('zoom');
    if (S.negative) fire('negative'); // S2 cần âm bản + zoom >= 2
    refresh();
  }
  function toggleTool(t) {
    const lv = L();
    if (t === 'negative' || t === 'redlight') {
      S[t] = !S[t];
      if (S[t]) return void fire(t);
    } else if (t === 'overlay') {
      S.overlay = !S.overlay;
      if (S.overlay) {
        const p = overlayPair(lv);
        if (p) S.cur = p[0];
        S.mode = null; S.marks = []; S._s = true;
        return void fire('overlay');
      }
    } else if (t === 'stampReader') {
      return void fire('stampReader');
    } else {
      S.mode = S.mode === t ? null : t;
      S.marks = [];
      if (S.mode) { S.overlay = false; return void fire(t); }
    }
    refresh();
  }
  function addMark(x, y) {
    const max = MARK_MAX[S.mode];
    const p = [clamp(x, 0, 1), clamp(y, 0, 1)];
    S.marks = S.marks.length >= max ? [p] : [...S.marks, p];
    paint(['view']);
  }
  function nudge(dx, dy, shift) {
    if (S.overlay) {
      const s = shift ? 0.01 : 0.002;
      S.off = [snap(S.off[0] + dx * s), snap(S.off[1] + dy * s)];
      applyView();
      paint(['side']);
    } else if (S.mode && S.marks.length) {
      const s = shift ? 0.002 : 0.01;
      const m = S.marks.at(-1);
      S.marks = [...S.marks.slice(0, -1), [clamp(m[0] + dx * s, 0, 1), clamp(m[1] + dy * s, 0, 1)]];
      paint(['view']);
    }
  }
  function viewClick(e) {
    if (S.overlay) return;
    if (S.mode) {
      const r = root.querySelector('.g4-zoom').getBoundingClientRect();
      addMark((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      return;
    }
    const r = root.querySelector('.g4-view').getBoundingClientRect();
    S.ox = clamp(((e.clientX - r.left) / r.width) * 100, 0, 100);
    S.oy = clamp(((e.clientY - r.top) / r.height) * 100, 0, 100);
    applyView();
  }

  function submit() {
    const lv = L();
    const d = dr(lv);
    const kind = kindOf(lv);
    let v;
    const bad = (t) => { say(t); audio.fail(); refresh(); };
    if (kind === 'order') {
      if (d.order.length < lv.pieces.length) return bad('Xếp đủ các mảnh vào khay trước.');
      v = d.order;
    } else if (kind === 'times') {
      v = lv.frames.map((f) => (d.vals[f] || '').trim());
      if (v.some((x) => !/^\d{2}:\d{2}$/.test(x))) return bad('Điền đủ giờ dạng HH:MM cho mọi khung.');
    } else if (kind === 'pick') {
      if (!d.sel.length) return bad('Chưa chọn khung nào.');
      v = d.sel;
    } else if (kind === 'overlay') {
      if (!alignInfo(lv, S.off, FRAMES).ok) return bad('Hai khung chưa khớp. Chỉnh chồng khung trước.');
      if (!d.anchors.length || !d.mark) return bad('Chọn mốc và vệt lệch thật.');
      v = { anchors: d.anchors, mark: d.mark };
    } else {
      if (d.pick == null) return bad('Chưa chọn đáp án.');
      v = d.pick;
    }
    const fx = run({ type: 'answer', level: lv.id, value: v });
    if (!fx.some((e) => e.kind === 'levelDone')) audio.fail();
  }

  function act(a, v) {
    const lv = L();
    const d = dr(lv);
    const flip = (arr, x) => (arr.includes(x) ? arr.filter((y) => y !== x) : [...arr, x]);
    switch (a) {
      case 'frame': selectFrame(v); break;
      case 'prev': stepFrame(-1); break;
      case 'next': stepFrame(1); break;
      case 'lv': run({ type: 'goto', level: v }); break;
      case 'tool': toggleTool(v); break;
      case 'zin': zoom(1); break;
      case 'zout': zoom(-1); break;
      case 'nud': nudge({ l: -1, r: 1 }[v] || 0, { u: -1, d: 1 }[v] || 0, false); break;
      case 'midmark': addMark(0.5, 0.5); break;
      case 'clearmarks': S.marks = []; paint(['view']); break;
      case 'piece': d.order = [...d.order, v]; refresh(); break;
      case 'unpiece': d.order = d.order.filter((x) => x !== v); refresh(); break;
      case 'pstamp': fire('stampReader', {}, v); break;
      case 'pick': d.sel = flip(d.sel, v); refresh(); break;
      case 'anc': d.anchors = flip(d.anchors, v); refresh(); break;
      case 'mark': d.mark = v; refresh(); break;
      case 'cpick': d.pick = v; audio.click(); refresh(); break;
      case 'strip': S.strip = Number(v); d.pick = Number(v); fire('testStrip', { sec: Number(v) }, 'F11'); break;
      case 'hint': run({ type: 'hint', level: lv.id }); break;
      case 'submit': submit(); break;
      case 'quiet': S.quiet = !S.quiet; save('game4:quiet', S.quiet); refresh(); break;
      case 'snd':
        audio.setOn(!audio.on).then(() => { if (audio.on) audio.ambience('quiet'); refresh(); });
        break;
      case 'showend': S.showEnding = true; refresh(); break;
      case 'endpick': S.endPick = v; refresh(); break;
      case 'endclose': S.showEnding = false; refresh(); break;
      default:
    }
  }

  // ---------- sự kiện ----------
  let reelDrag = null;
  let moved = false;
  let ovDrag = null;

  root.addEventListener('click', (e) => {
    if (moved) { moved = false; e.preventDefault(); e.stopPropagation(); return; }
    const b = e.target.closest('[data-act]');
    if (!b) { if (e.target.closest('.g4-view')) viewClick(e); return; }
    if (b.tagName === 'INPUT') return;
    act(b.dataset.act, b.dataset.v);
  }, true);

  root.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.act === 'alpha') { S.alpha = Number(t.value) / 100; applyView(); }
    else if (t.dataset.act === 'time') dr(L()).vals[t.dataset.v] = t.value;
  });

  root.addEventListener('pointerdown', (e) => {
    const reel = e.target.closest('[data-reel]');
    if (reel && e.pointerType === 'mouse' && e.button === 0) { reelDrag = { x: e.clientX, sl: reel.scrollLeft, el: reel }; moved = false; return; }
    if (S.overlay && e.target.closest('.g4-view') && e.button === 0) {
      ovDrag = { x: e.clientX, y: e.clientY, o: [...S.off] };
      e.target.closest('.g4-view').setPointerCapture?.(e.pointerId);
    }
  });
  root.addEventListener('pointermove', (e) => {
    if (reelDrag) {
      const dx = e.clientX - reelDrag.x;
      if (Math.abs(dx) > 4) moved = true;
      reelDrag.el.scrollLeft = reelDrag.sl - dx;
    } else if (ovDrag) {
      const r = root.querySelector('.g4-view').getBoundingClientRect();
      S.off = [snap(ovDrag.o[0] + (e.clientX - ovDrag.x) / r.width), snap(ovDrag.o[1] + (e.clientY - ovDrag.y) / r.height)];
      applyView();
    }
  });
  const endDrag = () => {
    const was = !!ovDrag;
    reelDrag = null; ovDrag = null;
    if (was) paint(['side']);
    if (moved) setTimeout(() => { moved = false; }, 0);
  };
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);

  root.addEventListener('wheel', (e) => {
    if (e.target.closest('[data-reel]')) { e.preventDefault(); e.currentTarget.querySelector('[data-reel]').scrollLeft += e.deltaY + e.deltaX; }
    else if (e.target.closest('.g4-view') && levelTools(L()).includes('zoom')) { e.preventDefault(); zoom(e.deltaY < 0 ? 1 : -1); }
  }, { passive: false });

  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input, textarea')) return;
    const key = e.key;
    const inView = !!e.target.closest?.('.g4-view');
    const tl = levelTools(L());
    if (inView && (S.overlay || S.mode) && key.startsWith('Arrow')) {
      nudge({ ArrowLeft: -1, ArrowRight: 1 }[key] || 0, { ArrowUp: -1, ArrowDown: 1 }[key] || 0, e.shiftKey);
      e.preventDefault();
      return;
    }
    if (key === 'ArrowLeft' || key === 'ArrowRight') { stepFrame(key === 'ArrowRight' ? 1 : -1); e.preventDefault(); return; }
    if ((key === '+' || key === '=') && tl.includes('zoom')) return void zoom(1);
    if (key === '-' && tl.includes('zoom')) return void zoom(-1);
    const hot = { n: 'negative', r: 'redlight', o: 'overlay', m: 'shadowRuler', g: 'angleRuler', c: 'counter', d: 'stampReader' }[key.toLowerCase()];
    if (hot && tl.includes(hot)) return void toggleTool(hot);
    if (/^[1-5]$/.test(key) && L().strips) {
      const s = L().strips[Number(key) - 1];
      if (s) act('strip', String(s.sec));
    }
  });

  // ---------- vòng đời ----------
  paint(['topr', 'nav', 'view', 'strip', 'side', 'end']);

  return {
    slot: root.querySelector('[data-slot]'),
    render: () => paint(['topr', 'nav', 'view', 'strip', 'side', 'end']),
    reset() {
      Object.assign(S, init());
      S.cur = L().frames?.[0] ?? 'F01';
      say('Đã xoá tiến độ.');
      paint(['topr', 'nav', 'view', 'strip', 'side', 'end']);
    },
  };
}
