/* ============================================================================
 * Five Bears Sky Quest 3D — js/audio.js
 * Procedural Web Audio API synthesizer (zero external audio files).
 * 4 distinct BGM themes with smooth crossfade:
 *   1: World 1 — Bright warm pentatonic sky breeze
 *   2: World 2 — Tense stormy minor + continuous soft rain ambience + thunder
 *   3: World 3 — Mysterious starlight crater night groove
 *   4: Boss    — Driving dramatic Magma Oni King battle theme
 * Plus full non-vocal SFX suite for bears, hazards, and boss fight.
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});

  var ctx = null;
  var masterGain = null;
  var bgmGain = null;
  var rainGain = null;
  var sfxGain = null;
  var muted = false;
  var bgmTimer = null;
  var bgmStep = 0;
  var bgmPlaying = false;
  var noiseBuf = null;
  var rainNode = null;
  var currentTheme = 1;

  // Per-world musical patterns
  var THEMES = {
    1: {
      tempoMs: 270,
      melType: 'triangle', bassType: 'sine', melVol: 0.16, bassVol: 0.22,
      melody: [523.25, 0, 659.25, 587.33, 0, 783.99, 659.25, 0, 587.33, 0, 523.25, 440.0, 0, 523.25, 659.25, 0],
      bass:   [130.81, 0, 0, 0, 164.81, 0, 0, 0, 146.83, 0, 0, 0, 110.0, 0, 130.81, 0],
      rain: 0.0, brush: true
    },
    2: {
      tempoMs: 240,
      melType: 'sawtooth', bassType: 'triangle', melVol: 0.09, bassVol: 0.24,
      melody: [440.0, 0, 523.25, 493.88, 0, 392.0, 440.0, 0, 329.63, 0, 392.0, 440.0, 493.88, 0, 329.63, 0],
      bass:   [110.0, 0, 110.0, 0, 87.31, 0, 87.31, 0, 98.0, 0, 98.0, 0, 82.41, 0, 98.0, 0],
      rain: 0.13, brush: false
    },
    3: {
      tempoMs: 255,
      melType: 'sine', bassType: 'triangle', melVol: 0.18, bassVol: 0.25,
      melody: [587.33, 698.46, 0, 880.0, 783.99, 0, 698.46, 523.25, 587.33, 0, 698.46, 880.0, 1046.5, 0, 783.99, 0],
      bass:   [73.42, 0, 0, 110.0, 87.31, 0, 0, 130.81, 73.42, 0, 0, 98.0, 82.41, 0, 73.42, 0],
      rain: 0.0, brush: false
    },
    4: {
      tempoMs: 165,
      melType: 'sawtooth', bassType: 'square', melVol: 0.11, bassVol: 0.18,
      melody: [293.66, 293.66, 349.23, 0, 329.63, 293.66, 261.63, 0, 293.66, 0, 440.0, 415.30, 349.23, 329.63, 293.66, 220.0],
      bass:   [73.42, 73.42, 0, 73.42, 87.31, 87.31, 0, 82.41, 73.42, 73.42, 0, 98.0, 87.31, 82.41, 73.42, 65.41],
      rain: 0.0, brush: true, drive: true
    }
  };

  function ensureContext() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.72;
      masterGain.connect(ctx.destination);

      bgmGain = ctx.createGain();
      bgmGain.gain.value = 0.26;
      bgmGain.connect(masterGain);

      rainGain = ctx.createGain();
      rainGain.gain.value = 0.0;
      rainGain.connect(masterGain);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.68;
      sfxGain.connect(masterGain);

      var len = Math.floor(ctx.sampleRate * 1.5);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

      // Continuous soft filtered rain loop (crossfaded in for World 2)
      rainNode = ctx.createBufferSource();
      rainNode.buffer = noiseBuf;
      rainNode.loop = true;
      var rFlt = ctx.createBiquadFilter();
      rFlt.type = 'bandpass';
      rFlt.frequency.value = 1800;
      rFlt.Q.value = 0.6;
      rainNode.connect(rFlt);
      rFlt.connect(rainGain);
      rainNode.start();
      return true;
    } catch (e) {
      return false;
    }
  }

  function unlock() {
    if (!ensureContext()) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    if (!bgmPlaying) startBgm();
    applyThemeAmbience();
  }

  function applyThemeAmbience() {
    if (!ctx || !rainGain) return;
    var th = THEMES[currentTheme] || THEMES[1];
    rainGain.gain.setTargetAtTime(th.rain || 0, ctx.currentTime, 0.35);
  }

  function setTheme(worldNum) {
    var next = THEMES[worldNum] ? worldNum : 1;
    if (next === currentTheme && bgmPlaying) return;
    currentTheme = next;
    if (ctx && bgmGain) {
      // Smooth volume crossfade dip -> rise on world change
      var now = ctx.currentTime;
      bgmGain.gain.cancelScheduledValues(now);
      bgmGain.gain.setTargetAtTime(0.02, now, 0.12);
      bgmGain.gain.setTargetAtTime(0.26, now + 0.28, 0.22);
      applyThemeAmbience();
    }
    if (bgmPlaying) {
      window.clearInterval(bgmTimer);
      bgmPlaying = false;
      bgmStep = 0;
      startBgm();
    }
  }

  function tone(freq, dur, type, vol, dest, freqEnd, delay) {
    if (!ctx || muted) return;
    var now = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol || 0.2, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(dest || sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noise(dur, filterFreq, vol, q, delay, dest) {
    if (!ctx || muted || !noiseBuf) return;
    var now = ctx.currentTime + (delay || 0);
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    var flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(filterFreq || 1200, now);
    flt.Q.value = q || 1.2;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol || 0.2, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt); flt.connect(g); g.connect(dest || sfxGain);
    src.start(now);
    src.stop(now + dur + 0.03);
  }

  function startBgm() {
    if (bgmPlaying) return;
    bgmPlaying = true;
    var th = THEMES[currentTheme] || THEMES[1];
    bgmTimer = window.setInterval(function () {
      if (!ctx || ctx.state !== 'running' || muted) return;
      var cur = THEMES[currentTheme] || THEMES[1];
      var i = bgmStep % cur.melody.length;
      if (cur.melody[i] > 0) {
        tone(cur.melody[i], cur.drive ? 0.14 : 0.30, cur.melType, cur.melVol, bgmGain);
      }
      if (cur.bass[i] > 0) {
        tone(cur.bass[i], cur.drive ? 0.16 : 0.56, cur.bassType, cur.bassVol, bgmGain);
      }
      if (cur.drive && (i % 2 === 0)) {
        tone(85, 0.08, 'sine', 0.22, bgmGain, 38);
      } else if (cur.brush && (i % 4 === 2)) {
        noise(0.045, 5200, 0.035, 2.0, 0, bgmGain);
      }
      bgmStep++;
    }, th.tempoMs);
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
        tone(240, 0.22, 'sawtooth', 0.24, sfxGain, 95);
        break;
      case 'victory':
        var notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
        var times = [0, 0.11, 0.22, 0.33, 0.50, 0.62];
        for (var k = 0; k < notes.length; k++) {
          tone(notes[k], 0.28, 'triangle', 0.28, sfxGain, 0, times[k]);
        }
        break;
    }
  }

  function setMuted(val) {
    muted = !!val;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, ctx.currentTime, 0.02);
    }
  }

  SQ.Audio = {
    unlock: unlock,
    play: play,
    setTheme: setTheme,
    setMuted: setMuted,
    isMuted: function () { return muted; },
    toggleMute: function () { setMuted(!muted); return muted; }
  };
})();
