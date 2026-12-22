// audio.js — procedural WebAudio: clicks, keys, bells, the sea. No files.
let ctx = null, master = null, enabled = true;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return true;
}

function tone(freq, dur, type, gain, when, slideTo) {
  if (!enabled || !ensure()) return;
  const t0 = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type || "sine"; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain || 0.12, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master); osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain, filterFreq, when) {
  if (!enabled || !ensure()) return;
  const t0 = ctx.currentTime + (when || 0);
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = filterFreq || 900;
  const g = ctx.createGain(); g.gain.value = gain || 0.1;
  src.connect(f); f.connect(g); g.connect(master); src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, "triangle", 0.07); },
  pickup() { tone(880, 0.12, "sine", 0.1); tone(1318, 0.18, "sine", 0.09, 0.07); },
  keyTurn() { noise(0.09, 0.14, 2400); tone(196, 0.16, "square", 0.045, 0.05); noise(0.07, 0.12, 3000, 0.14); },
  denied() { tone(147, 0.22, "sawtooth", 0.05); tone(139, 0.26, "sawtooth", 0.05, 0.1); },
  beep(n) { tone(520 + n * 60, 0.09, "square", 0.035); },
  safeOpen() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.24, "triangle", 0.09, i * 0.09)); noise(0.3, 0.06, 500, 0.3); },
  bell(n) { for (let i = 0; i < n; i++) { tone(1175, 1.1, "sine", 0.11, i * 0.42); tone(1760, 0.7, "sine", 0.045, i * 0.42); } },
  creak() { tone(90, 0.7, "sawtooth", 0.035, 0, 55); noise(0.6, 0.05, 420); },
  escape() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.9, "triangle", 0.1, i * 0.16));
    noise(2.4, 0.05, 700, 0.2);
  },
  toggle() { enabled = !enabled; return enabled; },
  get enabled() { return enabled; },
};
