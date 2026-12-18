// Giao diện Game 4. Gồm bốn vùng vẽ lại độc lập: view, strip, side, nav. Sự kiện uỷ quyền ở root.
import { icons } from '../shared/icons.js';
import { audio } from '../shared/audio.js';
import { asset } from '../shared/assets.js';
import { playScareFx } from '../shared/scare-fx.js';
import { roomPacing } from './room-pacing.js';
import { towerTime } from './logic.js';
import { filmBase, trace, inspection, probePoints, shadowReading } from './negative.js';
import { prefs, reducedMotion as reducedMq } from '../shared/prefs.js';
import { mission, feedback, guide } from '../shared/mission.js';
import { esc, TOOL_META, MARK_MAX, levelTools, measure, alignInfo, instruction, filmLabel, filmNumber, gameLinks } from './ui-tools.js';
import { load, save, reset } from '../shared/storage.js';

const uiKey = 'game4:ui:v1';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const snap = (x) => Number((Math.round(clamp(x, -0.06, 0.06) / 0.002) * 0.002).toFixed(3));
const k = (a, v = '') => `data-act="${a}" data-v="${esc(v)}" data-k="${a}:${esc(v)}"`;

export function createUI(root, engine, data, campaign) {
  const FRAMES = new Map(data.frames.map((f) => [f.id, f]));
  const LV = new Map(data.levels.map((l) => [l.id, l]));
  const st = () => engine.state;
  const L = () => LV.get(st().current) ?? data.levels[0];

  const init = () => ({
    cur: 'F01', negative: false, redlight: false, overlay: false, mode: null,
    z: 1, ox: 50, oy: 50, alpha: 0.5, off: [0, 0], marks: [],
    stamps: {}, strips: {}, pins: {}, hints: {}, draft: {}, log: [], chill: '',
    strip: 0, showEnding: false, showHints:false, endPick: null, _s: false, seen: new Set(), offset: 0, effect: '',
  });
  const S = { ...init(), quiet: prefs.get().quiet };
  const syncPreferences = () => {
    S.quiet = prefs.get().quiet;
    S.effect = null;
    app.classList.toggle('quiet', S.quiet);
    paint(['topr', 'view']);
  };
  prefs.onChange(syncPreferences);
  document.addEventListener('safety:change', syncPreferences);
  const moments = data.scares.filter(scene => scene.id !== 'S3').map(scene => ({ game:'game4', id:scene.id, level:scene.rank, minPlayMin:0, trigger:{ event:scene.id } }));
  const scares = roomPacing('game4', {
    active: () => !root.hidden && !S.showEnding,
    moments, objects:['S3'],
    onScare: (moment, settings) => {
      S.effect = moment.id;
      if (moment.level === 'L2') playScareFx(moment, settings);
    },
  });
  enterLevel(L().id);
  S.endPick = st().ending;
  S.showEnding = st().flags.won && campaign.state.active === 'first';

  root.innerHTML = `<div class="g4-app">
<header class="g4-top"><div class="g4-brand"><h1>Khung Hình Cuối</h1></div>
<details class="g4-menu"><summary aria-label="Tuỳ chọn" title="Tuỳ chọn">${icons.list}</summary>
<div><p>Cuộn phim của Lê Mộc</p><div class="g4-top-r" data-r="topr"></div><div class="g4-actions" data-slot></div></div></details></header>
<nav class="g4-nav" data-r="nav" aria-label="Các màn"></nav>
<section class="g4-main" data-r="view" aria-label="Khung lớn"></section>
<section class="g4-strip" data-r="strip" aria-label="Cuộn phim"></section>
<aside class="g4-side" data-r="side"></aside>
<dialog class="g4-end" data-r="info" aria-labelledby="g4-it"></dialog>
<dialog class="g4-end" data-r="end" aria-labelledby="g4-et"></dialog>
</div>`;
  const app = root.querySelector('.g4-app');
  const R = (n) => root.querySelector(`[data-r="${n}"]`);
  root.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') e.target.parentElement.classList.add('miss');
  }, true);

  // ---------- phần tử dùng chung ----------
  const phImg = (img, label, cls = '') =>
    `<span class="g4-ph ${cls}"><img decoding="async" src="${asset(`img/g4-${img}.webp`)}" alt="" draggable="false"><em>${esc(label)}</em></span>`;
  const ph = (frame, label) => phImg(frame.print ?? filmBase(frame), label);
  const say = (t) => { S.log = [...S.log.slice(-2), t]; };
  const overlayPair = (lv) => (lv.frames?.length >= 2 ? lv.frames.slice(0, 2) : null);
  const kindOf = level => {
    if (level.pieces) return 'order';
    if (level.anchors) return 'overlay';
    if (level.bell) return 'times';
    return level.options || level.strips || level.plates ? 'choice' : 'pick';
  };
  const dr = (lv) => (S.draft[lv.id] ??= { order: [], vals: {}, sel: [], anchors: [], mark: null, pick: null, pins: [], people: null });
  function saveWork() {
    const { draft, stamps, strips, offset, seen, cur, off, overlay, redlight, strip } = S;
    save(uiKey, { level:L().id, draft, stamps, strips, offset, seen:[...seen], cur, off, overlay, redlight, strip });
  }
  function restoreWork(raw) {
    if (!raw || typeof raw !== 'object') return;
    const filter = (list, allowed) => Array.isArray(list) ? [...new Set(list.filter(item => allowed.includes(item)))] : [];
    for (const level of data.levels) {
      const saved = raw.draft?.[level.id];
      if (!saved || !st().unlocked.includes(level.id)) continue;
      const draft = dr(level);
      draft.order = filter(saved.order, level.pieces?.map(piece => piece.frame) ?? []);
      draft.sel = filter(saved.sel, level.frames);
      for (const key of ['anchors','pins']) draft[key] = filter(saved[key], level[key]?.map(item => item.id) ?? []);
      if (level.diffs?.some(item => item.id === saved.mark)) draft.mark = saved.mark;
      if (level.people?.some(item => item.id === saved.people)) draft.people = saved.people;
      if ((level.options ?? level.plates)?.some(item => item.id === saved.pick) || level.strips?.some(item => item.sec === saved.pick)) draft.pick = saved.pick;
      for (const frame of level.frames) {
        const keys = level.shadows ? [`${frame}:0`, `${frame}:1`] : [frame];
        for (const key of keys) if (typeof saved.vals?.[key] === 'string') draft.vals[key] = saved.vals[key];
      }
    }
    for (const { id, stamp } of data.frames) {
      if (stamp && raw.stamps?.[id]) S.stamps[id] = `${stamp.date} ${stamp.time}`;
    }
    for (const strip of data.levels.find(level => level.strips).strips) {
      if (raw.strips?.[strip.sec]) S.strips[strip.sec] = { shadow:strip.shadow, clip:strip.clip };
    }
    S.seen = new Set(filter(raw.seen, LV.get('M11').frames));
    if (Number.isInteger(raw.offset)) S.offset = clamp(raw.offset,-59,59);
    if (raw.level !== L().id) return;
    if (FRAMES.has(raw.cur)) S.cur = raw.cur;
    if (Array.isArray(raw.off) && raw.off.length === 2 && raw.off.every(Number.isFinite)) S.off = raw.off.map(snap);
    S.overlay = levelTools(L()).includes('overlay') && raw.overlay === true;
    S.redlight = levelTools(L()).includes('redlight') && raw.redlight === true;
    if (L().strips?.some(item => item.sec === raw.strip)) S.strip = raw.strip;
  }
  restoreWork(load(uiKey, null));
  const choices = (lv) => {
    if (lv.strips) return lv.strips.map((s) => ({ v: s.sec, l: `${s.sec} giây` }));
    if (lv.plates) return lv.plates.map(plate => ({ v: plate.id, l: `Giày ${plate.foot === 'L' ? 'trái' : 'phải'}, ${!plate.chip ? 'gót nguyên' : plate.chip === 'outer-rear' ? 'sứt ngoài' : 'sứt trong'}`, img: plate.img }));
    return lv.options.map(option => ({ v:option.id, l:option.label }));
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
      const dots = [];
      const btns = data.levels.filter((l) => l.answer).map((l) => {
        const done = s.done.includes(l.id);
        const open = s.unlocked.includes(l.id);
        const cls = ['g4-lv', done ? 'done' : '', l.id === s.current ? 'cur' : '', open ? '' : 'lock'].join(' ');
        const state = done ? 'đã xong' : open ? 'đang mở' : 'đang khoá';
        dots.push(`<span class="${done ? 'done' : l.id === s.current ? 'cur' : ''}">${l.id.slice(1)}</span>`);
        return `<button class="${cls}" ${k('lv', l.id)} aria-disabled="${!open}" aria-label="Màn ${l.id}, ${esc(l.title)}, ${state}" ${l.id === s.current ? 'aria-current="step"' : ''}>${l.id.slice(1)}</button>`;
      }).join('');
      return `<details class="g4-picker"><summary aria-label="Chọn màn, đã xong ${p.done} trong ${p.total}" title="Chọn màn">${dots.join('')}</summary>
<div class="g4-lvs">${btns}</div></details><span class="g4-score">${s.score} điểm</span>`;
    },

    view() {
      const f = FRAMES.get(S.cur);
      const lv = L();
      const pair = overlayPair(lv);
      const ovf = S.overlay && pair ? FRAMES.get(S.cur === pair[1] ? pair[0] : pair[1]) : null;
      const pin = S.redlight && f.pinhole;
      const m = S.marks;
      let lines = '';
      if ((S.mode === 'shadowRuler' || S.mode === 'angleRuler') && m.length >= 2) {
        const pts = S.mode === 'angleRuler' ? (m.length >= 3 ? [m[1], m[0], m[2]] : [m[1], m[0]]) : m;
        lines = `<svg class="g4-ln" viewBox="0 0 150 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.map((p) => `${p[0] * 150},${p[1] * 100}`).join(' ')}" vector-effect="non-scaling-stroke"/></svg>`;
      }
      const marks = m.map((p, i) => `<i class="g4-mk" style="left:${p[0] * 100}%;top:${p[1] * 100}%"><b>${i + 1}</b></i>`).join('');
      return `<div class="g4-view${S.overlay ? ' drag' : ''}" tabindex="0" role="group" data-k="view" aria-label="Ảnh ${f.id}, số ${f.edge} ở mép phim. Dùng phím mũi tên để dịch ảnh.">
<div class="g4-zoom"><div class="g4-layer" data-effect="${S.effect}">${trace(f,lv,S,dr(lv))}${ovf ? `<div class="g4-ov">${trace(ovf,lv,S,dr(lv))}</div>` : ''}</div>
${pin ? `<i class="g4-pin" style="left:${pin[0] * 100}%;top:${pin[1] * 100}%"></i>` : ''}${lines}${marks}</div>
<span class="g4-badge">${f.id}${ovf ? ` và ${ovf.id}` : ''}${pin ? `, ngang ${Math.round(pin[0]*100)}%, dọc ${Math.round(pin[1]*100)}%` : ''}</span>
${S.stamps[f.id] ? `<span class="g4-stamp">${esc(S.stamps[f.id])}</span>` : ''}
</div>
<p class="g4-readout" data-readout role="status"></p>
<p class="g4-chill" role="status">${esc(S.chill)}</p>`;
    },

    strip() {
      const lv = L();
      const inLv = new Set(lv.frames || []);
      const seen = new Set(st().framesSeen);
      const index = data.frames.findIndex(frame => frame.id === S.cur);
      const start = clamp(index - 2, 0, data.frames.length - 6);
      const items = data.frames.slice(start, start + 6).map((f, position) => {
        const cls = ['g4-fr', f.id === S.cur ? 'cur' : '', inLv.has(f.id) ? 'lv' : '', seen.has(f.id) ? 'seen' : ''].join(' ');
        return `<div class="${cls}" role="option" aria-selected="${f.id === S.cur}" id="reel-${f.id}" aria-setsize="${data.frames.length}" aria-posinset="${start+position+1}" ${k('frame', f.id)} aria-label="Ảnh ${f.id}">${phImg(filmBase(f), f.id, 'thumbnail')}<span class="g4-edge">${f.id}</span></div>`;
      }).join('');
      return `<div class="g4-strip-h"><span>Ảnh ${index+1} trong ${data.frames.length}</span>
<span><button class="btn ghost g4-sq" ${k('prev')} aria-label="Ảnh trước">${icons.back}</button><button class="btn ghost g4-sq g4-flip" ${k('next')} aria-label="Ảnh sau">${icons.back}</button></span></div>
<div class="g4-reelwrap" role="listbox" aria-label="Cuộn phim, mũi tên để đổi khung" aria-orientation="horizontal" aria-activedescendant="reel-${S.cur}" tabindex="0" data-k="reel" data-reel><div class="g4-reel">${items}</div></div>`;
    },

    side() {
      const s = st();
      const lv = L();
      const tl = levelTools(lv);
      const tools = tl.map((t) => {
        if (t === 'zoom') {
          return `<span class="g4-zg" role="group" aria-label="Cỡ ảnh"><button class="g4-tool" ${k('zout')} ${S.z <= 1 ? 'disabled' : ''} aria-label="Thu nhỏ">Thu</button><output>${S.z} lần</output><button class="g4-tool" ${k('zin')} aria-label="Phóng to">Phóng</button></span>`;
        }
        const m = TOOL_META[t];
        const act = t === 'stampReader';
        const on = t === 'negative' || t === 'redlight' || t === 'overlay' ? S[t] : S.mode === t;
        return `<button class="g4-tool" ${k('tool', t)} ${act ? '' : `aria-pressed="${on}"`} aria-keyshortcuts="${m.key}" title="${m.label} (${m.key})" aria-label="${m.label}">${icons[m.icon]}<span>${m.label}</span></button>`;
      }).join('');
      let extra = '';
      if (S.overlay) {
        extra = `<div class="g4-ctl"><label class="g4-sl">Độ mờ<input type="range" min="0" max="100" value="${Math.round(S.alpha * 100)}" ${k('alpha')} aria-label="Độ mờ ảnh trên"></label>
<span class="g4-pad" role="group" aria-label="Dịch ảnh">${Object.entries({l:'Trái',r:'Phải',u:'Lên',d:'Xuống'}).map(([key,label]) => `<button class="g4-tool" ${k('nud',key)}>${label}</button>`).join('')}</span></div>`;
      } else if (S.mode) {
        extra = `<div class="g4-ctl"><button class="btn" ${k('midmark')}>${probePoints(FRAMES.get(S.cur), lv, S.mode).length ? 'Chấm tiếp' : 'Chấm giữa ảnh'}</button><button class="btn ghost" ${k('clearmarks')}>Xoá điểm</button></div>`;
      }
      if (S.mode === 'shadowRuler' && lv.shadows) extra += `<div class="g4-ctl">${lv.shadows[lv.frames[0]].map((shadow,index) => `<button class="btn" ${k('measure',index)}>Đo ${esc(shadow.label.toLowerCase())}</button>`).join('')}</div>`;
      if (lv.id === 'M3') extra += `<div class="g4-ctl"><button class="btn ghost" ${k('focus')}>Soi cửa sổ</button></div>`;
      if (lv.id === 'M11' && S.redlight) extra += `<p class="g4-lbl">Đã soi ${S.seen.size} ảnh</p>`;
      return `<div class="g4-brief">${phImg(lv.scene, lv.title)}<div><h2 class="g4-h">${lv.id}. ${esc(lv.title)}</h2><p class="g4-task">${esc(instruction(lv,S.negative))}</p>
${lv.pieces ? `<p class="g4-example">${esc(lv.example)}</p>` : ''}</div></div>
<div class="g4-tools" role="group" aria-label="Công cụ phòng tối">${tools}<button class="g4-tool g4-info" ${k('info')} aria-label="Hướng dẫn và manh mối" title="Hướng dẫn và manh mối">i</button></div>${extra}
<div class="g4-panel">${panel(s, lv)}</div>
<p class="g4-log" role="status" aria-live="polite">${esc(S.log.at(-1) ?? '')}</p>`;
    },

    end() {
      if (!S.showEnding) return '';
      const e = data.endings.find((x) => x.id === S.endPick);
      const opts = data.endings.map((x) => `<button class="btn ${x.id === S.endPick ? 'primary' : ''}" ${k('endpick', x.id)} aria-pressed="${x.id === S.endPick}">${esc(x.label)}</button>`).join('');
      const scene = `<div class="g4-scene">${phImg(e?.img ?? data.meta.harbour, e?.label ?? 'Tiệm ảnh ở bến')}${e ? `<p class="g4-line">${esc(e.line)}</p>` : ''}</div>`;
      const state = st();
      const sum = values => Object.values(values).reduce((total, count) => total + count, 0);
      return `<div class="g4-endbox">
<h2 id="g4-et">Phiếu rửa đã ký</h2>${e ? '' : '<p>Gửi bản in F10 và F11 ở đâu?</p>'}
<button class="btn primary" data-open-second>Cuộn thứ hai</button>
<div class="g4-endopts">${opts}</div>${scene}
<p>${state.done.length}/12 màn / ${state.score}/1200 điểm / ${sum(state.hints)} gợi ý / ${sum(state.wrong)} lần sai</p>
<details><summary>Đọc thêm</summary><h3>Báo cáo phòng tối</h3><p>Lê Mộc / Người rửa: ___________</p>${data.levels.map(level => `<p><b>${esc(level.title)}.</b> ${esc(level.finding)} ${links(level)}</p>`).join('')}</details>
<button class="btn ghost" ${k('endclose')}>Đóng</button></div>`;
    },
  };

  function links(level) {
    return gameLinks(level.links);
  }

  function panel(s, lv) {
    const done = s.done.includes(lv.id);
    let h = '';
    if (done) {
      const nx = s.unlocked.find((id) => !s.done.includes(id));
      return `<details><summary>Xong ${lv.id}</summary><p class="g4-okline">${icons.check} ${esc(lv.finding)}</p>${links(lv)}</details>${nx ? `<button class="btn primary" ${k('lv', nx)}>Màn kế: ${nx}</button>` : `<button class="btn primary" ${k('showend')}>Xem báo cáo</button>`}`;
    }
    const d = dr(lv);
    const kind = kindOf(lv);
    let settingClock = false;
    if (kind === 'order') {
      const left = lv.pieces.filter((p) => !d.order.includes(p.frame));
      const byF = new Map(lv.pieces.map((p) => [p.frame, p]));
      h += `<div class="g4-opts" role="group" aria-label="Ảnh chưa xếp">${left.map(piece => `<button class="g4-opt" ${k('piece', piece.frame)}><span class="g4-rot${piece.upsideDown ? ' up' : ''}">${ph(FRAMES.get(piece.frame), '')}</span><b>${esc(filmLabel(piece)).replace(', ', ',<br>')}</b></button>`).join('')}</div>
<ol class="g4-tray" aria-label="Ảnh đã xếp">${d.order.map(frame => {
        const number = esc(filmNumber(byF.get(frame)));
        return `<li><button class="g4-chip" ${k('unpiece', frame)} aria-label="Bỏ số ${number}">${number} ${icons.close}</button></li>`;
      }).join('')}</ol>`;
    } else if (kind === 'times') {
      settingClock = !lv.frames.every(id => d.vals[id] === towerTime(FRAMES.get(id).stamp.time,-S.offset));
      const current = towerTime(FRAMES.get(lv.bell.frame).stamp.time,-S.offset);
      const emphasis = active => settingClock && active ? 'btn primary' : 'btn';
      h += `<div class="g4-ctl"><button class="${emphasis(current > lv.bell.time)}" ${k('minute',-1)} aria-label="Lùi một phút">Lùi</button><output>${current}, chuông ${lv.bell.time}</output><button class="${emphasis(current < lv.bell.time)}" ${k('minute',1)} aria-label="Tiến một phút">Tiến</button><button class="${emphasis(current === lv.bell.time)}" ${k('clock')}>${settingClock ? 'Đặt đồng hồ' : 'Đã đặt giờ'}</button></div>`;
      h += `<details data-answer><summary>Giờ từng ảnh</summary><div class="g4-rows">${lv.frames.map((f) => `<div class="g4-row"><b>${f}</b><button class="g4-mini" ${k('pstamp', f)} aria-label="Xem giờ ảnh ${f}">${icons.note}<span>${S.stamps[f] ? esc(S.stamps[f]) : 'Xem giờ'}</span></button><input class="g4-in" inputmode="numeric" maxlength="5" placeholder="HH:MM" value="${esc(d.vals[f] || '')}" ${k('time', f)} aria-label="Giờ tháp ở ảnh ${f}"></div>`).join('')}</div></details>`;
    } else if (kind === 'pick') {
      const detail = frame => lv.id !== 'M3' || S.z < 3 ? '' : frame.window && frame.lamp ? (S.negative ? ', bốn ô tối' : ', bốn ô sáng') : ', vũng nước';
      h += `<div class="g4-opts">${lv.frames.map(id => {
        const frame = FRAMES.get(id);
        const caption = id + detail(frame);
        return `<button class="g4-opt" ${k('pick', id)} aria-pressed="${d.sel.includes(id)}" aria-label="Chọn ảnh ${caption}">${ph(frame,id)}<b>${caption}</b></button>`;
      }).join('')}</div>`;
    } else if (kind === 'overlay') {
      const a = alignInfo(lv, S.off, FRAMES);
      h += `<p class="g4-lbl">Ba vật đứng yên</p><div class="g4-opts g4-list">${lv.anchors.map((x) => `<button class="g4-opt g4-txt" ${k('anc', x.id)} aria-pressed="${d.anchors.includes(x.id)}"><b>${esc(x.label)}</b></button>`).join('')}</div>
<p class="g4-lbl">Chỗ lệch</p><div class="g4-opts g4-list" role="radiogroup">${lv.diffs.map((x) => `<button class="g4-opt g4-txt" role="radio" aria-checked="${d.mark === x.id}" ${k('mark', x.id)}><b>${esc(x.label)}</b></button>`).join('')}</div>
<p class="${a.ok ? 'g4-okline' : 'g4-warn'}">${a.ok ? 'Đã khớp.' : 'Bật So hai ảnh rồi chỉnh cho khớp.'}</p>`;
    } else {
      const strips = lv.strips ? new Map(lv.strips.map((x) => [x.sec, x])) : null;
      if (lv.plates) h += '<p class="g4-shoe">Lòng giày lõm bên phải, gót mẻ bên trái.</p>';
      if (lv.pins) h += `<div class="g4-opts">${lv.pins.map(pin => `<button class="g4-opt" ${k('pin',pin.id)} aria-pressed="${d.pins.includes(pin.id)}">${esc(pin.label)}</button>`).join('')}</div>`;
      if (lv.people) h += `<p class="g4-lbl">Đếm người</p><div class="g4-opts">${lv.people.map(item => `<button class="g4-opt" ${k('people',item.id)} aria-pressed="${d.people === item.id}">${esc(item.label)}</button>`).join('')}</div>`;
      if (lv.strips) h += `<label class="g4-sl">Thời gian in<input type="range" min="4" max="20" step="4" ${k('expose')} value="${S.strip || 4}"></label>`;
      if (lv.shadows) h += `<details><summary>Số đo bóng</summary><div class="g4-table">${Object.entries(d.vals).map(([key, reading]) => `<div>${key.split(':')[0]}, ${esc(reading)}</div>`).join('')}</div></details>`;
      h += `<div class="g4-opts ${lv.plates ? 'g4-plates' : 'g4-list'}" role="radiogroup" aria-label="Lựa chọn">${choices(lv).map((o) => {
        const sel = lv.strips ? S.strip === o.v : d.pick === o.v;
        const rv = strips && S.strips[o.v];
        return `<button class="g4-opt g4-choice" role="radio" aria-checked="${sel}" ${k(lv.strips ? 'strip' : 'cpick', o.v)}>${o.img ? phImg(o.img, o.l) : ''}<b>${esc(o.l)}</b>${rv ? `<small>Giữ ${Math.round(rv.shadow*100)}%, trắng ${Math.round(rv.clip*100)}%</small>` : ''}</button>`;
      }).join('')}</div>`;
    }
    if (kind !== 'times' && kind !== 'order') {
      const label = lv.pins ? 'Chọn bằng chứng' : lv.anchors ? 'Chọn vật và chỗ khác' : lv.strips ? 'Thử in ảnh' : kind === 'pick' ? `Chọn ảnh (${d.sel.length})` : lv.plates ? 'So dấu giày' : 'Chọn câu trả lời';
      h = `<details data-answer><summary>${label}</summary>${h}</details>`;
    }
    const incomplete = lv.pieces && d.order.length < lv.pieces.length;
    const hs = lv.hints.slice(0,s.hints[lv.id] || 0);
    h += `<ol class="g4-hints">${S.showHints ? hs.map((t) => `<li>${esc(t)}</li>`).join('') : ''}</ol>
<div class="g4-act"><button class="btn" ${k('hint')} ${hs.length >= 3 ? 'disabled' : ''}>${icons.bulb}<span>Gợi ý${hs.length ? ` (${hs.length})` : ''}</span></button><button class="btn${settingClock ? '' : ' primary'}" ${k('submit')} ${incomplete ? 'disabled' : ''}>${icons.check}<span>Kiểm tra</span></button></div>`;
    return h;
  }

  // ---------- vẽ ----------
  const help = mission();
  root.querySelector('.g4-top').after(help.strip);
  const tasks = ['thứ tự chụp','giờ trên tháp','cửa kho sáng','độ sáng vừa đủ','vết lệch','dấu gót','hai ảnh của Yên','dấu in sau','góc đèn','độ dài bóng','dấu trên phim','bốn bằng chứng'];
  let rendered;
  function paint(names) {
    const ak = document.activeElement?.dataset?.k;
    const expanded = rendered === L().id && root.querySelector('[data-answer]')?.open;
    for (const n of names) R(n).innerHTML = B[n]();
    if (S.showEnding && !R('end').open) R('end').showModal();
    if (!S.showEnding && R('end').open) R('end').close();
    root.querySelector('.g4-view')?.classList.toggle('drag', !!(S.overlay || S.mode || levelTools(L()).includes('zoom')));
    app.classList.toggle('quiet', S.quiet);
    if (names.includes('side')) {
      const level = L();
      const done = st().done.includes(level.id);
      const draft = dr(level);
      const remaining = level.pieces?.filter(piece => !draft.order.includes(piece.frame));
      const target = () => {
        if (remaining?.length) {
          const smallest = remaining.reduce((left, right) => Number(filmNumber(left)) < Number(filmNumber(right)) ? left : right);
          guide(root.querySelector(`[data-k="piece:${smallest.frame}"]`));
          return root.querySelector('.g4-panel .g4-opts');
        }
        const selector = {
          M1:'[data-act=piece]', M2:'.g4-ctl button.primary', M3:S.z >= 3 ? '[data-act=pick]' : '[data-act=focus]',
          M4:'[data-act=expose]', M5:S.overlay ? '[data-act=nud]' : '[data-v=overlay]', M6:'[data-act=cpick]',
          M7:'[data-act=pick]', M8:S.overlay ? '[data-act=nud]' : '[data-v=overlay]',
          M9:S.mode ? '[data-act=midmark]' : '[data-v=angleRuler]', M10:S.mode ? '[data-act=measure]' : '[data-v=shadowRuler]',
          M11:'[data-v=redlight]', M12:'[data-act=pin]',
        }[level.id];
        return root.querySelector('.g4-side ' + selector) ?? root.querySelector('[data-act=submit]');
      };
      const hint = remaining?.length ? `Còn ${remaining.length} ảnh. Bấm “Nhìn vào đâu?” nếu muốn tìm số nhỏ nhất còn lại.` : level.clueCard ?? level.hints[0];
      help.update({ goal: done ? '' : tasks[data.levels.indexOf(level)], task:instruction(level,S.negative),
        example:level.example, hint, target });
      if (!done && rendered !== level.id) {
        guide(level.pieces ? root.querySelector('.g4-panel .g4-opts') : target());
      }
      rendered = level.id;
      if (expanded) root.querySelector('[data-answer]')?.setAttribute('open','');
      for (const group of root.querySelectorAll('[role=radiogroup]')) {
        const active = group.querySelector('[aria-checked=true]') ?? group.firstElementChild;
        for (const item of group.children) item.tabIndex = item === active ? 0 : -1;
      }
    }
    if (names.includes('view')) {
      applyView();
      S.effect = '';
    }
    const next = R('side').querySelector('.g4-panel > button.primary');
    app.classList.toggle('signed', !!next);
    app.classList.toggle('measuring', !!(S.mode || S.overlay || S.redlight));
    app.classList.toggle('safelight', S.redlight && L().id === 'M11');
    if (next && ak === 'submit:' && !S.showEnding) next.focus();
    else if (ak) [...root.querySelectorAll('[data-k]')].find((x) => x.dataset.k === ak)?.focus({ preventScroll: true });
  }
  function refresh() {
    saveWork();
    const names = ['topr', 'nav', 'view', 'side', 'end'];
    if (S._s) { names.push('strip'); S._s = false; }
    paint(names);
  }

  function applyView() {
    const shrink = root.querySelector('[data-act="zout"]');
    if (shrink) shrink.disabled = S.z <= 1;
    const zm = root.querySelector('.g4-zoom');
    if (!zm) return;
    zm.style.setProperty('--z', S.z);
    zm.style.transformOrigin = `${S.ox}% ${S.oy}%`;
    zm.style.transform = `scale(${S.z})`;
    const f = [];
    if (S.negative) f.push('var(--negative-filter)');
    if (S.redlight) f.push('var(--safelight-filter)');
    const lv = L();
    if (lv.strips && S.strip && S.cur === 'F11') f.push(`brightness(${(0.5 + S.strip * 0.04).toFixed(2)}) contrast(1.1)`);
    zm.querySelector('.g4-layer').style.filter = f.join(' ');
    const ov = zm.querySelector('.g4-ov');
    if (ov) {
      ov.style.visibility = S.alpha === 0 ? 'hidden' : 'visible';
      ov.querySelector('.g4-emulsion').style.opacity = S.alpha;
      ov.style.transform = `translate(${S.off[0] * 100}%,${S.off[1] * 100}%)`;
    }
    const parts = [];
    if (S.overlay) {
      const a = alignInfo(lv, S.off, FRAMES);
      parts.push(a.txt);
    }
    if (S.mode) parts.push(measure(S.mode, S.marks));
    if (S.z > 1) parts.push(`Phóng ${S.z} lần`);
    const ro = root.querySelector('[data-readout]');
    if (ro) ro.textContent = parts.join(' ');
  }

  // ---------- engine ----------
  function handle(fx) {
    for (const e of fx) {
      switch (e.kind) {
        case 'say': say(e.text); feedback(e.text, !/chưa|sai|không/i.test(e.text)); break;
        case 'reveal':
          if (e.what !== 'level') feedback('Đã thấy');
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
          if (!e.quiet && e.id !== 'S3') scares.emit(e.id);
          setTimeout(() => {
            if (S.chill !== e.text) return;
            S.effect = '';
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
    S.marks = []; S.mode = null; S.overlay = false; S.off = [0, 0]; S.z = 1;
    S.strip = lv.strips ? S.draft[id]?.pick ?? 0 : 0;
    S.cur = lv.frames[0]; S.redlight = false; S.negative = id === 'M3';
    S.log = []; S.chill = ''; S.effect = ''; S.ox = S.oy = 50; S.showHints = false;
    S._s = true;
  }
  function dispatch(ev) {
    const fx = engine.dispatch(ev);
    handle(fx);
    return fx;
  }
  function run(ev) {
    const fx = dispatch(ev);
    refresh();
    return fx;
  }
  const toolEvent = (tool, args = {}, frame = S.cur) =>
    ({ type: 'tool', tool, frame, args: { scene:L().id, reducedMotion: S.quiet || reducedMq(), zoom: S.z, ...args } });
  const fire = (...args) => run(toolEvent(...args));

  function inspectSilver() {
    if (!S.redlight || S.cur !== 'F12' || L().id !== 'M11') return;
    const view = root.querySelector('.g4-view');
    scares.cue('S3', () => S.redlight && S.cur === 'F12' && view);
  }

  // ---------- thao tác ----------
  function selectFrame(id) {
    if (!FRAMES.has(id)) return;
    S.cur = id; S.marks = []; S._s = true; S.overlay = false;
    if (S.redlight && FRAMES.get(id).pinhole) { S.seen.add(id); dispatch(toolEvent('redlight')); }
    if (S.z > 1) {
      focusDetail();
      if (S.negative && S.cur === 'F11') dispatch(toolEvent('negative'));
    }
    run({ type: 'openFrame', frame: id });
    inspectSilver();
  }
  function stepFrame(d) {
    const i = data.frames.findIndex((f) => f.id === S.cur);
    const n = data.frames[clamp(i + d, 0, data.frames.length - 1)];
    if (n.id !== S.cur) selectFrame(n.id);
  }
  function focusDetail() {
    const [left, top] = inspection(FRAMES.get(S.cur), L());
    S.ox = left * 100; S.oy = top * 100;
  }
  function finishZoom(enlarged) {
    if (enlarged) dispatch(toolEvent('zoom'));
    if (S.negative) dispatch(toolEvent('negative'));
    refresh();
  }
  function zoom(d) {
    const z = clamp(S.z + d, 1, 8);
    if (z === S.z) return;
    if (S.z === 1 && S.ox === 50 && S.oy === 50) focusDetail();
    S.z = z;
    finishZoom(d > 0);
  }
  function toggleTool(t) {
    const lv = L();
    if (t === 'negative' || t === 'redlight') {
      S[t] = !S[t];
      if (S.redlight && FRAMES.get(S.cur).pinhole) S.seen.add(S.cur);
      if (S[t]) {
        fire(t);
        if (t === 'redlight') inspectSilver();
        return;
      }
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
    const targets = probePoints(FRAMES.get(S.cur), L(), S.mode);
    const distance = point => Math.hypot(1.5 * (x-point[0]), y-point[1]);
    const nearest = targets.sort((first,second) => distance(first)-distance(second))[0];
    const p = nearest && distance(nearest) < .055 ? [...nearest] : [clamp(x, 0, 1), clamp(y, 0, 1)];
    S.marks = S.marks.length >= max ? [p] : [...S.marks, p];
    if (S.mode === 'shadowRuler' && S.marks.length === 2) {
      const index = L().shadows[S.cur]?.findIndex((shadow,position) => targetsAt(position).every((target,mark) =>
        target.every((coord,axis) => S.marks[mark][axis] === coord)));
      if (index >= 0) record(index);
    }
    paint(['view','side']);
  }
  function targetsAt(index) {
    return probePoints(FRAMES.get(S.cur), L(), 'shadowRuler').slice(index*2,index*2+2);
  }
  function record(index) {
    const shadow = L().shadows[S.cur]?.[index];
    if (!shadow) return;
    S.marks = targetsAt(index);
    dr(L()).vals[`${S.cur}:${index}`] = shadowReading(shadow);
    saveWork();
  }
  function nudge(dx, dy, shift) {
    if (S.overlay) {
      const s = shift ? 0.01 : 0.002;
      S.off = [snap(S.off[0] + dx * s), snap(S.off[1] + dy * s)];
      saveWork();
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
    if (S.overlay) {
      const bounds = root.querySelector('.g4-zoom').getBoundingClientRect();
      const hit = L().diffs?.find(diff => Math.hypot(1.5*((e.clientX-bounds.left)/bounds.width-diff.at[0]), (e.clientY-bounds.top)/bounds.height-diff.at[1]) < diff.r+.02);
      if (hit) act('mark',hit.id);
      return;
    }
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
      if (d.order.length < lv.pieces.length) return bad('Xếp đủ năm ảnh trước nhé.');
      v = d.order;
    } else if (kind === 'times') {
      v = lv.frames.map((f) => (d.vals[f] || '').trim());
      if (v.some(value => !/^([01]\d|2[0-3]):[0-5]\d$/.test(value))) return bad('Điền đủ giờ dạng HH:MM cho mọi khung.');
    } else if (kind === 'pick') {
      if (!d.sel.length) return bad('Chưa chọn khung nào.');
      v = d.sel;
    } else if (kind === 'overlay') {
      if (!S.overlay || !alignInfo(lv, S.off, FRAMES).ok) return bad('Bấm So hai ảnh rồi dịch cho trùng nhau.');
      if (!d.anchors.length || !d.mark) return bad('Chọn ba vật đứng yên và một chỗ khác.');
      v = { anchors: d.anchors, mark: d.mark };
    } else {
      if (d.pick == null) return bad('Chưa chọn đáp án.');
      v = d.pick;
      if (lv.people) {
        if (!S.overlay || !alignInfo(lv, S.off, FRAMES).ok) return bad('Bấm So hai ảnh rồi dịch cho trùng dấu cộng.');
        if (!d.people) return bad('Ghi nhận xét về số người.');
        v = { pick:d.pick, people:d.people };
      }
      if (lv.shadows && Object.keys(d.vals).length < 4) return bad('Bấm Đo bóng rồi đo hai vật ở cả F10 và F11.');
      if (lv.id === 'M11' && S.seen.size < 5) return bad('Soi đủ F12 đến F16 dưới đèn đỏ.');
      if (lv.pins) {
        if (d.pins.length !== 4) return bad('Ghim đúng bốn chứng cứ.');
        v = { pick:d.pick, pins:d.pins };
      }
    }
    const fx = run({ type: 'answer', level: lv.id, value: v });
    if (!fx.some((e) => e.kind === 'levelDone')) audio.fail();
  }

  function act(a, v) {
    const lv = L();
    const d = dr(lv);
    const flip = (arr, x) => (arr.includes(x) ? arr.filter((y) => y !== x) : [...arr, x]);
    switch (a) {
      case 'info': {
        const info = R('info');
        info.innerHTML = `<div class="g4-endbox"><h2 id="g4-it">${esc(lv.title)}</h2>
          <div class="g4-scene">${phImg(lv.scene, lv.title)}</div>
          <p>${esc(instruction(lv,S.negative))}</p><p>${esc(lv.example)}</p>${lv.clueCard ? `<p class="g4-clue">${esc(lv.clueCard)}</p>` : ''}
          <p>Vuốt cuộn phim hoặc dùng mũi tên. Chọn một khung để xem chi tiết.</p>
          ${levelTools(lv).map(tool => `<p class="g4-key">${icons[TOOL_META[tool].icon]} ${TOOL_META[tool].label}, phím ${TOOL_META[tool].key}</p>`).join('')}
          ${lv.hints.slice(0,st().hints[lv.id] || 0).map(hint => `<p>${esc(hint)}</p>`).join('')}
          <button class="btn primary" ${k('closeinfo')}>Đóng</button></div>`;
        info.showModal(); break;
      }
      case 'closeinfo': R('info').close(); break;
      case 'frame': selectFrame(v); break;
      case 'prev': stepFrame(-1); break;
      case 'next': stepFrame(1); break;
      case 'lv': {
        if (!st().unlocked.includes(v)) return;
        run({ type: 'goto', level: v });
        if (L().id === v) {
          R('side').scrollTop = 0;
          root.querySelector('.g4-view').focus({ preventScroll:true });
          root.querySelector('.g4-fr.cur')?.scrollIntoView({ block:'nearest',inline:'center' });
          if (innerWidth < 900) R('nav').scrollIntoView();
        }
        break;
      }
      case 'tool': toggleTool(v); break;
      case 'zin': zoom(1); break;
      case 'zout': zoom(-1); break;
      case 'nud': nudge({ l: -1, r: 1 }[v] || 0, { u: -1, d: 1 }[v] || 0, false); break;
      case 'midmark': {
        const targets = probePoints(FRAMES.get(S.cur),lv,S.mode);
        addMark(...(targets[S.marks.length % targets.length] ?? [.5,.5])); break;
      }
      case 'minute': S.offset = clamp(S.offset + Number(v), -59, 59); refresh(); break;
      case 'clock': {
        for (const id of lv.frames) {
          const stamp = FRAMES.get(id).stamp;
          S.stamps[id] = `${stamp.date} ${stamp.time}`;
          d.vals[id] = towerTime(stamp.time,-S.offset);
        }
        fire('clock'); break;
      }
      case 'measure': selectFrame(lv.frames.includes(S.cur) ? S.cur : lv.frames[0]); record(Number(v)); refresh(); break;
      case 'focus': {
        S.ox = 25; S.oy = 43; S.z = 3; fire('zoom');
        const choices = root.querySelector('[data-answer]');
        choices.open = true;
        choices.querySelector('summary').focus();
        choices.scrollIntoView({ block:'center' });
        break;
      }
      case 'people': d.people = v; fire('people'); break;
      case 'pin': d.pins = flip(d.pins,v); refresh(); break;
      case 'clearmarks': S.marks = []; paint(['view']); break;
      case 'piece': d.order = [...d.order, v]; selectFrame(v); root.querySelector('[data-act=tool]')?.focus({ preventScroll:true }); break;
      case 'unpiece': d.order = d.order.filter((x) => x !== v); refresh(); break;
      case 'pstamp': dispatch(toolEvent('stampReader', {}, v)); selectFrame(v); break;
      case 'pick': d.sel = flip(d.sel, v); selectFrame(v); break;
      case 'anc': d.anchors = flip(d.anchors, v); refresh(); break;
      case 'mark': d.mark = v; refresh(); break;
      case 'cpick': d.pick = v; audio.click(); refresh(); break;
      case 'strip': S.cur = 'F11'; S._s = true; S.strip = Number(v); d.pick = Number(v); fire('testStrip', { sec: Number(v) }, 'F11'); break;
      case 'hint': S.showHints = true; run({ type: 'hint', level: lv.id }); break;
      case 'submit': submit(); break;
      case 'quiet': prefs.set({ quiet: !S.quiet }); break;
      case 'snd':
        audio.setOn(!audio.on).then(() => { if (audio.on) audio.ambience('quiet'); refresh(); });
        break;
      case 'showend': S.showEnding = true; refresh(); break;
      case 'endpick': S.endPick = v; run({ type:'ending',id:v }); break;
      case 'endclose': S.showEnding = false; refresh(); break;
      default:
    }
  }

  // ---------- sự kiện ----------
  let reelDrag = null;
  let moved = false;
  let ovDrag = null;
  const fingers = new Map();
  let pinch = 0;
  let movingMark = -1;
  const spread = () => {
    const [first,second] = fingers.values();
    return Math.hypot(first.clientX - second.clientX,first.clientY - second.clientY);
  };

  root.addEventListener('click', (e) => {
    for (const menu of root.querySelectorAll('.g4-menu[open],.g4-picker[open]')) if (!menu.contains(e.target)) menu.open = false;
    if (moved) { moved = false; e.preventDefault(); e.stopPropagation(); return; }
    const b = e.target.closest('[data-act]');
    if (!b) { if (e.target.closest('.g4-view')) viewClick(e); return; }
    if (b.tagName === 'INPUT') return;
    act(b.dataset.act, b.dataset.v);
  }, true);

  R('end').addEventListener('cancel', () => { S.showEnding = false; });
  root.addEventListener('change', event => {
    if (event.target.dataset.act === 'expose') act('strip',event.target.value);
  });
  root.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.act === 'alpha') { S.alpha = Number(t.value) / 100; applyView(); }
    else if (t.dataset.act === 'time') {
      t.value = t.value.replace(/^(\d\d)(\d\d?)$/, '$1:$2');
      dr(L()).vals[t.dataset.v] = t.value;
      saveWork();
    }
  });

  root.addEventListener('pointerdown', (e) => {
    const view = e.target.closest('.g4-view');
    if (view && levelTools(L()).includes('zoom')) {
      view.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId,e);
      if (fingers.size === 2) {
        pinch = spread() / S.z; ovDrag = null; movingMark = -1; return;
      }
      if (S.mode) {
        const bounds = view.querySelector('.g4-zoom').getBoundingClientRect();
        movingMark = S.marks.findIndex(point => Math.hypot(bounds.left+point[0]*bounds.width-e.clientX, bounds.top+point[1]*bounds.height-e.clientY)<14);
      }
    }
    const reel = e.target.closest('[data-reel]');
    if (reel && !reelDrag && e.button === 0) {
      (e.target.closest('.g4-fr') ?? reel).setPointerCapture(e.pointerId);
      reelDrag = { pointer:e.pointerId, x:e.clientX, el:reel.firstElementChild };
      moved = false;
      return;
    }
    if (S.overlay && e.target.closest('.g4-view') && e.button === 0) {
      ovDrag = { pointer:e.pointerId, x: e.clientX, y: e.clientY, o: [...S.off] };
      e.target.closest('.g4-view').setPointerCapture?.(e.pointerId);
    }
  });
  root.addEventListener('pointermove', (e) => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId,e);
    if (pinch && fingers.size === 2) {
      S.z = clamp(Math.round(spread()/pinch),1,8); moved = true; applyView(); return;
    }
    if (movingMark >= 0 && fingers.has(e.pointerId)) {
      const bounds = root.querySelector('.g4-zoom').getBoundingClientRect();
      const point = [clamp((e.clientX-bounds.left)/bounds.width,0,1),clamp((e.clientY-bounds.top)/bounds.height,0,1)];
      S.marks[movingMark] = point; moved = true;
      const mark = root.querySelectorAll('.g4-mk')[movingMark];
      mark.style.left = `${point[0]*100}%`; mark.style.top = `${point[1]*100}%`; applyView(); return;
    }
    if (reelDrag?.pointer === e.pointerId) {
      const dx = e.clientX - reelDrag.x;
      if (Math.abs(dx) > 4) moved = true;
      reelDrag.el.style.transform = `translateX(${clamp(dx,-48,48)}px)`;
    } else if (ovDrag?.pointer === e.pointerId) {
      const r = root.querySelector('.g4-zoom').getBoundingClientRect();
      if (Math.hypot(e.clientX-ovDrag.x,e.clientY-ovDrag.y)>4) moved = true;
      S.off = [snap(ovDrag.o[0] + (e.clientX - ovDrag.x) / r.width), snap(ovDrag.o[1] + (e.clientY - ovDrag.y) / r.height)];
      applyView();
    }
  });
  const endDrag = event => {
    if (reelDrag?.pointer === event.pointerId) {
      const delta = reelDrag.x - event.clientX;
      reelDrag.el.style.transform = '';
      reelDrag = null;
      if (event.type === 'pointerup' && Math.abs(delta) > 22) stepFrame(Math.sign(delta) * clamp(Math.round(Math.abs(delta)/75),1,6));
    }
    fingers.delete(event.pointerId);
    if (pinch && !fingers.size) { pinch = 0; finishZoom(true); }
    if (movingMark >= 0) { movingMark = -1; paint(['view']); }
    if (ovDrag?.pointer === event.pointerId) { ovDrag = null; saveWork(); paint(['side']); }
    if (moved && !fingers.size) setTimeout(() => { moved = false; }, 0);
  };
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);
  root.addEventListener('lostpointercapture', endDrag);

  root.addEventListener('wheel', (e) => {
    if (e.target.closest('[data-reel]')) { e.preventDefault(); stepFrame(Math.sign(e.deltaY || e.deltaX)); }
    else if (e.target.closest('.g4-view') && levelTools(L()).includes('zoom')) { e.preventDefault(); zoom(e.deltaY < 0 ? 1 : -1); }
  }, { passive: false });

  root.addEventListener('keydown', (e) => {
    if (S.showEnding || R('info').open || e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key;
    const radio = e.target.closest('[role=radio]');
    if (radio && ['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Home','End'].includes(key)) {
      e.preventDefault();
      const group = [...radio.parentElement.querySelectorAll('[role=radio]')];
      const step = ['ArrowUp','ArrowLeft'].includes(key) ? -1 : 1;
      const next = key === 'Home' ? group[0] : key === 'End' ? group.at(-1) : group[(group.indexOf(radio)+step+group.length)%group.length];
      next.focus(); next.click(); return;
    }
    if (e.target.closest('button,a,input,textarea,select,summary,[contenteditable],[role=radio]')) return;
    if (e.target.closest('[data-reel]') && ['Home','End'].includes(key)) {
      e.preventDefault(); selectFrame(data.frames.at(key === 'Home' ? 0 : -1).id); return;
    }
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
    report() { S.showEnding = true; refresh(); R('end').querySelector('[data-open-second]').focus(); },
    render: () => paint(['topr', 'nav', 'view', 'strip', 'side', 'end']),
    reset() {
      scares.reset();
      reset(uiKey);
      root.querySelector('.g4-menu').open = false;
      Object.assign(S, init());
      S.cur = L().frames?.[0] ?? 'F01';
      say('Đã xoá tiến độ.');
      paint(['topr', 'nav', 'view', 'strip', 'side', 'end']);
    },
  };
}
