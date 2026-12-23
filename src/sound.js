import { getVideo } from './video.js';
// Procedural ambient soundscapes (Web Audio). One voice per room, crossfaded.
let ctx = null;
let master = null;

function noiseBuffer(kind = 'white', seconds = 4) {
  const n = ctx.sampleRate * seconds;
  const b = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = b.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'white') d[i] = w;
    else if (kind === 'pink') {
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856; b4 = 0.55000 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.0168980;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    } else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
  }
  return b;
}
const buffers = {};
function noise(kind) {
  if (!buffers[kind]) buffers[kind] = noiseBuffer(kind);
  const s = ctx.createBufferSource(); s.buffer = buffers[kind]; s.loop = true; s.start();
  return s;
}
function gain(v) { const g = ctx.createGain(); g.gain.value = v; return g; }
function filter(type, f, q = 1) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
function lfo(freq, amount, target, type = 'sine') {
  const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = amount; o.connect(g); g.connect(target); o.start();
  return o;
}
function osc(type, f) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(); return o; }
function chain(...nodes) { for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]); return nodes[nodes.length - 1]; }

// Each recipe returns { out, stop, tick? }
const RECIPES = {
  silence() { const out = gain(0); return { out, stop() {} }; },
  wind() {
    const out = gain(1);
    const n = noise('pink'), bp = filter('bandpass', 400, 0.7), g = gain(0.5);
    chain(n, bp, g, out);
    lfo(0.07, 250, bp.frequency); lfo(0.11, 0.25, g.gain); lfo(0.023, 150, bp.frequency, 'triangle');
    return { out, stop() { n.stop(); } };
  },
  snow() {
    const out = gain(1);
    const n = noise('pink'), bp = filter('bandpass', 300, 0.5), g = gain(0.25);
    chain(n, bp, g, out); lfo(0.05, 120, bp.frequency); lfo(0.08, 0.12, g.gain);
    return { out, stop() { n.stop(); } };
  },
  water() {
    const out = gain(1);
    const n = noise('white'), lp = filter('lowpass', 900, 0.5), bp = filter('bandpass', 1500, 1.5), g = gain(0.35);
    chain(n, lp, bp, g, out);
    lfo(0.3, 500, bp.frequency); lfo(0.17, 400, lp.frequency); lfo(0.4, 0.12, g.gain);
    const n2 = noise('pink'), hp = filter('highpass', 2500, 1), g2 = gain(0.08); chain(n2, hp, g2, out); lfo(0.9, 0.05, g2.gain);
    let timer = setInterval(() => { // bubbles / drips
      const o = osc('sine', 600 + Math.random() * 1400), e = gain(0); o.connect(e); e.connect(out);
      const t = ctx.currentTime; o.frequency.exponentialRampToValueAtTime(o.frequency.value * 2.2, t + 0.08);
      e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.08, t + 0.01); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o.stop(t + 0.15);
    }, 350 + Math.random() * 400);
    return { out, stop() { n.stop(); n2.stop(); clearInterval(timer); } };
  },
  ocean() {
    const out = gain(1);
    const n = noise('pink'), lp = filter('lowpass', 600, 0.6), g = gain(0.5);
    chain(n, lp, g, out); lfo(0.09, 450, lp.frequency); lfo(0.09, 0.35, g.gain);
    const n2 = noise('white'), hp = filter('highpass', 3000, 0.5), g2 = gain(0.04); chain(n2, hp, g2, out); lfo(0.09, 0.03, g2.gain);
    return { out, stop() { n.stop(); n2.stop(); } };
  },
  rain() {
    const out = gain(1);
    const n = noise('white'), hp = filter('highpass', 1800, 0.5), lp = filter('lowpass', 9000), g = gain(0.22);
    chain(n, hp, lp, g, out); lfo(0.2, 0.05, g.gain);
    let timer = setInterval(() => {
      const s = noise('white'), e = gain(0), f = filter('bandpass', 3000 + Math.random() * 4000, 6); s.connect(f); f.connect(e); e.connect(out);
      const t = ctx.currentTime; e.gain.setValueAtTime(0.12, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.03); s.stop(t + 0.05);
    }, 60);
    return { out, stop() { n.stop(); clearInterval(timer); } };
  },
  fire() {
    const out = gain(1);
    const n = noise('brown'), lp = filter('lowpass', 300), g = gain(0.6); chain(n, lp, g, out); lfo(0.5, 0.15, g.gain); lfo(1.7, 0.1, g.gain);
    let timer = setInterval(() => {
      if (Math.random() < 0.45) return;
      const s = noise('white'), e = gain(0), f = filter('bandpass', 1500 + Math.random() * 3500, 3); s.connect(f); f.connect(e); e.connect(out);
      const t = ctx.currentTime; e.gain.setValueAtTime(0.25 * Math.random() + 0.05, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.02 + Math.random() * 0.05); s.stop(t + 0.1);
    }, 45);
    return { out, stop() { n.stop(); clearInterval(timer); } };
  },
  fan() {
    const out = gain(1);
    const o = osc('sawtooth', 52), lp = filter('lowpass', 180, 2), g = gain(0.12); chain(o, lp, g, out);
    const o2 = osc('sine', 104), g2 = gain(0.05); chain(o2, g2, out);
    const n = noise('pink'), bp = filter('bandpass', 700, 0.8), g3 = gain(0.3); chain(n, bp, g3, out); lfo(3.2, 0.18, g3.gain);
    return { out, stop() { o.stop(); o2.stop(); n.stop(); } };
  },
  hum() {
    const out = gain(1);
    const o = osc('sine', 60), o2 = osc('sine', 120.4), o3 = osc('triangle', 180), g = gain(0.08), g2 = gain(0.05), g3 = gain(0.02);
    chain(o, g, out); chain(o2, g2, out); chain(o3, g3, out); lfo(0.3, 0.02, g.gain);
    const n = noise('white'), hp = filter('highpass', 6000), g4 = gain(0.01); chain(n, hp, g4, out);
    return { out, stop() { o.stop(); o2.stop(); o3.stop(); n.stop(); } };
  },
  clock() {
    const out = gain(1);
    let i = 0;
    let timer = setInterval(() => {
      const s = noise('white'), e = gain(0), f = filter('bandpass', i % 2 ? 2200 : 3000, 8); s.connect(f); f.connect(e); e.connect(out);
      const t = ctx.currentTime; e.gain.setValueAtTime(0.5, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); s.stop(t + 0.08); i++;
    }, 1000);
    const n = noise('pink'), lp = filter('lowpass', 200), g = gain(0.06); chain(n, lp, g, out);
    return { out, stop() { clearInterval(timer); n.stop(); } };
  },
  crickets() {
    const out = gain(1);
    const voices = [];
    for (let v = 0; v < 3; v++) {
      const o = osc('sine', 4200 + v * 300), e = gain(0), p = gain(0); o.connect(e); e.connect(out);
      const pulse = osc('square', 28 + v * 4), pg = gain(0.5); pulse.connect(pg); pg.connect(e.gain);
      const burst = osc('square', 0.45 + v * 0.11), bg = gain(0.5); burst.connect(bg); bg.connect(e.gain);
      e.gain.value = 0.0; voices.push(o, pulse, burst);
      const mix = gain(0.04); e.disconnect(); e.connect(mix); mix.connect(out);
    }
    const n = noise('pink'), lp = filter('lowpass', 250), g = gain(0.08); chain(n, lp, g, out);
    return { out, stop() { voices.forEach(o => o.stop()); n.stop(); } };
  },
  birds() {
    const out = gain(1);
    let timer = setInterval(() => {
      if (Math.random() < 0.5) return;
      const base = 1800 + Math.random() * 2500, notes = 2 + Math.floor(Math.random() * 4);
      for (let k = 0; k < notes; k++) {
        const o = osc('sine', base * (1 + (Math.random() - 0.5) * 0.3)), e = gain(0); o.connect(e); e.connect(out);
        const t = ctx.currentTime + k * 0.12;
        o.frequency.setValueAtTime(o.frequency.value, t); o.frequency.exponentialRampToValueAtTime(o.frequency.value * (1.2 + Math.random() * 0.5), t + 0.06);
        e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.06, t + 0.015); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
        o.stop(t + 0.12);
      }
    }, 900);
    const n = noise('pink'), bp = filter('bandpass', 500, 0.5), g = gain(0.12); chain(n, bp, g, out); lfo(0.05, 150, bp.frequency);
    return { out, stop() { clearInterval(timer); n.stop(); } };
  },
  chimes() {
    const out = gain(1);
    const scale = [523, 587, 659, 784, 880, 1047, 1175];
    let timer = setInterval(() => {
      if (Math.random() < 0.55) return;
      const f = scale[Math.floor(Math.random() * scale.length)] * (Math.random() < 0.3 ? 2 : 1);
      const o = osc('sine', f), o2 = osc('sine', f * 2.76), e = gain(0), e2 = gain(0); o.connect(e); o2.connect(e2); e.connect(out); e2.connect(out);
      const t = ctx.currentTime; e.gain.setValueAtTime(0.1, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 3); e2.gain.setValueAtTime(0.03, t); e2.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.stop(t + 3.1); o2.stop(t + 0.7);
    }, 400);
    const n = noise('pink'), bp = filter('bandpass', 350, 0.6), g = gain(0.15); chain(n, bp, g, out); lfo(0.07, 120, bp.frequency);
    return { out, stop() { clearInterval(timer); n.stop(); } };
  },
  drone() {
    const out = gain(1);
    const oscs = [];
    for (const [f, a] of [[55, 0.08], [55.3, 0.06], [110, 0.04], [164.8, 0.02], [220.5, 0.015]]) { const o = osc('sine', f), g = gain(a); chain(o, g, out); oscs.push(o); lfo(0.05 + Math.random() * 0.1, a * 0.5, g.gain); }
    return { out, stop() { oscs.forEach(o => o.stop()); } };
  },
  purr() {
    const out = gain(1);
    const n = noise('brown'), lp = filter('lowpass', 220), e = gain(0), g = gain(0.9); chain(n, lp, e, g, out);
    const pulse = osc('sine', 26), pg = gain(0.5); pulse.connect(pg); pg.connect(e.gain); e.gain.value = 0.5;
    lfo(0.45, 0.35, g.gain);
    return { out, stop() { n.stop(); pulse.stop(); } };
  },
  heartbeat() {
    const out = gain(1);
    let timer = setInterval(() => {
      for (const [dt, amp] of [[0, 0.5], [0.18, 0.35]]) {
        const o = osc('sine', 55), e = gain(0); o.connect(e); e.connect(out);
        const t = ctx.currentTime + dt; e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(amp, t + 0.02); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.15); o.stop(t + 0.2);
      }
    }, 1000);
    return { out, stop() { clearInterval(timer); } };
  },
  static() {
    const out = gain(1);
    const n = noise('white'), bp = filter('bandpass', 2000, 0.3), g = gain(0.08); chain(n, bp, g, out); lfo(0.6, 600, bp.frequency, 'square'); lfo(2.3, 0.03, g.gain);
    return { out, stop() { n.stop(); } };
  },
  bees() {
    const out = gain(1);
    const oscs = [];
    for (let i = 0; i < 6; i++) { const o = osc('sawtooth', 190 + Math.random() * 60), lp = filter('lowpass', 900), g = gain(0.02); chain(o, lp, g, out); lfo(0.5 + Math.random(), 15, o.frequency); oscs.push(o); }
    return { out, stop() { oscs.forEach(o => o.stop()); } };
  },
  cave() {
    const out = gain(1);
    const n = noise('brown'), lp = filter('lowpass', 150), g = gain(0.5); chain(n, lp, g, out); lfo(0.04, 0.2, g.gain);
    let timer = setInterval(() => {
      if (Math.random() < 0.6) return;
      const o = osc('sine', 1200 + Math.random() * 800), e = gain(0), d = ctx.createDelay(1); d.delayTime.value = 0.25; const fb = gain(0.5);
      o.connect(e); e.connect(out); e.connect(d); d.connect(fb); fb.connect(d); d.connect(out);
      const t = ctx.currentTime; e.gain.setValueAtTime(0.08, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); o.stop(t + 0.1);
      setTimeout(() => { fb.disconnect(); d.disconnect(); }, 3000);
    }, 1500);
    return { out, stop() { n.stop(); clearInterval(timer); } };
  },
  rustle() {
    const out = gain(1);
    const n = noise('white'), bp = filter('bandpass', 2500, 0.8), g = gain(0.06); chain(n, bp, g, out); lfo(0.3, 0.05, g.gain); lfo(1.3, 0.03, g.gain);
    const n2 = noise('pink'), bp2 = filter('bandpass', 350, 0.6), g2 = gain(0.2); chain(n2, bp2, g2, out); lfo(0.06, 150, bp2.frequency);
    return { out, stop() { n.stop(); n2.stop(); } };
  },
  music_box() {
    const out = gain(1);
    const tune = [659, 587, 523, 587, 659, 659, 659, 587, 587, 587, 659, 784, 784];
    let i = 0;
    let timer = setInterval(() => {
      const f = tune[i++ % tune.length];
      const o = osc('sine', f * 2), o2 = osc('sine', f * 6.1), e = gain(0), e2 = gain(0); o.connect(e); o2.connect(e2); e.connect(out); e2.connect(out);
      const t = ctx.currentTime; e.gain.setValueAtTime(0.09, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 1.2); e2.gain.setValueAtTime(0.02, t); e2.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.stop(t + 1.3); o2.stop(t + 0.3);
    }, 420);
    return { out, stop() { clearInterval(timer); } };
  },
  film(url = '/video/his_girl_friday.mp4') {
    const out = gain(1);
    const v = getVideo(url);
    if (!v.node) { v.node = ctx.createMediaElementSource(v.el); }
    v.el.muted = false;
    const g = gain(0.9); v.node.connect(g); g.connect(out);
    const p = RECIPES.projector(); const pg = gain(0.35); p.out.connect(pg); pg.connect(out);
    return { out, stop() { try { g.disconnect(); pg.disconnect(); } catch (e) {} p.stop(); } };
  },
  projector() {
    const out = gain(1);
    const n = noise('white'), bp = filter('bandpass', 1200, 2), e = gain(0), g = gain(0.25); chain(n, bp, e, g, out);
    const pulse = osc('square', 24), pg = gain(0.5); pulse.connect(pg); pg.connect(e.gain); e.gain.value = 0.5;
    const o = osc('sawtooth', 48), lp = filter('lowpass', 150), g2 = gain(0.06); chain(o, lp, g2, out);
    return { out, stop() { n.stop(); pulse.stop(); o.stop(); } };
  },
  seagulls() {
    const out = gain(1);
    const base = RECIPES.ocean();
    base.out.connect(out);
    let timer = setInterval(() => {
      if (Math.random() < 0.6) return;
      const o = osc('sawtooth', 900 + Math.random() * 400), lp = filter('lowpass', 2500), e = gain(0); chain(o, lp, e, out);
      const t = ctx.currentTime; o.frequency.setValueAtTime(o.frequency.value, t); o.frequency.exponentialRampToValueAtTime(o.frequency.value * 0.7, t + 0.35);
      e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.05, t + 0.05); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.4); o.stop(t + 0.45);
    }, 1800);
    return { out, stop() { base.stop(); clearInterval(timer); } };
  },
};

