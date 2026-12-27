/* Five Bears Adventure 3D - music.js
 * Procedural score: a small look-ahead sequencer with synthesised instruments, one arrangement per place.
 * Every song is { bpm, bars, swing, init(kit), step(kit, bar, s16, t, d) } and is registered on FB.Audio.
 */
(function () {
'use strict';
const FB = window.FB, A = FB.Audio;
const hz = n => 440 * Math.pow(2, (n - 69) / 12);

/* ------------------------------------------------------------- instruments */
function Kit(ctx, out) {
  const len = ctx.sampleRate, nb = ctx.createBuffer(1, len, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < len; i++) nd[i] = Math.random() * 2 - 1;
  const bus = ctx.createGain(); bus.gain.value = 0; bus.gain.setTargetAtTime(1, ctx.currentTime, .5); bus.connect(out);
  /* short feedback echo gives the dry synth voices some room */
  const send = ctx.createGain(), dl = ctx.createDelay(1), fb = ctx.createGain(), lp = ctx.createBiquadFilter(); send.gain.value = .3; dl.delayTime.value = .27; fb.gain.value = .34; lp.type = 'lowpass'; lp.frequency.value = 2100; send.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(bus);
  const wave = {}; /* plucked-string wavetable */
  { const n = 14, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) im[i] = Math.sin(i * .62) / Math.pow(i, 1.25); wave.pluck = ctx.createPeriodicWave(re, im); }
  const osc = (type, f, t, end) => { const o = ctx.createOscillator(); if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type); o.frequency.setValueAtTime(f, t); o.start(t); o.stop(end); return o; };
  const env = (t, a, v, d, wet) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(bus); if (wet) g.connect(send); return g; };
  const hiss = (t, d, type, f, q, v) => { const s = ctx.createBufferSource(), w = ctx.createBiquadFilter(), g = env(t, .002, v, d); s.buffer = nb; s.loop = true; w.type = type; w.frequency.value = f; w.Q.value = q; s.connect(w); w.connect(g); s.start(t, Math.random() * .8); s.stop(t + d + .05); };
  return {
    guitar(n, t, v, d) { const f = hz(n), g = env(t, .004, v, d || 1.1, 1), l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(Math.min(5200, f * 9), t); l.frequency.exponentialRampToValueAtTime(f * 2.2, t + .35); osc(wave.pluck, f, t, t + (d || 1.1) + .1).connect(l); l.connect(g); },
    koto(n, t, v, d) { const f = hz(n), g = env(t, .002, v, d || 1.3, 1), l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = 2; l.frequency.setValueAtTime(Math.min(7000, f * 12), t); l.frequency.exponentialRampToValueAtTime(f * 1.6, t + .5); const o = osc('sawtooth', f * 1.012, t, t + (d || 1.3) + .1); o.frequency.exponentialRampToValueAtTime(f, t + .06); o.connect(l); l.connect(g); },
    bass(n, t, v, d) { const f = hz(n), g = env(t, .008, v, d || .5); osc('triangle', f, t, t + (d || .5) + .1).connect(g); osc('sine', f, t, t + (d || .5) + .1).connect(g); },
    flute(n, t, v, d, from) { const f = hz(n), g = ctx.createGain(), o = osc('sine', from ? hz(from) : f, t, t + d + .3), h = osc('triangle', f, t, t + d + .3), hg = ctx.createGain(), vb = osc('sine', 5.1, t, t + d + .3), vg = ctx.createGain(); if (from) o.frequency.exponentialRampToValueAtTime(f, t + .09); hg.gain.value = .22; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .011, t + Math.min(.5, d)); vb.connect(vg); vg.connect(o.frequency); vg.connect(h.frequency); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .07); g.gain.setTargetAtTime(v * .75, t + .1, .3); g.gain.setTargetAtTime(.0001, t + d, .07); o.connect(g); h.connect(hg); hg.connect(g); g.connect(bus); g.connect(send); hiss(t, .14, 'bandpass', f * 2, 2, v * .22); },
    pad(ns, t, v, d, cut) { const l = ctx.createBiquadFilter(), g = ctx.createGain(); l.type = 'lowpass'; l.frequency.setValueAtTime((cut || 700) * .6, t); l.frequency.linearRampToValueAtTime(cut || 700, t + d * .5); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .3); g.gain.setTargetAtTime(.0001, t + d * .85, d * .12); l.connect(g); g.connect(bus); for (const n of ns) for (const q of [-4, 5]) { const o = osc('sawtooth', hz(n), t, t + d * 1.5); o.detune.value = q; o.connect(l); } },
    brass(ns, t, v, d) { const l = ctx.createBiquadFilter(), g = env(t, .025, v, d, 1); l.type = 'lowpass'; l.Q.value = 1.5; l.frequency.setValueAtTime(420, t); l.frequency.linearRampToValueAtTime(2300, t + .06); l.frequency.exponentialRampToValueAtTime(500, t + d); l.connect(g); for (const n of ns) for (const q of [-6, 6]) { const o = osc('sawtooth', hz(n), t, t + d + .1); o.detune.value = q; o.connect(l); } },
    strings(n, t, v, d) { const l = ctx.createBiquadFilter(), g = env(t, .015, v, d, 1); l.type = 'lowpass'; l.frequency.value = 1500; l.connect(g); for (const q of [-7, 6]) { const o = osc('sawtooth', hz(n), t, t + d + .1); o.detune.value = q; o.connect(l); } },
    clav(n, t, v) { const f = hz(n), g = env(t, .002, v, .22, 1), l = ctx.createBiquadFilter(); l.type = 'bandpass'; l.frequency.value = f * 3; l.Q.value = .8; osc('square', f, t, t + .3).connect(l); l.connect(g); },
    kick(t, v) { const g = env(t, .003, v, .24), o = osc('sine', 118, t, t + .3); o.frequency.exponentialRampToValueAtTime(42, t + .12); o.connect(g); },
    taiko(t, v, f) { const g = env(t, .003, v, .55, 1), o = osc('sine', f || 96, t, t + .7); o.frequency.exponentialRampToValueAtTime((f || 96) * .55, t + .2); o.connect(g); hiss(t, .06, 'lowpass', 900, .7, v * .5); },
    brush(t, v) { hiss(t, .13, 'bandpass', 2600, .6, v); }, snare(t, v) { hiss(t, .15, 'highpass', 1500, .5, v); const g = env(t, .002, v * .7, .1), o = osc('triangle', 190, t, t + .2); o.connect(g); },
    hat(t, v, d) { hiss(t, d || .035, 'highpass', 7200, .7, v); }, shaker(t, v) { hiss(t, .055, 'bandpass', 5200, 1.2, v); },
    block(t, v, f) { const g = env(t, .001, v, .07, 1), o = osc('triangle', f || 820, t, t + .1); o.frequency.exponentialRampToValueAtTime((f || 820) * .8, t + .06); o.connect(g); },
    anvil(t, v, f) { f = f || 1240; for (const q of [1, 1.51, 2.37]) { const g = env(t, .001, v / q, .3 / q, 1); osc('sine', f * q, t, t + .4).connect(g); } hiss(t, .02, 'highpass', 5000, 1, v); },
    stop() { const t = ctx.currentTime; bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(0, t, .12); setTimeout(() => { try { bus.disconnect(); dl.disconnect(); fb.disconnect(); } catch (e) { /* already gone */ } }, 900); }
  };
}

