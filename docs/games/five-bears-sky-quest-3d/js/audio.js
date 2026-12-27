/* ============================================================================
 * Five Bears Sky Quest 3D — js/audio.js
 * Procedural Web Audio synthesizer (zero external audio files).
 *   - Look-ahead step sequencer: lead, counter-arp, pad chords, bass and drums
 *   - Distinct motif, tempo, scale and instrumentation per world:
 *       1 Blossom Terrace  G major pentatonic, koto-like plucks
 *       2 Storm Sea-Arches E minor, rolling 6/8 bass, rain bed
 *       3 Lava Crater      D dorian, bell lead over a slow pulse
 *       4 Magma Oni King   C minor, taiko drive; intensity rises per phase
 *   - Mix buses: master / bgm / sfx volumes, mute, suspend on platform pause
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});

  var ctx = null;
  var masterGain = null, bgmGain = null, duckGain = null, rainGain = null, sfxGain = null, echo = null;
  var vol = { master: 0.8, bgm: 0.7, sfx: 0.85 };
  var muted = false, held = false;
  var noiseBuf = null, rainNode = null;
  var currentTheme = 1, intensity = 0;
  var bgmTimer = null, bgmStep = 0, nextTime = 0, bgmPlaying = false;

  // Notes are semitones from `root`; null = rest. 16 steps per bar, 4 chords per loop, 2 phrases.
  var _ = null;
  var THEMES = {
    1: {
      bpm: 112, root: 67, rain: 0, lead: 'pluck', leadVol: 0.20, padVol: 0.040, arpVol: 0.060, bassVol: 0.20,
      chords: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]],
      phrases: [
        [12, _, _, 14, _, _, 16, _, 19, _, 16, _, 14, _, 12, _, 9, _, _, 12, _, _, 14, _, 16, _, _, _, _, _, _, _,
         21, _, _, 19, _, _, 16, _, 14, _, 16, _, 19, _, 16, _, 14, _, _, 12, _, _, 9, _, 14, _, _, _, _, _, _, _],
        [19, _, 21, _, 24, _, 21, _, 19, _, 16, _, 19, _, _, _, 16, _, 14, _, 12, _, 14, _, 16, _, _, _, 12, _, _, _,
         9, _, 12, _, 14, _, 16, _, 21, _, 19, _, 16, _, 14, _, 16, _, 14, _, 11, _, 14, _, 12, _, _, _, _, _, _, _]],
      bass: [0, _, _, _, _, _, 0, _, 7, _, _, _, _, _, 12, _],
      kick: 'x.......x.......', snare: '........o.......', hat: '..h...h...h...hh'
    },
    2: {
      bpm: 132, root: 64, rain: 0.11, lead: 'reed', leadVol: 0.105, padVol: 0.050, arpVol: 0.050, bassVol: 0.24,
      chords: [[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-2, 2, 5]],
      phrases: [
        [12, _, _, _, _, _, 14, _, 15, _, _, _, 14, _, 12, _, 8, _, _, _, _, _, 10, _, 12, _, _, _, _, _, _, _,
         5, _, _, _, 8, _, 12, _, 15, _, _, _, 14, _, 12, _, 14, _, _, _, _, _, 10, _, 7, _, _, _, _, _, _, _],
        [19, _, _, _, 17, _, 15, _, 14, _, 15, _, 12, _, _, _, 15, _, _, _, 14, _, 12, _, 8, _, _, _, _, _, _, _,
         17, _, _, _, 15, _, 12, _, 8, _, 12, _, 15, _, _, _, 14, _, 12, _, 10, _, 14, _, 12, _, _, _, _, _, _, _]],
      bass: [0, _, _, 0, _, _, 7, _, _, 0, _, _, 3, _, 7, _],
      kick: 'x.....x...x.....', snare: '....o.......o..o', hat: 'h.h.h.h.h.h.h.h.'
    },
    3: {
      bpm: 96, root: 62, rain: 0, lead: 'bell', leadVol: 0.17, padVol: 0.055, arpVol: 0.055, bassVol: 0.25,
      chords: [[0, 3, 7], [5, 9, 12], [-2, 2, 5], [0, 3, 10]],
      phrases: [
        [_, _, 12, _, _, _, 15, _, 19, _, _, _, _, _, 17, _, _, _, 21, _, _, _, 17, _, 14, _, _, _, _, _, _, _,
         _, _, 10, _, _, _, 14, _, 17, _, _, _, 15, _, 14, _, 12, _, _, _, _, _, 7, _, 12, _, _, _, _, _, _, _],
        [24, _, _, _, 22, _, 19, _, _, _, 15, _, 17, _, 19, _, 21, _, _, _, 17, _, _, _, 14, _, _, _, 12, _, _, _,
         14, _, _, _, 17, _, _, _, 22, _, 21, _, 17, _, _, _, 19, _, _, _, 15, _, _, _, 12, _, _, _, _, _, _, _]],
      bass: [0, _, _, _, 0, _, _, 7, _, _, 0, _, _, _, 10, _],
      kick: 'x.....x.........', snare: '........o.......', hat: '....h.......h.h.'
    },
    4: {
      bpm: 148, root: 60, rain: 0, lead: 'brass', leadVol: 0.105, padVol: 0.045, arpVol: 0.050, bassVol: 0.20, boss: true,
      chords: [[0, 3, 7], [-4, 0, 3], [1, 5, 8], [-5, -1, 2]],
      phrases: [
        [12, _, _, 12, _, _, 15, _, 14, _, 12, _, 11, _, 12, _, 8, _, _, 8, _, _, 12, _, 15, _, 14, _, 12, _, 8, _,
         13, _, _, 13, _, _, 17, _, 15, _, 13, _, 12, _, 8, _, 11, _, _, _, 14, _, 11, _, 7, _, _, _, 7, 8, 10, 11],
        [24, _, _, _, 19, _, 20, _, 19, _, 15, _, 12, _, _, _, 20, _, _, _, 15, _, 19, _, 15, _, 12, _, 8, _, _, _,
         25, _, 24, _, 20, _, 17, _, 13, _, 17, _, 20, _, _, _, 23, _, _, _, 19, _, 17, _, 14, _, 11, _, 7, _, _, _]],
      bass: [0, _, 0, 0, _, 0, _, 0, 0, _, 0, _, 3, _, 5, _],
      kick: 'x..x..x.x..x..x.', snare: '....o.......o...', hat: 'h.h.h.h.h.h.h.h.'
    },
    // Bonus shrine: koto-like pentatonic plucks over an open, floating harmony
    5: {
      bpm: 104, root: 64, rain: 0, lead: 'pluck', leadVol: 0.19, padVol: 0.052, arpVol: 0.050, bassVol: 0.20,
      chords: [[0, 5, 7], [-4, 0, 3], [-2, 3, 7], [-5, 0, 7]],
      phrases: [
        [12, _, 13, _, 17, _, _, _, 19, _, _, 20, 19, _, 17, _, 15, _, _, _, 12, _, 8, _, 12, _, _, _, _, _, _, _,
         10, _, 15, _, 19, _, _, _, 22, _, 19, _, 15, _, 17, _, 19, _, _, _, 12, _, 13, _, 12, _, _, _, _, _, _, _],
        [24, _, _, 20, 19, _, 17, _, 19, _, _, _, 12, _, 17, _, 20, _, _, _, 15, _, 12, _, 8, _, 12, _, 15, _, _, _,
         22, _, _, 19, 15, _, 10, _, 15, _, _, _, 19, _, 17, _, 19, _, _, _, 13, _, 12, _, 7, _, _, _, _, _, _, _]],
      bass: [0, _, _, _, _, _, 7, _, 0, _, _, _, 12, _, _, _],
      kick: 'x.......x..x....', snare: '........o.......', hat: '....h...h...h..h'
    }
  };

  function applyVolumes() {
    if (!ctx) return;
    var now = ctx.currentTime;
    masterGain.gain.setTargetAtTime(muted ? 0 : vol.master * 0.9, now, 0.02);
    bgmGain.gain.setTargetAtTime(vol.bgm * 0.62, now, 0.03);
    sfxGain.gain.setTargetAtTime(vol.sfx * 0.82, now, 0.02);
    rainGain.gain.setTargetAtTime((THEMES[currentTheme].rain || 0) * vol.bgm * 1.3, now, 0.35);
  }

  function ensureContext() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      var lim = ctx.createDynamicsCompressor();
      lim.threshold.value = -10; lim.ratio.value = 6;
      lim.connect(ctx.destination);
      masterGain = ctx.createGain(); masterGain.gain.value = 0; masterGain.connect(lim);
      duckGain = ctx.createGain(); duckGain.connect(masterGain);
      bgmGain = ctx.createGain(); bgmGain.gain.value = 0; bgmGain.connect(duckGain);
      rainGain = ctx.createGain(); rainGain.gain.value = 0; rainGain.connect(masterGain);
      sfxGain = ctx.createGain(); sfxGain.gain.value = 0; sfxGain.connect(masterGain);

      // Feedback echo gives leads and collect chimes some air
      echo = ctx.createDelay(1); echo.delayTime.value = 0.27;
      var fb = ctx.createGain(), wet = ctx.createGain(), lp = ctx.createBiquadFilter();
      fb.gain.value = 0.32; wet.gain.value = 0.34; lp.type = 'lowpass'; lp.frequency.value = 2600;
      echo.connect(lp); lp.connect(fb); fb.connect(echo); lp.connect(wet); wet.connect(duckGain);

      var len = Math.floor(ctx.sampleRate * 1.5);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

      rainNode = ctx.createBufferSource();
      rainNode.buffer = noiseBuf; rainNode.loop = true;
      var rFlt = ctx.createBiquadFilter();
      rFlt.type = 'bandpass'; rFlt.frequency.value = 1800; rFlt.Q.value = 0.6;
      rainNode.connect(rFlt); rFlt.connect(rainGain); rainNode.start();
      applyVolumes();
      return true;
    } catch (e) {
      ctx = null;
      return false;
    }
  }

  function unlock() {
    if (held || !ensureContext()) return;
    if (ctx.state === 'suspended') {
      var p = ctx.resume();
      if (p && p.catch) p.catch(function () {});
    }
    if (!bgmPlaying) startBgm();
  }

  function setTheme(worldNum) {
    var next = THEMES[worldNum] ? worldNum : 1;
    if (next === currentTheme && bgmPlaying) return;
    currentTheme = next;
    bgmStep = 0;
    if (!ctx) return;
    var now = ctx.currentTime;
    duckGain.gain.cancelScheduledValues(now);
    duckGain.gain.setValueAtTime(0.05, now);
    duckGain.gain.linearRampToValueAtTime(1, now + 0.7);
    nextTime = now + 0.12;
    applyVolumes();
  }

  // Briefly dips the music so big moments (achievement, roar, victory) read clearly
  function duck(sec) {
    if (!ctx) return;
    var now = ctx.currentTime;
    duckGain.gain.cancelScheduledValues(now);
    duckGain.gain.setTargetAtTime(0.30, now, 0.03);
    duckGain.gain.setTargetAtTime(1, now + (sec || 0.8), 0.25);
  }

  function tone(freq, dur, type, v, dest, freqEnd, delay) {
    if (!ctx || muted) return;
    var now = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(v || 0.2, now + 0.010);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g); g.connect(dest || sfxGain);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  function noise(dur, filterFreq, v, q, delay, dest, type) {
    if (!ctx || muted || !noiseBuf) return;
    var now = ctx.currentTime + (delay || 0);
    var src = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf;
    flt.type = type || 'bandpass';
    flt.frequency.setValueAtTime(filterFreq || 1200, now);
    flt.Q.value = q || 1.2;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(v || 0.2, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt); flt.connect(g); g.connect(dest || sfxGain);
    src.start(now, Math.random() * 0.5); src.stop(now + dur + 0.03);
  }

  function chime(notes, gap, dur, v, type) {
    notes.forEach(function (n, i) {
      var f = 440 * Math.pow(2, (n - 69) / 12);
      tone(f, dur, type || 'triangle', v, sfxGain, 0, i * gap);
      tone(f * 2, dur * 0.7, 'sine', v * 0.35, echo, 0, i * gap);
    });
  }

  /* ------------------------------ Sequencer ------------------------------- */
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  // One music voice at an absolute time. Patches differ in partials and envelope.
  function voice(patch, midi, t, dur, v) {
    var f = hz(midi), g = ctx.createGain(), out = ctx.createBiquadFilter();
    out.type = 'lowpass'; out.frequency.value = 5200;
    var P = {
      pluck: { p: [['triangle', 1, 1], ['sine', 2, 0.35], ['sine', 3, 0.12]], a: 0.004, d: 0.42 },
      bell: { p: [['sine', 1, 1], ['sine', 2.76, 0.30], ['sine', 5.4, 0.10]], a: 0.004, d: 1.1 },
      reed: { p: [['sawtooth', 1, 0.8], ['square', 1.003, 0.35]], a: 0.03, d: dur * 1.25, cut: 1500 },
      brass: { p: [['sawtooth', 1, 0.8], ['sawtooth', 1.006, 0.7], ['square', 0.5, 0.3]], a: 0.015, d: dur * 1.1, cut: 2100 + intensity * 700 },
      pad: { p: [['sawtooth', 1, 0.5], ['triangle', 1.004, 0.8]], a: dur * 0.3, d: dur, cut: 900 },
      bass: { p: [['triangle', 1, 1], ['sine', 1, 0.6], ['sawtooth', 1, 0.16]], a: 0.006, d: dur, cut: 900 },
      arp: { p: [['sine', 1, 1], ['triangle', 2, 0.18]], a: 0.004, d: 0.24 }
    }[patch];
    if (P.cut) out.frequency.value = P.cut;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + P.a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + P.a + P.d);
    P.p.forEach(function (o) {
      var osc = ctx.createOscillator(), og = ctx.createGain();
      osc.type = o[0]; osc.frequency.value = f * o[1]; og.gain.value = o[2];
      osc.connect(og); og.connect(out); osc.start(t); osc.stop(t + P.a + P.d + 0.05);
    });
    out.connect(g); g.connect(bgmGain);
    if (patch === 'pluck' || patch === 'bell' || patch === 'reed') {
      var send = ctx.createGain(); send.gain.value = vol.bgm * 0.5; g.connect(send); send.connect(echo);
    }
  }

  function drum(kind, t, boss) {
    var dl = t - ctx.currentTime;
    if (kind === 'x') tone(boss ? 118 : 96, boss ? 0.24 : 0.14, 'sine', boss ? 0.50 : 0.26, bgmGain, boss ? 40 : 44, dl);
    else if (kind === 'o') { noise(boss ? 0.16 : 0.09, boss ? 1500 : 2300, boss ? 0.24 : 0.09, 0.8, dl, bgmGain); if (boss) tone(190, 0.12, 'triangle', 0.20, bgmGain, 110, dl); }
    else if (kind === 'h') noise(0.035, 7600, boss ? 0.06 : 0.032, 1.5, dl, bgmGain, 'highpass');
  }

  function scheduleStep(th, step, t, stepDur) {
    var bar = Math.floor(step / 16) % 4, i = step % 16;
    var phrase = th.phrases[Math.floor(step / 64) % 2], chord = th.chords[bar];
    var n = phrase[step % 64];
    if (n !== null && n !== undefined) {
      var hold = 1; while (hold < 6 && phrase[(step + hold) % 64] === null) hold++;
      voice(th.lead, th.root + n, t, hold * stepDur, th.leadVol);
      if (th.boss && intensity > 1) voice(th.lead, th.root + n + 12, t, hold * stepDur, th.leadVol * 0.45);
    }
    if (i === 0) chord.forEach(function (c) { voice('pad', th.root + c - 12, t, stepDur * 15, th.padVol); });
    if (i % 2 === 0 && Math.floor(step / 64) % 4 !== 0) voice('arp', th.root + chord[(i / 2) % 3] + (i % 8 === 6 ? 12 : 0), t, stepDur, th.arpVol);
    if (th.bass[i] !== null) voice('bass', th.root - 24 + chord[0] + th.bass[i], t, stepDur * 1.8, th.bassVol);
    var fill = bar === 3 && i >= 12 && Math.floor(step / 64) % 2 === 1;
    if (th.kick[i] === 'x' || (th.boss && intensity > 0 && i % 4 === 2)) drum('x', t, th.boss);
    if (th.snare[i] === 'o' || fill) drum('o', t, th.boss);
    if (th.hat[i] === 'h') drum('h', t, th.boss);
  }

  function startBgm() {
    if (bgmPlaying || !ctx) return;
    bgmPlaying = true;
    nextTime = ctx.currentTime + 0.1;
    bgmTimer = window.setInterval(function () {
      if (!ctx || ctx.state !== 'running') return;
      if (nextTime < ctx.currentTime - 0.2) nextTime = ctx.currentTime + 0.05;   // tab was throttled
      while (nextTime < ctx.currentTime + 0.18) {
        var th = THEMES[currentTheme], dur = 60 / (th.bpm * (1 + (th.boss ? intensity * 0.06 : 0))) / 4;
        if (!muted && vol.bgm > 0.005 && vol.master > 0.005) scheduleStep(th, bgmStep, nextTime, dur);
        nextTime += dur;
        bgmStep++;
      }
    }, 60);
  }

  function play(name) {
    if (!ctx || ctx.state !== 'running' || muted) return;
    switch (name) {
      case 'step':
        noise(0.04, 480 + Math.random() * 140, 0.08, 1.5);
        break;
      case 'jump':
        tone(260, 0.16, 'sine', 0.24, sfxGain, 540);
        break;
      case 'doubleJump':
        tone(380, 0.14, 'triangle', 0.25, sfxGain, 760);
        noise(0.11, 2200, 0.14, 1.0);
        break;
      case 'land':
        tone(125, 0.09, 'sine', 0.2, sfxGain, 62);
        noise(0.06, 360, 0.1, 1.2);
        break;
      case 'switchBear':
        tone(440, 0.10, 'triangle', 0.2, sfxGain, 580, 0);
        tone(660, 0.14, 'sine', 0.22, sfxGain, 880, 0.05);
        break;
      case 'popSmash':
        tone(140, 0.26, 'sine', 0.42, sfxGain, 38);
        noise(0.22, 260, 0.36, 0.8);
        break;
      case 'inkKick':
        noise(0.15, 1900, 0.28, 1.4);
        tone(320, 0.14, 'sawtooth', 0.16, sfxGain, 140);
        break;
      case 'woodBreak':
        noise(0.18, 950, 0.34, 1.1);
        tone(220, 0.12, 'square', 0.14, sfxGain, 90);
        break;
      case 'dotBubble':
        tone(340, 0.16, 'sine', 0.22, sfxGain, 720);
        tone(620, 0.12, 'sine', 0.14, sfxGain, 980, 0.05);
        break;
      case 'mochiRoll':
        noise(0.18, 800, 0.18, 1.8);
        tone(280, 0.18, 'sine', 0.18, sfxGain, 420);
        break;
      case 'baoDash':
        noise(0.09, 2600, 0.30, 1.6, 0);
        noise(0.24, 1100, 0.22, 1.0, 0.05);
        tone(220, 0.22, 'sawtooth', 0.15, sfxGain, 520, 0.04);
        break;
      case 'crystalBreak':
        tone(1180, 0.18, 'sine', 0.24, sfxGain, 1680, 0);
        tone(1480, 0.22, 'triangle', 0.2, sfxGain, 2100, 0.04);
        noise(0.12, 4200, 0.18, 2.2);
        break;
      case 'thunder':
        noise(0.95, 180, 0.42, 0.6, 0.04);
        tone(68, 0.75, 'sawtooth', 0.18, sfxGain, 28, 0.05);
        break;
      case 'geyser':
        noise(0.32, 1400, 0.28, 0.9);
        tone(190, 0.32, 'sine', 0.24, sfxGain, 640);
        break;
      case 'bossRumble':
        // Non-vocal menacing seismic rumble + fiery hiss
        tone(76, 0.55, 'sawtooth', 0.28, sfxGain, 34);
        noise(0.48, 240, 0.38, 0.7);
        break;
      case 'bossFire':
        noise(0.55, 680, 0.32, 0.65);
        tone(110, 0.45, 'sawtooth', 0.16, sfxGain, 65);
        break;
      case 'bossStun':
        tone(980, 0.25, 'sine', 0.26, sfxGain, 1420, 0);
        tone(1320, 0.35, 'triangle', 0.24, sfxGain, 1860, 0.08);
        noise(0.24, 3400, 0.22, 1.8, 0.04);
        break;
      case 'bossHit':
        tone(180, 0.28, 'square', 0.28, sfxGain, 54);
        noise(0.24, 900, 0.36, 1.1);
        tone(520, 0.16, 'triangle', 0.22, sfxGain, 880, 0.05);
        break;
      case 'star':
        tone(587.33, 0.14, 'triangle', 0.26, sfxGain, 0, 0);
        tone(783.99, 0.16, 'triangle', 0.26, sfxGain, 0, 0.07);
        tone(1046.5, 0.28, 'sine', 0.3, sfxGain, 0, 0.14);
        break;
      case 'switch':
        tone(440, 0.12, 'triangle', 0.24, sfxGain, 0, 0);
        tone(659.25, 0.22, 'triangle', 0.28, sfxGain, 0, 0.09);
        break;
      case 'checkpoint':
        tone(523.25, 0.26, 'sine', 0.26, sfxGain, 0, 0);
        tone(659.25, 0.26, 'sine', 0.24, sfxGain, 0, 0.10);
        tone(783.99, 0.42, 'sine', 0.28, sfxGain, 0, 0.20);
        break;
      case 'bounce':
        tone(210, 0.26, 'sine', 0.3, sfxGain, 660);
        break;
      case 'hurt':
        tone(420, 0.10, 'square', 0.12, sfxGain, 260);
        tone(260, 0.26, 'triangle', 0.32, sfxGain, 88, 0.05);
        noise(0.10, 900, 0.24, 0.9);
        break;
      case 'golden':       // honey star: warm rising sixths + sparkle tail
        chime([67, 72, 76, 79, 84, 88], 0.075, 0.42, 0.24);
        noise(0.5, 7200, 0.07, 1.4, 0.35);
        break;
      case 'relic':        // relic: glassy suspended chord, slowly blooming
        chime([62, 69, 74, 78, 81, 86, 90], 0.11, 0.95, 0.20, 'sine');
        tone(147, 1.4, 'triangle', 0.18, sfxGain, 294);
        break;
      case 'achievement':
        duck(1.1);
        chime([72, 72, 72, 79, 84], 0.10, 0.36, 0.24);
        tone(262, 0.7, 'sawtooth', 0.06, echo, 0, 0.4);
        break;
      case 'medal':
        tone(1568, 0.7, 'sine', 0.22, sfxGain, 0, 0); tone(2349, 0.9, 'sine', 0.14, sfxGain, 0, 0.02);
        noise(0.06, 5200, 0.20, 2.0);
        break;
      case 'bell':         // big temple bell: hum, tierce and a bright strike
        tone(262, 1.9, 'sine', 0.30, sfxGain); tone(524, 1.5, 'sine', 0.22, sfxGain); tone(628, 1.1, 'sine', 0.13, sfxGain); tone(1412, 0.5, 'sine', 0.12, sfxGain);
        tone(524, 1.2, 'sine', 0.10, echo, 0, 0.02);
        break;
      case 'honeypot':     // springy lid, then a sweet drip
        tone(170, 0.30, 'sine', 0.34, sfxGain, 620); tone(880, 0.10, 'triangle', 0.16, sfxGain, 1320, 0.14); tone(1175, 0.18, 'sine', 0.16, sfxGain, 1568, 0.22);
        break;
      case 'secret':       // discovery fanfare
        duck(1.6);
        chime([72, 76, 79, 83, 86, 91, 96], 0.085, 0.60, 0.22);
        noise(0.7, 7600, 0.06, 1.4, 0.45);
        break;
      case 'hint':
        chime([91, 96], 0.16, 0.7, 0.07, 'sine');
        break;
      case 'boing':
        tone(150, 0.26, 'triangle', 0.22, sfxGain, 420); tone(420, 0.20, 'sine', 0.12, sfxGain, 210, 0.10);
        break;
      case 'combo':
        tone(660, 0.10, 'square', 0.07, sfxGain, 990); tone(990, 0.16, 'triangle', 0.18, sfxGain, 1320, 0.05);
        break;
      case 'pop':          // cloud sprite puffed away
        tone(520, 0.12, 'sine', 0.30, sfxGain, 1240); noise(0.10, 2600, 0.24, 0.9); tone(200, 0.10, 'triangle', 0.20, sfxGain, 90);
        break;
      case 'smash':        // layered impact under every hit-stop
        tone(110, 0.22, 'sine', 0.50, sfxGain, 34); noise(0.07, 3000, 0.36, 0.7); noise(0.24, 420, 0.30, 0.8, 0.02);
        break;
      case 'warn':
        tone(880, 0.09, 'square', 0.07); tone(880, 0.09, 'square', 0.07, sfxGain, 0, 0.16);
        break;
      case 'gust':
        noise(0.9, 900, 0.26, 0.9); noise(0.7, 1900, 0.12, 1.4, 0.12);
        break;
      case 'boulder':
        noise(0.9, 160, 0.40, 0.9); tone(62, 0.8, 'triangle', 0.22, sfxGain, 48);
        break;
      case 'bolt':
        noise(0.10, 5200, 0.42, 0.6); noise(0.5, 320, 0.36, 0.7, 0.04); tone(1400, 0.12, 'sawtooth', 0.10, sfxGain, 90);
        break;
      case 'stomp':
        tone(92, 0.5, 'sine', 0.60, sfxGain, 26); noise(0.4, 210, 0.46, 0.7); noise(0.6, 1200, 0.12, 0.8, 0.08);
        break;
      case 'bossRoar':
        duck(1.2);
        tone(118, 1.1, 'sawtooth', 0.30, sfxGain, 42); tone(83, 1.2, 'square', 0.16, sfxGain, 36, 0.05);
        noise(1.1, 420, 0.42, 0.6); noise(0.7, 1500, 0.14, 0.8, 0.1);
        break;
      case 'ui':
        tone(720, 0.06, 'triangle', 0.13, sfxGain, 900);
        break;
      case 'uiOpen':
        tone(480, 0.09, 'triangle', 0.14, sfxGain, 720); tone(720, 0.10, 'sine', 0.12, sfxGain, 960, 0.05);
        break;
      case 'locked':
        tone(200, 0.10, 'square', 0.08, sfxGain, 160); tone(160, 0.12, 'square', 0.08, sfxGain, 130, 0.09);
        break;
      case 'victory':
        duck(1.8);
        chime([67, 67, 67, 72, 76, 79, 76, 79, 84], 0.12, 0.40, 0.24);
        tone(131, 0.9, 'triangle', 0.24, sfxGain, 0, 0.36);
        break;
    }
  }

  function setMuted(val) {
    muted = !!val;
    applyVolumes();
  }

  function setVolumes(v) {
    ['master', 'bgm', 'sfx'].forEach(function (k) {
      if (typeof v[k] === 'number' && isFinite(v[k])) vol[k] = Math.max(0, Math.min(1, v[k]));
    });
    applyVolumes();
  }

  // Platform pause / hidden tab: stop the whole audio clock, not just the game
  function setHeld(h) {
    held = !!h;
    if (!ctx) return;
    var p = held ? ctx.suspend() : ctx.resume();
    if (p && p.catch) p.catch(function () {});
  }

  SQ.Audio = {
    unlock: unlock,
    play: play,
    setTheme: setTheme,
    setIntensity: function (n) { intensity = Math.max(0, Math.min(2, n || 0)); },
    setMuted: setMuted,
    setVolumes: setVolumes,
    setHeld: setHeld,
    isMuted: function () { return muted; },
    toggleMute: function () { setMuted(!muted); return muted; },
    // Test hook: state of the synth without exposing the graph
    debug: function () {
      return { state: ctx ? ctx.state : 'none', theme: currentTheme, step: bgmStep, intensity: intensity, vol: { master: vol.master, bgm: vol.bgm, sfx: vol.sfx },
        gains: ctx ? { master: masterGain.gain.value, bgm: bgmGain.gain.value, sfx: sfxGain.gain.value } : null };
    }
  };
})();