export class Ambience {
  constructor() { this.voices = new Map(); this.enabled = true; this.volume = 0.6; this.started = false; }
  start() {
    if (this.started) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = gain(this.volume);
    const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    this.started = true;
  }
  setVolume(v) { this.volume = v; if (master) master.gain.setTargetAtTime(this.enabled ? v : 0, ctx.currentTime, 0.1); }
  setEnabled(e) { this.enabled = e; this.setVolume(this.volume); }
  // levels: Map(key -> {recipe, level})
  update(levels) {
    if (!this.started) return;
    for (const [key, { recipe, level }] of levels) {
      let v = this.voices.get(key);
      if (!v) {
        const make = RECIPES[recipe] || RECIPES.silence;
        const r = make();
        const g = gain(0); r.out.connect(g); g.connect(master);
        v = { r, g, recipe }; this.voices.set(key, v);
      }
      v.g.gain.setTargetAtTime(level, ctx.currentTime, 0.15);
      v.keep = true;
    }
    for (const [key, v] of this.voices) {
      if (!v.keep) { v.g.gain.setTargetAtTime(0, ctx.currentTime, 0.2); v.r.stop && setTimeout(() => { try { v.r.stop(); v.g.disconnect(); } catch (e) {} }, 800); this.voices.delete(key); }
      v.keep = false;
    }
  }
}
export const SOUND_NAMES = Object.keys(RECIPES);