/* --------------------------------------------------------------- sequencer */
function song(def) {
  return (ctx, out) => {
    const K = Kit(ctx, out), d = 60 / def.bpm / 4; let n = 0, t = ctx.currentTime + .12, dead = false, timer = 0;
    const tick = () => { if (dead) return; const now = ctx.currentTime; if (t < now - .4) { /* tab slept: skip ahead instead of bursting */ const k = Math.ceil((now - t) / d); n += k; t += k * d; } while (t < now + .28) { const bar = Math.floor(n / 16) % def.bars, s = n % 16, sw = s & 1 ? d * (def.swing || 0) : 0; try { def.step(K, bar, s, t + sw, d); } catch (e) { /* music must never break play */ } n++; t += d; } timer = setTimeout(tick, 90); };
    tick(); return () => { dead = true; clearTimeout(timer); K.stop(); };
  };
}
/* melodies are strings of [bar, step, note, lengthInSteps] */
const line = a => { const m = {}; a.forEach(q => { (m[q[0] * 16 + q[1]] = m[q[0] * 16 + q[1]] || []).push(q); }); return m; };

/* title + world 1: sunny lo-fi bossa on nylon guitar */
const BO = [[41, 60, 64, 67, 72], [40, 59, 62, 67, 71], [38, 57, 60, 65, 69], [43, 57, 59, 65, 69], [41, 60, 64, 67, 72], [45, 60, 64, 67, 71], [46, 58, 62, 65, 69], [43, 59, 62, 65, 69]];
const BM = line([[0, 2, 76, 3], [0, 6, 79, 4], [0, 11, 77, 2], [0, 14, 76, 4], [1, 4, 74, 6], [2, 2, 72, 3], [2, 6, 74, 3], [2, 10, 77, 4], [3, 0, 74, 8], [4, 2, 76, 3], [4, 6, 79, 3], [4, 10, 84, 5], [5, 2, 83, 3], [5, 6, 79, 6], [6, 2, 77, 3], [6, 6, 74, 3], [6, 10, 70, 4], [7, 0, 71, 4], [7, 6, 74, 6]]);
const bossa = lead => song({ bpm: lead ? 98 : 84, bars: 16, swing: .12, step(K, b, s, t, d) {
  const c = BO[b % 8], hit = [0, 3, 6, 10, 13]; if (s === 0) K.bass(c[0], t, .3, .5); if (s === 6 || s === 14) K.bass(c[0] + 7, t, .17, .22); if (s === 8) K.bass(c[0], t, .22, .4);
  if (hit.includes(s)) for (let i = 1; i < 5; i++) K.guitar(c[i], t + i * .012, .055, s === 0 ? 1 : .5);
  if (lead) { if (s % 2 === 0) K.shaker(t, s % 4 === 0 ? .035 : .055); if ([0, 6, 12].includes(s) && b & 1 || [4, 10].includes(s) && !(b & 1)) K.block(t, .05, 760); if (s === 4 || s === 12) K.brush(t, .05); if (s === 0 || s === 8) K.kick(t, .16); }
  const m = BM[(b % 8) * 16 + s]; if (m && (lead || b >= 8)) for (const q of m) { if (b < 8) K.guitar(q[2], t, .15, q[3] * d + .5); else K.flute(q[2], t, .085, q[3] * d * .9); }
} });
/* world 2: misty canyon - koto ostinato, bamboo flute, distant drums */
const CC = [[38, 57, 62, 64, 69], [38, 57, 60, 64, 69], [34, 58, 62, 65, 69], [36, 55, 60, 64, 67], [38, 57, 62, 64, 69], [41, 57, 60, 65, 69], [43, 58, 62, 67, 70], [45, 57, 61, 64, 69]];
const CM = line([[0, 0, 81, 10], [0, 12, 79, 4], [1, 0, 76, 12], [2, 0, 74, 4], [2, 4, 77, 4], [2, 8, 81, 8], [3, 0, 79, 6], [3, 6, 76, 10], [4, 0, 86, 8], [4, 8, 84, 4], [4, 12, 81, 4], [5, 0, 84, 6], [5, 6, 81, 10], [6, 0, 79, 4], [6, 4, 77, 4], [6, 8, 74, 8], [7, 0, 76, 8], [7, 8, 73, 8]]);
const canyon = song({ bpm: 88, bars: 16, step(K, b, s, t, d) {
  const c = CC[b % 8], arp = [1, 3, 4, 2, 3, 4, 1, 3]; if (s % 2 === 0) K.koto(c[arp[s / 2]] + (s === 4 || s === 10 ? 12 : 0), t, s % 4 === 0 ? .085 : .05, 1.1);
  if (s === 0) { K.pad(c.slice(1, 4), t, .022, d * 16, 620); K.bass(c[0], t, .24, 1.3); } if (s === 10) K.bass(c[0] + 7, t, .12, .5);
  if (s === 0) K.taiko(t, .3, 78); if (s === 7 && b & 1) K.taiko(t, .13, 104); if (s === 12) K.taiko(t, .17, 92); if (b % 4 === 3 && s >= 12) K.taiko(t, .08 + (s - 12) * .03, 118);
  if ([3, 6, 11, 14].includes(s)) K.block(t, .045, s === 6 ? 1040 : 880); if (s % 4 === 2) K.shaker(t, .035);
  const m = CM[(b % 8) * 16 + s]; if (m && b >= 4) for (const q of m) K.flute(q[2] - (b < 8 ? 0 : 0), t, .1, q[3] * d * .93, q[1] === 0 ? q[2] - 2 : 0); if (b < 4 && s === 8 && b & 1) K.flute([81, 79][b >> 1], t, .05, d * 7);
} });
/* world 3: swinging clockwork workshop */
const FC = [[40, 59, 62, 67], [40, 59, 62, 67], [45, 57, 61, 67], [45, 57, 61, 64], [40, 59, 62, 67], [43, 59, 62, 66], [48, 55, 60, 64], [47, 57, 63, 66]];
const FM = line([[0, 0, 71, 3], [0, 3, 74, 3], [0, 6, 76, 4], [0, 12, 74, 2], [0, 14, 71, 2], [1, 0, 67, 3], [1, 3, 69, 3], [1, 6, 71, 7], [2, 0, 73, 3], [2, 3, 76, 3], [2, 6, 79, 4], [2, 12, 76, 4], [3, 2, 73, 3], [3, 6, 69, 7], [4, 0, 71, 3], [4, 3, 74, 3], [4, 6, 79, 4], [4, 12, 78, 4], [5, 0, 74, 6], [5, 8, 71, 6], [6, 0, 72, 3], [6, 3, 76, 3], [6, 6, 79, 6], [7, 0, 78, 4], [7, 4, 75, 4], [7, 8, 71, 6]]);
const foundry = song({ bpm: 112, bars: 16, swing: .28, step(K, b, s, t, d) {
  const c = FC[b % 8], w = [0, 7, 10, 12, 10, 7, 5, 3]; K.block(t, s % 4 === 0 ? .07 : s % 2 === 0 ? .045 : .02, s % 4 === 0 ? 1500 : 1150);
  if (s % 4 === 0) K.bass(c[0] + (s === 0 ? 0 : w[(b * 3 + s / 4) % 8]), t, .28, .3); if (s === 14) K.bass(c[0] + 7, t, .15, .16); if (s === 0 || s === 8 || s === 11) K.kick(t, .3); if (s === 4 || s === 12) { K.brush(t, .13); K.anvil(t, s === 12 ? .035 : .02, 1390); }
  if (s % 2 === 0) K.hat(t, s % 4 === 2 ? .05 : .025); if ([3, 6, 11].includes(s)) for (let i = 1; i < 4; i++) K.clav(c[i], t, .05); if (s === 0 && b % 2 === 0) K.pad(c.slice(1), t, .014, d * 30, 900);
  const m = FM[(b % 8) * 16 + s]; if (m && b >= 2) for (const q of m) { if (b < 8) K.koto(q[2], t, .12, q[3] * d + .3); else { K.brass([q[2] - 12, q[2]], t, .04, q[3] * d + .1); } } if (b % 8 === 7 && s === 12) K.anvil(t, .06, 930);
} });
/* boss: driving drums, low string ostinato, brass calls */
const XR = [36, 36, 32, 34, 36, 36, 41, 43], XO = [0, 0, 12, 0, 7, 0, 10, 7, 0, 0, 12, 0, 8, 7, 3, 2];
const boss = song({ bpm: 138, bars: 16, step(K, b, s, t, d) {
  const r = XR[b % 8]; K.strings(r + 12 + XO[s], t, s % 4 === 0 ? .075 : .045, .13); if (s % 8 === 0) K.bass(r, t, .3, .45); if (s === 6 || s === 14) K.bass(r, t, .2, .15);
  if ([0, 3, 6, 10].includes(s)) K.taiko(t, s === 0 ? .42 : .26, s === 0 ? 82 : 98); if (s === 4 || s === 12) K.snare(t, .13); if (s % 2 === 0) K.hat(t, .04); if (b % 4 === 3 && s >= 8) K.taiko(t, .12 + (s - 8) * .025, 122 - s * 2);
  const maj = [36, 41, 43].includes(r) ? [0, 3, 7] : [0, 4, 7]; if ((s === 0 && b % 2 === 0) || (s === 6 && b % 4 === 1)) K.brass(maj.map(q => r + 24 + q), t, .045, .4);
  if (b >= 8) { const q = { 0: [72, 6], 6: [75, 2], 8: [79, 8], 16: [77, 6], 22: [75, 2], 24: [74, 8], 32: [72, 4], 36: [75, 4], 40: [80, 8], 48: [79, 4], 52: [77, 4], 56: [74, 8] }[((b % 4) * 16) + s]; if (q) K.brass([q[0], q[0] - 12], t, .055, q[1] * d + .08); }
} });
/* victory dance */
const VC = [[48, 60, 64, 67], [45, 60, 64, 69], [41, 60, 65, 69], [43, 59, 62, 67]], VM = line([[0, 0, 79, 3], [0, 3, 76, 3], [0, 6, 79, 2], [0, 8, 84, 6], [1, 0, 81, 3], [1, 3, 76, 3], [1, 6, 81, 2], [1, 8, 88, 6], [2, 0, 86, 3], [2, 3, 84, 3], [2, 6, 81, 2], [2, 8, 84, 6], [3, 0, 83, 4], [3, 4, 86, 4], [3, 8, 91, 7]]);
const victory = song({ bpm: 124, bars: 8, swing: .15, step(K, b, s, t, d) {
  const c = VC[b % 4]; if (s % 4 === 0) { K.kick(t, .34); K.bass(c[0] + (s % 8 ? 7 : 0), t, .24, .2); } if (s % 8 === 4) { K.snare(t, .1); K.brush(t, .1); } if (s % 2 === 0) K.shaker(t, .05); if ([2, 6, 10, 14].includes(s)) for (let i = 1; i < 4; i++) K.guitar(c[i], t + i * .008, .06, .3); if (s === 7 || s === 15) K.taiko(t, .14, 120);
  const m = VM[(b % 4) * 16 + s]; if (m) for (const q of m) { K.guitar(q[2], t, .14, .8); if (b >= 4) K.brass([q[2] - 12, q[2] - 5], t, .03, q[3] * d); }
} });
/* bonus stage: a bright lantern-festival lullaby that skips along on plucked strings */
const SC = [[43, 59, 62, 67, 71], [40, 59, 64, 67, 71], [48, 60, 64, 67, 72], [50, 57, 62, 66, 69], [43, 59, 62, 67, 71], [47, 59, 62, 66, 71], [48, 60, 64, 67, 74], [50, 57, 62, 66, 72]];
const SM = line([[0, 0, 83, 3], [0, 4, 86, 3], [0, 8, 91, 6], [1, 0, 88, 3], [1, 4, 86, 3], [1, 8, 83, 6], [2, 0, 84, 3], [2, 4, 88, 3], [2, 8, 86, 4], [2, 12, 84, 3], [3, 0, 81, 10], [4, 0, 83, 3], [4, 4, 86, 3], [4, 8, 91, 6], [5, 0, 90, 3], [5, 4, 86, 3], [5, 8, 83, 6], [6, 0, 84, 3], [6, 4, 83, 3], [6, 8, 79, 4], [6, 12, 81, 3], [7, 0, 79, 10]]);
const sky = song({ bpm: 104, bars: 16, swing: .14, step(K, b, s, t, d) {
  const c = SC[b % 8], arp = [1, 3, 4, 3, 2, 4, 3, 4]; if (s % 2 === 0) K.koto(c[arp[s / 2]] + 12, t, s % 4 === 0 ? .06 : .036, .9); if (s === 0 || s === 8) K.bass(c[0] + (s ? 7 : 0), t, .22, .6);
  if (s === 0) K.pad(c.slice(1, 4), t, .018, d * 16, 900); if (s % 4 === 2) K.shaker(t, .035); if (s === 4 || s === 12) K.brush(t, .05); if (s === 0 || s === 10) K.kick(t, .16); if ([3, 11].includes(s) && b & 1) K.block(t, .04, 1180);
  const m = SM[(b % 8) * 16 + s]; if (m) for (const q of m) { if (b < 8) K.guitar(q[2], t, .12, q[3] * d + .5); else { K.flute(q[2] - 12, t, .08, q[3] * d * .9); K.guitar(q[2], t, .05, .6); } }
} });
A.registerMusic('sky', sky); A.registerMusic('title', bossa(false)); A.registerMusic('courtyard', bossa(true)); A.registerMusic('canyon', canyon); A.registerMusic('foundry', foundry); A.registerMusic('boss', boss); A.registerMusic('victory', victory);
})();
