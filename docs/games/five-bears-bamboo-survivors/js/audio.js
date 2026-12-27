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
    /** Rate limited so a screen full of hits never turns into noise. */
    play(name, arg) {
      if (!this.ctx || !this.enabled || this.ctx.state !== 'running' || !SFX[name]) return;
      const now = this.ctx.currentTime, gap = GAP[name] || 0.03;
      if (now - (this.last[name] || -9) < gap) return;
      this.last[name] = now; this.count = (this.count || 0) + 1; SFX[name](this, arg);
    }
  };
  const GAP = { hit: 0.075, crit: 0.09, kill: 0.06, slam: 0.16, bubble: 0.08, boing: 0.1, slash: 0.12, boom: 0.1, firework: 0.09, spike: 0.12, splash: 0.12, geyser: 0.2, gem: 0.035, coin: 0.05, eshot: 0.12, zap: 0.12, edash: 0.12, land: 0.1, swarm: 0.6, deny: 0.2 };
  let gemN = 0, gemT = 0;
  const SFX = {
    hit: (a) => a.noise(0.045, 0.09, 1300 + Math.random() * 500, 1.6), crit: (a) => { a.noise(0.07, 0.17, 2400, 1.4); a.tone(980, 0.08, 'triangle', 0.1, { to: 420 }); },
    kill: (a) => { const f = 460 + Math.random() * 160; a.tone(f, 0.1, 'sine', 0.15, { to: f * 0.4 }); a.noise(0.05, 0.08, 900, 1); }, pop2: (a) => { a.noise(0.12, 0.3, 1500, 1.2, { to: 500 }); a.bell(YO[6], 0.12, 0.03, 0.4); },
    slam: (a) => { a.tone(150, 0.22, 'sine', 0.42, { to: 52 }); a.noise(0.12, 0.13, 320, 0.7); }, land: (a) => { a.tone(120, 0.34, 'sine', 0.7, { to: 36 }); a.noise(0.24, 0.32, 380, 0.6, { to: 110 }); },
    bubble: (a) => { const f = 640 + Math.random() * 340; a.tone(f, 0.08, 'sine', 0.17, { to: f * 1.9 }); }, boing: (a) => { const f = 210 + Math.random() * 60; a.tone(f, 0.17, 'sine', 0.24, { to: f * 2.1, slide: 0.09 }); }, slash: (a) => a.noise(0.09, 0.13, 1500, 1.6, { to: 4600, a: 0.015 }),
    boom: (a) => { a.tone(170, 0.24, 'sine', 0.4, { to: 46 }); a.noise(0.17, 0.24, 620, 0.6, { to: 130 }); }, firework: (a) => { a.noise(0.2, 0.17, 3600, 0.8, { to: 900 }); a.bell(YO[6 + ((Math.random() * 4) | 0)], 0.07, 0.02, 0.5); }, spike: (a) => { a.noise(0.09, 0.18, 520, 1.4, { to: 1300 }); a.tone(260, 0.09, 'triangle', 0.13, { to: 520 }); },
    splash: (a) => a.noise(0.22, 0.2, 900, 0.8, { to: 2600, a: 0.02 }), geyser: (a) => a.noise(0.42, 0.24, 700, 0.6, { to: 4200, a: 0.04 }), zap: (a) => { a.noise(0.18, 0.26, 5200, 0.8, { to: 900 }); a.tone(1200, 0.16, 'sawtooth', 0.07, { to: 120 }); },
    hurt: (a) => { a.tone(420, 0.2, 'triangle', 0.4, { to: 150 }); a.noise(0.1, 0.24, 700, 0.8); }, heal: (a) => [2, 4, 6].forEach((n, i) => a.bell(YO[n], 0.17, i * 0.07, 0.8)), down: (a) => [5, 4, 2, 0].forEach((n, i) => a.tone(YO[n] / 2, 0.42, 'triangle', 0.26, { at: i * 0.17 })),
    gem: (a) => { const t = a.ctx.currentTime; gemN = t - gemT < 0.5 ? Math.min(14, gemN + 1) : 0; gemT = t; a.tone(YO[gemN % 10] * (gemN > 9 ? 2 : 1) * 1.5, 0.07, 'sine', 0.085, { to: YO[gemN % 10] * (gemN > 9 ? 2 : 1) * 1.6 }); }, coin: (a) => { const f = 1180 + Math.random() * 120; a.tone(f, 0.06, 'square', 0.036); a.tone(f * 1.5, 0.13, 'square', 0.036, { at: 0.05 }); }, magnet: (a) => { a.tone(300, 0.4, 'sine', 0.24, { to: 1200 }); a.bell(YO[8], 0.14, 0.2); },
    levelUp: (a) => { [2, 4, 5, 7].forEach((n, i) => a.bell(YO[n], 0.2, i * 0.065, 1)); a.tone(196, 0.36, 'triangle', 0.24, { to: 392 }); }, recruit: (a) => { [0, 2, 4, 6, 7].forEach((n, i) => a.bell(YO[n], 0.2, i * 0.08, 1.1)); a.tone(330, 0.24, 'sine', 0.22, { to: 660, at: 0.1 }); }, lantern: (a) => { a.bell(YO[4], 0.2, 0, 1.6); a.bell(YO[7], 0.17, 0.18, 1.6); a.bell(YO[6], 0.17, 0.36, 1.6); },
    evolve: (a) => { a.noise(0.7, 0.14, 1200, 0.7, { to: 6000, a: 0.3 }); [0, 2, 4, 5, 7, 9].forEach((n, i) => a.bell(YO[n], 0.2, i * 0.07, 1.2)); a.tone(131, 0.9, 'triangle', 0.3, { at: 0.42 }); for (const n of [5, 7, 9]) a.bell(YO[n], 0.16, 0.48, 1.8); },
    dash: (a, id) => { a.noise(0.2, 0.24, id === 'shadow' ? 2600 : 700, 1, { to: id === 'shadow' ? 700 : 2200, a: 0.02 }); a.tone(id === 'bounce' ? 190 : 330, 0.18, 'sine', 0.22, { to: id === 'bounce' ? 420 : 760 }); }, edash: (a) => a.noise(0.22, 0.17, 500, 1, { to: 1700, a: 0.03 }), launch: (a) => { a.tone(180, 0.42, 'sine', 0.42, { to: 980 }); a.noise(0.3, 0.14, 900, 0.9, { to: 3600, a: 0.05 }); },
    burst: (a) => { a.noise(0.55, 0.24, 500, 0.7, { to: 5000, a: 0.4 }); [0, 1, 2, 3, 4, 5, 6, 7].forEach((n, i) => a.bell(YO[n], 0.16, i * 0.06, 0.8)); }, burstHit: (a, i) => { a.tone(140 + i * 20, 0.5, 'sine', 0.75, { to: 38 }); a.noise(0.45, 0.36, 2400, 0.5, { to: 260 }); [0, 2, 4].forEach((n, k) => a.bell(YO[n + i + 1] * (k > 1 ? 2 : 1), 0.16, k * 0.03, 1.2)); }, full: (a) => { a.bell(YO[5], 0.2, 0, 1.2); a.bell(YO[7], 0.2, 0.1, 1.2); a.bell(YO[9], 0.2, 0.2, 1.6); },
    boss: (a) => { for (const t of [0, 0.22, 0.44]) { a.tone(98, 0.34, 'sine', 0.7, { to: 44, at: t }); a.noise(0.1, 0.2, 320, 1, { at: t }); } a.tone(196, 0.9, 'sawtooth', 0.11, { to: 147, at: 0.5 }); a.tone(233, 0.9, 'sawtooth', 0.09, { to: 175, at: 0.5 }); }, bossDown: (a) => { a.noise(0.6, 0.36, 300, 0.6, { to: 70 }); [0, 2, 4, 5, 7, 9].forEach((n, i) => a.bell(YO[n], 0.22, 0.15 + i * 0.1, 1.2)); }, swarm: (a) => { a.tone(147, 0.3, 'triangle', 0.3, { to: 220 }); a.tone(147, 0.4, 'triangle', 0.3, { to: 262, at: 0.18 }); }, eshot: (a) => a.tone(720, 0.12, 'triangle', 0.12, { to: 340 }),
    combo: (a) => { a.bell(YO[7], 0.16, 0, 0.6); a.bell(YO[9], 0.16, 0.07, 0.8); }, mutator: (a) => { [0, 4, 2, 5, 7].forEach((n, i) => a.bell(YO[n] * 2, 0.13, i * 0.09, 0.8)); a.noise(0.5, 0.12, 900, 0.8, { to: 5000, a: 0.2 }); }, gravity: (a) => { a.tone(120, 1.1, 'sine', 0.36, { to: 480, a: 0.2 }); a.noise(0.9, 0.12, 500, 0.8, { to: 2600, a: 0.3 }); }, chest: (a) => { a.noise(0.3, 0.16, 800, 0.9, { to: 3600, a: 0.1 }); [2, 4, 5, 6, 7, 9].forEach((n, i) => a.bell(YO[n], 0.18, 0.12 + i * 0.09, 1)); },
    peek: (a) => { [6, 8, 7, 9].forEach((n, i) => a.tone(YO[n] * 1.5, 0.09, 'sine', 0.13, { at: i * 0.07, to: YO[n] * 1.8 })); }, shrine: (a) => { a.noise(0.8, 0.12, 1500, 0.7, { to: 6500, a: 0.3 }); [0, 2, 4, 5, 7, 5, 7, 9].forEach((n, i) => { a.bell(YO[n], 0.2, i * 0.1, 1.2); a.tone(YO[n] / 2, 0.2, 'triangle', 0.16, { at: i * 0.1 }); }); for (const n of [5, 7, 9]) a.bell(YO[n], 0.15, 0.95, 2); }, giggle: (a) => { [0, 2, 1, 3].forEach((n, i) => a.tone(620 + n * 90 + Math.random() * 60, 0.07, 'triangle', 0.17, { at: i * 0.075, to: 820 + n * 110 })); },
    click: (a) => { a.tone(620, 0.05, 'triangle', 0.24, { to: 420 }); a.noise(0.02, 0.09, 2200, 2); }, move: (a) => a.tone(520, 0.04, 'sine', 0.13, { to: 600 }), card: (a) => { a.noise(0.09, 0.17, 2400, 1, { to: 900 }); a.bell(YO[5], 0.15, 0.03, 0.6); a.bell(YO[7], 0.15, 0.1, 0.8); }, deny: (a) => { a.tone(200, 0.08, 'triangle', 0.2); a.tone(160, 0.12, 'triangle', 0.2, { at: 0.08 }); }, buy: (a) => { for (let i = 0; i < 4; i++) a.tone(1100 + i * 130, 0.09, 'square', 0.04, { at: i * 0.05 }); a.bell(YO[7], 0.17, 0.18, 1); }, trophy: (a) => { [2, 5, 7, 9].forEach((n, i) => a.bell(YO[n], 0.2, i * 0.11, 1.3)); a.tone(YO[2] / 2, 0.5, 'triangle', 0.2, { at: 0.33 }); }, win: (a) => { [0, 2, 4, 5, 4, 5, 7, 9].forEach((n, i) => { a.bell(YO[n], 0.24, i * 0.15, 1.4); a.tone(YO[n] / 2, 0.3, 'triangle', 0.15, { at: i * 0.15 }); }); }, lose: (a) => [5, 4, 2, 0].forEach((n, i) => a.tone(YO[n] / 2, 0.6, 'triangle', 0.24, { at: i * 0.26 })),
  };
  FB.sfxNames = Object.keys(SFX);
})();
