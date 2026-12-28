/* music.js - cheerful procedural BGM: swung kitchen-jazz groove (upright bass, muted guitar chords, plucked melody, brushes).
   Each mood has its own key, tempo and chord loop; melodies are composed as A A' B A phrases, then varied. */
(function (g) {
  'use strict';
  const BB = g.BB, A = BB.Audio;
  const MA = [0, 2, 4, 5, 7, 9, 11], MI = [0, 2, 3, 5, 7, 8, 10];
  const MOOD = {
    title:   { bpm: 104, key: 60, sc: MA, ch: [0, 5, 3, 4], lead: 'pluck', drum: 0.6, swing: 0.16 },
    morning: { bpm: 112, key: 62, sc: MA, ch: [0, 3, 1, 4, 0, 5, 3, 4], lead: 'whistle', drum: 0.8, swing: 0.18 },
    sakura:  { bpm: 118, key: 65, sc: MA, ch: [3, 4, 2, 5, 1, 4, 0, 0], lead: 'pluck', drum: 0.8, swing: 0.1 },
    maple:   { bpm: 122, key: 57, sc: MI, ch: [0, 5, 6, 0, 3, 5, 4, 0], lead: 'pluck', drum: 1, swing: 0.16 },
    snow:    { bpm: 108, key: 64, sc: MA, ch: [0, 4, 5, 3, 0, 2, 3, 4], lead: 'bell', drum: 0.7, swing: 0.14 },
    moon:    { bpm: 116, key: 62, sc: MI, ch: [0, 3, 6, 2, 5, 3, 4, 0], lead: 'whistle', drum: 0.9, swing: 0.12 },
    boss:    { bpm: 136, key: 57, sc: MI, ch: [0, 0, 5, 4, 0, 3, 5, 4], lead: 'pluck', drum: 1.2, swing: 0.04 },
    win:     { bpm: 124, key: 60, sc: MA, ch: [0, 3, 4, 0], lead: 'pluck', drum: 0.9, swing: 0.16 },
  };
  const M = (BB.Music = { mood: null, next: 0, step: 0, notes: 0, fever: false });
  BB.MOODS = Object.keys(MOOD);
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12); let r = BB.rng(4242), ph = null;
  const compose = () => { const mo = () => { let d = 7 + Math.floor(r() * 3); const l = []; for (let i = 0; i < 16; i++) { const on = i % 4 === 0 ? r() < 0.9 : i % 2 === 0 ? r() < 0.62 : r() < 0.26; if (on) { d += Math.floor(r() * 5) - 2; d = d < 4 ? 6 : d > 13 ? 10 : d; } l.push(on ? d : null); } return l; }; const a = mo(), b = mo(), a2 = a.map((x, i) => (x != null && i > 9 ? x + (r() < 0.5 ? 1 : -1) : x)); a2[14] = null; ph = [a, a2, b, a]; };
  M.set = (m) => { if (M.mood === m || !MOOD[m]) return; M.mood = m; M.step = 0; compose(); if (A.ctx) M.next = Math.max(M.next, A.ctx.currentTime + 0.1); };
  const deg = (Q, d, o) => hz(Q.key + 12 * (o + Math.floor(d / 7)) + Q.sc[((d % 7) + 7) % 7]);
  function pluck(f, t, v, d) { const x = A.ctx, s = x.createOscillator(), s2 = x.createOscillator(), q = x.createGain(), l = x.createBiquadFilter(); s.type = 'triangle'; s2.type = 'sawtooth'; s.frequency.value = f; s2.frequency.value = f * 1.003; l.type = 'lowpass'; l.frequency.setValueAtTime(Math.min(9000, f * 7), t); l.frequency.exponentialRampToValueAtTime(f * 1.6, t + 0.16); q.gain.setValueAtTime(0.0001, t); q.gain.exponentialRampToValueAtTime(v, t + 0.005); q.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(l); s2.connect(l); l.connect(q); q.connect(A.mus); s.start(t); s2.start(t); s.stop(t + d + 0.02); s2.stop(t + d + 0.02); }
  function lead(Q, f, t, d) { if (Q.lead === 'whistle') { A.tone(f, t, d * 1.5, 0.085, { at: 0.03, out: A.mus }); A.hiss(t, 0.05, 0.012, f * 2, { q: 6, out: A.mus }); } else if (Q.lead === 'bell') { A.tone(f, t, 0.7, 0.075, { out: A.mus }); A.tone(f * 3.01, t, 0.25, 0.022, { out: A.mus }); } else pluck(f, t, 0.085, 0.34); }
  /** Call each frame; schedules a little ahead. */
  M.tick = () => {
    const x = A.ctx; if (!x || x.state !== 'running' || !M.mood || BB.Save.data.set.bgm <= 0.001) return; if (M.next < x.currentTime) M.next = x.currentTime + 0.05; const Q = MOOD[M.mood], e = 60 / (Q.bpm * (M.fever ? 1.18 : 1)) / 2;
    while (M.next < x.currentTime + 0.25) { play(Q, M.step, M.next + (M.step % 2 ? e * Q.swing : 0), e); M.step++; M.next += e; M.notes++; if (M.step % 128 === 0) compose(); }
  };
  function play(Q, st, t, e) {
    const b = st % 8, bar = Math.floor(st / 8), c = Q.ch[bar % Q.ch.length], n = ph[Math.floor(st / 16) % 4][st % 16], rest = Math.floor(bar / 8) % 4 === 3 && bar % 2;
    if (b === 0 || b === 4 || (b === 7 && r() < 0.4)) A.tone(deg(Q, b === 4 ? c + 4 : b === 7 ? Q.ch[(bar + 1) % Q.ch.length] + 1 : c, -2), t, e * 1.7, 0.27, { w: 'triangle', out: A.mus });
    if (b === 2 || b === 5 || (b === 6 && M.fever)) for (const k of [0, 2, 4, 6]) pluck(deg(Q, c + k, 0) * (k === 6 ? 1 : 1), t + k * 0.004, 0.028, 0.16);
    if (n != null && !rest) { const near = [0, 2, 4, 7, 9, 11, 14].map((k) => c + k), d = b % 4 === 0 ? near.reduce((p, q) => (Math.abs(q - n) < Math.abs(p - n) ? q : p)) : n; lead(Q, deg(Q, d, 0), t, e); if (M.fever) lead(Q, deg(Q, d, 1), t, e); }
    const D = Q.drum * (M.fever ? 1.25 : 1); if (b % 2 === 0) A.hiss(t, 0.05, 0.035 * D, 8200, { ty: 'highpass', out: A.mus }); else if (r() < 0.6) A.hiss(t, 0.03, 0.018 * D, 9000, { ty: 'highpass', out: A.mus }); if (b === 2 || b === 6) A.hiss(t, 0.11, 0.07 * D, 2200, { q: 0.6, out: A.mus }); if (b === 0 || (b === 3 && bar % 2) || (M.fever && b === 4)) A.tone(118, t, 0.13, 0.26 * D, { to: 48, out: A.mus });
  }
})(typeof window !== 'undefined' ? window : globalThis);
