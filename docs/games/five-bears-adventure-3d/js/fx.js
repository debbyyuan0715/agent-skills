/* Five Bears Adventure 3D - fx.js
 * Game feel: hit-stop, impact bursts, landing and pickup particles, layered contact shadows and extra ambient motes.
 * install(G) adds the helpers to the shared game object; everything is procedural sprites from the engine atlas.
 */
(function () {
'use strict';
const FB = window.FB, M = FB.M, SPR = FB.SPR, R = Math.random, TAU = Math.PI * 2;
const TONE = { pop: [1, .8, .4], dot: [1, .62, .78], mochi: [.8, .93, 1], ink: [.72, .6, 1], bao: [1, .62, .25] };
FB.FX = {
  TONE,
  install(G) {
    G.stopT = 0;
    /* freeze the simulation for a few frames; the camera shake keeps running so the blow reads */
    G.hitstop = s => { if (G.mode === 'playing') G.stopT = Math.max(G.stopT, s); };
    /* bright star flash + directional streaks where an ability connects */
    G.impact = (x, y, z, c, k) => {
      k = k || 1; y += .15; G.eng.spawn({ x, y, z, life: .14, s0: .6 * k, s1: .95 * k, rot: R() * 3, c: [1, .97, .85], a: .9, add: 1, spr: SPR.spark }); G.eng.spawn({ x, y, z, life: .24, s0: .3 * k, s1: .95 * k, ease: 1, c, a: .6, add: 1, spr: SPR.ring }); G.eng.spawn({ x, y, z, life: .26, s0: .9 * k, s1: .5, c, a: .4, add: 1, spr: SPR.glow });
      for (let i = 0; i < 9 * k; i++) { const a = R() * TAU, s = (4 + R() * 5) * k; G.eng.spawn({ x, y, z, vx: Math.cos(a) * s, vy: (R() - .25) * 6, vz: Math.sin(a) * s, g: 9, drag: 2.4, life: .3 + R() * .25, s0: .16, s1: .02, c: i & 1 ? c : [1, 1, .85], add: 1, spr: SPR.spark, vr: 7 }); }
    };
    /* low skirt of dust that rolls outwards on touchdown */
    G.landFx = (x, y, z, v, c) => { const k = M.clamp(v / 14, .3, 1.3), n = Math.round(6 + k * 10); for (let i = 0; i < n; i++) { const a = i / n * TAU + R() * .3, s = 1.6 + k * 2.6; G.eng.spawn({ x: x + Math.cos(a) * .25, y: y + .08, z: z + Math.sin(a) * .25, vx: Math.cos(a) * s, vy: .3 + R() * .4, vz: Math.sin(a) * s, drag: 4.2, life: .4 + R() * .25, s0: .1, s1: .3 + k * .22, rot: a, vr: 1, c: c || [.95, .9, .8], a: .5, spr: SPR.puff }); } if (k > .7) G.ring(x, y + .06, z, 1.1 + k, [1, .95, .8]); };
    /* golden fountain for relics */
    G.pickupFx = (x, y, z, big) => { const n = big ? 46 : 14; G.ring(x, y - .3, z, big ? 3 : 1.4, [1, .82, .35]); for (let i = 0; i < n; i++) { const a = i * 2.4, u = i / n, s = 1 + u * 3.4; G.eng.spawn({ x, y, z, vx: Math.cos(a) * s, vy: 2.4 + R() * 4.4, vz: Math.sin(a) * s, g: 6.5, drag: .9, life: .8 + R() * .7, s0: .2, s1: .03, c: [[1, .82, .3], [1, 1, .8], [1, .62, .22]][i % 3], add: 1, spr: i & 1 ? SPR.star : SPR.spark, vr: 6 }); } if (big) G.eng.spawn({ x, y, z, life: .7, s0: 3.2, s1: 1, c: [1, .85, .45], a: .9, add: 1, spr: SPR.glow }); };
    /* wide soft penumbra + small dark contact core, both shrinking and fading with height */
    G.shadowAt = (e, x, y, z, r) => { const g = G.groundAt(x, y + .35, z); if (g < -50) return; const h = Math.max(0, y - g), k = M.clamp(1 - h * .1, .22, 1), w = r * (1.75 - k * .25); e.sprite(x, g + .035, z, w * 1.25, w * 1.25, 0, .10, .05, .10, .34 * k, 0, SPR.blob, 1); if (h < 1.6) e.sprite(x, g + .04, z, w * .72, w * .72, 0, .06, .03, .06, .36 * (1 - h / 1.6), 0, SPR.blob, 1); };
    /* per-place air on top of each world's own ambience */
    G.air = (dt, f) => {
      const id = G.W.def.id, k = G.lowFx ? 1 : .55, e = G.eng, sp = (n, o) => { if (R() < dt * n * k) e.spawn(o()); };
      if (id === 'courtyard') { sp(7, () => ({ x: f.x + (R() - .5) * 16, y: f.y + .3 + R() * 3.4, z: f.z + (R() - .6) * 16, vx: .18, vy: .08, sway: .35, life: 4.5, s0: .035, s1: .02, c: [1, .93, .62], a: .85, add: 1, spr: SPR.dot })); sp(1.1, () => ({ x: f.x - 8 + R() * 6, y: f.y + 1 + R() * 2.4, z: f.z + (R() - .7) * 14, vx: 1.1, vy: .16, sway: .5, life: 7, s0: .11, s1: .11, rot: R() * 6, vr: .5, c: [1, 1, .97], a: .75, spr: SPR.spark })); /* slow golden light flecks drifting through the sunbeams */ sp(2, () => ({ x: f.x + (R() - .5) * 18, y: f.y + 1 + R() * 4, z: f.z + (R() - .7) * 18, vx: .22, vy: -.1, sway: .6, life: 5, s0: .34, s1: .5, c: [1, .84, .5], a: .13, add: 1, fade: 1.6, spr: SPR.glow })); }
      else if (id === 'canyon') { sp(1.6, () => ({ x: f.x + (R() - .5) * 16, y: f.y + .5 + R() * 2.6, z: f.z + (R() - .65) * 16, vx: .2, vy: .12, sway: .9, life: 4.5, s0: .3, s1: .12, c: [.78, 1, .5], a: .42, add: 1, spr: SPR.glow })); sp(5, () => ({ x: f.x + (R() - .5) * 18, y: f.y + .2 + R() * 3, z: f.z + (R() - .6) * 18, vx: .25, vy: .1, sway: .3, life: 4, s0: .035, s1: .02, c: [.86, 1, .7], a: .85, add: 1, spr: SPR.dot })); sp(1.3, () => ({ x: f.x + (R() - .5) * 20, y: f.y + .1 + R() * .5, z: f.z - R() * 16, vx: .7, life: 6, s0: 1.3, s1: 2.6, rot: R() * 6, vr: .08, c: [.92, 1, .97], a: .11, fade: 1.6, spr: SPR.puff })); }
      else if (id === 'foundry') { sp(3.2, () => ({ x: f.x + (R() - .5) * 18, y: f.y - 1 + R(), z: f.z + (R() - .7) * 18, vx: (R() - .5) * .8, vy: 1.3 + R(), sway: .7, life: 3.4, s0: .1, s1: .02, c: [1, .6, .22], a: 1, add: 1, spr: SPR.spark, vr: 3 })); sp(6, () => ({ x: f.x + (R() - .5) * 14, y: f.y + .4 + R() * 4, z: f.z + (R() - .7) * 16, vx: (R() - .5) * .3, vy: .1, sway: .3, life: 5, s0: .03, s1: .02, c: [1, .82, .5], a: .7, add: 1, spr: SPR.dot })); sp(1.4, () => ({ x: f.x + (R() < .5 ? -1 : 1) * (4 + R() * 6), y: f.y + .2, z: f.z - R() * 16, vx: (R() - .5) * .4, vy: .7 + R() * .5, life: 4, s0: .4, s1: 1.7, rot: R() * 6, vr: .2, c: [1, .9, .82], a: .15, fade: 1.6, spr: SPR.puff })); }
      else if (id === 'sky') { sp(3, () => ({ x: f.x + (R() - .5) * 20, y: f.y + R() * 5, z: f.z + (R() - .7) * 20, vy: .12, sway: .3, life: 2.4, s0: .05, s1: .2, c: R() < .5 ? [1, .92, .7] : [.75, .85, 1], add: 1, fade: 1.4, spr: SPR.spark, vr: .8 })); sp(1.4, () => ({ x: f.x + (R() - .5) * 22, y: f.y - 1.5 + R(), z: f.z - R() * 18, vx: .5, vy: .05, life: 7, s0: 1.4, s1: 2.8, rot: R() * 6, vr: .06, c: [.8, .78, 1], a: .1, fade: 1.6, spr: SPR.puff }));
        /* a shooting star now and then, always inside the view */ if (R() < dt * .3) { const y = G.cam.yaw, d = 26, s = (R() - .5) * 22, h = f.y + 11 + R() * 4; for (let i = 0; i < 9; i++) e.spawn({ x: f.x - Math.sin(y) * d + Math.cos(y) * (s - i * .34), y: h + i * .13, z: f.z - Math.cos(y) * d - Math.sin(y) * (s - i * .34), vx: Math.cos(y) * 13, vy: -5, vz: -Math.sin(y) * 13, life: .8, s0: .5 - i * .045, s1: .1, c: i ? [.8, .88, 1] : [1, 1, .9], a: 1 - i * .09, add: 1, spr: i ? SPR.dot : SPR.spark }); } }
      else if (id === 'boss') sp(5, () => { const a = R() * TAU, d = 4 + R() * 9; return { x: Math.sin(a) * d, y: .2, z: Math.cos(a) * d, vy: .9 + R(), sway: .4, life: 2.6, s0: .05, s1: .01, c: [1, .62, .25], a: 1, add: 1, spr: SPR.dot }; });
    };
  }
};
})();
