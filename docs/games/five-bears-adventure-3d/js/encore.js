/* Five Bears Adventure 3D - encore.js
 * Second playthrough: when it is switched on every stage gets one playful extra rule.
 *   courtyard  low-gravity moon hop + drifting lanterns      canyon   giant-head bears + tailwind gusts
 *   foundry    golden turbo gears (mech.js) + hidden trophy  arena    crowned golem with a star ring (boss.js)
 *   sky        rainbow party
 */
(function () {
'use strict';
const FB = window.FB, M = FB.M, E = FB.Ent, set = E.set, SPR = FB.SPR, TAU = Math.PI * 2, NAMES = ['moonHop', 'giantHeads', 'goldenTurbo', 'goldenCrown', 'rainbowParty'];
const hue = (h, l, k) => { const f = n => { const q = (n + h * 6) % 6; return M.clamp(Math.min(q, 4 - q), 0, 1); }, a = [f(5), f(3), f(1)].map(v => 1 - v); return a.map(v => M.lerp(1, v, k === undefined ? .75 : k) * (l || 1)); };
let env0 = null, gust = 0, gT = 0;

/* secret golden bear trophy */
E.goldTrophy = (W, x, y, z) => {
  const mesh = W.mesh('goldbear', g => {
    g.mat('stone', '#7c6a86', { uvs: .8 }); g.lathe([[.5, 0], [.48, .1], [.4, .16], [.36, .34], [.42, .4], [0, .4]], 24, 1, 1); g.mat('flat', '#e8a020', { gloss: .9, emis: .03 }); g.at(0, .68, 0, 0, 0, 0, () => g.ell(.27, .3, .24, 22, 14)); g.at(0, 1.13, 0, 0, 0, 0, () => g.ell(.34, .3, .3, 24, 16)); for (const s of [-1, 1]) { g.at(s * .25, 1.38, 0, 0, 0, 0, () => g.ell(.12, .12, .07, 14, 9)); g.at(s * .13, .45, .15, 0, 0, 0, () => g.ell(.11, .09, .16, 12, 8)); g.at(s * .3, .92, .06, 0, 0, s * -.7, () => g.ell(.08, .19, .08, 12, 8)); }
    g.mat('flat', '#ffdf8a', { gloss: .8, emis: .05 }); g.at(0, 1.05, .25, 0, 0, 0, () => g.ell(.15, .11, .09, 16, 10)); g.at(0, .68, .13, 0, 0, 0, () => g.ell(.17, .2, .14, 16, 10)); g.mat('flat', '#5a3310', { gloss: .9 }); g.at(0, 1.1, .335, 0, 0, 0, () => g.ell(.05, .035, .025, 12, 8)); for (const s of [-1, 1]) g.at(s * .14, 1.17, .255, 0, 0, 0, () => g.ell(.045, .055, .03, 12, 9)); g.mat('flat', '#ffffff', { emis: .8 }); for (const s of [-1, 1]) g.at(s * .14 + .015, 1.19, .283, 0, 0, 0, () => g.ell(.016, .018, .008, 8, 6)); g.mat('flat', '#ff9d7a', { emis: .2 }); for (const s of [-1, 1]) g.at(s * .235, 1.08, .2, 0, s * .7, 0, () => g.ell(.05, .03, .02, 10, 6)); });
  const o = W.obj(mesh); W.lights.push({ x, y: y + 1.4, z: z + .4, r: 4, c: [.6, .42, .16] });
  W.ents.push({ type: 'trophy', x, y: y + .8, z, done: false, t: 0, got: 0, update(dt, G) {
    this.t += dt; if (this.done) { this.got += dt; const p = G.player, k = Math.min(1, this.got * 2); set(o, M.lerp(x, p.x, k), M.lerp(y, p.y + p.h + .25, k), M.lerp(z, p.z, k), 0, this.t * 7, 0, Math.max(.001, 1.1 * (1 - M.smooth(1.1, 1.6, this.got)))); if (this.got > 1.6) o.vis = false; return; }
    set(o, x, y, z, 0, Math.sin(this.t * .8) * .5, 0, 1.1); const p = G.player; if (G.mode === 'playing' && Math.hypot(p.x - x, p.z - z) < p.r + .75 && Math.abs(p.y - y) < 1.6) { this.done = true; G.save.gt = 1; G.persist(); G.sfx('achieve'); G.pickupFx(x, y + 1, z, true); G.hitstop(.06); G.bears[p.id].smile(2.5); G.ring(x, y + .1, z, 3, [1, .85, .35]); G.sparks(x, y + 1, z, 26, [[1, .85, .3], [1, 1, .8]], 5); }
  }, render(X) { if (this.done) return; X.sprite(x, y + .9, z, 3.2, 3.2, this.t * .2, 1, .8, .3, .2, 1, SPR.glow); for (let i = 0; i < 3; i++) { const a = this.t * 1.3 + i * TAU / 3, s = .2 + .06 * Math.sin(this.t * 5 + i); X.sprite(x + Math.sin(a) * .8, y + .9 + Math.sin(a * 1.7) * .5, z + Math.cos(a) * .8, s, s, a, 1, .92, .6, 1, 1, SPR.spark); } } });
};

const Encore = FB.Encore = {
  NAMES, hue, active: G => (G.W && G.W.ng ? NAMES[G.world] : null),
  /* back to the ordinary rules; runs before every stage load */
  reset(G) { G.gravK = G.spdK = G.bncK = 1; env0 = null; gust = gT = 0; for (const id in G.bears) G.bears[id].headK = 1; },
  build(i, B, W, G) {
    if (i === 0) { G.gravK = .55; G.bncK = .86; E.skyLanterns(W, { n: 16, lo: 1.5, hi: 14, r0: 10, r1: 26 }); }
    else if (i === 2) E.goldTrophy(W, -2.5, B.ground(-2.5, 7.6) > -50 ? B.ground(-2.5, 7.6) : 0, 7.6);
    else if (i === 4) {
      if (W.skyLant) W.skyLant.hue = (k, t) => hue((k * .137 + t * .06) % 1, 1.1, .8);
      /* a big rainbow stays on the horizon */
      const bow = W.obj(W.mesh('rainbow', g => { ['#ff6b6b', '#ffab4a', '#ffe25a', '#6fd982', '#5fb4f5', '#a981f0'].forEach((c, k) => { g.mat('flat', c, { emis: .75 }); g.torus(1 - k * .035, .0185, 90, 6); }); }), { shadow: false });
      W.ents.push({ type: 'decor', x: 0, y: 0, z: 0, update(dt, G) { const f = G.mode === 'playing' || G.mode === 'paused' ? G.player : G.stage || G.player; set(bow, f.x - 8, f.y - 16, f.z - 86, 0, 0, 0, 46, 46, 8); } });
    }
  },
  step(dt, G) {
    const W = G.W; if (!W || !W.ng) return; const P = G.player, R = Math.random, play = G.mode === 'playing';
    if (G.world === 1) {
      for (const id in G.bears) { const b = G.bears[id]; b.headK = M.damp(b.headK, 1.42, 3, dt); }
      if (play) { gT += dt; const was = gust, on = gT % 7 > 4.8; gust = M.damp(gust, on ? 1 : 0, 5, dt); if (on && was < .02 && !this._g) { this._g = true; G.sfx('gust'); } if (!on) this._g = false; G.spdK = 1 + .35 * gust;
        if (gust > .25 && R() < dt * 30 * gust) { const s = Math.sin(P.heading), c = Math.cos(P.heading), k = (R() - .5) * 5; G.eng.spawn({ x: P.x - s * 4 + c * k, y: P.y + .2 + R() * 2.4, z: P.z - c * 4 - s * k, vx: s * 12, vz: c * 12, life: .6, s0: .1 + R() * .06, s1: .05, vr: 6, rot: R() * 6, c: R() < .5 ? [.85, 1, .7] : [1, 1, 1], a: .85, spr: R() < .6 ? SPR.leaf : SPR.spark, add: 0 }); } }
    } else if (G.world === 4) {
      const e = W.playEnv; if (!env0) env0 = { hor: Array.from(e.hor), top: Array.from(e.top), sunC: Array.from(e.sunC), gnd: Array.from(e.gnd) }; const h = G.time * .045;
      for (const [k, o, l, m] of [['hor', 0, 1.35, .8], ['top', .35, 1.5, .7], ['sunC', .15, 1.12, .3], ['gnd', .6, 1.2, .5]]) { const b = env0[k], v = hue((h + o) % 1, l, m), L = (b[0] + b[1] + b[2]) / 3; for (let i = 0; i < 3; i++) e[k][i] = M.lerp(b[i], L, .6) * v[i] * 1.15; }
      const f = play ? P : G.stage || P; if (R() < dt * (G.lowFx ? 26 : 15)) G.eng.spawn({ x: f.x + (R() - .5) * 15, y: f.y + 4 + R() * 3, z: f.z + (R() - .65) * 15, vy: -1.1, sway: 1, life: 5, s0: .1, s1: .1, asp: .6, flip: 5, vr: 3, rot: R() * 6, c: hue(R(), 1, .8), spr: SPR.confetti, minY: f.y - 5 });
      if (R() < dt * 1.1) { const a = R() * TAU, x = f.x + Math.sin(a) * 13, y = f.y + 6 + R() * 5, z = f.z - 8 - R() * 10, c = hue(R(), 1, .7); G.ring(x, y, z, .1, c); G.sparks(x, y, z, 14, [c, [1, 1, .85]], 5); }
    }
  }
};
void Encore;
})();
