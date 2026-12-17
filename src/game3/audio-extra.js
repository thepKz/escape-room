import { audio } from '../shared/audio.js';
import { prefs, reducedMotion } from '../shared/prefs.js';

const files = () => import.meta.glob('./tape/*.mp3', { query: '?url', import: 'default', eager: true });
const reduced = () => reducedMotion() || prefs.get().quiet;

export function player() {
  let context, generation = 0;
  const nodes = new Set();
  const timers = new Set();
  const cache = new Map();
  function stop() {
    generation++;
    for (const source of nodes) {
      source.stop();
      source.onended();
    }
    timers.forEach(clearTimeout);
    timers.clear();
  }
  function later(callback, seconds) {
    const handle = setTimeout(() => {
      timers.delete(handle);
      callback();
    }, seconds * 1000);
    timers.add(handle);
  }
  function dispose() {
    stop();
    cache.clear();
    const previous = context;
    context = null;
    if (previous && previous.state !== 'closed') return previous.close().catch(() => {});
  }
  async function wake() {
    const Engine = window.AudioContext || window.webkitAudioContext;
    if (!audio.on || !Engine || document.hidden) return false;
    try {
      context ??= new Engine();
      if (context.state !== 'running') await context.resume();
      return context?.state === 'running' && audio.on && !document.hidden;
    } catch { return false; }
  }
  function play(buffer, rate, level) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const gain = context.createGain();
    gain.gain.value = level * audio.vol;
    source.connect(gain).connect(context.destination);
    nodes.add(source);
    source.onended = () => {
      nodes.delete(source);
      source.onended = null;
      source.disconnect();
      gain.disconnect();
    };
    source.start();
  }
  async function staticBurst(segments, strength = 1, tick, loop = false) {
    const current = generation;
    const enabled = await wake();
    if (current !== generation || document.hidden) return;
    const duration = segments.reduce((total, part) => total + part.duration, 0);
    const rate = enabled ? context.sampleRate : 0;
    const buffer = rate && context.createBuffer(1, Math.ceil(duration * rate), rate);
    const output = buffer && buffer.getChannelData(0);
    let elapsed = 0;
    for (const segment of segments) {
      if (tick && !reduced()) later(() => tick(segment.index), elapsed);
      if (segment.noise && output) {
        const end = Math.round((elapsed + segment.duration) * rate);
        for (let index = Math.round(elapsed * rate); index < end; index++) output[index] = Math.random() * 2 - 1;
      }
      elapsed += segment.duration;
    }
    if (buffer) play(buffer, 1, strength * 0.13);
    if (tick) later(() => loop ? staticBurst(segments, strength, tick, true) : tick(null), duration);
  }
  async function load(name) {
    const decoder = context;
    const response = await fetch(files()[`./tape/${name}.mp3`]);
    if (!response.ok) throw new Error('Không đọc được băng');
    const buffer = await decoder.decodeAudioData(await response.arrayBuffer());
    if (context !== decoder) return null;
    cache.set(name, buffer.getChannelData(0));
    return cache.get(name);
  }
  async function speech(tokens, { rate = 1, tick, finish } = {}) {
    stop();
    const current = generation;
    const enabled = await wake();
    if (current !== generation || document.hidden) return;
    const parts = await Promise.all(tokens.map(async token => {
      if (!enabled || token === 'knock') return null;
      const name = token.replace(/[+-]$/, '');
      const samples = cache.get(name) ?? await load(name).catch(() => null);
      return token.endsWith('-') ? samples?.slice().reverse() : samples;
    }));
    if (current !== generation || document.hidden) return;
    const hz = enabled ? context.sampleRate : 1000;
    const sizes = parts.map((part, index) => part?.length ?? Math.floor(hz * (tokens[index] === 'knock' ? 0.7 : 1)));
    const buffer = enabled && context.createBuffer(1, sizes.reduce((total, size) => total + size), hz);
    let offset = 0;
    parts.forEach((part, index) => {
      if (part) buffer.copyToChannel(part, 0, offset);
      later(() => {
        if (tokens[index] === 'knock' && enabled && audio.on && !reduced()) audio.tone(165, 0.18, 'triangle', 0.32);
        if (!reduced()) tick?.(index);
      }, offset / hz / rate);
      offset += sizes[index];
    });
    if (buffer) play(buffer, rate, 0.86);
    later(() => { tick?.(null); finish?.(); }, offset / hz / rate);
  }
  return { stop, dispose, staticBurst, speech, get playing() { return nodes.size > 0 || timers.size > 0; } };
}
