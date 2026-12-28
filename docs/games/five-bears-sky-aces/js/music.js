/* music.js - procedural sky-arcade band: bright lead, plucked arpeggio, bouncing bass, light kit.
   Each world has its own key, tempo, chords and groove; phrases are recomposed every 16 bars. */
(function () {
  'use strict';
  const FB = window.FB, hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const MAJ = [0, 2, 4, 5, 7, 9, 11], MIX = [0, 2, 4, 5, 7, 9, 10], LYD = [0, 2, 4, 6, 7, 9, 11], DOR = [0, 2, 3, 5, 7, 9, 10], MIN = [0, 2, 3, 5, 7, 8, 10];
  const M = {
    title:   { bpm: 112, root: 60, sc: MAJ, ch: [[0, 4, 5, 3], [3, 4, 0, 5]], lead: 'triangle', arp: 0.7, drum: 0.6, sw: 0.14 },
    hangar:  { bpm: 100, root: 65, sc: MAJ, ch: [[0, 5, 3, 4], [3, 2, 1, 4]], lead: 'triangle', arp: 0.6, drum: 0.45, sw: 0.18 },
    w1:      { bpm: 138, root: 62, sc: MAJ, ch: [[0, 4, 5, 3], [3, 0, 1, 4]], lead: 'square', arp: 0.8, drum: 1, sw: 0 },
    w2:      { bpm: 132, root: 57, sc: DOR, ch: [[0, 3, 0, 6], [2, 6, 3, 4]], lead: 'square', arp: 0.9, drum: 1, sw: 0.1 },
    w3:      { bpm: 126, root: 65, sc: LYD, ch: [[0, 1, 0, 4], [5, 1, 3, 4]], lead: 'triangle', arp: 1, drum: 0.8, sw: 0.2 },
    w4:      { bpm: 146, root: 59, sc: MIN, ch: [[0, 5, 6, 4], [3, 6, 2, 4]], lead: 'square', arp: 0.9, drum: 1.15, sw: 0 },
    w5:      { bpm: 142, root: 61, sc: MIN, ch: [[0, 5, 2, 6], [3, 5, 0, 6]], lead: 'sawtooth', arp: 1, drum: 1.1, sw: 0 },
    w6:      { bpm: 150, root: 62, sc: MAJ, ch: [[0, 4, 5, 2], [3, 0, 3, 4]], lead: 'square', arp: 1, drum: 1.15, sw: 0 },
    boss:    { bpm: 158, root: 57, sc: MIN, ch: [[0, 0, 5, 6], [3, 3, 5, 4]], lead: 'sawtooth', arp: 1, drum: 1.3, sw: 0 },
    win:     { bpm: 128, root: 67, sc: MIX, ch: [[0, 3, 0, 4], [3, 4, 0, 0]], lead: 'triangle', arp: 0.8, drum: 0.8, sw: 0.1 },
  };
  FB.MUSIC_MOODS = Object.keys(M);
  FB.Music = class {
    constructor(audio) { this.a = audio; this.mood = null; this.next = 0; this.step = 0; this.notes = 0; this.rng = FB.makeRng((Math.random() * 1e9) | 0); }
    setMood(m) { if (m === this.mood || !M[m]) return; this.mood = m; this.step = 0; this.compose(); if (this.a.ctx) this.next = Math.max(this.next, this.a.ctx.currentTime + 0.1); }
    /** Motif-based melody: one-bar rhythm cell, repeated and answered. */
    compose() {
      const r = this.rng, cells = [[0, 3, 6, 8, 12], [0, 2, 4, 6, 10, 12], [0, 6, 8, 11, 14], [0, 4, 6, 8, 10, 12, 14], [0, 3, 6, 10, 12]], pick = (a) => a[(r() * a.length) | 0], bar = (cell) => { let d = [0, 2, 4][(r() * 3) | 0]; const n = {}; for (const s of cell) { n[s] = d; d += [-2, -1, -1, 1, 1, 2][(r() * 6) | 0]; d = Math.max(-1, Math.min(8, d)); } return n; };
      const a = bar(pick(cells)), b = bar(pick(cells)), c = bar(pick(cells)), d = bar(pick(cells)), end = { 0: 4, 4: 2, 8: 0 }; this.mel = [[a, b, a, end], [c, d, c, b]];
    }
    deg(d, oct) { const s = M[this.mood], n = s.sc.length; return hz(s.root + 12 * (oct + Math.floor(d / n)) + s.sc[((d % n) + n) % n]); }
    tick() {
      const a = this.a, x = a.ctx; if (!x || x.state !== 'running' || !a.enabled || !this.mood || a.vol.bgm <= 0.001) return;
      if (!this.bus) { const dl = x.createDelay(1), f = x.createGain(), w = x.createGain(); dl.delayTime.value = 0.28; f.gain.value = 0.28; w.gain.value = 0.24; this.bus = x.createGain(); this.bus.connect(a.music); this.bus.connect(dl); dl.connect(f); f.connect(dl); dl.connect(w); w.connect(a.music); }
      if (this.next < x.currentTime) this.next = x.currentTime + 0.05; const q = 60 / M[this.mood].bpm / 4; while (this.next < x.currentTime + 0.25) { this.play(this.step, this.next, q); this.step++; this.next += q; if (this.step % 256 === 0) this.compose(); }
    }
    play(st, t, q) {
      const S = M[this.mood], bar = (st >> 4) % 16, b = st % 16, sec = bar >= 8 && bar < 12 ? 1 : 0, ch = S.ch[sec][bar % 4], sw = b % 2 ? q * S.sw : 0; t += sw;
      if (bar >= 2 || st >= 256) { const m = this.mel[sec][bar % 4], n = m[b]; if (n != null) this.voice(this.deg(ch + n, 1), t, q * 3.2, S.lead, S.lead === 'triangle' ? 0.13 : 0.05, 2600); }
      const ar = [0, 2, 4, 7, 4, 2, 4, 2]; if (b % 2 === 0 && S.arp > 0.5) this.voice(this.deg(ch + ar[(b / 2) % 8], 1), t, q * 1.5, 'triangle', 0.05 * S.arp, 4000, true);
      const bs = { 0: 0, 3: 0, 6: 4, 8: 0, 11: 4, 14: 2 }[b]; if (bs != null) this.voice(this.deg(ch + bs, -1), t, q * 2.4, 'triangle', 0.2, 900);
      if (b === 0) for (const k of [0, 2, 4]) this.voice(this.deg(ch + k, 0), t, q * 14, 'sine', 0.032, 1800);
      const d = S.drum; if (b === 0 || b === 8 || (d > 1 && b === 10)) this.kick(t, 0.34 * d); if (b === 4 || b === 12) this.snare(t, 0.11 * d); if (b % 4 === 2 || (d > 0.9 && b % 2 === 0)) this.hat(t, (b % 4 === 2 ? 0.045 : 0.022) * d); if (bar % 8 === 7 && b > 11) this.snare(t, 0.07 * d); this.notes++;
    }
    voice(f, t, d, type, v, cut, pluck) { const x = this.a.ctx, o = x.createOscillator(), g = x.createGain(), l = x.createBiquadFilter(); o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.setValueAtTime(cut, t); if (pluck) l.frequency.exponentialRampToValueAtTime(600, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(l); l.connect(g); g.connect(this.bus); o.start(t); o.stop(t + d + 0.02); }
    kick(t, v) { const x = this.a.ctx, o = x.createOscillator(), g = x.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.11); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17); o.connect(g); g.connect(this.a.music); o.start(t); o.stop(t + 0.19); }
    nz(t, d, v, f, type) { const x = this.a.ctx, n = x.createBufferSource(), b = x.createBiquadFilter(), g = x.createGain(); n.buffer = this.a.noiseBuf; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); n.connect(b); b.connect(g); g.connect(this.a.music); n.start(t, Math.random() * 0.5); n.stop(t + d + 0.02); }
    snare(t, v) { this.nz(t, 0.11, v, 1900, 'bandpass'); } hat(t, v) { this.nz(t, 0.035, v, 7500, 'highpass'); }
  };
})();
