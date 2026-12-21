// Sound for the hall, generated in the browser (no audio files).
// Key: Sa = E, to sit under the opening theme. Mode: Raag Dhani (Sa komal-Ga Ma Pa komal-Ni),
// a gentle pentatonic that agrees with the theme's minor colour.
// Mix (peaks): drone about -24 dBFS, flute -26, bell -18, voice ducks music by 8 dB.

const SA = 164.81;                      // E3, tanpura Sa
const RAGA = [1, 6 / 5, 4 / 3, 3 / 2, 16 / 9, 2, 12 / 5, 8 / 3];
const db = (d) => Math.pow(10, d / 20);
const THEME_LEVEL = 0.55;

export class HallAudio {
  constructor() { this.ctx = null; this.musicOn = true; this.timers = []; }

  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    // master: gentle compressor so nothing clips, then volume
    this.master = ctx.createGain(); this.master.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3;
    // soften everything above about 4 kHz
    const shelf = ctx.createBiquadFilter(); shelf.type = "highshelf"; shelf.frequency.value = 4000; shelf.gain.value = -9;
    this.out = ctx.createGain(); this.out.gain.value = 1; this.out.connect(ctx.destination);
    this.master.connect(comp); comp.connect(shelf); shelf.connect(this.out);
    // hall reverb from a generated impulse
    this.verb = ctx.createConvolver(); this.verb.buffer = this.impulse(3.4, 2.6);
    const verbOut = ctx.createGain(); verbOut.gain.value = 0.5; this.verb.connect(verbOut); verbOut.connect(this.master);
    // music bus (ducks under the voice) and effects bus
    this.music = ctx.createGain(); this.music.gain.value = 0; this.music.connect(this.master);
    this.musicSend = ctx.createGain(); this.musicSend.gain.value = 0.55; this.music.connect(this.musicSend); this.musicSend.connect(this.verb);
    this.sfx = ctx.createGain(); this.sfx.gain.value = 1; this.sfx.connect(this.master);
    const sfxSend = ctx.createGain(); sfxSend.gain.value = 0.4; this.sfx.connect(sfxSend); sfxSend.connect(this.verb);
    this.noise = this.makeNoise();
    if (!this.themePlaying) { this.tanpura(); this.flute(); this.setMusic(true); }
  }

  // Theme music: when a track is supplied it is the hall's only music, looped with a soft
  // crossfade for as long as the visitor stays. Without one, the generated tanpura and flute play.
  playTheme(url) {
    const ctx = this.ctx; if (!ctx) return;
    this.themePlaying = true;
    this.music.gain.cancelScheduledValues(ctx.currentTime); this.music.gain.value = 0;
    this.stopGenerated();
    this.themeGain = ctx.createGain(); this.themeGain.gain.value = 0;
    this.themeGain.gain.setTargetAtTime(this.musicOn ? THEME_LEVEL : 0, ctx.currentTime, 0.4);
    const send = ctx.createGain(); send.gain.value = 0.16;
    this.themeGain.connect(this.out); this.themeGain.connect(send); send.connect(this.verb);
    fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((buf) => {
      this.themeBuf = buf;
      this.loopTheme(ctx.currentTime + 0.05, true);
    }).catch((e) => { console.warn("theme could not play", e); this.themePlaying = false; this.tanpura(); this.flute(); this.setMusic(this.musicOn); });
    setTimeout(() => this.bell(-24), 500);
  }
  loopTheme(at, first) {
    if (!this.ctx || !this.themePlaying) return;
    if (this.ctx.state !== "running") { this.themeTimer = setTimeout(() => this.loopTheme(Math.max(at, this.ctx.currentTime + 0.05), first), 1000); return; }
    const ctx = this.ctx, buf = this.themeBuf, XF = 2.2, START = first ? 0.9 : 0.95;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; src.connect(g); g.connect(this.themeGain);
    const len = buf.duration - START;
    g.gain.setValueAtTime(first ? 1 : 0.0001, at);
    if (!first) g.gain.exponentialRampToValueAtTime(1, at + XF);
    g.gain.setValueAtTime(1, at + len - XF); g.gain.linearRampToValueAtTime(0.0001, at + len);
    src.start(at, START); src.stop(at + len + 0.05);
    this.themeSrc = src;
    const next = at + len - XF;
    this.themeTimer = setTimeout(() => this.loopTheme(next, false), Math.max(0, (next - ctx.currentTime - 1) * 1000));
  }
  stopGenerated() { this.timers.forEach(clearTimeout); this.timers = []; }

  impulse(seconds, decay) {
    const ctx = this.ctx, len = Math.floor(ctx.sampleRate * seconds), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let lp = 0;
      for (let i = 0; i < len; i++) { lp = lp * 0.82 + (Math.random() * 2 - 1) * 0.18; d[i] = lp * Math.pow(1 - i / len, decay); }
    }
    return b;
  }

  makeNoise() {
    const ctx = this.ctx, b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }

  // tanpura: Pa, Sa', Sa', Sa (low), each a buzzing pluck with a long bloom
  tanpura() {
    const ctx = this.ctx;
    const real = new Float32Array(24), imag = new Float32Array(24);
    for (let n = 1; n < 24; n++) imag[n] = (1 / n) * (n % 2 ? 1 : 0.7) * (n > 8 ? 0.6 : 1);
    this.tWave = ctx.createPeriodicWave(real, imag);
    const notes = [SA * 0.75, SA, SA, SA / 2];     // Pa (lower), Sa, Sa, low Sa
    const offsets = [0, 1.05, 1.7, 2.35], cycle = 3.8;
    const loop = () => {
      if (!this.ctx) return;
      const t0 = ctx.currentTime + 0.05;
      notes.forEach((f, k) => this.pluck(f, t0 + offsets[k]));
      this.timers.push(setTimeout(loop, cycle * 1000));
    };
    loop();
  }

  pluck(f, t) {
    const ctx = this.ctx;
    const g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.Q.value = 2.5;
    lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(700, t + 2.8);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(db(-24), t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 4.6);
    [-3, 3].forEach((cents) => {
      const o = ctx.createOscillator(); o.setPeriodicWave(this.tWave); o.frequency.value = f; o.detune.value = cents;
      o.connect(lp); o.start(t); o.stop(t + 4.8);
    });
    lp.connect(g); g.connect(this.music);
  }

  // bansuri-like phrases in Bhupali, sparse, with breath and gentle vibrato
  flute() {
    const ctx = this.ctx, base = SA * 2;
    const phrase = () => {
      if (!this.ctx) return;
      let t = ctx.currentTime + 0.1, idx = 2 + Math.floor(Math.random() * 3);
      const len = 3 + Math.floor(Math.random() * 4);
      for (let k = 0; k < len; k++) {
        idx = Math.max(0, Math.min(RAGA.length - 1, idx + (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.8 ? 1 : 2)));
        const dur = 0.55 + Math.random() * 1.1;
        this.note(base * RAGA[idx], t, dur, k === len - 1);
        t += dur * 0.92;
      }
      this.timers.push(setTimeout(phrase, (t - ctx.currentTime + 5 + Math.random() * 6) * 1000));
    };
    this.timers.push(setTimeout(phrase, 3500));
  }

  note(f, t, dur, last) {
    const ctx = this.ctx;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = "sine"; o2.type = "triangle"; o.frequency.value = f; o2.frequency.value = f;
    const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5.2; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.006, t + 0.5);
    vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
    const mix2 = ctx.createGain(); mix2.gain.value = 0.18; o2.connect(mix2);
    lp.type = "lowpass"; lp.frequency.value = 2600;
    const peak = db(-26), end = t + dur * (last ? 1.6 : 1);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.12);
    g.gain.setValueAtTime(peak, end - 0.25); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.4);
    o.connect(lp); mix2.connect(lp); lp.connect(g); g.connect(this.music);
    // breath
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain();
    n.buffer = this.noise; bp.type = "bandpass"; bp.frequency.value = f * 2; bp.Q.value = 6;
    ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(db(-40), t + 0.06); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    n.connect(bp); bp.connect(ng); ng.connect(this.music);
    [o, o2, vib, n].forEach((s) => { s.start(t); s.stop(end + 0.5); });
  }

  // temple bell, tuned to Sa (two octaves up), for focusing a manuscript
  bell(level = -18) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime + 0.01, f = SA * 4;
    [[1, 1, 3.2], [2.0, 0.5, 2.4], [2.76, 0.35, 1.8], [5.4, 0.18, 1.0], [8.93, 0.08, 0.6]].forEach(([r, a, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f * r; g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(db(level) * a, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + d + 0.1);
    });
  }

  // a soft rising chime (Sa Ga Pa Sa') when a manuscript's letters wake
  wake() {
    if (!this.ctx) return;
    [1, 6 / 5, 3 / 2, 2].forEach((r, k) => {
      const ctx = this.ctx, t = ctx.currentTime + 0.25 + k * 0.11, o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = SA * 4 * r; g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(db(-30), t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + 1.5);
    });
  }

  burst(t, dur, freq, q, level, sweepTo) {
    const ctx = this.ctx, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = this.noise; n.loop = true; f.type = "bandpass"; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(db(level), t + Math.min(0.04, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f); f.connect(g); g.connect(this.sfx); n.start(t); n.stop(t + dur + 0.05);
  }

  // paper unrolling
  rustle() { if (!this.ctx) return; const t = this.ctx.currentTime; for (let i = 0; i < 7; i++) this.burst(t + i * 0.07 + Math.random() * 0.04, 0.12 + Math.random() * 0.1, 1800 + Math.random() * 900, 1.2, -30, null); }
  // sand pouring away
  sand(seconds = 1.3) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    this.burst(t, seconds, 2600, 0.8, -28, 900);
    for (let i = 0; i < 26; i++) this.burst(t + Math.random() * seconds, 0.03, 2000 + Math.random() * 1500, 3, -36, null);
  }
  // entering: a slow rising breath of air and the first bell
  swell() {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    this.burst(t, 2.4, 300, 0.7, -26, 1800);
    setTimeout(() => this.bell(-20), 900);
  }

  setMusic(on) {
    this.musicOn = on; if (!this.ctx) return;
    if (this.themePlaying) { this.themeGain.gain.setTargetAtTime(on ? THEME_LEVEL : 0, this.ctx.currentTime, 0.25); return; }
    const t = this.ctx.currentTime; this.music.gain.cancelScheduledValues(t);
    this.music.gain.setTargetAtTime(on ? 1 : 0, t, on ? 1.4 : 0.25);
  }
  duck(down) {
    if (!this.ctx || !this.musicOn) return;
    if (this.themePlaying) { this.themeGain.gain.setTargetAtTime(down ? THEME_LEVEL * db(-11) : THEME_LEVEL, this.ctx.currentTime, down ? 0.12 : 0.5); return; }
    this.music.gain.setTargetAtTime(down ? db(-8) : 1, this.ctx.currentTime, 0.1);
  }
  volume(v) { if (this.out) this.out.gain.setTargetAtTime(v / 0.8, this.ctx.currentTime, 0.05); }
  suspend() { if (this.ctx) this.ctx.suspend(); }
  resume() { if (this.ctx) this.ctx.resume(); }
}
