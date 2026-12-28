/* music.js - endless procedural night-festival BGM: shamisen and koto plucks, a kane bell, a breathy shakuhachi, soft bass and gentle taiko in pentatonic scales.
   A small composer writes an 8-bar A A' B A phrase per mood, then varies it, so nothing loops mechanically. */
(function () {
  'use strict';
  const FB = window.FB;
  const YO = [0, 2, 5, 7, 9], IN = [0, 1, 5, 7, 8]; // bright yo scale, darker in scale (semitones)
  const MOODS = {
    title:  { bpm: 80,  root: 60, scale: YO, dens: 0.5, flute: 0.8, drum: 0.3, bass: 0.7, sham: 0.45 },
    calm:   { bpm: 82,  root: 62, scale: YO, dens: 0.5,  flute: 0.55, drum: 0.35, bass: 0.8, sham: 0.4 },
    battle: { bpm: 108, root: 62, scale: YO, dens: 0.68, flute: 0.4, drum: 0.85, bass: 1, sham: 0.7, kane: 1 },
    boss:   { bpm: 122, root: 57, scale: IN, dens: 0.76, flute: 0.45, drum: 1.25, bass: 1.1, sham: 0.85 },
    finale: { bpm: 116, root: 67, scale: YO, dens: 0.75, flute: 0.8, drum: 0.75, bass: 1, sham: 0.6, kane: 1 },
  };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  FB.Music = class {
    constructor(audio) { this.a = audio; this.mood = null; this.next = 0; this.step = 0; this.notes = 0; this.rng = FB.makeRng((Math.random() * 1e9) | 0); }
    setMood(m) { if (m === this.mood) return; this.mood = m; this.step = 0; this.compose(); if (this.a.ctx) this.next = Math.max(this.next, this.a.ctx.currentTime + 0.12); }
    compose() {
      const M = MOODS[this.mood], r = this.rng;
      const motif = (dens) => { let d = 5 + ((r() * 4) | 0); const l = []; for (let i = 0; i < 32; i++) { const strong = i % 8 === 0, on = i % 2 === 0 ? r() < (strong ? 0.95 : dens) : r() < dens * 0.22; if (on) { d += ((r() * 5) | 0) - 2; if (d < 1) d = 3; if (d > 11) d = 8; } l.push(on ? d : null); } l[30] = null; l[31] = null; return l; };
      const A = motif(M.dens), B = motif(Math.min(0.9, M.dens * 1.15)), A2 = A.slice(); for (let i = 20; i < 30; i++) if (A2[i] != null && r() < 0.6) A2[i] += r() < 0.5 ? 1 : -1; A2[28] = 5;
      this.phrase = [A, A2, B, A]; const line = () => { const l = []; let d = 5 + ((r() * 3) | 0); for (let i = 0; i < 4; i++) { l.push(d); d = FB.clamp(d + ((r() * 5) | 0) - 2, 3, 9); } return l; }; this.flute = [line(), line()]; this.bassLine = [0, 3, r() < 0.5 ? 2 : 4, 0]; this.fluteOn = r() < M.flute;
    }
    pitch(d, oct) { const M = MOODS[this.mood], s = M.scale; return hz(M.root + 12 * (Math.floor(d / 5) + (oct || 0) - 1) + s[((d % 5) + 5) % 5]); }
    /** Call every frame; schedules a short way ahead of the audio clock. */
    tick() {
      const a = this.a, x = a.ctx; if (!x || x.state !== 'running' || !a.enabled || !this.mood || a.vol.bgm <= 0.001) return;
      if (!this.echo) { const d = x.createDelay(1), f = x.createGain(), w = x.createGain(), lp = x.createBiquadFilter(); d.delayTime.value = 0.34; f.gain.value = 0.3; w.gain.value = 0.3; lp.type = 'lowpass'; lp.frequency.value = 2200; this.echo = x.createGain(); this.echo.connect(a.music); this.echo.connect(d); d.connect(lp); lp.connect(f); f.connect(d); lp.connect(w); w.connect(a.music); }
      if (this.next < x.currentTime) this.next = x.currentTime + 0.06;
      const s16 = 60 / MOODS[this.mood].bpm / 4;
      while (this.next < x.currentTime + 0.28) { this.play(this.step, this.next, s16); this.step++; this.next += s16; if (this.step % 256 === 0) this.compose(); }
    }
    play(st, t, s16) {
      const M = MOODS[this.mood], half = (st / 32) | 0, sec = this.phrase[(half >> 1) % 4], i = st % 32, bar = (st / 16) | 0, b = st % 16, n = i < 32 ? sec[i] : null, sw = st % 2 ? s16 * 0.12 : 0;
      if (n != null) { if (this.rng() < M.sham) this.a.pluck(this.pitch(n), b % 8 === 0 ? 0.24 : 0.16, Math.max(0, t + sw - this.a.ctx.currentTime), this.echo); else this.koto(this.pitch(n), t + sw, b % 8 === 0 ? 0.2 : 0.13); if (b === 0 && this.rng() < 0.5) this.koto(this.pitch(n - 2), t + 0.035, 0.08); if (this.rng() < 0.08) this.koto(this.pitch(n + 1), t - 0.05 > 0 ? t : t, 0.05); }
      if (b === 0 || (b === 8 && M.bass > 0.75) || (b === 10 && M.bass > 0.95)) this.bass(this.pitch(this.bassLine[bar % 4] + (b === 10 ? 2 : 0), -1), t, 0.2 * M.bass);
      if (this.fluteOn && b === 0 && ((bar >> 2) & 1)) this.shaku(this.pitch(this.flute[(bar >> 3) & 1][bar % 4]), t, s16 * 14);
      if (M.drum) { const v = M.drum; if (b === 0 || (v > 0.6 && b === 8) || (v > 1 && (b === 6 || b === 14))) this.taiko(t, (b === 0 ? 0.34 : 0.2) * v); if (v > 0.5 && (b === 4 || b === 12)) this.clack(t, 0.05 * v, 1900); if (v > 0.5 && b % 4 === 2) this.clack(t, 0.028 * v, 5200); if (v <= 0.5 && b === 12) this.clack(t, 0.04, 1500); }
      if (M.kane && (b % 4 === 0 || b % 4 === 3)) this.kane(t, b % 4 ? 0.012 : 0.022); // chan-chiki of the festival bell
      this.notes++;
    }
    env(g, t, v, a, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); }
    koto(f, t, v) {
      const x = this.a.ctx, o = x.createOscillator(), o2 = x.createOscillator(), g = x.createGain(), g2 = x.createGain(), lp = x.createBiquadFilter(), d = Math.min(1.7, 420 / f + 0.6);
      o.type = 'triangle'; o2.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.012, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); o2.frequency.value = f * 2.002; g2.gain.value = 0.16;
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 9), t); lp.frequency.exponentialRampToValueAtTime(f * 1.6, t + d * 0.5); this.env(g, t, v, 0.004, d);
      o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(this.echo); o.start(t); o2.start(t); o.stop(t + d + 0.02); o2.stop(t + d + 0.02);
    }
    bass(f, t, v) { const x = this.a.ctx, o = x.createOscillator(), g = x.createGain(); o.type = 'triangle'; o.frequency.value = f; this.env(g, t, v, 0.012, 0.75); o.connect(g); g.connect(this.a.music); o.start(t); o.stop(t + 0.8); }
    shaku(f, t, d) {
      const x = this.a.ctx, o = x.createOscillator(), g = x.createGain(), l = x.createOscillator(), lg = x.createGain(), n = x.createBufferSource(), nb = x.createBiquadFilter(), ng = x.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f * 0.965, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.16); l.frequency.value = 5.1; lg.gain.setValueAtTime(0.01, t); lg.gain.linearRampToValueAtTime(f * 0.009, t + d * 0.6); l.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.075, t + 0.18); g.gain.setValueAtTime(0.075, t + d * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + d);
      n.buffer = this.a.noiseBuf; n.loop = true; nb.type = 'bandpass'; nb.frequency.value = f * 2; nb.Q.value = 5; ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(0.05, t + 0.07); ng.gain.linearRampToValueAtTime(0.012, t + 0.3); ng.gain.linearRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(this.echo); n.connect(nb); nb.connect(ng); ng.connect(this.echo); for (const q of [o, l, n]) { q.start(t); q.stop(t + d + 0.03); }
    }
    taiko(t, v) { const x = this.a.ctx, o = x.createOscillator(), g = x.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(128, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.16); this.env(g, t, v, 0.004, 0.36); o.connect(g); g.connect(this.a.music); o.start(t); o.stop(t + 0.4); }
    kane(t, v) { const x = this.a.ctx; for (const [f, k] of [[2480, 1], [3710, 0.5]]) { const o = x.createOscillator(), g = x.createGain(); o.type = 'sine'; o.frequency.value = f; this.env(g, t, v * k, 0.002, 0.22); o.connect(g); g.connect(this.a.music); o.start(t); o.stop(t + 0.25); } }
    clack(t, v, f) { const x = this.a.ctx, n = x.createBufferSource(), b = x.createBiquadFilter(), g = x.createGain(); n.buffer = this.a.noiseBuf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 4; this.env(g, t, v * 3, 0.002, 0.07); n.connect(b); b.connect(g); g.connect(this.a.music); n.start(t, Math.random() * 0.5); n.stop(t + 0.1); }
  };
})();
