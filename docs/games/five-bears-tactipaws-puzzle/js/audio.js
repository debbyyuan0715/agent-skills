/* Five Bears Tacti-Paws - procedural audio: plucked koto, wooden taps, water. */
(function (root) {
  'use strict';
  var ctx = null, master, musicBus, sfxBus, wet, noiseBuf, plucks = {}, timer = null, nextT = 0, step = 0;
  var userOn = true, hostOn = true, paused = false, chapter = 1, unlocked = false, bar = 0;
  // Yo-style pentatonic: open and calm, no nursery-rhyme bounce.
  var SCALE = [0, 2, 5, 7, 9], ROOTS = [0, 50, 48, 53, 45, 47];
  var PHRASES = [
    [0, -1, 2, -1, 4, -1, 3, -1, 2, -1, -1, -1, 1, -1, -1, -1], [5, -1, 4, -1, 2, -1, -1, 3, 2, -1, 0, -1, -1, -1, -1, -1],
    [2, -1, -1, 3, 4, -1, 6, -1, 5, -1, -1, -1, 4, -1, 2, -1], [7, -1, 6, -1, 4, -1, 5, -1, 4, -1, 2, -1, 1, -1, 0, -1],
    [-1, -1, 4, -1, -1, -1, 2, -1, 3, -1, -1, -1, 0, -1, -1, -1], [4, -1, 5, 4, 2, -1, -1, -1, 1, -1, 2, -1, 0, -1, -1, -1]
  ], BASS = [[0, 2], [3, 0], [2, 4], [0, 3]];

  function on() { return userOn && hostOn && !paused; }
  function ready() { return ctx && ctx.state === 'running' && on(); }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function deg(d) { return ROOTS[chapter] + 12 + SCALE[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5); }

  function init() {
    if (ctx) return;
    var AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    master = ctx.createGain(); master.gain.value = on() ? 0.9 : 0;
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; master.connect(comp); comp.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.30; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.62; sfxBus.connect(master);
    var n = ctx.sampleRate, i, c; noiseBuf = ctx.createBuffer(1, n, n); c = noiseBuf.getChannelData(0); for (i = 0; i < n; i++) c[i] = Math.random() * 2 - 1;
    // A small wooden room.
    var len = Math.floor(n * 1.7), ir = ctx.createBuffer(2, len, n);
    for (var ch = 0; ch < 2; ch++) { c = ir.getChannelData(ch); var lp = 0; for (i = 0; i < len; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.35; c[i] = lp * Math.pow(1 - i / len, 3.2); } }
    var cv = ctx.createConvolver(); cv.buffer = ir; wet = ctx.createGain(); wet.gain.value = 0.5; wet.connect(cv); cv.connect(master);
  }
  // Karplus-Strong string, rendered once per pitch.
  function pluckBuf(m) {
    if (plucks[m]) return plucks[m];
    var sr = ctx.sampleRate, f = hz(m), N = Math.max(2, Math.floor(sr / f - 0.5)), frac = sr / f - 0.5 - N, len = Math.floor(sr * 2.4), b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0), ring = new Float32Array(N + 1), i, lp = 0;
    for (i = 0; i <= N; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.55; ring[i] = lp; }
    var damp = Math.pow(0.001, 1 / (f * 2.6)), p = 0, prev = 0, L = N + 1;
    for (i = 0; i < len; i++) { var a = ring[p], nx = ring[(p + 1) % L], y = a + (nx - a) * (1 - frac); var v = (y + prev) * 0.5 * damp; prev = y; ring[p] = v; p = (p + 1) % L; d[i] = y * Math.min(1, i / 30) * Math.min(1, (len - i) / 4000); }
    var mx = 0; for (i = 0; i < len; i++) mx = Math.max(mx, Math.abs(d[i])); for (i = 0; i < len; i++) d[i] /= mx || 1;
    return (plucks[m] = b);
  }
  function pluck(m, t, vol, bus, bend) {
    var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = pluckBuf(m); g.gain.value = vol;
    if (bend) { s.playbackRate.setValueAtTime(1.045, t); s.playbackRate.exponentialRampToValueAtTime(1, t + 0.09); }
    s.connect(g); g.connect(bus); var w = ctx.createGain(); w.gain.value = bus === musicBus ? 0.30 : 0.42; g.connect(w); w.connect(wet); s.start(t);
  }
  function tone(o) {
    var t = (o.t || 0) + ctx.currentTime, k = ctx.createOscillator(), g = ctx.createGain(); k.type = o.type || 'sine';
    k.frequency.setValueAtTime(o.f, t); if (o.f2) k.frequency.exponentialRampToValueAtTime(o.f2, t + (o.ft || o.d));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v, t + (o.a || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    k.connect(g); g.connect(sfxBus); if (o.wet) { var w = ctx.createGain(); w.gain.value = o.wet; g.connect(w); w.connect(wet); }
    k.start(t); k.stop(t + o.d + 0.03);
  }
  function hiss(o) {
    var t = (o.t || 0) + ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true;
    f.type = o.type || 'bandpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.f, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v, t + (o.a || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t, Math.random() * 0.5); s.stop(t + o.d + 0.03);
  }
  function pad(d, t, len) {
    [0, 2, 4].forEach(function (k, i) {
      [-4, 4].forEach(function (det) {
        var o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = hz(deg(d + k) - (i ? 0 : 12)); o.detune.value = det; f.type = 'lowpass'; f.frequency.value = 620;
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.042, t + len * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + len * 1.15);
        o.connect(f); f.connect(g); g.connect(musicBus); o.start(t); o.stop(t + len * 1.2);
      });
    });
  }
  var phrase = PHRASES[0];
  function tick() {
    if (!ready()) return;
    if (nextT < ctx.currentTime - 0.3) nextT = ctx.currentTime + 0.08;
    while (nextT < ctx.currentTime + 0.35) {
      var len = 0.235, s = step % 16;
      if (s === 0) { phrase = PHRASES[(bar * 5 + (bar >> 2) * 3) % PHRASES.length]; var bs = BASS[bar % 4]; pad(bs[0], nextT, len * 16); pluck(deg(bs[0]) - 12, nextT, 0.42, musicBus); }
      if (s === 8) pluck(deg(BASS[bar % 4][1]) - 12, nextT, 0.32, musicBus);
      var n = phrase[s], rest = bar % 8 === 7;
      if (n >= 0 && !(rest && s > 7)) { var hum = Math.random() * 0.012; pluck(deg(n + 5), nextT + hum, 0.36 + Math.random() * 0.12, musicBus, s % 8 === 4 && Math.random() < 0.4); if (s === 0 && bar % 2) pluck(deg(n + 7), nextT + 0.03, 0.16, musicBus); }
      nextT += len; if (++step % 16 === 0) bar++;
    }
  }
  function sync() {
    if (!ctx) return;
    master.gain.setTargetAtTime(on() ? 0.9 : 0, ctx.currentTime, 0.03);
    if (paused) { if (ctx.state === 'running') ctx.suspend().catch(function () {}); }
    else if (unlocked && ctx.state === 'suspended') ctx.resume().catch(function () {});
  }

  var SFX = {
    click: function () { tone({ f: 620, f2: 420, d: 0.07, v: 0.22, type: 'triangle' }); hiss({ f: 2600, d: 0.025, v: 0.07 }); },
    select: function (o) { var i = o && o.i || 0; pluck(deg([0, 2, 4, 3, 1][i] + 5), ctx.currentTime, 0.55, sfxBus); tone({ f: 300, f2: 190, d: 0.06, v: 0.14 }); },
    hop: function (o) { var h = o && o.heavy; tone({ f: h ? 150 : 250, f2: h ? 95 : 400, d: 0.10, v: 0.20 }); tone({ t: 0.19, f: h ? 125 : 210, f2: h ? 58 : 105, d: 0.12, v: h ? 0.42 : 0.26 }); hiss({ t: 0.19, f: h ? 420 : 900, d: 0.05, v: 0.10 }); },
    push: function () { hiss({ f: 330, f2: 210, d: 0.36, v: 0.5, q: 2.2, a: 0.05 }); hiss({ f: 1100, f2: 700, d: 0.30, v: 0.08, q: 3, a: 0.05 }); tone({ t: 0.33, f: 140, f2: 62, d: 0.14, v: 0.42 }); },
    bubble: function () { for (var i = 0; i < 4; i++) tone({ t: i * 0.055, f: 260 + i * 95, f2: 560 + i * 150, d: 0.13, v: 0.17 }); tone({ t: 0.26, f: 420, f2: 980, d: 0.18, v: 0.16, wet: 0.5 }); },
    splash: function () { hiss({ f: 900, f2: 420, d: 0.16, v: 0.11, q: 0.9 }); tone({ f: 340, f2: 520, d: 0.10, v: 0.10 }); },
    leap: function () { hiss({ f: 420, f2: 2100, d: 0.24, v: 0.26, q: 1.4, a: 0.08 }); hiss({ t: 0.22, f: 2000, f2: 500, d: 0.24, v: 0.18, q: 1.4, a: 0.05 }); tone({ t: 0.47, f: 200, f2: 88, d: 0.13, v: 0.32 }); },
    slide: function (o) { var d = Math.min(1.1, 0.2 + (o && o.n || 1) * 0.12); hiss({ f: 2600, f2: 4300, d: d, v: 0.12, q: 1.5, a: 0.06 }); tone({ f: 880, f2: 1500, d: d, v: 0.035, wet: 0.6 }); },
    thud: function () { tone({ f: 160, f2: 72, d: 0.11, v: 0.3 }); },
    open: function () { hiss({ f: 260, f2: 420, d: 0.28, v: 0.26, q: 2.5, a: 0.05 }); pluck(deg(5), ctx.currentTime + 0.08, 0.40, sfxBus); pluck(deg(7), ctx.currentTime + 0.17, 0.40, sfxBus); },
    close: function () { hiss({ f: 420, f2: 230, d: 0.22, v: 0.24, q: 2.5, a: 0.04 }); tone({ t: 0.18, f: 170, f2: 75, d: 0.13, v: 0.34 }); },
    undo: function () { tone({ f: 520, f2: 300, d: 0.12, v: 0.16, type: 'triangle' }); hiss({ f: 1600, f2: 700, d: 0.13, v: 0.08 }); },
    illegal: function () { tone({ f: 185, f2: 150, d: 0.12, v: 0.24, type: 'triangle' }); tone({ t: 0.11, f: 150, f2: 118, d: 0.16, v: 0.24, type: 'triangle' }); },
    hint: function () { [4, 6, 9].forEach(function (d, i) { pluck(deg(d + 5), ctx.currentTime + i * 0.085, 0.42, sfxBus); }); },
    goal: function () { pluck(deg(7), ctx.currentTime, 0.45, sfxBus); pluck(deg(9), ctx.currentTime + 0.09, 0.5, sfxBus); },
    star: function (o) { var i = o && o.i || 0, m = deg(7 + i * 2) + 12; tone({ f: hz(m), d: 0.9, v: 0.17, wet: 0.7 }); tone({ f: hz(m) * 2.76, d: 0.4, v: 0.05, wet: 0.6 }); pluck(m, ctx.currentTime, 0.4, sfxBus); },
    win: function () { [0, 2, 4, 5, 7, 9, 10].forEach(function (d, i) { pluck(deg(d + 5), ctx.currentTime + i * 0.085, 0.5, sfxBus); }); [5, 7, 9].forEach(function (d) { pluck(deg(d), ctx.currentTime + 0.72, 0.45, sfxBus); }); tone({ t: 0.72, f: hz(deg(5) - 12), d: 0.9, v: 0.2, wet: 0.4 }); }
  };

  root.TactiAudio = {
    // Call from a user gesture.
    unlock: function () {
      init(); if (!ctx) return; unlocked = true; if (!paused && ctx.state === 'suspended') ctx.resume().catch(function () {});
      if (!timer) { nextT = ctx.currentTime + 0.15; timer = root.setInterval(tick, 90); }
    },
    play: function (n, o) { if (ready() && SFX[n]) try { SFX[n](o); } catch (e) { /* audio is never worth a crash */ } },
    setUser: function (v) { userOn = !!v; sync(); }, setHost: function (v) { hostOn = !!v; sync(); }, setPaused: function (v) { paused = !!v; sync(); },
    setChapter: function (c) { chapter = c; }, isOn: function () { return userOn && hostOn; }, userOn: function () { return userOn; }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
