// Âm thanh tổng hợp bằng WebAudio, không tải tệp. Mặc định tắt tiếng; chỉ bật sau khi người chơi chạm.
import { load, save } from './storage.js';

let ctx = null, master = null, noiseBuf = null;
const prefs = load('audio', { on: false, vol: 0.6 });
const layers = new Map();

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = prefs.on ? prefs.vol : 0;
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp).connect(ctx.destination);
  const len = ctx.sampleRate * 2;
  noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}
const noise = () => { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s; };

export const audio = {
  hush() {
    prefs.on = false;
    save('audio', prefs);
    if (!master) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(0, ctx.currentTime);
  },
  get on() { return prefs.on; },
  get vol() { return prefs.vol; },
  async setOn(v) {
    prefs.on = v; save('audio', prefs);
    if (!ensure()) return;
    if (v && ctx.state !== 'running' && ctx.state !== 'closed') { try { await ctx.resume(); } catch { /* cần thao tác người dùng */ } }
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.linearRampToValueAtTime(v ? prefs.vol : 0, ctx.currentTime + 0.4);
    if (!v) setTimeout(() => { if (!prefs.on && ctx?.state === 'running') ctx.suspend().catch(() => {}); }, 600);
  },
  setVol(v) { prefs.vol = v; save('audio', prefs); if (ctx && prefs.on) master.gain.value = v; },

  // Nền theo cảnh: gió, mưa, sóng, ù điện. Gọi lại với cấu hình khác để chuyển cảnh mượt.
  ambience(name) {
    if (!ensure()) return;
    for (const [k, l] of layers) if (k !== name) { l.fade(0); layers.delete(k); }
    if (layers.has(name)) return;
    const cfg = {
      storm: { wind: 0.5, rain: 0.35, sea: 0.4, hum: 0 },
      tower: { wind: 0.35, rain: 0.15, sea: 0.15, hum: 0.12 },
      radio: { wind: 0.05, rain: 0.05, sea: 0.05, hum: 0.25 },
      quiet: { wind: 0.12, rain: 0, sea: 0.08, hum: 0 },
    }[name] || { wind: 0.1, rain: 0, sea: 0, hum: 0 };
    const out = ctx.createGain(); out.gain.value = 0; out.connect(master);
    const nodes = [];
    const add = (type, freq, q, gain, lfoHz, lfoDepth) => {
      const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain;
      n.connect(f).connect(g).connect(out); n.start(); nodes.push(n, f, g);
      if (lfoHz) { const o = ctx.createOscillator(), d = ctx.createGain(); o.frequency.value = lfoHz; d.gain.value = lfoDepth; o.connect(d).connect(g.gain); o.start(); nodes.push(o, d); }
    };
    if (cfg.wind) add('bandpass', 420, 0.7, cfg.wind * 0.5, 0.11, cfg.wind * 0.3);
    if (cfg.rain) add('highpass', 3200, 0.5, cfg.rain * 0.18, 0.3, cfg.rain * 0.05);
    if (cfg.sea) add('lowpass', 260, 0.4, cfg.sea * 0.9, 0.07, cfg.sea * 0.5);
    if (cfg.hum) {
      for (const f of [50, 100, 150]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.value = cfg.hum * 0.05 / (f / 50); o.connect(g).connect(out); o.start(); nodes.push(o, g); }
    }
    out.gain.linearRampToValueAtTime(1, ctx.currentTime + 2.5);
    layers.set(name, { fade(to) { out.gain.linearRampToValueAtTime(to, ctx.currentTime + 1.5); setTimeout(() => { nodes.forEach((n) => { try { n.stop?.(); } catch { /* đã dừng */ } try { n.disconnect(); } catch { /* đã ngắt */ } }); try { out.disconnect(); } catch { /* đã ngắt */ } }, 1800); } });
  },

  click() { this.tone(1800, 0.03, 'square', 0.05); },
  tone(freq, dur = 0.12, type = 'sine', vol = 0.12, when = 0) {
    if (!ensure() || !prefs.on) return;
    const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
  },
  success() { [523, 659, 784].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.1, i * 0.09)); },
  fail() { this.tone(160, 0.3, 'sawtooth', 0.08); },
  // Còi sương: hai nốt trầm kéo dài
  foghorn() { this.tone(110, 2.2, 'sawtooth', 0.12); this.tone(113, 2.2, 'sawtooth', 0.1); },
  heartbeat(n = 4, bpm = 70) { const gap = 60 / bpm; for (let i = 0; i < n; i++) { this.tone(52, 0.14, 'sine', 0.35, i * gap); this.tone(46, 0.16, 'sine', 0.28, i * gap + 0.18); } },
  creak() {
    if (!ensure() || !prefs.on) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(240, t + 0.5); o.frequency.exponentialRampToValueAtTime(70, t + 1.1);
    f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 6;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06, t + 0.1); g.gain.linearRampToValueAtTime(0, t + 1.1);
    o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + 1.2);
  },
  // Morse: chuỗi "/−" -> tiếng bíp; đơn vị 80 ms
  morse(code, hz = 620, unit = 0.08) {
    if (!ensure() || !prefs.on) return 0;
    let t = 0;
    for (const ch of code) {
      if (ch === '.') { this.tone(hz, unit, 'sine', 0.14, t); t += unit * 2; }
      else if (ch === '-') { this.tone(hz, unit * 3, 'sine', 0.14, t); t += unit * 4; }
      else if (ch === ' ') t += unit * 3;
    }
    return t;
  },
};
