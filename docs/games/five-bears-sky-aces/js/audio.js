/* audio.js - fully procedural Web Audio sound effects (no samples); music.js plays through the `music` bus. */
(function () {
  'use strict';
  const FB = window.FB;
  // G major pentatonic keeps every random combination of chimes consonant.
  const YO = [392, 440, 493.88, 587.33, 659.25, 783.99, 880, 987.77, 1174.66, 1318.5];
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
  const GAP = { shot: 0.07, hit: 0.08, crit: 0.1, kill: 0.05, boom: 0.09, star: 0.035, coin: 0.05, eshot: 0.14, graze: 0.05, zap: 0.12, cancel: 0.045, wallhit: 0.08, ding: 0.06, deny: 0.2, warn: 0.12, laser: 0.15, dive: 0.12, bossBoom: 0.1, firework: 0.1, nova: 0.3, splashdown: 0.12 };
  let gemN = 0, gemT = 0;
  const pop = (a, f, v) => a.tone(f, 0.05, 'sine', v, { to: f * 1.7 }), thud = (a, f, v) => a.tone(f, 0.07, 'triangle', v, { to: f * 0.5 }), swish = (a, f, v) => a.noise(0.06, v, f, 1.6, { to: f * 2, a: 0.01 });
  const GUN = { honey: (a) => thud(a, 520, 0.05), acorn: (a) => thud(a, 260, 0.13), bees: (a) => a.tone(230, 0.09, 'sawtooth', 0.03, { to: 330 }), comb: (a) => thud(a, 400, 0.08), syrup: (a) => a.tone(196, 0.1, 'triangle', 0.05), bubble: (a) => pop(a, 560 + Math.random() * 220, 0.05), ribbon: (a) => swish(a, 900, 0.09), sparkle: (a) => a.tone(1568, 0.09, 'sine', 0.045, { to: 2093 }), bigbub: (a) => pop(a, 240, 0.14), rainbow: (a) => { a.tone(659, 0.12, 'triangle', 0.06, { to: 988 }); }, mallow: (a) => thud(a, 330, 0.09), cloudlet: (a) => pop(a, 420, 0.05), pillow: (a) => a.tone(210, 0.12, 'sine', 0.13, { to: 380 }), moon: (a) => a.tone(880, 0.14, 'sine', 0.05, { to: 660 }), snow: (a) => a.tone(1318, 0.08, 'sine', 0.045, { to: 1760 }), shuriken: (a) => swish(a, 2600, 0.05), lance: (a) => swish(a, 1300, 0.12), brush: (a) => swish(a, 600, 0.17), shadow: (a) => swish(a, 2000, 0.05), inkwell: (a) => pop(a, 200, 0.14), carrot: (a) => a.noise(0.12, 0.1, 500, 0.8, { to: 1400 }), swarm: (a) => a.noise(0.2, 0.12, 700, 0.8, { to: 2200 }), drill: (a) => a.tone(150, 0.14, 'sawtooth', 0.05, { to: 260 }), gatling: (a) => thud(a, 620, 0.05), roll: (a) => a.tone(130, 0.2, 'sine', 0.2, { to: 90 }) };
  const arp = (a, ns, step, v, d, at) => ns.forEach((n, i) => a.bell(YO[n % 10] * (n > 9 ? 2 : 1), v, (at || 0) + i * step, d || 0.9));
  const SFX = {
    shot: (a, id) => GUN[id] && GUN[id](a),
    hit: (a) => a.noise(0.04, 0.07, 1500 + Math.random() * 600, 1.6), crit: (a) => { a.noise(0.06, 0.12, 2600, 1.4); a.tone(1046, 0.08, 'triangle', 0.08, { to: 523 }); },
    kill: (a) => { const f = 420 + Math.random() * 200; a.tone(f, 0.12, 'sine', 0.16, { to: f * 2.1, slide: 0.06 }); a.noise(0.09, 0.1, 1200, 0.8, { to: 400 }); }, bigkill: (a) => { a.tone(170, 0.4, 'sine', 0.5, { to: 44 }); a.noise(0.4, 0.3, 900, 0.5, { to: 120 }); arp(a, [3, 5, 7, 9], 0.06, 0.16); },
    boom: (a) => { a.tone(170, 0.18, 'sine', 0.2, { to: 56 }); a.noise(0.12, 0.12, 620, 0.6, { to: 160 }); }, bossBoom: (a) => { a.tone(150 + Math.random() * 60, 0.25, 'sine', 0.4, { to: 46 }); a.noise(0.2, 0.25, 900, 0.5, { to: 160 }); },
    star: (a) => { const t = a.ctx.currentTime; gemN = t - gemT < 0.6 ? Math.min(19, gemN + 1) : 0; gemT = t; const f = YO[gemN % 10] * (gemN > 9 ? 2 : 1); a.tone(f * 1.5, 0.09, 'sine', 0.09); a.tone(f * 3, 0.06, 'sine', 0.03, { at: 0.02 }); }, coin: (a) => { a.tone(1175, 0.05, 'square', 0.03); a.tone(1760, 0.12, 'square', 0.03, { at: 0.045 }); },
    graze: (a) => a.tone(2100 + Math.random() * 500, 0.045, 'triangle', 0.05, { to: 3100 }), cancel: (a) => pop(a, 700 + Math.random() * 500, 0.06), eshot: (a) => a.tone(640, 0.08, 'triangle', 0.05, { to: 330 }), wallhit: (a) => pop(a, 300, 0.05), zap: (a) => { a.noise(0.09, 0.07, 5200, 0.8, { to: 1500 }); },
    warn: (a) => { a.tone(880, 0.09, 'square', 0.035); a.tone(880, 0.09, 'square', 0.035, { at: 0.14 }); }, laser: (a) => { a.noise(0.3, 0.2, 3000, 0.6, { to: 500 }); a.tone(320, 0.3, 'sawtooth', 0.07, { to: 80 }); }, dive: (a) => a.tone(900, 0.3, 'triangle', 0.1, { to: 300 }), splashdown: (a) => a.noise(0.2, 0.15, 900, 0.8, { to: 2600, a: 0.02 }), firework: (a) => { a.noise(0.2, 0.17, 3600, 0.8, { to: 900 }); a.bell(YO[6 + ((Math.random() * 4) | 0)], 0.07, 0.02, 0.5); },
    hurt: (a) => { a.tone(392, 0.24, 'triangle', 0.4, { to: 147 }); a.noise(0.14, 0.26, 700, 0.8); }, shield: (a) => { a.tone(740, 0.3, 'triangle', 0.2, { to: 1480 }); a.noise(0.2, 0.12, 3000, 1); }, shieldUp: (a) => arp(a, [5, 8], 0.08, 0.12), heal: (a) => arp(a, [3, 5, 7], 0.07, 0.17, 0.8), revive: (a) => { arp(a, [0, 2, 4, 5, 7, 9, 12], 0.06, 0.2, 1.2); }, down: (a) => [5, 4, 2, 0].forEach((n, i) => a.tone(YO[n] / 2, 0.42, 'triangle', 0.26, { at: i * 0.17 })),
    combo: (a) => arp(a, [7, 9], 0.07, 0.15, 0.6), triple: (a) => arp(a, [5, 7, 9, 12], 0.05, 0.14, 0.7), full: (a) => { arp(a, [5, 7, 9], 0.1, 0.2, 1.3); }, bell: (a) => { for (let i = 0; i < 3; i++) a.bell(1318, 0.24, i * 0.28, 1.6); arp(a, [0, 3, 5, 7, 9, 12, 14], 0.07, 0.15, 1, 0.3); }, ding: (a) => a.bell(1568, 0.13, 0, 0.5), goldstar: (a) => { arp(a, [5, 7, 9, 12, 14, 16], 0.055, 0.15, 1.2); }, yawn: (a) => a.tone(330, 0.9, 'sine', 0.07, { to: 196, a: 0.25 }), wake: (a) => arp(a, [2, 5, 7, 9], 0.06, 0.18, 0.7), chime: (a, i) => a.bell(YO[[0, 2, 4, 5, 7][(i || 0) % 5] + 3], 0.2, 0, 1.4), choir: (a) => { [[0, 5], [0.3, 7], [0.6, 9], [0.9, 7], [1.2, 5], [1.5, 7], [1.8, 9], [2.1, 12], [2.7, 9], [3, 12], [3.3, 14], [3.6, 12]].forEach(([t, n]) => a.bell(YO[n % 10] * (n > 9 ? 2 : 1), 0.17, t, 1.5)); for (const t of [0, 1.2, 2.7, 3.6]) a.bell(YO[0] / 1, 0.09, t, 2); },
    crate: (a) => { a.noise(0.12, 0.14, 900, 0.9, { to: 3000 }); arp(a, [2, 4, 7, 9], 0.07, 0.2, 1); a.tone(196, 0.3, 'triangle', 0.22, { to: 392 }); }, switch: (a, i) => { a.tone(YO[(i || 0) + 2], 0.07, 'square', 0.05); a.tone(YO[(i || 0) + 4], 0.1, 'square', 0.05, { at: 0.06 }); }, offer: (a) => arp(a, [0, 2, 4, 5, 7], 0.07, 0.18, 1), card: (a) => { a.noise(0.09, 0.17, 2400, 1, { to: 900 }); arp(a, [5, 7, 10], 0.07, 0.17, 0.9); },
    rescue: (a, id) => { a.noise(0.7, 0.22, 400, 0.7, { to: 4200, a: 0.35 }); a.tone(196, 0.5, 'triangle', 0.24, { to: 784 }); arp(a, { pop: [0, 3, 5, 7], dot: [2, 4, 6, 8, 10], mochi: [5, 3, 5, 7], ink: [0, 4, 0, 7], bao: [0, 0, 3, 5] }[id] || [0, 3, 5], 0.09, 0.2, 1); }, dome: (a) => { a.tone(98, 0.7, 'sine', 0.6, { to: 49 }); arp(a, [0, 3, 5, 8], 0.03, 0.2, 1.6); }, pillow: (a) => { a.tone(300, 0.6, 'sine', 0.35, { to: 90 }); arp(a, [9, 7, 5, 4, 2], 0.14, 0.14, 1.6); }, slash: (a, big) => { a.noise(big ? 0.35 : 0.14, big ? 0.4 : 0.24, 1200, 1.2, { to: 6500, a: 0.02 }); if (big) a.tone(110, 0.5, 'sine', 0.6, { to: 40 }); }, confetti: (a) => { a.noise(0.14, 0.12, 2600, 0.7); a.tone(140, 0.2, 'sine', 0.3, { to: 50 }); }, nova: (a) => a.tone(520, 0.3, 'sine', 0.08, { to: 240 }),
    bossIn: (a) => { for (const t of [0, 0.32, 0.64]) { a.tone(392, 0.2, 'square', 0.07, { at: t }); a.tone(294, 0.2, 'square', 0.07, { at: t + 0.16 }); a.tone(98, 0.3, 'sine', 0.6, { to: 49, at: t }); } }, eliteIn: (a) => { a.tone(294, 0.18, 'square', 0.06); a.tone(392, 0.26, 'square', 0.06, { at: 0.16 }); a.tone(98, 0.3, 'sine', 0.5, { to: 49 }); }, phase: (a) => { a.tone(110, 0.6, 'sine', 0.6, { to: 40 }); a.noise(0.5, 0.26, 2000, 0.5, { to: 200 }); arp(a, [4, 6, 8], 0.05, 0.16); }, bossDying: (a) => a.tone(600, 1.5, 'triangle', 0.2, { to: 70 }), bossDown: (a) => { a.noise(0.9, 0.42, 1200, 0.4, { to: 70 }); a.tone(120, 0.9, 'sine', 0.7, { to: 30 }); arp(a, [0, 3, 5, 7, 9, 12, 14], 0.09, 0.22, 1.5, 0.15); }, clear: (a) => { arp(a, [0, 3, 5, 7, 5, 7, 9, 12], 0.13, 0.22, 1.3); [0, 3, 5].forEach((n, i) => a.tone(YO[n] / 2, 0.5, 'triangle', 0.14, { at: i * 0.26 })); }, world: (a) => arp(a, [0, 5, 7, 12], 0.1, 0.16, 1.4),
    click: (a) => { a.tone(660, 0.05, 'triangle', 0.2, { to: 440 }); }, move: (a) => a.tone(587, 0.035, 'sine', 0.1, { to: 659 }), deny: (a) => { a.tone(200, 0.07, 'triangle', 0.16); a.tone(160, 0.1, 'triangle', 0.16, { at: 0.07 }); }, buy: (a) => { a.tone(1175, 0.06, 'square', 0.04); a.tone(1760, 0.14, 'square', 0.04, { at: 0.05 }); arp(a, [5, 7, 9], 0.07, 0.16, 1, 0.1); }, trophy: (a) => arp(a, [2, 5, 7, 9], 0.11, 0.2, 1.3), cheer: (a, i) => { const f = [392, 659, 784, 523, 587][(i || 0) % 5]; a.tone(f, 0.12, 'triangle', 0.22, { to: f * 1.5 }); a.tone(f * 1.5, 0.16, 'triangle', 0.2, { at: 0.12, to: f * 1.9 }); }, flyby: (a) => { a.noise(1.8, 0.2, 300, 0.6, { to: 2400, a: 0.8 }); arp(a, [0, 2, 3, 5, 7, 9, 10, 12, 14], 0.12, 0.2, 1.4); }, arsenal: (a) => arp(a, [0, 3, 5, 7, 9, 10], 0.06, 0.18, 1.2),
  };
  FB.sfxNames = Object.keys(SFX);
})();
