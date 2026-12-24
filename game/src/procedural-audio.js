// procedural-audio.js — all sound is synthesized with WebAudio; no audio files.
export function createProceduralAudio() {
  let ctx = null, master = null, muted = false, windGain = null;
  function ensureStarted() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    startWindLoop(); scheduleBirdsong(); scheduleGentleChords();
  }
  function noiseBuffer() {
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random()*2 - 1;
    return buf;
  }
  function startWindLoop() {
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(); src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 420;
    windGain = ctx.createGain(); windGain.gain.value = 0.035;
    src.connect(filter).connect(windGain).connect(master); src.start();
    setInterval(() => { if (windGain) windGain.gain.linearRampToValueAtTime(0.02 + Math.random()*0.045, ctx.currentTime + 2.4); }, 2600);
  }
  function tone(freq, dur, type = "sine", vol = 0.16, slideTo = null, delay = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(master); osc.start(t); osc.stop(t + dur + 0.05);
  }
  function scheduleBirdsong() {
    setInterval(() => {
      if (!ctx || muted || Math.random() < 0.45) return;
      const base = 2100 + Math.random()*1300;
      tone(base, 0.14, "sine", 0.035, base*1.25);
      tone(base*1.12, 0.18, "sine", 0.03, base*0.9, 0.17);
    }, 3400);
  }
  function scheduleGentleChords() {
    const chords = [[262,330,392],[220,262,330],[175,220,262],[196,247,294]];
    let i = 0;
    setInterval(() => {
      if (!ctx || muted) return;
      chords[i++ % chords.length].forEach((f,j)=>tone(f, 3.6, "triangle", 0.028, null, j*0.24));
    }, 4200);
  }
  return {
    ensureStarted,
    toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; },
    get muted() { return muted; },
    chime(freq = 880) { tone(freq, 0.5, "sine", 0.14); tone(freq*1.5, 0.65, "sine", 0.09, null, 0.09); },
    fanfare() { [523,659,784,1047].forEach((f,i)=>tone(f, 0.55, "triangle", 0.16, null, i*0.13)); },
    shardPickup() { tone(1319, 0.3, "sine", 0.13, 1976); },
    flareWhoosh() {
      if (!ctx || muted) return;
      const src = ctx.createBufferSource(); src.buffer = noiseBuffer();
      const filter = ctx.createBiquadFilter(); filter.type = "bandpass";
      filter.frequency.setValueAtTime(500, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + 0.3);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.22, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.42);
      src.connect(filter).connect(gain).connect(master); src.start(); src.stop(ctx.currentTime + 0.45);
    },
    growl() { tone(92, 0.5, "sawtooth", 0.14, 64); tone(138, 0.42, "square", 0.05, 92, 0.05); },
    footstep(biome) {
      const soft = biome === "sand" || biome === "snow" || biome === "dunes";
      tone(soft ? 140 : 190, 0.07, "triangle", 0.028, 90);
    },
    sailCreak() { tone(180 + Math.random()*90, 0.22, "triangle", 0.022, 140); },
    hop() { tone(420, 0.16, "sine", 0.07, 760); },
  };
}
