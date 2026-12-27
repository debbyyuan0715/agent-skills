/* Five Bears Tacti-Paws - procedural audio: plucked koto, wooden taps, water. */
(function (root) {
  'use strict';
  var ctx = null, master, musicBus, sfxBus, wet, noiseBuf, plucks = {}, timer = null, nextT = 0, step = 0;
  var userOn = true, hostOn = true, paused = false, chapter = 1, unlocked = false, bar = 0;
  var vol = { master: 1, bgm: 0.8, sfx: 0.9 }, _ = -1;
  // One song per chapter: own key, scale, tempo, lead voice and percussion.
  // Phrases are 16 steps of scale degrees; chords are [bass, answer] degrees per bar.
  var SONGS = [null, {
    // Courtyard: open koto, wooden clappers far away.
    root: 50, scale: [0, 2, 5, 7, 9], len: 0.235, lead: 'koto', pad: 0.042, cut: 620, chords: [[0, 2], [3, 0], [2, 4], [0, 3]],
    phrases: [[0, _, 2, _, 4, _, 3, _, 2, _, _, _, 1, _, _, _], [5, _, 4, _, 2, _, _, 3, 2, _, 0, _, _, _, _, _], [2, _, _, 3, 4, _, 6, _, 5, _, _, _, 4, _, 2, _], [7, _, 6, _, 4, _, 5, _, 4, _, 2, _, 1, _, 0, _], [_, _, 4, _, _, _, 2, _, 3, _, _, _, 0, _, _, _], [4, _, 5, 4, 2, _, _, _, 1, _, 2, _, 0, _, _, _]],
    beat: function (s, t) { if (s === 4 || s === 12) clack(t, 1150, 0.05, musicBus); if (s === 14 && bar % 2) clack(t, 900, 0.035, musicBus); }
  }, {
    // Bamboo garden: breathy flute over a slow koto ripple and water drips.
    root: 48, scale: [0, 2, 5, 7, 10], len: 0.27, lead: 'flute', pad: 0.036, cut: 520, chords: [[0, 3], [4, 1], [3, 0], [0, 2]],
    phrases: [[4, _, _, _, _, _, 5, _, 4, _, _, _, 2, _, _, _], [2, _, _, _, 4, _, _, _, 3, _, _, _, _, _, _, _], [7, _, _, _, _, 6, 5, _, 4, _, _, _, _, _, _, _], [_, _, _, _, 3, _, 4, _, 5, _, _, _, 3, _, 2, _], [0, _, _, _, 2, _, 3, _, 2, _, _, _, _, _, _, _]],
    beat: function (s, t) { var d = song.chords[bar % 4][0]; if (s % 4 === 2) pluck(deg(d + [2, 4, 5, 4][s >> 2]) , t, 0.13, musicBus); if (s === 10 && bar % 2) tone({ at: t, f: 1250, f2: 1900, d: 0.10, v: 0.05, wet: 0.9, bus: musicBus }); if (s === 0) clack(t, 520, 0.08, musicBus); }
  }, {
    // Maple pond: unhurried electric piano, brushes, walking bass.
    root: 45, scale: [0, 3, 5, 7, 10], len: 0.225, swing: 0.055, lead: 'keys', pad: 0.030, cut: 760, chords: [[0, 3], [2, 4], [3, 1], [4, 2]],
    phrases: [[4, _, _, 5, _, _, 4, _, 3, _, _, 2, _, _, _, _], [_, _, 2, _, 3, _, 4, _, _, 5, _, _, 4, _, _, _], [7, _, _, 6, _, _, 5, _, 4, _, 5, _, 3, _, _, _], [_, _, _, 4, _, 3, 2, _, 0, _, _, 1, 2, _, _, _], [5, _, 4, _, _, 3, _, _, 2, _, _, _, _, _, 3, 4]],
    beat: function (s, t) { if (s % 4 === 2) brush(t, 0.035); if (s === 4 || s === 12) brush(t, 0.070); if (s % 8 === 6) keys(deg(song.chords[bar % 4][0] + 7), t, 0.06, musicBus); if (s % 4 === 0) bassNote(deg(song.chords[bar % 4][s > 7 ? 1 : 0] + (s % 8 ? 2 : 0)) - 12, t, 0.13); }
  }, {
    // Ice pavilion: glass tones with long tails, almost no pulse.
    root: 53, scale: [0, 2, 4, 7, 11], len: 0.29, lead: 'glass', pad: 0.050, cut: 1000, chords: [[0, 2], [3, 1], [1, 3], [0, 4]],
    phrases: [[7, _, _, _, 5, _, _, _, 6, _, _, _, _, _, 4, _], [_, _, 4, _, _, _, 7, _, _, _, 8, _, _, _, _, _], [9, _, _, 8, _, _, 7, _, _, _, 5, _, _, _, _, _], [5, _, 6, _, 7, _, _, _, _, _, 4, _, _, _, 2, _], [_, _, _, _, 8, _, _, _, 6, _, _, _, 5, _, _, _]],
    beat: function (s, t) { if (s === 8) glass(deg(song.chords[bar % 4][1] + 12), t, 0.035, musicBus); if (s === 0 || s === 11) brush(t, 0.018); }
  }, {
    // Lantern hall: quick shamisen, taiko and a festive answer from the koto.
    root: 50, scale: [0, 2, 4, 7, 9], len: 0.168, lead: 'shami', pad: 0.034, cut: 700, chords: [[0, 3], [4, 2], [3, 4], [0, 0]],
    phrases: [[5, _, 5, 6, 7, _, 6, _, 5, _, 4, _, 5, _, _, _], [7, _, 8, 7, 6, _, 5, _, 6, _, _, 5, 4, _, _, _], [4, _, 5, _, 7, 7, _, 6, 5, _, 4, _, 2, _, 4, _], [9, _, 8, _, 7, _, 8, 7, 6, _, 7, _, 5, _, _, _], [2, _, 4, 5, _, 4, 5, _, 7, _, 6, 5, 4, _, 5, _]],
    beat: function (s, t) { var acc = [1, 0, 0, 0.45, 0, 0, 0.7, 0, 0.9, 0, 0, 0.4, 0.6, 0, 0.35, 0][s]; if (acc) taiko(t, 0.24 * acc, s ? 1.25 : 1); if (s % 4 === 2) clack(t, 1500, 0.045, musicBus); if (s % 8 === 4) pluck(deg(song.chords[bar % 4][0] + 7), t, 0.16, musicBus); }
  }], song = SONGS[1];
  // Bonus tea house: the hall's melodies on a bright koto, over the courtyard's calm.
  SONGS[6] = Object.assign({}, SONGS[1], { root: 55, len: 0.20, phrases: SONGS[5].phrases, chords: SONGS[5].chords });

  function on() { return userOn && hostOn && !paused; }
  function ready() { return ctx && ctx.state === 'running' && on(); }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function deg(d) { return song.root + 12 + song.scale[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5); }
  function level() { return on() ? 0.9 * Math.pow(vol.master, 1.5) : 0; }
  function busLevel(k) { return k === 'bgm' ? 0.42 * Math.pow(vol.bgm, 1.5) : 0.73 * Math.pow(vol.sfx, 1.5); }

  function init() {
    if (ctx) return;
    var AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    master = ctx.createGain(); master.gain.value = level();
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; master.connect(comp); comp.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = busLevel('bgm'); musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = busLevel('sfx'); sfxBus.connect(master);
    var n = ctx.sampleRate, i, c; noiseBuf = ctx.createBuffer(1, n, n); c = noiseBuf.getChannelData(0); for (i = 0; i < n; i++) c[i] = Math.random() * 2 - 1;
    // A small wooden room.
    var len = Math.floor(n * 1.7), ir = ctx.createBuffer(2, len, n);
    for (var ch = 0; ch < 2; ch++) { c = ir.getChannelData(ch); var lp = 0; for (i = 0; i < len; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.35; c[i] = lp * Math.pow(1 - i / len, 3.2); } }
    var cv = ctx.createConvolver(); cv.buffer = ir; wet = ctx.createGain(); wet.gain.value = 0.5; wet.connect(cv); cv.connect(master);
  }
  // Karplus-Strong string, rendered once per pitch.
  function pluckBuf(m, hard) {
    var key = m + (hard ? 'h' : ''); if (plucks[key]) return plucks[key];
    var sr = ctx.sampleRate, f = hz(m), N = Math.max(2, Math.floor(sr / f - 0.5)), frac = sr / f - 0.5 - N, len = Math.floor(sr * 2.4), b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0), ring = new Float32Array(N + 1), i, lp = 0;
    for (i = 0; i <= N; i++) { lp += ((Math.random() * 2 - 1) - lp) * (hard ? 0.95 : 0.55); ring[i] = lp; }
    var damp = Math.pow(0.001, 1 / (f * (hard ? 1.1 : 2.6))), p = 0, prev = 0, L = N + 1;
    for (i = 0; i < len; i++) { var a = ring[p], nx = ring[(p + 1) % L], y = a + (nx - a) * (1 - frac); var v = (y + prev) * 0.5 * damp; prev = y; ring[p] = v; p = (p + 1) % L; d[i] = y * Math.min(1, i / 30) * Math.min(1, (len - i) / 4000); }
    var mx = 0; for (i = 0; i < len; i++) mx = Math.max(mx, Math.abs(d[i])); for (i = 0; i < len; i++) d[i] /= mx || 1;
    return (plucks[key] = b);
  }
  function pluck(m, t, vol, bus, bend, hard) {
    var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = pluckBuf(m, hard); g.gain.value = vol;
    if (bend) { s.playbackRate.setValueAtTime(1.045, t); s.playbackRate.exponentialRampToValueAtTime(1, t + 0.09); }
    s.connect(g); g.connect(bus); var w = ctx.createGain(); w.gain.value = bus === musicBus ? 0.30 : 0.42; g.connect(w); w.connect(wet); s.start(t);
  }
  function tone(o) {
    var t = o.at || (o.t || 0) + ctx.currentTime, k = ctx.createOscillator(), g = ctx.createGain(); k.type = o.type || 'sine';
    k.frequency.setValueAtTime(o.f, t); if (o.f2) k.frequency.exponentialRampToValueAtTime(o.f2, t + (o.ft || o.d));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v, t + (o.a || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    k.connect(g); g.connect(o.bus || sfxBus); if (o.wet) { var w = ctx.createGain(); w.gain.value = o.wet; g.connect(w); w.connect(wet); }
    k.start(t); k.stop(t + o.d + 0.03);
  }
  function hiss(o) {
    var t = o.at || (o.t || 0) + ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true;
    f.type = o.type || 'bandpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.f, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v, t + (o.a || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(f); f.connect(g); g.connect(o.bus || sfxBus); s.start(t, Math.random() * 0.5); s.stop(t + o.d + 0.03);
  }
  /* voices */
  function clack(t, f, v, bus) { // hardwood: two tight resonances and a short body
    hiss({ at: t, bus: bus, f: f, d: 0.045, v: v * 1.8, q: 9, a: 0.002 }); hiss({ at: t, bus: bus, f: f * 2.35, d: 0.025, v: v * 0.9, q: 7, a: 0.002 }); tone({ at: t, bus: bus, f: f * 0.62, f2: f * 0.5, d: 0.06, v: v * 0.9, a: 0.002 });
  }
  function brush(t, v) { hiss({ at: t, bus: musicBus, type: 'highpass', f: 5200, d: 0.11, v: v, q: 0.6, a: 0.02 }); }
  function taiko(t, v, k) { tone({ at: t, bus: musicBus, f: 128 * k, f2: 58 * k, d: 0.34, ft: 0.12, v: v * 1.7, a: 0.003, wet: 0.25 }); hiss({ at: t, bus: musicBus, f: 340 * k, d: 0.05, v: v * 0.6, q: 1.2, a: 0.002 }); }
  function bassNote(m, t, v) { tone({ at: t, bus: musicBus, f: hz(m), d: 0.42, v: v * 1.6, a: 0.015 }); tone({ at: t, bus: musicBus, f: hz(m) * 2, d: 0.22, v: v * 0.4, a: 0.01 }); }
  function keys(m, t, v, bus) { tone({ at: t, bus: bus, f: hz(m), d: 1.3, v: v, a: 0.008, wet: 0.3 }); tone({ at: t, bus: bus, f: hz(m) * 2, d: 0.7, v: v * 0.30, a: 0.006 }); tone({ at: t, bus: bus, f: hz(m) * 7, d: 0.10, v: v * 0.10, a: 0.003 }); }
  function glass(m, t, v, bus) { tone({ at: t, bus: bus, f: hz(m), d: 2.1, v: v, a: 0.012, wet: 0.7 }); tone({ at: t, bus: bus, f: hz(m) * 2.76, d: 0.8, v: v * 0.22, a: 0.006, wet: 0.6 }); tone({ at: t, bus: bus, f: hz(m) * 1.003, d: 1.8, v: v * 0.5, a: 0.03, wet: 0.5 }); }
  function flute(m, t, len, v) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain(), g2 = ctx.createGain(), w = ctx.createGain(), f = hz(m);
    o.frequency.setValueAtTime(f * 0.97, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.09); o2.type = 'triangle'; o2.frequency.value = f * 2; g2.gain.value = 0.10; lfo.frequency.value = 4.8; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.007, t + Math.min(0.6, len)); lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.10); g.gain.linearRampToValueAtTime(v * 0.75, t + len * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + len);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(musicBus); w.gain.value = 0.6; g.connect(w); w.connect(wet); [o, o2, lfo].forEach(function (k) { k.start(t); k.stop(t + len + 0.05); });
    hiss({ at: t, bus: musicBus, f: f * 2.1, d: Math.min(len, 0.5), v: v * 0.16, q: 2.5, a: 0.04 });
  }
  function lead(n, t, s) {
    var m = deg(n + 5), v = 0.36 + Math.random() * 0.12, held = 1; while (s + held < 16 && phrase[s + held] < 0) held++;
    if (song.lead === 'flute') flute(m, t, Math.min(held * song.len * 0.95, 2.0), 0.15);
    else if (song.lead === 'keys') keys(m, t, 0.17, musicBus);
    else if (song.lead === 'glass') glass(m, t, 0.12, musicBus);
    else if (song.lead === 'shami') pluck(m, t, v * 0.95, musicBus, s % 8 === 4, true);
    else pluck(m, t, v, musicBus, s % 8 === 4 && Math.random() < 0.4);
  }
  function pad(d, t, len) {
    [0, 2, 4].forEach(function (k, i) {
      [-4, 4].forEach(function (det) {
        var o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = hz(deg(d + k) - (i ? 0 : 12)); o.detune.value = det; f.type = 'lowpass'; f.frequency.value = song.cut;
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(song.pad, t + len * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + len * 1.15);
        o.connect(f); f.connect(g); g.connect(musicBus); o.start(t); o.stop(t + len * 1.2);
      });
    });
  }
  var phrase = song.phrases[0];
  function tick() {
    if (!ready()) return;
    if (nextT < ctx.currentTime - 0.3) nextT = ctx.currentTime + 0.08;
    while (nextT < ctx.currentTime + 0.35) {
      var len = song.len, s = step % 16, t = nextT + (s % 2 ? song.swing || 0 : 0), ch = song.chords[bar % 4], sparse = song.lead === 'flute' || song.lead === 'glass';
      if (s === 0) { var N = song.phrases.length; phrase = song.phrases[(bar * 3 + (bar >> 2) * 2) % N]; pad(ch[0], t, len * 16); if (song.lead !== 'keys') pluck(deg(ch[0]) - 12, t, sparse ? 0.26 : 0.42, musicBus); }
      if (s === 8 && song.lead !== 'keys') pluck(deg(ch[1]) - 12, t, sparse ? 0.18 : 0.32, musicBus);
      // Every eighth bar the melody steps back and lets the room breathe.
      var n = phrase[s], rest = bar % 8 === 7;
      if (n >= 0 && !(rest && s > 7)) { lead(n, t + Math.random() * 0.012, s); if (song.lead === 'koto' && s === 0 && bar % 2) pluck(deg(n + 7), t + 0.03, 0.16, musicBus); }
      song.beat(s, t);
      nextT += len; if (++step % 16 === 0) bar++;
    }
  }
  function sync() {
    if (!ctx) return;
    master.gain.setTargetAtTime(level(), ctx.currentTime, 0.03);
    if (paused) { if (ctx.state === 'running') ctx.suspend().catch(function () {}); }
    else if (unlocked && ctx.state === 'suspended') ctx.resume().catch(function () {});
  }

  // Little voices for the secret emotes, all in the current song's key.
  var EMOTE = {
    wave: function (T) { [0, 0.16, 0.32].forEach(function (q, i) { tone({ t: q, f: 190 + i * 26, f2: 250 + i * 34, d: 0.15, v: 0.24, type: 'triangle' }); }); pluck(deg(5), T + 0.48, 0.42, sfxBus); pluck(deg(7), T + 0.58, 0.42, sfxBus); },
    bow: function (T) { for (var i = 0; i < 3; i++) { tone({ t: i * 0.30, f: 330 + i * 60, f2: 760 + i * 90, d: 0.17, v: 0.15 }); pluck(deg(7 + i * 2), T + i * 0.30 + 0.05, 0.34, sfxBus); } },
    blush: function (T) { [9, 11, 12].forEach(function (d, i) { glass(deg(d), T + i * 0.20, 0.08, sfxBus); }); tone({ t: 0.10, f: 880, f2: 1180, d: 0.16, v: 0.06 }); tone({ t: 0.36, f: 990, f2: 1320, d: 0.18, v: 0.06 }); },
    dance: function (T) { [5, 7, 8, 7, 9, 10].forEach(function (d, i) { pluck(deg(d), T + i * 0.14, 0.38, sfxBus, i === 4, true); if (i % 2 === 0) clack(T + i * 0.14, 1300, 0.07, sfxBus); }); },
    munch: function (T) { [0.30, 0.52, 0.76, 0.98].forEach(function (q, i) { hiss({ t: q, f: 1500 - i * 120, d: 0.07, v: 0.30, q: 1.2, a: 0.003 }); hiss({ t: q + 0.05, f: 2600, d: 0.04, v: 0.14, q: 1.5, a: 0.003 }); clack(T + q, 560, 0.08, sfxBus); }); tone({ t: 1.18, f: 420, f2: 620, d: 0.22, v: 0.12, type: 'triangle' }); },
    love: function (T) { [7, 9, 12].forEach(function (d, i) { pluck(deg(d), T + i * 0.13, 0.36, sfxBus); }); tone({ t: 0.05, f: 520, f2: 820, d: 0.14, v: 0.10 }); tone({ t: 0.36, f: 600, f2: 940, d: 0.16, v: 0.10 }); }
  };
  var MARCH = [[5, 5, 7, 5], [9, 7, 5, 7], [10, 10, 9, 7], [9, 7, 10, 12], [10, 9, 7, 9], [7, 9, 10, 12]];

  var SFX = {
    emote: function (o) { EMOTE[o.n](ctx.currentTime + 0.01); },
    // One bar of the parade: melody, a bass foot and two light drums. fast squeezes it.
    parade: function (o) {
      var T = ctx.currentTime + 0.03, L = 0.2 / (o.k || 1);
      MARCH[o.bar % 6].forEach(function (d, i) {
        var t = T + i * L; pluck(deg(d), t, 0.46, sfxBus); if (i % 2 === 0) pluck(deg(d + 2), t, 0.22, sfxBus);
        tone({ at: t, f: i % 2 ? 190 : 120, f2: i % 2 ? 120 : 62, d: 0.13, v: i % 2 ? 0.10 : 0.26 }); if (i % 2) clack(t, 1250, 0.08, sfxBus);
      });
    },
    cheer: function () { [5, 7, 9, 12].forEach(function (d, i) { pluck(deg(d), ctx.currentTime + i * 0.05, 0.42, sfxBus); glass(deg(d), ctx.currentTime + 0.20, 0.08, sfxBus); }); hiss({ f: 2400, f2: 5200, d: 0.5, v: 0.08, q: 0.7, a: 0.12 }); },
    press: function () { clack(ctx.currentTime, 760, 0.2, sfxBus); tone({ t: 0.04, f: 420, f2: 640, d: 0.16, v: 0.13, wet: 0.4 }); },
    turn: function () { for (var i = 0; i < 3; i++) clack(ctx.currentTime + i * 0.075, 520 + i * 90, 0.13, sfxBus); hiss({ f: 380, f2: 620, d: 0.28, v: 0.10, q: 2, a: 0.05 }); },
    zoom: function (o) { var u = o && o.up; tone({ f: u ? 360 : 520, f2: u ? 520 : 360, d: 0.09, v: 0.12, type: 'triangle' }); clack(ctx.currentTime, u ? 980 : 760, 0.07, sfxBus); },
    locked: function () { clack(ctx.currentTime, 300, 0.2, sfxBus); clack(ctx.currentTime + 0.09, 260, 0.2, sfxBus); },
    trophy: function () { [5, 7, 9, 12].forEach(function (d, i) { glass(deg(d), ctx.currentTime + i * 0.10, 0.17, sfxBus); pluck(deg(d), ctx.currentTime + i * 0.10, 0.34, sfxBus); }); },
    crown: function () { [7, 9, 11, 14].forEach(function (d, i) { glass(deg(d), ctx.currentTime + i * 0.07, 0.11, sfxBus); }); },
    click: function () { clack(ctx.currentTime, 880, 0.10, sfxBus); tone({ f: 620, f2: 420, d: 0.07, v: 0.22, type: 'triangle' }); hiss({ f: 2600, d: 0.025, v: 0.07 }); },
    select: function (o) { var i = o && o.i || 0; pluck(deg([0, 2, 4, 3, 1][i] + 5), ctx.currentTime, 0.55, sfxBus); tone({ f: 300, f2: 190, d: 0.06, v: 0.14 }); },
    hop: function (o) { var h = o && o.heavy, T = ctx.currentTime + 0.22; clack(T, h ? 330 : 620, h ? 0.24 : 0.15, sfxBus); tone({ f: h ? 150 : 250, f2: h ? 95 : 400, d: 0.10, v: 0.20 }); tone({ t: 0.22, f: h ? 125 : 210, f2: h ? 58 : 105, d: 0.12, v: h ? 0.42 : 0.26 }); hiss({ t: 0.22, f: h ? 420 : 900, d: 0.05, v: 0.10 }); },
    push: function () { hiss({ f: 330, f2: 210, d: 0.36, v: 0.5, q: 2.2, a: 0.05 }); hiss({ f: 1100, f2: 700, d: 0.30, v: 0.08, q: 3, a: 0.05 }); tone({ t: 0.33, f: 140, f2: 62, d: 0.14, v: 0.42 }); clack(ctx.currentTime + 0.05, 260, 0.14, sfxBus); clack(ctx.currentTime + 0.34, 380, 0.26, sfxBus); },
    bubble: function () { for (var i = 0; i < 4; i++) tone({ t: i * 0.055, f: 260 + i * 95, f2: 560 + i * 150, d: 0.13, v: 0.17 }); tone({ t: 0.26, f: 420, f2: 980, d: 0.18, v: 0.16, wet: 0.5 }); },
    splash: function () { hiss({ f: 900, f2: 420, d: 0.16, v: 0.11, q: 0.9 }); tone({ f: 340, f2: 520, d: 0.10, v: 0.10 }); },
    leap: function () { hiss({ f: 420, f2: 2100, d: 0.24, v: 0.26, q: 1.4, a: 0.08 }); hiss({ t: 0.22, f: 2000, f2: 500, d: 0.24, v: 0.18, q: 1.4, a: 0.05 }); tone({ t: 0.47, f: 200, f2: 88, d: 0.13, v: 0.32 }); },
    slide: function (o) { var d = Math.min(1.1, 0.2 + (o && o.n || 1) * 0.12); hiss({ f: 2600, f2: 4300, d: d, v: 0.12, q: 1.5, a: 0.06 }); tone({ f: 880, f2: 1500, d: d, v: 0.035, wet: 0.6 }); },
    thud: function () { tone({ f: 160, f2: 72, d: 0.11, v: 0.3 }); clack(ctx.currentTime, 430, 0.2, sfxBus); },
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
    setChapter: function (c) {
      if (c === chapter) return; chapter = c; song = SONGS[c] || SONGS[1]; step = 0; bar = 0; phrase = song.phrases[0];
      if (ctx) { var t = ctx.currentTime; nextT = t + 0.7; musicBus.gain.cancelScheduledValues(t); musicBus.gain.setTargetAtTime(0.0001, t, 0.12); musicBus.gain.setTargetAtTime(busLevel('bgm'), t + 0.6, 0.15); }
    },
    setVolume: function (k, v) { vol[k] = Math.max(0, Math.min(1, +v || 0)); if (!ctx) return; var t = ctx.currentTime, b = k === 'bgm' ? musicBus : sfxBus; if (k === 'master') sync(); else { b.gain.cancelScheduledValues(t); b.gain.setTargetAtTime(busLevel(k), t, 0.03); } },
    volumes: function () { return { master: vol.master, bgm: vol.bgm, sfx: vol.sfx }; }, song: function () { return chapter; }, isOn: function () { return userOn && hostOn; }, userOn: function () { return userOn; }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
