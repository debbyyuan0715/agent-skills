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

/* things that hang in the air around the player: bear balloons, golden gears, party stars. They wrap round so there are always some in view */
E.floaters = (W, mesh, o) => {
  const L = [], r = FB.rng(o.seed || 5); for (let i = 0; i < o.n; i++) { const c = o.tint ? o.tint(i) : [1, 1, 1], a = i / o.n * TAU + r() * .4, d = M.lerp(o.r0, o.r1, (i * .618) % 1); L.push({ o: W.obj(mesh, { shadow: false, tint: [c[0], c[1], c[2], 0] }), c, x: Math.sin(a) * d, z: Math.cos(a) * d, y: M.lerp(o.lo, o.hi, r()), s: (o.s || 1) * (.8 + r() * .5), p: r() * 6 }); }
  const span = o.r1 * 2, wrap = (v, c) => { let k = (v - c) % span; if (k > span / 2) k -= span; if (k < -span / 2) k += span; return k; }; let base = null;
  W.ents.push({ type: 'decor', x: 0, y: 0, z: 0, t: 0, update(dt, G) { this.t += dt; const f = G.mode === 'playing' || G.mode === 'paused' ? G.player : G.stage || G.player, t = this.t; if (base === null) base = f.y; base = M.damp(base, f.y, .7, dt); for (const q of L) { let dx = wrap(q.x + Math.sin(t * .22 + q.p) * 1.5, f.x), dz = wrap(q.z, f.z); const n = Math.hypot(dx, dz), m = o.r0 * .8; if (n < m) { const k = m / Math.max(.5, n); dx *= k; dz *= k; } q.X = f.x + dx; q.Z = f.z + dz; q.Y = base + q.y + Math.sin(t * .8 + q.p) * .35; q.k = q.s * (1 - M.smooth(span * .42, span * .5, Math.max(Math.abs(dx), Math.abs(dz)))); if (o.spin) set(q.o, q.X, q.Y, q.Z, Math.PI / 2 + Math.sin(q.p) * .3, 0, t * .7 + q.p, Math.max(.001, q.k)); else set(q.o, q.X, q.Y, q.Z, 0, Math.sin(t * .4 + q.p) * .5, Math.sin(t * 1.1 + q.p) * .12, Math.max(.001, q.k)); } },
    render(X) { if (o.glow) for (const q of L) if (q.k > .05) X.sprite(q.X, q.Y, q.Z, 2.4 * q.k, 2.4 * q.k, 0, o.glow[0], o.glow[1], o.glow[2], .3, 1, SPR.glow); } });
};
/* a drowsy, blushing daytime moon for the low-gravity courtyard */
const bigMoon = W => {
  const o = W.obj(W.mesh('bigmoon', g => { g.mat('flat', '#ffe6a8', { emis: .3 }); g.ell(1, 1, 1, 40, 28); g.mat('flat', '#eac77e', { emis: .22 }); for (const q of [[-.55, .55, .22], [.6, .42, .16], [.42, -.62, .2], [-.68, -.3, .13], [.05, .8, .12]]) { const z = Math.sqrt(1 - q[0] * q[0] - q[1] * q[1]); g.at(q[0] * .985, q[1] * .985, z * .985, 0, 0, 0, () => g.ell(q[2], q[2], .05, 16, 10)); } g.mat('flat', '#6b3f34', { emis: 0 }); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2; g.at(s * .3 + a * .13, .1 - (1 - a * a) * .07, .965, 0, 0, 0, () => g.ell(.026, .026, .03, 8, 6)); } for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2; g.at(a * .1, -.17 - (1 - a * a) * .06, .985, 0, 0, 0, () => g.ell(.022, .022, .03, 8, 6)); } g.mat('flat', '#ff9f9a', { emis: .55 }); for (const s of [-1, 1]) g.at(s * .52, -.1, .85, 0, s * .5, 0, () => g.ell(.12, .075, .03, 14, 9)); }), { shadow: false }); let t = 0, X0 = 0, Y0 = 0, Z0 = 0;
  W.ents.push({ type: 'decor', x: 0, y: 0, z: 0, update(dt, G) { t += dt; const f = G.mode === 'playing' || G.mode === 'paused' ? G.player : G.stage || G.player; X0 = f.x - 15.8; Y0 = f.y + 11.2 + Math.sin(t * .4) * .6; Z0 = f.z - 52; set(o, X0, Y0, Z0, .2, .28, Math.sin(t * .5) * .07, 3.1); }, render(X) { X.sprite(X0, Y0, Z0, 11, 11, 0, 1, .93, .7, .1, 1, SPR.glow); } });
};
/* every bear wears a little floating crown while the golem has one */
const crowns = W => {
  const o = W.obj(W.mesh('minicrown', g => { g.mat('flat', '#ffc93a', { gloss: .95, emis: .2 }); g.lathe([[.19, 0], [.2, .02], [.2, .1], [.17, .1], [.17, 0], [.19, 0]], 24, 1, 2); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.at(Math.sin(a) * .185, .15, Math.cos(a) * .185, 0, a, 0, () => g.cone(.055, .13, 8)); } g.mat('flat', '#ff5a72', { gloss: .9, emis: .3 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.at(Math.sin(a) * .2, .055, Math.cos(a) * .2, 0, 0, 0, () => g.ell(.024, .024, .024, 8, 6)); } })); let t = 0, y = null;
  W.ents.push({ type: 'decor', x: 0, y: 0, z: 0, update(dt, G) { t += dt; const p = G.player, on = G.mode === 'playing' && p.dead <= 0 && G.bears[p.id].skin.vis; o.vis = on; if (!on) return; const h = p.y + p.h + .1 + Math.sin(t * 3) * .03; y = y === null || Math.abs(y - h) > 2 ? h : M.damp(y, h, 22, dt); set(o, p.x, y, p.z, Math.sin(t * 2) * .06, t * 1.2, 0, p.id === 'pop' ? 1.35 : 1); if (Math.random() < dt * 5) G.eng.spawn({ x: p.x + (Math.random() - .5) * .5, y: y + .1, z: p.z + (Math.random() - .5) * .5, vy: .3, life: .7, s0: .16, s1: .03, c: [1, .88, .4], add: 1, spr: SPR.spark, vr: 4 }); } });
};
const balloon = W => W.mesh('bearballoon', g => { g.mat('flat', '#ffffff', { gloss: .8, emis: .16 }); g.ell(.5, .52, .46, 24, 16); for (const s of [-1, 1]) g.at(s * .36, .42, 0, 0, 0, 0, () => g.ell(.18, .18, .11, 14, 10)); g.at(0, -.55, 0, 0, 0, 0, () => g.cone(.07, .1, 8)); g.mat('flat', '#fff6ea', { emis: .2 }); g.at(0, -.09, .4, 0, 0, 0, () => g.ell(.19, .14, .09, 14, 9)); g.mat('flat', '#4a2c26'); g.at(0, -.04, .485, 0, 0, 0, () => g.ell(.055, .04, .03, 10, 7)); for (const s of [-1, 1]) g.at(s * .19, .1, .42, 0, s * .4, 0, () => g.ell(.05, .065, .03, 10, 8)); g.mat('flat', '#ffffff', { emis: .7 }); g.at(0, -1.05, 0, 0, 0, .04, () => g.cyl(.009, .009, 1, 5)); });
const goldGear = W => W.mesh('goldgear', g => { g.mat('flat', '#ffc52e', { gloss: .95, emis: .24 }); g.torus(.42, .1, 24, 8); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.at(Math.sin(a) * .56, Math.cos(a) * .56, 0, 0, 0, -a, () => g.box(.16, .16, .14, .02)); } g.torus(.14, .06, 14, 6); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; g.at(Math.sin(a) * .28, Math.cos(a) * .28, 0, 0, 0, -a, () => g.box(.07, .26, .08, .01)); } });

