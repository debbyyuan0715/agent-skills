/* Five Bears Adventure 3D - audio.js
 * Procedural Web Audio only (no files): sound effects, per-place ambience beds and the music slot.
 * Songs live in music.js and plug in through registerMusic(id, starter) / playMusic(id) / stopMusic().
 */
(function () {
'use strict';
const FB = window.FB;
let ctx = null, master = null, fxBus = null, musBus = null, noiseBuf = null, on = true, hostOn = true, paused = false, amb = null, musicStop = null, wanted = null, last = {}, vol = [1, 1, 1], birdT = 3, place = 'courtyard';
const music = {};
function ensure() {
  if (ctx) return true; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  try {
    ctx = new AC(); master = ctx.createGain(); const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    fxBus = ctx.createGain(); fxBus.gain.value = .55; fxBus.connect(master); musBus = ctx.createGain(); musBus.gain.value = .6; musBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; apply();
  } catch (e) { ctx = null; return false; }
  return true;
}
function apply() { if (master) master.gain.setTargetAtTime(on && hostOn && !paused ? .9 * vol[0] * vol[0] : 0, ctx.currentTime, .02); if (musBus) musBus.gain.setTargetAtTime(.6 * vol[1] * vol[1], ctx.currentTime, .03); if (fxBus) fxBus.gain.setTargetAtTime(.55 * vol[2] * vol[2], ctx.currentTime, .03); }
/* tone: f0 -> f1 over dur with a soft envelope */
function tone(f0, f1, dur, vol, type, at, bus) { const t = ctx.currentTime + (at || 0), o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(bus || fxBus); o.start(t); o.stop(t + dur + .02); }
function noise(f0, f1, q, dur, vol, type, at) { const t = ctx.currentTime + (at || 0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = type || 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(fxBus); s.start(t, Math.random() * .5); s.stop(t + dur + .02); }
const SFX = {
  jump: k => { tone(240 * k, 520 * k, .16, .22, 'triangle'); noise(700, 1800, 1, .1, .06); },
  jump2: k => { tone(380 * k, 860 * k, .18, .2, 'triangle'); noise(1200, 3600, 1.5, .16, .12); },
  land: k => { tone(150 * k, 60, .12, .26); noise(500, 160, .8, .1, .14, 'lowpass'); },
  step: k => noise(420 * k, 200, 1.2, .05, .055, 'lowpass'),
  step_wood: k => { noise(620 * k, 260, 1.6, .05, .075, 'bandpass'); tone(210 * k, 120, .045, .045, 'triangle'); }, step_tatami: k => noise(900 * k, 420, .8, .06, .04, 'bandpass'),
  step_stone: k => { noise(1500 * k, 700, 1.4, .03, .06, 'bandpass'); noise(300 * k, 160, 1, .04, .05, 'lowpass'); }, step_metal: k => { tone(720 * k, 690 * k, .07, .022, 'triangle'); noise(2300 * k, 1300, 2.5, .035, .05, 'bandpass'); },
  steam: k => { noise(5200, 2600, .6, .7, .1 * k, 'highpass'); noise(1400, 700, .8, .5, .08 * k); }, gust: () => { noise(300, 900, 1.4, 1.1, .16); noise(700, 380, 2, 1.3, .08); }, clank: k => { tone(410 * k, 380 * k, .16, .07, 'square'); tone(1130 * k, 1100 * k, .22, .05, 'triangle'); noise(2600, 1500, 1, .05, .12); },
  press: k => { tone(95, 38, .28, .34 * k); noise(1100, 200, .7, .16, .22 * k, 'lowpass'); tone(620, 560, .12, .05 * k, 'square'); }, ratchet: () => { for (let i = 0; i < 5; i++) noise(2100, 1500, 4, .02, .13, 'bandpass', i * .05); },
  slam: () => { tone(98, 26, .75, .8); tone(180, 50, .3, .3, 'triangle'); noise(1200, 70, .6, .65, .55, 'lowpass'); }, wave: () => noise(260, 760, 1, .6, .2), stomp: () => { tone(84, 36, .2, .3); noise(420, 120, .8, .12, .18, 'lowpass'); },
  creak: () => { for (let i = 0; i < 3; i++) tone(170 + i * 24, 120 + i * 30, .18, .05, 'sawtooth', i * .11); }, roar: () => { tone(70, 150, .55, .24, 'sawtooth'); tone(74, 58, .9, .22, 'sawtooth', .5); noise(500, 1500, .8, 1, .2); for (let i = 0; i < 6; i++) tone(300 + i * 70, 260 + i * 70, .12, .05, 'square', .3 + i * .07); },
  whoosh: () => noise(420, 1900, 1.2, .38, .26), gong: () => { for (const q of [1, 1.48, 2.1, 2.9]) tone(150 * q, 147 * q, 1.7 / q, .24 / q, 'sine'); noise(900, 300, 1, .12, .2); }, stun: () => { for (let i = 0; i < 8; i++) tone(900 - i * 70, 760 - i * 70, .1, .08, 'triangle', i * .06); },
  bosshit: () => { tone(260, 70, .22, .4, 'square'); for (const q of [1, 1.5, 2.25]) tone(660 * q, 640 * q, .4 / q, .13 / q, 'triangle'); noise(3200, 700, 1, .16, .34); }, tick: () => tone(1500, 1300, .03, .08, 'square'), land_heavy: () => { tone(120, 38, .22, .4); noise(600, 120, .8, .16, .25, 'lowpass'); },
  collapse: () => { for (let i = 0; i < 12; i++) { noise(1400 - i * 80, 200, 1.2, .14, .24, 'bandpass', i * .12); tone(300 + Math.random() * 300, 110, .14, .1, 'triangle', i * .12 + .03); } tone(90, 28, 1.6, .5, 'sine', .2); },
  victory: () => { [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => { const f = 262 * Math.pow(2, n / 12); tone(f, f, .7, .12, 'triangle', i * .1); tone(f / 2, f / 2, .7, .07, 'sawtooth', i * .1); }); [0, 4, 7, 12].forEach(n => { const f = 523 * Math.pow(2, n / 12); tone(f, f, 1.6, .09, 'triangle', .8); }); },
  star: k => [0, 4, 7, 12].forEach((n, i) => { tone(660 * k * Math.pow(2, n / 12), 660 * k * Math.pow(2, n / 12), .32, .13, 'sine', i * .055); tone(1320 * k * Math.pow(2, n / 12), 1320 * k * Math.pow(2, n / 12), .18, .035, 'triangle', i * .055); }),
  switch: () => { tone(120, 46, .3, .4); noise(300, 90, .8, .25, .3, 'lowpass'); tone(330, 330, .22, .1, 'triangle', .12); tone(494, 494, .4, .1, 'triangle', .24); },
  gate: () => { for (let i = 0; i < 7; i++) noise(260 + i * 20, 140, 3, .12, .16, 'bandpass', i * .13); tone(80, 62, 1, .14, 'triangle'); },
  puff: () => { noise(900, 260, .7, .2, .28, 'lowpass'); tone(420, 760, .12, .1, 'sine', .03); },
  smash: () => { tone(130, 32, .42, .6); noise(900, 80, .6, .4, .45, 'lowpass'); }, windup: () => tone(160, 300, .22, .12, 'triangle'),
  kick: () => { noise(900, 4200, 1.2, .2, .32); tone(300, 130, .16, .14, 'triangle'); },
  blow: () => { for (let i = 0; i < 5; i++) tone(420 + i * 90, 620 + i * 120, .09, .08, 'sine', i * .06); noise(1600, 900, .8, .3, .06); },
  bubble: () => { tone(300, 780, .16, .24); tone(520, 1100, .14, .1, 'sine', .04); }, pop: () => { tone(900, 200, .07, .2); noise(3200, 1200, 1, .06, .16); },
  roll: () => { tone(220, 420, .14, .18, 'triangle'); noise(500, 900, 1, .14, .1); }, charge: () => { noise(400, 2600, .9, .42, .24); tone(170, 420, .35, .12, 'sawtooth'); },
  crunch: () => { for (let i = 0; i < 4; i++) noise(2600 - i * 300, 900, 1.4, .06, .26, 'bandpass', i * .035); },
  wood: () => { for (let i = 0; i < 6; i++) { tone(300 + Math.random() * 360, 140, .09, .15, 'triangle', i * .035); noise(1500, 500, 2, .07, .18, 'bandpass', i * .035); } },
  bamboo: () => { for (let i = 0; i < 6; i++) tone(620 + Math.random() * 520, 420, .1, .15, 'triangle', i * .045); noise(2400, 700, 1, .22, .2); },
  stone: () => { tone(110, 40, .3, .4); for (let i = 0; i < 7; i++) noise(700 - i * 50, 200, 1.4, .1, .24, 'lowpass', i * .045); },
  drum: () => { tone(170, 62, .5, .6); noise(500, 120, .8, .1, .24, 'lowpass'); }, deny: () => { tone(200, 150, .12, .16, 'triangle'); tone(170, 120, .14, .16, 'triangle', .1); },
  hurt: () => { tone(420, 180, .24, .2, 'triangle'); noise(700, 300, 1, .14, .14); }, splash: () => { noise(1400, 300, .6, .55, .4, 'lowpass'); for (let i = 0; i < 4; i++) tone(500 + i * 130, 900 + i * 90, .08, .07, 'sine', .12 + i * .07); },
  checkpoint: () => [0, 7, 12].forEach((n, i) => tone(392 * Math.pow(2, n / 12), 392 * Math.pow(2, n / 12), .5, .13, 'triangle', i * .1)), heart: () => [0, 5].forEach((n, i) => tone(587 * Math.pow(2, n / 12), 587 * Math.pow(2, n / 12), .3, .14, 'sine', i * .09)),
  acorn: () => { [0, 4, 7, 11, 14, 19].forEach((n, i) => { const f = 523 * Math.pow(2, n / 12); tone(f, f, .5, .13, 'triangle', i * .07); tone(f * 2, f * 2.01, .35, .05, 'sine', i * .07 + .02); }); noise(5200, 8200, 1, .7, .035, 'highpass', .1); },
  totem: k => { tone(392 * k, 392 * k, .5, .16, 'triangle'); tone(784 * k, 788 * k, .7, .07, 'sine', .03); }, medal: () => [0, 7, 12, 16, 19].forEach((n, i) => { const f = 440 * Math.pow(2, n / 12); tone(f, f, .45, .13, 'triangle', i * .08); tone(f / 2, f / 2, .5, .06, 'sine', i * .08); }),
  achieve: () => { [0, 5, 9, 12].forEach((n, i) => { const f = 587 * Math.pow(2, n / 12); tone(f, f, .5 + i * .1, .12, 'triangle', i * .09); }); tone(2350, 2360, .8, .03, 'sine', .3); }, focus: () => tone(760, 860, .04, .06, 'triangle'), hardon: () => { noise(260, 1500, .9, .45, .24); tone(98, 196, .4, .2, 'sawtooth'); tone(294, 294, .5, .09, 'triangle', .16); },
  /* secret shrines and their surprises */
  chime: k => { tone(1568 * k, 1560 * k, .9, .035, 'sine'); tone(2349 * k, 2340 * k, .7, .02, 'sine', .09); }, secret: () => { [0, 7, 12, 16, 19, 24].forEach((n, i) => { const f = 523 * Math.pow(2, n / 12); tone(f, f, .8, .1, 'sine', i * .06); tone(f * 2.76, f * 2.75, .3, .02, 'sine', i * .06); }); },
  firework: k => { tone(420 * k, 1500 * k, .16, .035, 'sine'); noise(900 * k, 180, .7, .5, .16, 'lowpass', .14); for (let i = 0; i < 5; i++) noise(4200 + Math.random() * 2600, 3000, 3, .05, .05, 'bandpass', .24 + i * .06 + Math.random() * .04); },
  march: k => { tone(523 * k, 523 * k, .2, .09, 'triangle'); tone(1046 * k, 1046 * k, .12, .025, 'square'); noise(2400, 1500, 1, .05, .05, 'highpass'); }, pip: k => tone(880 * k, 1180 * k, .13, .08, 'triangle'),
  sing: k => { tone(392 * k, 394 * k, .75, .1, 'sine'); tone(784 * k, 790 * k, .6, .035, 'triangle', .02); tone(588 * k, 588 * k, .5, .02, 'sine', .04); }, chord: () => [0, 4, 7, 12, 16].forEach((n, i) => { const f = 392 * Math.pow(2, n / 12); tone(f, f, 1.8, .06, 'sine', i * .05); }),
  ui: () => tone(520, 700, .07, .12, 'triangle'), start: () => [0, 4, 7, 12, 16].forEach((n, i) => tone(330 * Math.pow(2, n / 12), 330 * Math.pow(2, n / 12), .4, .11, 'triangle', i * .07)),
  clear: () => { [0, 4, 7, 12, 7, 12, 16, 19].forEach((n, i) => { tone(392 * Math.pow(2, n / 12), 392 * Math.pow(2, n / 12), .5, .13, 'triangle', i * .13); tone(196 * Math.pow(2, n / 12), 196 * Math.pow(2, n / 12), .5, .07, 'sine', i * .13); }); }
};
FB.Audio = {
  unlock() { if (!ensure()) return; if (ctx.state === 'suspended' && !paused) ctx.resume().catch(() => {}); this.ambience(true); if (wanted && !musicStop) this.playMusic(wanted); },
  sfx(n, k) { if (!ctx || !on || !hostOn || paused || ctx.state !== 'running' || !SFX[n]) return; const t = ctx.currentTime; if (last[n] && t - last[n] < .045) return; last[n] = t; try { SFX[n](k || 1); } catch (e) { /* audio must never break play */ } },
  /* master, music and effects sliders, each 0..1 */
  setVolumes(m, b, s) { vol = [m, b, s]; if (ctx) apply(); }, get volumes() { return vol.slice(); },
  setEnabled(v) { on = !!v; if (ctx) apply(); }, setHostEnabled(v) { hostOn = !!v; if (ctx) apply(); }, get music() { return musicStop ? wanted : null; }, get enabled() { return on && hostOn; }, get userEnabled() { return on; },
  setPaused(v) { paused = !!v; if (ctx) { apply(); if (v) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); } },
  /* ambience bed per place: garden breeze + birds, canyon wind + falls, foundry hum + distant hammers, arena rumble */
  setPlace(id) { if (place === id) return; place = id; if (amb) { this.ambience(false); this.ambience(true); } },
  ambience(v) {
    if (!ctx) return; if (v && !amb) {
      const c = { courtyard: [420, .02, .01, .13], canyon: [680, .05, .024, .09], foundry: [170, .06, .012, .31], boss: [130, .07, .02, .17], sky: [520, .034, .02, .08] }[place] || [420, .02, .01, .13];
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.value = c[0]; g.gain.value = c[1]; l.frequency.value = c[3]; lg.gain.value = c[2]; l.connect(lg); lg.connect(g.gain); s.connect(f); f.connect(g); g.connect(fxBus); s.start(); l.start(); amb = { s, l, g };
    } else if (!v && amb) { amb.s.stop(); amb.l.stop(); amb.g.disconnect(); amb = null; }
  },
  update(dt) {
    if (!ctx || ctx.state !== 'running' || !amb || !on || !hostOn) return; birdT -= dt; if (birdT > 0) return;
    if (place === 'foundry' || place === 'boss') { birdT = 2.5 + Math.random() * 5; const f = 500 + Math.random() * 500; tone(f, f * .97, .5, .012, 'triangle', 0); noise(1800, 900, 2, .06, .015); return; }
    if (place === 'sky') { birdT = 3 + Math.random() * 4; const f = [784, 880, 1047, 1175, 1319][(Math.random() * 5) | 0]; tone(f, f, 1.1, .016, 'sine'); tone(f * 1.5, f * 1.5, .9, .009, 'sine', .16); return; }
    birdT = 4 + Math.random() * 7; const b = (place === 'canyon' ? 1500 : 2100) + Math.random() * 900, n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) tone(b * (1 + (i & 1) * .14), b * 1.2, .09, .02, 'sine', i * .13);
  },
  registerMusic(id, fn) { music[id] = fn; }, playMusic(id) { if (id === wanted && musicStop) return; wanted = id; if (!ctx) return; this.stopMusic(true); if (music[id]) musicStop = music[id](ctx, musBus) || null; }, stopMusic(keep) { if (musicStop) { try { musicStop(); } catch (e) { /* already stopped */ } } musicStop = null; if (!keep) wanted = null; }
};
})();
