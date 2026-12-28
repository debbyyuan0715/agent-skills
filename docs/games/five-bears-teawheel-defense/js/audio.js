/* audio.js - fully procedural Web Audio sound effects (no samples); music.js plays through the `music` bus. */
(function () {
  'use strict';
  const FB = window.FB;
  // Pentatonic (yo scale) keeps every random combination of chimes consonant.
  const YO = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
  FB.Audio = class {
    constructor() { this.ctx = null; this.user = true; this.system = true; this.last = {}; this.vol = { master: 0.8, bgm: 0.6, sfx: 0.9 }; }
    get enabled() { return this.user && this.system; }
    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try {
          const x = (this.ctx = new AC());
          this.master = x.createGain(); this.sfx = x.createGain(); this.music = x.createGain();
          const comp = x.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5;
          this.sfx.connect(this.master); this.music.connect(this.master); this.master.connect(comp); comp.connect(x.destination);
          const b = (this.noiseBuf = x.createBuffer(1, x.sampleRate, x.sampleRate)), d = b.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          this.apply();
        } catch (e) { this.ctx = null; return; }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    }
    suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {}); }
    apply() {
      if (!this.master) return; const t = this.ctx.currentTime, v = this.vol;
      this.master.gain.setTargetAtTime(this.enabled ? 0.7 * v.master : 0, t, 0.02); this.sfx.gain.setTargetAtTime(v.sfx, t, 0.02); this.music.gain.setTargetAtTime(v.bgm * 0.8, t, 0.05);
    }
    setVol(k, v) { this.vol[k] = FB.clamp(v, 0, 1); this.apply(); }
    setUser(v) { this.user = v; this.apply(); }
    setSystem(v) { this.system = v; this.apply(); }
    tone(f, dur, type, vol, o) {
      o = o || {};
      const x = this.ctx, t = x.currentTime + (o.at || 0), os = x.createOscillator(), g = x.createGain();
      os.type = type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + (o.slide || dur));
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (o.a || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      os.connect(g); g.connect(this.sfx); os.start(t); os.stop(t + dur + 0.03);
    }
    noise(dur, vol, f, q, o) {
      o = o || {};
      const x = this.ctx, t = x.currentTime + (o.at || 0), n = x.createBufferSource(), b = x.createBiquadFilter(), g = x.createGain();
      n.buffer = this.noiseBuf; b.type = o.type || 'bandpass'; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + dur); b.Q.value = q || 1;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      n.connect(b); b.connect(g); g.connect(this.sfx); n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.03);
    }
    bell(f, vol, at, dur) { this.tone(f, dur || 0.7, 'sine', vol, { at }); this.tone(f * 2.76, (dur || 0.7) * 0.4, 'sine', vol * 0.3, { at }); }
    /** Shamisen string (Karplus-Strong), rendered once per pitch. */
    string(f) {
      const x = this.ctx, key = Math.round(f), S = (this.strings = this.strings || {}); if (S[key]) return S[key]; const sr = x.sampleRate, n = Math.max(2, Math.round(sr / f)), len = (sr * 1.1) | 0, b = x.createBuffer(1, len, sr), d = b.getChannelData(0), damp = 0.991 - Math.min(0.012, f / 90000);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (i < n * 0.45 ? 1 : 0.5); for (let i = n; i < len; i++) d[i] = (d[i - n] * 0.52 + d[i - n + 1 < i ? i - n + 1 : i - n] * 0.48) * damp; return (S[key] = b);
    }
    pluck(f, vol, at, out) { const x = this.ctx, t = x.currentTime + (at || 0), n = x.createBufferSource(), g = x.createGain(), hp = x.createBiquadFilter(); n.buffer = this.string(f); hp.type = 'highpass'; hp.frequency.value = 160; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05); n.connect(hp); hp.connect(g); g.connect(out || this.sfx); n.start(t); n.stop(t + 1.08); if (!out) this.noise(0.018, vol * 0.4, 2600, 1.2, { at }); }
    /** Hyoshigi: two hardwood blocks. */
    clap(vol, at) { this.tone(1950, 0.07, 'triangle', vol, { at, to: 1700 }); this.tone(3120, 0.05, 'sine', vol * 0.6, { at }); this.noise(0.03, vol * 0.7, 2800, 3, { at }); }
    taiko(vol, at, f) { f = f || 118; this.tone(f, 0.55, 'sine', vol, { at, to: f * 0.4, slide: 0.2 }); this.tone(f * 1.6, 0.16, 'triangle', vol * 0.35, { at, to: f * 0.7 }); this.noise(0.06, vol * 0.4, 380, 0.9, { at }); }
    /** Rate limited so 3x speed with a full board never turns into noise. */
    play(name, arg) {
      if (!this.ctx || !this.enabled || this.ctx.state !== 'running' || !SFX[name]) return;
      const now = this.ctx.currentTime, gap = GAP[name] || 0.03;
      if (now - (this.last[name] || -9) < gap) return;
      this.last[name] = now; SFX[name](this, arg);
    }
  };
  const GAP = { hit: 0.07, crit: 0.08, slam: 0.12, snow: 0.1, zap: 0.12, gong: 0.3, blade: 0.12, cannon: 0.14, mortar: 0.1, roll: 0.3, storm: 0.3, bubble: 0.09, carrot: 0.12, shuriken: 0.07, throw: 0.09, kill: 0.06, coin: 0.05, tick: 0.02, chime: 0.4 };
  const SFX = {
    tick: (a, ring) => { const f = [980, 760, 600][ring || 0] * (0.96 + Math.random() * 0.08); a.tone(f, 0.05, 'triangle', 0.2, { to: f * 0.6 }); a.noise(0.025, 0.16, f * 2.4, 3); },
    stop: (a, ring) => { a.tone(230 - (ring || 0) * 26, 0.16, 'triangle', 0.5, { to: 90 }); a.noise(0.07, 0.38, 900, 1.2); },
    spin: (a) => { a.noise(0.55, 0.22, 380, 0.8, { to: 2200, a: 0.12 }); a.tone(180, 0.3, 'triangle', 0.22, { to: 420 }); },
    summon: (a) => { a.tone(300, 0.16, 'sine', 0.34, { to: 860 }); a.pluck(YO[2], 0.34, 0.02); a.pluck(YO[4], 0.3, 0.1); a.bell(YO[7], 0.12, 0.17); },
    reroll: (a) => { a.clap(0.16, 0); a.noise(0.4, 0.2, 500, 0.8, { to: 2600, a: 0.08 }); [4, 3, 2].forEach((n, i) => a.pluck(YO[n], 0.3, 0.04 + i * 0.06)); },
    focus: (a, i) => { if (i < 0) { a.pluck(YO[0], 0.28); return; } a.pluck(YO[i], 0.36); a.pluck(YO[i + 2], 0.3, 0.07); a.bell(YO[i + 5], 0.08, 0.12, 0.8); },
    lucky: (a) => { a.clap(0.16, 0); a.clap(0.2, 0.12); [0, 2, 4, 5, 7].forEach((n, i) => a.bell(YO[n] * 2, 0.12, 0.2 + i * 0.05, 1.3)); },
    synergy: (a) => { [0, 2, 4].forEach((n) => { a.pluck(YO[n], 0.26, 0.02); a.bell(YO[n + 5], 0.12, 0.14, 1.4); }); },
    lantern: (a, n) => { a.noise(0.14, 0.1, 1400, 0.8, { to: 3600, a: 0.03 }); a.pluck(YO[Math.min(9, n | 0)], 0.32, 0.04); },
    jackpot: (a, n) => { const l = n >= 3 ? 10 : 6; for (let i = 0; i < l; i++) a.bell(YO[i % 10], 0.2, i * 0.075, 0.9); a.tone(98, 0.7, 'triangle', 0.42, { to: 78 }); if (n >= 3) for (let i = 0; i < 3; i++) a.bell(YO[7 + i], 0.18, 0.85 + i * 0.09, 1.4); },
    /** A chord that swells and climbs with the merge tier. */
    merge: (a, st) => {
      const top = st >= 3, root = top ? 2 : 0; a.tone(YO[root] / 2, top ? 1.3 : 0.7, 'triangle', 0.26, { a: top ? 0.28 : 0.12 }); if (top) a.taiko(0.6, 0.3, 104);
      [0, 2, 4].forEach((n, i) => { a.pluck(YO[root + n], 0.3, i * 0.045); a.tone(YO[root + n], top ? 1.2 : 0.6, 'sine', 0.09 + i * 0.015, { a: top ? 0.32 : 0.14 }); });
      (top ? [2, 4, 5, 7, 8, 9] : [2, 4, 5]).forEach((n, i) => a.bell(YO[n], 0.13 + i * 0.018, 0.14 + i * 0.07, top ? 1.7 : 1)); if (top) [5, 7, 9].forEach((n) => a.bell(YO[n], 0.13, 0.6, 2.2));
    },
    place: (a) => { a.tone(210, 0.11, 'triangle', 0.4, { to: 110 }); a.noise(0.05, 0.16, 700, 1); },
    pick: (a) => a.tone(480, 0.07, 'sine', 0.22, { to: 660 }),
    click: (a) => { a.tone(620, 0.05, 'triangle', 0.26, { to: 420 }); a.noise(0.02, 0.1, 2200, 2); },
    deny: (a) => { a.tone(190, 0.09, 'square', 0.09); a.tone(150, 0.13, 'square', 0.09, { at: 0.09 }); },
    slam: (a) => { a.tone(130, 0.28, 'sine', 0.6, { to: 42 }); a.noise(0.16, 0.26, 260, 0.7); },
    shuriken: (a) => a.noise(0.07, 0.13, 3200, 2.4, { to: 5200 }),
    throw: (a) => a.noise(0.13, 0.12, 700, 1.4, { to: 1700, a: 0.03 }),
    snow: (a) => { a.noise(0.16, 0.18, 4200, 1.2, { to: 1500 }); a.tone(1300, 0.12, 'sine', 0.09, { to: 700 }); },
    bubble: (a) => { const f = 640 + Math.random() * 300; a.tone(f, 0.08, 'sine', 0.2, { to: f * 1.9 }); },
    carrot: (a) => { a.noise(0.18, 0.34, 520, 0.8, { to: 160 }); a.tone(160, 0.18, 'triangle', 0.36, { to: 60 }); },
    hit: (a) => a.noise(0.05, 0.12, 1300 + Math.random() * 500, 1.6),
    crit: (a) => { a.noise(0.08, 0.22, 2400, 1.4); a.tone(900, 0.09, 'square', 0.07, { to: 300 }); },
    kill: (a) => { a.tone(520, 0.12, 'sine', 0.19, { to: 170 }); a.noise(0.07, 0.11, 900, 1); },
    coin: (a) => { const f = 1180 + Math.random() * 120; a.tone(f, 0.06, 'square', 0.045); a.tone(f * 1.5, 0.14, 'square', 0.045, { at: 0.05 }); },
    sell: (a) => { for (let i = 0; i < 4; i++) a.tone(1100 + i * 130, 0.09, 'square', 0.045, { at: i * 0.05 }); },
    leak: (a) => { a.tone(240, 0.3, 'sawtooth', 0.2, { to: 80 }); a.noise(0.2, 0.3, 300, 0.7); },
    chime: (a) => { a.bell(YO[8], 0.07, 0, 0.5); a.bell(YO[9], 0.06, 0.08, 0.5); },
    wave: (a) => { [0, 0.24, 0.42, 0.54, 0.62].forEach((t, i) => a.clap(0.12 + i * 0.03, t)); a.taiko(0.55, 0.74); a.pluck(YO[0], 0.28, 0.74); a.pluck(YO[2], 0.24, 0.78); },
    zap: (a) => { a.noise(0.16, 0.3, 5200, 0.8, { to: 900 }); a.tone(1400, 0.14, 'sawtooth', 0.08, { to: 120 }); },
    gong: (a) => { for (const [f, v] of [[196, 0.3], [293, 0.16], [421, 0.1], [610, 0.06]]) a.tone(f, 0.7, 'sine', v, { to: f * 0.985 }); a.noise(0.05, 0.16, 900, 1); },
    blade: (a) => { a.noise(0.16, 0.2, 1800, 1.6, { to: 6200, a: 0.02 }); a.tone(1900, 0.18, 'sine', 0.05, { to: 2600 }); },
    cannon: (a) => { a.tone(150, 0.3, 'sine', 0.6, { to: 38 }); a.noise(0.2, 0.36, 700, 0.6, { to: 120 }); },
    mortar: (a) => { a.tone(420, 0.12, 'triangle', 0.3, { to: 180 }); a.noise(0.06, 0.2, 1200, 1.6); },
    roll: (a) => { a.noise(0.7, 0.2, 260, 0.7, { to: 620, a: 0.08 }); a.tone(900, 0.2, 'sine', 0.07, { to: 500 }); },
    storm: (a) => a.noise(0.4, 0.15, 2600, 0.7, { to: 5200, a: 0.1 }),
    evolve: (a) => { a.noise(0.7, 0.14, 1200, 0.7, { to: 6000, a: 0.3 }); [0, 2, 4, 5, 7, 9].forEach((n, i) => a.bell(YO[n], 0.2, i * 0.07, 1.2)); a.tone(131, 0.9, 'triangle', 0.3, { at: 0.42 }); for (const n of [5, 7, 9]) a.bell(YO[n], 0.16, 0.48, 1.8); },
    card: (a) => { a.noise(0.09, 0.18, 2400, 1, { to: 900 }); a.tone(330, 0.08, 'triangle', 0.18, { to: 440 }); },
    charm: (a) => { [3, 5, 8].forEach((n, i) => a.bell(YO[n], 0.2, i * 0.08, 1)); a.noise(0.06, 0.14, 1600, 1); },
    trophy: (a) => { [2, 5, 7, 9].forEach((n, i) => a.bell(YO[n], 0.2, i * 0.11, 1.3)); a.tone(YO[2] / 2, 0.5, 'triangle', 0.2, { at: 0.33 }); },
    teapot: (a) => { [0, 2, 4, 7, 9].forEach((n, i) => a.bell(YO[n] * 1.5, 0.16, 0.1 + i * 0.07, 1.2)); a.noise(0.8, 0.12, 900, 2, { to: 2400, a: 0.2, at: 0.5 }); for (let i = 0; i < 4; i++) a.tone(500 + i * 90, 0.09, 'sine', 0.12, { to: 900 + i * 90, at: 0.7 + i * 0.1 }); },
    surprise: (a) => { [4, 7, 5, 9].forEach((n, i) => a.bell(YO[n], 0.13, i * 0.1, 0.9)); },
    spirit: (a) => { a.tone(700, 0.16, 'sine', 0.22, { to: 1500 }); [5, 7, 9].forEach((n, i) => a.bell(YO[n], 0.16, 0.06 + i * 0.06, 0.8)); },
    koi: (a) => { a.noise(0.45, 0.32, 1500, 0.8, { to: 420 }); a.tone(320, 0.2, 'sine', 0.24, { to: 900 }); },
    giggle: (a) => { for (let i = 0; i < 3; i++) a.tone(620 + i * 80, 0.08, 'sine', 0.2, { to: 900 + i * 90, at: i * 0.08 }); },
    cheers: (a) => { for (let i = 0; i < 5; i++) a.bell(YO[5 + (i % 5)] * 2, 0.1, i * 0.035, 1.2); [0, 2, 4, 7].forEach((n, i) => a.bell(YO[n], 0.16, 0.18 + i * 0.08, 1.4)); },
    guard: (a) => { a.tone(300, 0.2, 'triangle', 0.4, { to: 160 }); a.bell(YO[6], 0.2, 0.03, 0.8); },
    mutator: (a) => { [0, 4, 2, 5, 7].forEach((n, i) => a.bell(YO[n] * 2, 0.13, i * 0.09, 0.8)); a.noise(0.5, 0.12, 900, 0.8, { to: 5000, a: 0.2 }); },
    drink: (a) => { a.noise(0.5, 0.2, 700, 2, { to: 1800, a: 0.2 }); a.bell(YO[1] / 2, 0.24, 0.3, 1.2); },
    boss: (a) => { a.tone(92, 1.1, 'sawtooth', 0.32, { to: 40 }); a.tone(97, 1.1, 'sawtooth', 0.24, { to: 43 }); a.noise(0.9, 0.3, 240, 0.7, { to: 90 }); [0, 0.3, 0.6, 0.78, 0.92].forEach((t, i) => a.taiko(0.55 + i * 0.07, t, 92 - i * 4)); a.clap(0.2, 1.06); },
    cast: (a) => { a.tone(260, 0.5, 'sawtooth', 0.11, { to: 760, a: 0.1 }); },
    steam: (a) => a.noise(0.8, 0.34, 3800, 0.6, { to: 900, type: 'highpass' }),
    blink: (a) => { a.tone(900, 0.32, 'sine', 0.22, { to: 110 }); a.tone(160, 0.3, 'sine', 0.2, { to: 980, at: 0.3 }); },
    shield: (a) => { a.bell(YO[1], 0.2, 0, 1); a.bell(YO[4], 0.18, 0.09, 1); },
    shatter: (a) => { a.noise(0.3, 0.34, 5200, 0.9, { to: 1800 }); a.bell(YO[8], 0.16, 0.02, 0.5); },
    bossDown: (a) => { a.noise(0.6, 0.4, 300, 0.6, { to: 70 }); [0, 2, 4, 5, 7, 9].forEach((n, i) => a.bell(YO[n], 0.22, 0.15 + i * 0.1, 1.2)); },
    clear: (a) => [2, 4, 5, 7].forEach((n, i) => a.bell(YO[n], 0.2, i * 0.1, 0.9)),
    victory: (a) => { [0, 2, 4, 5, 4, 5, 7, 9].forEach((n, i) => { a.bell(YO[n], 0.24, i * 0.16, 1.4); a.tone(YO[n] / 2, 0.3, 'triangle', 0.15, { at: i * 0.16 }); }); },
    defeat: (a) => [5, 4, 2, 0].forEach((n, i) => a.tone(YO[n] / 2, 0.6, 'triangle', 0.28, { at: i * 0.26 })),
  };
})();