const Encore = FB.Encore = {
  NAMES, hue, active: G => (G.W && G.W.ng ? NAMES[G.world] : null),
  /* back to the ordinary rules; runs before every stage load */
  reset(G) { G.gravK = G.spdK = G.bncK = 1; env0 = null; gust = gT = 0; for (const id in G.bears) G.bears[id].headK = 1; },
  build(i, B, W, G) {
    if (i === 0) { G.gravK = .55; G.bncK = .86; E.skyLanterns(W, { n: 16, lo: 1.5, hi: 14, r0: 10, r1: 26 }); bigMoon(W); }
    else if (i === 1) E.floaters(W, balloon(W), { n: 14, lo: 1.5, hi: 7, r0: 8, r1: 22, s: 1.15, tint: k => hue(k * .381 % 1, 1, .62) });
    else if (i === 3) crowns(W);
    else if (i === 2) { E.floaters(W, goldGear(W), { n: 12, lo: 2.5, hi: 8, r0: 8, r1: 20, s: 1.1, glow: [1, .75, .3], spin: true }); E.goldTrophy(W, -2.5, B.ground(-2.5, 7.6) > -50 ? B.ground(-2.5, 7.6) : 0, 7.6); }
    else if (i === 4) {
      if (W.skyLant) W.skyLant.hue = (k, t) => hue((k * .137 + t * .06) % 1, 1.1, .8);
      /* a big rainbow stays on the horizon */
      const bow = W.obj(W.mesh('rainbow', g => { ['#ff6b6b', '#ffab4a', '#ffe25a', '#6fd982', '#5fb4f5', '#a981f0'].forEach((c, k) => { g.mat('flat', c, { emis: .75 }); g.torus(1 - k * .035, .0185, 90, 6); }); }), { shadow: false });
      W.ents.push({ type: 'decor', x: 0, y: 0, z: 0, update(dt, G) { const f = G.mode === 'playing' || G.mode === 'paused' ? G.player : G.stage || G.player; set(bow, f.x - 8, f.y - 16, f.z - 86, 0, 0, 0, 46, 46, 8); } });
    }
  },
  step(dt, G) {
    const W = G.W; if (!W || !W.ng) return; const P = G.player, R = Math.random, play = G.mode === 'playing', f0 = play ? P : G.stage || P, lo = G.lowFx ? 1 : .55, sp = o => G.eng.spawn(o), v = Math.hypot(P.vx, P.vz);
    /* each rule leaves its own trail behind the bear */
    if (play && P.dead <= 0 && (v > 1.5 || !P.grounded) && R() < dt * 34 * lo) {
      const x = P.x + (R() - .5) * .4, y = P.y + .15 + R() * P.h * .6, z = P.z + (R() - .5) * .4;
      if (G.world === 0) sp({ x, y, z, vy: .25, sway: .3, life: 1.3, s0: .2, s1: .04, c: R() < .5 ? [1, .95, .7] : [.75, .85, 1], add: 1, spr: SPR.star, vr: 2, rot: R() * 6 });
      else if (G.world === 1) sp({ x, y: y + .3, z, vy: .7, sway: .5, life: 1.2, s0: .14, s1: .24, c: hue(R(), 1, .55), a: .95, spr: R() < .5 ? SPR.heart : SPR.bub });
      else if (G.world === 2) sp({ x, y, z, vx: -P.vx * .15, vy: .8, vz: -P.vz * .15, g: 2, life: .8, s0: .22, s1: .03, c: [1, .8, .28], add: 1, spr: SPR.spark, vr: 6 });
      else if (G.world === 3) sp({ x, y, z, vy: .4, life: .9, s0: .17, s1: .03, c: [1, .85, .35], add: 1, spr: SPR.star, vr: 3 });
    }
    if (play && G.world === 4 && P.dead <= 0 && v > 1.5) for (let i = 0; i < 6; i++) if (R() < dt * 26) sp({ x: P.x - P.vx * .03, y: P.y + .16 + i * .11, z: P.z - P.vz * .03, life: .75, s0: .2, s1: .12, c: hue(i / 6.5, 1, .85), a: .75, add: .35, spr: SPR.dot });
    if (G.world === 0 && R() < dt * 9 * lo) sp({ x: f0.x + (R() - .5) * 18, y: f0.y - .2 + R() * 1.5, z: f0.z + (R() - .65) * 18, vy: .55, sway: .3, life: 4, s0: .13, s1: .05, c: R() < .5 ? [1, .95, .7] : [.8, .85, 1], add: 1, spr: SPR.star, vr: .8 });
    if (G.world === 2 && R() < dt * 12 * lo) sp({ x: f0.x + (R() - .5) * 16, y: f0.y + 5 + R() * 2, z: f0.z + (R() - .65) * 16, vy: -.8, sway: .7, life: 5, s0: .09, s1: .09, flip: 4, asp: .7, vr: 2, rot: R() * 6, c: R() < .7 ? [1, .8, .25] : [1, .95, .7], spr: SPR.confetti });
    if (G.world === 3) { if (R() < dt * 16 * lo) { const a = R() * TAU, d = Math.sqrt(R()) * 12; sp({ x: Math.sin(a) * d, y: 8 + R() * 2, z: Math.cos(a) * d, vy: -1.2, sway: 1, life: 6, s0: .1, s1: .1, asp: .6, flip: 5, vr: 3, rot: R() * 6, c: R() < .75 ? [1, .8, .25] : hue(R(), 1, .7), spr: SPR.confetti, minY: 0 }); } this._f = (this._f || 0) - dt; if (this._f < 0) { this._f = 2.6 + R() * 1.6; const a = Math.PI + (R() - .5) * 2, c = R() < .6 ? [1, .8, .3] : hue(R(), 1.1, .7); FB.Secrets.burst(G, Math.sin(a) * 19, 9 + R() * 4, Math.cos(a) * 19, G.cam.yaw, R() < .5 ? 'ring' : 'star', c, .9); } }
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
