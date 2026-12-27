/* Five Bears Adventure 3D - bears.js
 * The five canon bears: procedural plush models on a small rigid skeleton, with pose-blended animation.
 * Models face +Z. The bear's own right hand is at -X.
 */
(function () {
'use strict';
const FB = window.FB, M = FB.M, S = M.smooth, mix = FB.mixc;
/* bones: rigid limbs plus a small face rig (separate eyes, gaze, lash arcs, brows, two mouths, lids) */
const B = { body: 0, head: 1, armL: 3, armR: 4, legL: 5, legR: 6, earL: 7, earR: 8, prop: 9, eyeL: 10, eyeR: 11, irL: 12, irR: 13, laL: 14, laR: 15, brL: 16, brR: 17, smile: 18, open: 19, lid: 2 }, NB = 20;
const GOLD = '#d99946', CREAM = '#f1dab4', WHITE = '#f6f1ea', BLACK = '#2c282f', TAN = '#e0b67c', BROWN = '#4a2c20', PINK = '#ff8486';

/* storybook proportions: a big round head sits low on a small soft body; eyes are low, wide apart and large */
const CUB = {
  leg: { x: .125, piv: .26, r: .112, y: .155, foot: [.122, .083, .155], footZ: .04 },
  body: { prof: [[0, .12], [.15, .13], [.228, .2], [.252, .31], [.238, .42], [.2, .51], [.14, .58], [0, .61]], zs: .9, hip: .25 },
  arm: { x: .2, y: .5, len: .245, r: .078, out: .36 },
  head: { y: .8, r: [.37, .322, .325], piv: .55 }, ear: { x: .262, y: 1.055, z: -.02, r: .124 },
  muz: { dy: -.098, r: [.122, .088, .098], out: -.035 }, nose: [.043, .031, .026], eye: { x: .15, dy: -.018, r: .066 }
};
const DEFS = {
  pop: {
    name: 'pop', height: 1.98, radius: .56, fur: .055,
    speed: 5.5, jump: 9.4, accel: 30,
    leg: { x: .28, piv: .48, r: .235, y: .27, foot: [.235, .145, .3], footZ: .07 },
    body: { prof: [[0, .24], [.3, .25], [.51, .39], [.615, .62], [.622, .84], [.555, 1.06], [.46, 1.25], [.35, 1.4], [.2, 1.5], [0, 1.53]], zs: .84, hip: .5 },
    arm: { x: .47, y: 1.16, len: .62, r: .155, out: .27 },
    head: { y: 1.58, r: [.5, .435, .43], piv: 1.26 }, ear: { x: .35, y: 1.93, z: -.03, r: .15 },
    muz: { dy: -.125, r: [.19, .135, .15], out: -.045 }, nose: [.078, .054, .042], eye: { x: .192, dy: .005, r: .077 },
    col: { main: GOLD, limb: GOLD, ear: GOLD, inner: '#c98a45', muz: CREAM, nose: BROWN, brow: '#a8691f', lash: '#5a3417' }, belly: [.0, .78, .42, .43], blush: .6, lids: true, browTilt: -.3
  },
  dot: Object.assign({}, CUB, { name: 'dot', height: 1.1, radius: .33, fur: .05, speed: 6.4, jump: 10, accel: 42, col: { main: GOLD, limb: GOLD, ear: GOLD, inner: '#f3b08e', muz: '#f9e8c4', nose: BROWN, brow: '#7a4520', lash: '#4a2814' }, belly: [0, .335, .17, .175], blush: 1, browTilt: -.14, bow: true, wand: true }),
  mochi: Object.assign({}, CUB, { name: 'mochi', height: 1.08, radius: .34, fur: .052, speed: 6.1, jump: 10, accel: 38, body: Object.assign({}, CUB.body, { prof: [[0, .115], [.16, .125], [.245, .2], [.272, .31], [.252, .42], [.205, .51], [.14, .58], [0, .61]] }), eye: { x: .148, dy: -.024, r: .062 }, col: { main: WHITE, limb: WHITE, ear: WHITE, inner: '#f7c1b8', muz: '#fffaf3', nose: '#4a3034', brow: '#a2938c', lash: '#5b4544' }, blush: 1, browTilt: -.1 }),
  ink: Object.assign({}, CUB, { name: 'ink', height: 1.1, radius: .33, fur: .046, speed: 7, jump: 10.2, accel: 48, col: { main: BLACK, limb: BLACK, ear: BLACK, inner: '#6b525c', muz: TAN, nose: '#17131a', brow: '#8d8290', lash: '#eadac4' }, blush: .3, blushC: '#a85a5e', browTilt: .2 }),
  bao: {
    name: 'bao', height: 1.48, radius: .44, fur: .052, speed: 5.9, jump: 9.7, accel: 34,
    leg: { x: .195, piv: .37, r: .176, y: .225, foot: [.182, .115, .225], footZ: .05 },
    body: { prof: [[0, .17], [.23, .18], [.38, .29], [.435, .46], [.42, .62], [.355, .77], [.26, .87], [0, .93]], zs: .9, hip: .37 },
    arm: { x: .35, y: .73, z: .09, len: .4, r: .125, out: .3 },
    head: { y: 1.12, r: [.48, .412, .41], piv: .8 }, ear: { x: .345, y: 1.445, z: -.03, r: .148 },
    muz: { dy: -.12, r: [.145, .104, .115], out: -.035 }, nose: [.056, .038, .031], eye: { x: .186, dy: -.006, r: .069 },
    col: { main: WHITE, limb: BLACK, ear: BLACK, inner: '#4a424a', muz: '#fffaf3', nose: '#2a2226', brow: null, lash: '#f3e6d6' }, patches: true, blackShoulder: [.62, .71], blush: .75, carrot: true, browTilt: 0
  }
};
/* face features ride on the head ellipsoid, so their depth is derived once here */
const onHead = (h, x, dy) => h.r[2] * Math.sqrt(Math.max(.02, 1 - (x / h.r[0]) ** 2 - (dy / h.r[1]) ** 2));
for (const d of Object.values(DEFS)) { d.eye = Object.assign({}, d.eye, { y: d.head.y + d.eye.dy, z: onHead(d.head, d.eye.x, d.eye.dy) }); d.muz = Object.assign({}, d.muz, { y: d.head.y + d.muz.dy, z: onHead(d.head, 0, d.muz.dy) + d.muz.out }); }
FB.BEAR_IDS = ['pop', 'dot', 'mochi', 'ink', 'bao']; FB.BEAR_DEFS = DEFS;

/* one glossy eye in its own frame (z = outward): dark rim, white, warm iris with a lit lower half, crisp catchlights */
function eyeGeo(g, r, bE, bI) {
  g.mat('flat', '#2a1813', { wind: bE, alpha: 0 }); g.at(0, r * .03, -r * .03, 0, 0, 0, () => g.ell(r * 1.12, r * 1.2, r * .4, 24, 14));
  g.mat('flat', '#ffffff', { wind: bE, alpha: 0, emis: .12, gloss: .2 }); g.colorFn = (x, y) => { const k = 1 - .2 * S(.2, 1, y / r); return [k, k * .985, k * .97]; }; g.ell(r, r * 1.08, r * .44, 24, 16); g.colorFn = null;
  g.mat('flat', '#6b3a1c', { wind: bI, alpha: 0, gloss: .5 }); g.colorFn = (x, y) => { const q = Math.hypot(x / .73, y / .8) / r; const base = mix('#4a220f', '#b86a2e', S(.35, -.75, y / r)); return q < .56 ? FB.rgb('#0d0708') : q < .9 ? mix('#0d0708', base, S(.56, .68, q)) : mix(base, '#1c0d08', S(.88, .97, q)); }; g.at(0, 0, r * .28, 0, 0, 0, () => g.ell(r * .73, r * .8, r * .22, 26, 18)); g.colorFn = null;
  g.mat('flat', '#ffffff', { wind: bI, alpha: 0, emis: 1 });
  g.at(-r * .27, r * .34, r * .44, 0, 0, 0, () => g.ell(r * .25, r * .27, r * .09, 12, 8)); g.at(r * .3, -r * .3, r * .45, 0, 0, 0, () => g.ell(r * .125, r * .125, r * .06, 9, 6)); g.at(r * .12, r * .46, r * .42, 0, 0, 0, () => g.ell(r * .075, r * .075, r * .05, 8, 5));
}
/* curved lash line: an upward arc reads as a happy squint, turned over it is a closed blink */
function lashGeo(g, r, c, b) { const q = []; for (let i = -6; i <= 6; i++) { const u = i / 6; q.push([u * r * 1.02, r * (.52 * Math.cos(u * 1.45) - .22), r * (.42 - .2 * u * u), r * (.17 - .08 * u * u)]); } g.mat('flat', c, { wind: b, alpha: 0 }); g.tube(q, 7); }
/* builds full mesh in rest pose, returns {geo, furGeo, piv} */
function buildBear(d) {
  const g = new FB.Geo(), c = d.col, H = d.head, L = d.leg, A = d.arm, main = FB.rgb(c.main), limb = FB.rgb(c.limb), pink = d.blushC || PINK;
  /* torso with soft belly patch / panda shoulders painted per vertex */
  g.mat('flat', main, { wind: B.body, alpha: 1 });
  const bl = d.belly;
  g.colorFn = (x, y, z) => { let q = main; if (bl && z > 0) { const e = Math.hypot(x / bl[2], (y - bl[1]) / bl[3]); q = mix(main, CREAM, 1 - S(.82, 1.06, e)); } if (d.blackShoulder) { const f = d.blackShoulder; q = mix(q, limb, S(f[0], f[1], y + (z > 0 ? -.05 * (z / .4) : 0))); } return [q[0], q[1], q[2], .95]; };
  g.lathe(d.body.prof, 34, d.body.zs, 4); g.colorFn = null;
  g.mat('flat', d.blackShoulder ? WHITE : main, { wind: B.body, alpha: 1 }).at(0, d.body.hip + .05, -d.body.prof[3][0] * d.body.zs - .01, 0, 0, 0, () => g.ell(A.r * .85, A.r * .8, A.r * .75, 12, 8));
  /* head: round with fuller lower cheeks */
  g.mat('flat', main, { wind: B.head, alpha: .85 }); const hr = H.r, E = d.eye;
  g.colorFn = (x, y, z) => {
    let q = main; if (z < 0) return [q[0], q[1], q[2], .9];
    const ax = Math.abs(x), yy = y + H.y;
    if (d.blush) { const e = Math.hypot((ax - hr[0] * .68) / (hr[0] * .23), (y + hr[1] * .33) / (hr[1] * .19)); q = mix(q, pink, d.blush * (1 - S(.2, 1.15, e)) * .82); }
    const ey = Math.hypot(ax - E.x, yy - E.y) / E.r; return [q[0], q[1], q[2], .8 * S(1.25, 2.1, ey) + .03];
  };
  g.at(0, H.y, 0, 0, 0, 0, () => g.ell(hr[0], hr[1], hr[2], 56, 42, (p, x, y) => { const k = 1 + .085 * S(.15, -.5, y) * Math.abs(x); p[0] *= k; })); g.colorFn = null;
  /* a little tuft on top keeps the silhouette lively */
  if (d.name !== 'pop' && d.name !== 'bao') g.mat('flat', main, { wind: B.head, alpha: 1 }).at(0, H.y + hr[1] * .97, .03, .3, 0, .12, () => g.ell(.045, .06, .04, 10, 8));
  if (d.patches) for (const s of [-1, 1]) g.mat('flat', BLACK, { wind: B.head, alpha: .22 }).at(s * (E.x + .014), E.y - .02, E.z - .05, .02, s * .46, s * .5, () => g.ell(.106, .138, .07, 26, 20));
  /* muzzle, nose with a wet highlight, two mouths */
  const mz = d.muz; g.mat('flat', c.muz, { wind: B.head, alpha: .3 }).at(0, mz.y, mz.z, 0, 0, 0, () => g.ell(mz.r[0], mz.r[1], mz.r[2], 26, 18));
  const ny = mz.y + mz.r[1] * .55, nz = mz.z + mz.r[2] * .87; g.mat('flat', c.nose, { wind: B.head, alpha: 0, gloss: .7 }).at(0, ny, nz, -.25, 0, 0, () => g.ell(d.nose[0], d.nose[1], d.nose[2], 18, 12, (p, x, y) => { p[0] *= 1 + .24 * y; }));
  g.mat('flat', '#ffffff', { wind: B.head, alpha: 0, emis: .7 }).at(-d.nose[0] * .3, ny + d.nose[1] * .5, nz + d.nose[2] * .82, -.5, 0, .2, () => g.ell(d.nose[0] * .24, d.nose[1] * .16, d.nose[2] * .14, 8, 5));
  const zf = (x, y) => mz.z + mz.r[2] * Math.sqrt(Math.max(0, 1 - (x / mz.r[0]) ** 2 - (y / mz.r[1]) ** 2)) + .006, mr = mz.r[0], my = -mz.r[1] * .36;
  g.mat('flat', d.name === 'ink' ? '#3a1f1a' : '#6a3a2e', { wind: B.head, alpha: 0 }); g.tube([[0, mz.y + mz.r[1] * .2, zf(0, mz.r[1] * .2), mr * .034], [0, mz.y + my, zf(0, my), mr * .034]], 5);
  g.wind = B.smile; { const q = []; for (let i = -8; i <= 8; i++) { const u = i / 8, x = u * mr * .6, y = my + mz.r[1] * (.46 * Math.pow(Math.abs(u), 1.9) - .06); q.push([x, mz.y + y, zf(x, y), mr * (.05 - .014 * Math.abs(u))]); } g.tube(q, 6); }
  { const w = mr * .52, h = mz.r[1] * .8, y = my - .004; g.push().tr(0, mz.y + y, zf(0, y) - mz.r[2] * .16, .42, 0, 0); g.mat('flat', '#6d2024', { wind: B.open, alpha: 0 }); g.ell(w, h, mz.r[2] * .34, 22, 16, p => { if (p[1] > 0) p[1] *= .12; p[1] += h * .42 * (p[0] / w) ** 2; }); g.mat('flat', '#ff8d92', { wind: B.open, alpha: 0, gloss: .3 }).at(0, -h * .56, mz.r[2] * .14, 0, 0, 0, () => g.ell(w * .62, h * .36, mz.r[2] * .2, 14, 10)); g.pop(); }
  /* eyes, lids, brows */
  for (const s of [-1, 1]) {
    const L3 = s > 0, yaw = s * Math.asin(Math.min(.8, E.x / hr[0])) * .92; g.push().tr(s * E.x, E.y, E.z + E.r * (d.patches ? .24 : .1), -.03, yaw, 0); eyeGeo(g, E.r, L3 ? B.eyeL : B.eyeR, L3 ? B.irL : B.irR); lashGeo(g, E.r, c.lash, L3 ? B.laL : B.laR);
    if (d.lids) { g.mat('flat', '#d29a42', { wind: B.lid, alpha: 0 }); g.at(0, 0, 0, 0, 0, -s * .12, () => g.ell(E.r * 1.18, E.r * 1.26, E.r * .62, 22, 16, p => { if (p[1] < E.r * .7) p[1] = E.r * .7; })); } g.pop();
    if (c.brow) { const by = d.eye.dy + E.r * (d.lids ? 1.72 : 1.78), bz = onHead(H, E.x, by) + .012; g.mat('flat', c.brow, { wind: L3 ? B.brL : B.brR, alpha: d.lids ? .3 : 0 }).at(s * E.x * 1.02, H.y + by, bz, -.3, yaw, Math.PI / 2 + s * d.browTilt, () => g.capsule(E.r * (d.lids ? .23 : .17), E.r * (d.lids ? 1 : .72), 9)); }
    /* ears */
    const e = d.ear, eb = s > 0 ? B.earL : B.earR; g.mat('flat', c.ear, { wind: eb, alpha: .8 }).at(s * e.x, e.y, e.z, 0, s * .22, -s * .5, () => g.ell(e.r, e.r * .98, e.r * .56, 22, 14));
    g.mat('flat', c.inner, { wind: eb, alpha: .06 }).at(s * e.x - s * .004, e.y - .012, e.z + e.r * .5, 0, s * .22, -s * .5, () => g.ell(e.r * .66, e.r * .64, e.r * .34, 16, 11));
    /* legs */
    const lb = s > 0 ? B.legL : B.legR; g.mat('flat', limb, { wind: lb, alpha: .85 }); g.at(s * L.x, L.y, 0, 0, 0, s * .06, () => g.ell(L.r, L.y * .95, L.r * 1.02, 18, 12)); g.at(s * (L.x + .008), L.foot[1] * .93, L.footZ, 0, s * .16, 0, () => { g.ell(L.foot[0], L.foot[1], L.foot[2], 18, 12, p => { if (p[1] < -L.foot[1] * .75) p[1] = -L.foot[1] * .75 - (-p[1] - L.foot[1] * .75) * .2; }); });
    g.mat('flat', d.name === 'mochi' ? '#9d9088' : '#4a3530', { wind: lb, alpha: 0, gloss: .4 }); for (let k = -1; k <= 1; k++) g.at(s * (L.x + .008) + k * L.foot[0] * .52 + s * L.foot[2] * .14, L.foot[1] * .55, L.footZ + L.foot[2] * (.93 - Math.abs(k) * .1), .3, s * .16, 0, () => g.ell(L.foot[0] * .11, L.foot[0] * .13, L.foot[0] * .17, 8, 6));
    /* arms: hang down and slightly out in the rest pose */
    const ab = s > 0 ? B.armL : B.armR; g.push().tr(s * A.x, A.y, A.z || 0, 0, 0, s * A.out);
    g.mat('flat', limb, { wind: ab, alpha: .85 }); g.at(0, -A.len * .45, 0, 0, 0, 0, () => g.ell(A.r, A.len * .62, A.r, 16, 14, (p, x, y) => { const k = 1 + .16 * S(.2, -.7, y); p[0] *= k; p[2] *= k; }));
    g.mat('flat', d.name === 'mochi' ? '#f6bdb6' : d.name === 'ink' || d.name === 'bao' ? '#7a5f66' : '#a96b46', { wind: ab, alpha: 0 }).at(-s * A.r * .2, -A.len * .93, A.r * .86, .2, 0, 0, () => g.ell(A.r * .42, A.r * .36, A.r * .16, 10, 8));
    g.mat('flat', d.name === 'mochi' ? '#9d9088' : '#4a3530', { wind: ab, alpha: 0, gloss: .4 }); for (let k = -1; k <= 1; k++) g.at(k * A.r * .5, -A.len * 1.09 + Math.abs(k) * A.r * .1, A.r * .45, 0, 0, 0, () => g.ell(A.r * .11, A.r * .18, A.r * .11, 7, 6));
    g.pop();
  }
  if (d.bow) {
    const by = .505, bz = .235;
    g.push().tr(0, by, bz, -.12, 0, 0, 1.12);
    for (const s of [-1, 1]) {
      const pt = (x, y) => .036 * Math.sqrt(Math.max(0, 1 - (y / .085) ** 2)) * (.5 + x * 4);
      g.mat('cloth', '#e3222d', { wind: B.body, alpha: 0, gloss: .12, uvs: .5 }).at(s * .085, 0, 0, 0, s * .25, s * -.06, () => g.ell(.083, .08, .038, 18, 12, (p, x) => { const k = .42 + .75 * S(-1, .6, x * s); p[1] *= k; p[2] *= .7 + k * .4; }));
      g.mat('flat', '#ffffff', { wind: B.body, alpha: 0 }); for (const q of [[.05, .014, 1], [.074, -.03, 1], [.082, .038, 1], [.108, .004, 1], [.132, .042, .8], [.134, -.036, .8], [.045, -.018, .7]]) g.at(s * q[0], q[1], .034 + pt(q[0], q[1]) * .1 - Math.abs(q[0] - .085) * .28, 0, s * .3 * (q[0] > .1 ? 1.6 : .4), 0, () => g.ell(.0115 * q[2], .0115 * q[2], .005, 9, 6));
    }
    g.mat('cloth', '#b81722', { wind: B.body, alpha: 0 }).at(0, 0, .016, 0, 0, 0, () => g.ell(.03, .036, .033, 12, 8)); g.pop();
  }
  const ez = E.z, bry = E.y + E.r * 1.75, moy = mz.y + my, moz = mz.z + mz.r[2] * .8;
  const piv = { [B.body]: [0, d.body.hip, 0], [B.head]: [0, H.piv, 0], [B.armL]: [A.x, A.y, A.z || 0], [B.armR]: [-A.x, A.y, A.z || 0], [B.legL]: [L.x, L.piv, 0], [B.legR]: [-L.x, L.piv, 0], [B.earL]: [d.ear.x * .85, d.ear.y - d.ear.r * .8, 0], [B.earR]: [-d.ear.x * .85, d.ear.y - d.ear.r * .8, 0], [B.prop]: [0, 0, 0],
    [B.eyeL]: [E.x, E.y, ez], [B.eyeR]: [-E.x, E.y, ez], [B.irL]: [E.x, E.y, ez], [B.irR]: [-E.x, E.y, ez], [B.laL]: [E.x, E.y, ez], [B.laR]: [-E.x, E.y, ez], [B.brL]: [E.x, bry, ez], [B.brR]: [-E.x, bry, ez], [B.smile]: [0, moy, moz], [B.open]: [0, moy, moz], [B.lid]: [0, E.y + E.r, ez] };
  if (d.wand) {
    const hx = -A.x - Math.sin(A.out) * A.len * .92, hy = A.y - Math.cos(A.out) * A.len * .92; piv[B.prop] = [hx, hy, .03];
    g.push().tr(hx, hy, .03, Math.PI / 2, 0, 0); g.mat('flat', '#f06aa8', { wind: B.prop, alpha: 0, gloss: .55 }); g.at(0, .09, 0, 0, 0, 0, () => g.capsule(.013, .24, 10)); g.at(0, .285, 0, 0, 0, 0, () => g.torus(.066, .0135, 26, 9));
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; g.at(Math.cos(a) * .066, .285 + Math.sin(a) * .066, 0, 0, 0, a, () => g.ell(.0075, .0185, .0185, 8, 6)); } g.pop();
  }
  if (d.carrot) {
    const cz = d.body.prof[3][0] * d.body.zs + .13, cy = .53; piv[B.prop] = [0, cy, cz]; g.push().tr(0, cy, cz, .1, 0, .72, .94);
    g.mat('flat', '#f07d1c', { wind: B.prop, alpha: 0, gloss: .22 }); g.colorFn = (x, y) => { const k = .92 + .1 * Math.sin(y * 70) * (Math.sin(y * 23) > 0 ? 1 : .3); return [.98 * k, .49 * k, .10 * k]; }; g.lathe([[0, -.36], [.022, -.345], [.05, -.24], [.08, -.08], [.106, .08], [.112, .17], [.085, .225], [0, .235]], 20, 1, 4); g.colorFn = null;
    for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? .05 : 0; g.mat('flat', i & 1 ? '#5fa83e' : '#7cc152', { wind: B.prop, alpha: 0 }).at(Math.cos(a) * r, .3, Math.sin(a) * r, Math.sin(a) * .45, 0, -Math.cos(a) * .45, () => g.ell(.034, .105, .026, 9, 8)); } g.pop();
  }
  return { geo: g, fur: furOnly(g), piv };
}
/* second geometry sharing the vertices but keeping only the furry triangles */
function furOnly(g) { const f = Object.create(g), id = new Uint32Array(g.ni); let n = 0; for (let i = 0; i < g.ni; i += 3) { const a = g.idx[i], b = g.idx[i + 1], c = g.idx[i + 2]; if (Math.max(g.u8[a * 32 + 27], g.u8[b * 32 + 27], g.u8[c * 32 + 27]) > 5) { id[n++] = a; id[n++] = b; id[n++] = c; } } f.idx = id; f.ni = n; f.bounds = () => g.bounds(); return f; }
/* Mochi curled into a ball (radius .46, centred at origin, bone 0): big ears, face, paws and tail stay readable while rolling */
function buildBall() {
  const g = new FB.Geo(), w = FB.rgb(WHITE), R = .44, CR = FB.rgb('#f3dcc8'), SH = FB.rgb('#d9d2cc');
  g.mat('flat', w, { alpha: 1 }); g.colorFn = (x, y, z) => { const ax = Math.abs(x), e = z > 0 ? Math.hypot((ax - .235) / .085, (y - .015) / .058) : 9, ey = Math.hypot(ax - .125, y - .115) / .056; let q = mix(w, SH, .75 * S(.05, -.3, y) * (z < .1 ? 1 : .2)); q = mix(q, CR, .9 * (1 - S(.75, 1.15, Math.hypot(x / .24, (y + .24) / .2))) * (z > 0 ? 1 : 0)); q = mix(q, PINK, .9 * (1 - S(.4, 1.1, e))); return [q[0], q[1], q[2], z > 0 ? .8 * S(1.05, 1.7, ey) + .03 : .9]; }; g.ell(R, R * .97, R, 40, 30); g.colorFn = null;
  for (const s of [-1, 1]) {
    g.push().tr(s * .13, .11, .405, -.2, s * .3, 0); eyeGeo(g, .06, 0, 0); g.pop(); g.mat('flat', '#8f8680', { alpha: 0 }).at(s * .125, .205, .378, -.4, s * .3, Math.PI / 2 - s * .15, () => g.capsule(.009, .042, 7));
    g.mat('flat', w, { alpha: .6 }).at(s * .315, .36, .03, 0, s * .2, -s * .55, () => g.ell(.15, .15, .085, 18, 12)); g.mat('flat', '#f2a9a4', { alpha: .15 }).at(s * .318, .362, .088, 0, s * .2, -s * .55, () => g.ell(.095, .095, .04, 14, 10));
    g.mat('flat', w, { alpha: .7 }).at(s * .19, -.31, .27, .5, 0, 0, () => g.ell(.135, .11, .15, 16, 12)); g.mat('flat', '#f0a49e', { alpha: 0 }).at(s * .19, -.29, .418, .12, 0, 0, () => g.ell(.062, .054, .022, 12, 9)); for (let k = -1; k < 2; k++) g.mat('flat', '#f0a49e', { alpha: 0 }).at(s * .19 + k * .05, -.215 + (k ? 0 : .014), .412, 0, 0, 0, () => g.ell(.02, .02, .014, 8, 6));
    g.mat('flat', w, { alpha: .7 }).at(s * .32, -.09, .29, 0, 0, s * .6, () => g.ell(.1, .135, .1, 16, 12)); g.mat('flat', '#f0a49e', { alpha: 0 }).at(s * .3, -.1, .388, 0, 0, 0, () => g.ell(.04, .036, .018, 10, 8));
  }
  g.mat('flat', '#fbf7f0', { alpha: .2 }).at(0, .02, .415, 0, 0, 0, () => g.ell(.1, .072, .062, 18, 12)); g.mat('flat', '#33262a', { alpha: 0, gloss: .6 }).at(0, .056, .472, 0, 0, 0, () => g.ell(.036, .025, .018, 12, 9)); g.mat('flat', '#5a3a30', { alpha: 0 }); g.tube([[-.035, -.006, .468, .006], [0, -.022, .476, .006], [.035, -.006, .468, .006]], 5); g.mat('flat', w, { alpha: 1 }).at(0, -.1, -.46, 0, 0, 0, () => g.ell(.12, .12, .1, 14, 10));
  return g;
}
/* ---------------------------------------------------------------- posing */
const FACE = ['ha', 'bw', 'ba', 'mo', 'mx', 'sm', 'lx', 'ly', 'es', 'el', 'er'];
const KEYS = FACE.concat(['by', 'bx', 'bz', 'br', 'hx', 'hy', 'hz', 'alx', 'aly', 'alz', 'arx', 'ary', 'arz', 'llx', 'llz', 'lly', 'lrx', 'lrz', 'lry', 'ear', 'eye', 'px', 'pz', 'py', 'pp', 'rx', 'rz']);
const zero = () => { const o = {}; KEYS.forEach(k => o[k] = 0); o.eye = o.es = o.sm = o.mx = 1; return o; };
const POSES = {
  idle(p, b, t) {
    const br = Math.sin(t * 2.1), id = b.id, hop = Math.pow(Math.max(0, Math.sin(t * .62 + b.off)), 14), hp = Math.abs(Math.sin(t * 7)) * hop; p.by = br * .009 + hp * .07; p.hx = br * .02 - hop * .08; p.alz = p.arz = .06 + br * .03 + hop * .5; p.ear = hp * .35;
    /* curious look-around: the eyes lead, the head follows */
    const look = Math.sin(t * .55) * Math.sin(t * .23), lead = Math.sin(t * .55 + .35) * Math.sin(t * .23 + .15); p.hy = look * .42; p.hz = Math.sin(t * .6) * .075 + look * .07; p.lx = lead * .9; p.ly = Math.sin(t * .37) * .25;
    p.ha = hop > .35 ? 1 : 0; p.mo = hop * .8; p.bw = .12 + hop * .5; if (hop > .3) { p.alx = p.arx = -.5; }
    if (id === 'pop') { const sigh = Math.pow(Math.max(0, Math.sin(t * .7)), 8); p.hx += .02 + sigh * .08; p.by = -sigh * .015 + br * .012 + hp * .04; p.alx = p.arx = -.08 - hop * .4; }
    if (id === 'ink') { p.llz = p.lrz = .42; p.by = -.055 + br * .012 + hp * .05; p.br = -.22; p.hy = .22 + look * .2; p.arx = -1.35 + br * .08; p.arz = .5; p.alx = -.55 - br * .1; p.alz = .85; p.ba = .12; }
    if (id === 'dot') { p.arx = -1.05 + br * .05; p.ary = .3; p.arz = -.1; p.hz += .07 + Math.sin(t * .8) * .06; p.mo = Math.max(p.mo, .55); p.mx = .8; }
    if (id === 'mochi') { p.bz = Math.sin(t * 1.3) * .045; p.hz = Math.sin(t * 1.3 + .6) * .09; p.alx = p.arx = -.35; }
    if (id === 'bao') { const mun = Math.max(0, Math.sin(t * .5)) > .8, c = Math.abs(Math.sin(t * 9)); hold(p); p.py = mun ? .1 : 0; p.pz = mun ? .12 * Math.sin(t * 9) * .4 : 0; p.hx = mun ? .1 + c * .05 : .02 + br * .02; if (mun) { p.ha = 1; p.mo = c * .5; } }
  },
  /* after a few quiet seconds the bear turns round and says hello to the player */
  greet(p, b, t) {
    POSES.idle(p, b, t); const s = Math.sin(t * 9), c = Math.sin(t * .8 + 1); p.hy *= .3; p.lx *= .3; p.ly = .2; p.hx = -.12; p.hz = .13 * Math.sin(t * 1.4); p.mo = Math.max(p.mo, c > 0 ? .75 : .35); p.ha = c > .75 ? 1 : 0; p.bw = .3;
    if (b.id === 'bao') { p.py = .05 + Math.abs(s) * .02; p.bz = Math.sin(t * 2.2) * .05; } else if (b.id === 'dot') { p.alx = -2.5; p.alz = .55 + s * .3; } else { p.arx = -2.5; p.arz = .5 + s * .3; p.ary = 0; }
  },
  walk(p, b, t, a) {
    const s = Math.sin(a.phase), c = Math.cos(a.phase), k = a.run, big = b.id === 'pop' ? .75 : 1; const A = M.lerp(.45, .95, k) * big;
    p.llx = s * A; p.lrx = -s * A; p.alx = -s * A * .95; p.arx = s * A * .95; p.alz = p.arz = .12 + k * .22; p.by = Math.abs(c) * (.03 + .045 * k) * (b.id === 'pop' ? 1.3 : 1); p.bx = .05 + k * .2; p.bz = -s * .05; p.br = s * .12; p.hx = -.03 - k * .13; p.hz = s * .05; p.ear = Math.abs(s) * .25 * k;
    if (b.id === 'pop') { p.bz = -s * .085; p.hx = .02; }
    if (b.id === 'ink') { p.alx = .7 + s * .3; p.arx = .7 - s * .3; p.bx = .12 + k * .28; p.hx = -.1 - k * .2; }
    if (b.id === 'bao') { hold(p); p.br *= 1.4; p.pz = s * .08; }
    if (b.id === 'dot') { p.arx = -.9 + s * .25; }
  },
  jump(p, b) { p.alx = p.arx = -2.3; p.alz = p.arz = .45; p.llx = -.55; p.lrx = .35; p.bx = -.06; p.hx = -.15; p.ear = -.25; if (b.id === 'bao') { hold(p); p.py = .06; } if (b.id === 'pop') { p.alx = p.arx = -1.7; } if (b.id === 'ink') { p.alx = -1.2; p.arx = -2.6; p.llx = -1.1; p.lrx = .55; } },
  flip(p, b, t, a) { p.rx = -a.flip * Math.PI * 2; p.llx = p.lrx = -1.2; p.alx = p.arx = -1.2; p.hx = .3; },
  fall(p, b, t) { const w = Math.sin(t * 16) * .16; p.alx = -1.5 + w; p.arx = -1.5 - w; p.alz = p.arz = 1.05; p.llx = -.35 + w * .7; p.lrx = -.1 - w * .7; p.llz = p.lrz = .14; p.hx = .12; p.ear = .5; if (b.id === 'bao') { hold(p); p.py = .08; } },
  smash(p, b, t, a) { const k = a.k; if (k < .42) { const u = S(0, .3, k); p.alx = p.arx = -2.9 * u; p.alz = p.arz = .22; p.bx = -.24 * u; p.hx = -.2 * u; p.by = .05 * u; } else { const u = S(.42, .52, k); p.alx = p.arx = M.lerp(-2.9, -1.0, u); p.alz = p.arz = .08; p.bx = M.lerp(-.24, .5, u); p.hx = -.15; p.by = -.12 * u; p.llz = p.lrz = .25 * u; } },
  pound(p) { p.alx = p.arx = -2.7; p.alz = p.arz = .3; p.llx = p.lrx = -1.1; p.bx = .12; p.hx = .2; },
  kick(p, b, t, a) { p.bx = -.62; p.br = -.35; p.hx = .42; p.hy = .3; p.lrx = -1.35; p.lrz = .1; p.llx = .95; p.alx = -.9; p.alz = .7; p.arx = .5; p.arz = .8; p.by = .06; },
  blow(p, b, t, a) { const u = S(0, .25, a.k) * (1 - S(.8, 1, a.k)); p.arx = -1.75 * u - .4; p.ary = .62 * u; p.arz = -.12; p.hx = -.14 * u; p.bx = -.08 + .16 * S(.25, .5, a.k); p.alx = -.5; p.alz = .5; p.hz = .08; },
  charge(p, b, t, a) { const s = Math.sin(a.phase * 1.25); p.bx = .55; p.hx = -.38; p.llx = s * 1.15; p.lrx = -s * 1.15; hold(p); p.alx = p.arx = -1.75; p.pp = 1; p.by = Math.abs(Math.cos(a.phase)) * .05; p.ear = .6; },
  hurt(p, b, t) { p.alx = p.arx = -2.2; p.alz = p.arz = .9; p.hz = Math.sin(t * 24) * .16; p.bx = -.25; p.llx = -.5; p.lrx = .3; },
  push(p, b, t, a) { const s = Math.sin(a.phase * .8); p.alx = p.arx = -1.5; p.alz = p.arz = -.05; p.bx = .38; p.hx = -.2; p.llx = s * .6; p.lrx = -s * .6; },
  /* victory choreography: shared beat, one signature move per bear */
  dance(p, b, t, a) {
    /* everyone shares one clock (a.clock), so the troupe really moves together */
    t = a.clock === undefined ? t : a.clock; const w = t * 2.07 * Math.PI, s = Math.sin(w), c = Math.cos(w), h = Math.abs(s), bar = Math.floor(t * 2.07 / 4) % 4, bt = t * 2.07 % 4; p.by = h * .15; p.bz = s * .13; p.hz = -s * .16; p.llz = p.lrz = .14; p.hx = -.08; p.llx = Math.max(0, s) * -.5; p.lrx = Math.max(0, -s) * -.5; p.ear = h * .55; p.eye = bar & 1 || Math.floor(t * 2.07 + b.off) % 4 === 0 ? .3 : 1;
    /* bar 2: a wave runs along the line; bar 4: twirl, then one big jump with both paws up */
    if (bar === 1) { const u = Math.pow(Math.max(0, Math.sin(w * .5 - b.off * .9)), 3); p.alx = p.arx = -.5 - u * 2.4; p.alz = p.arz = .55 - u * .15; p.by = h * .06 + u * .24; p.bz = s * .09; if (b.id === 'bao') { hold(p); p.py = u * .3; } return; }
    if (bar === 3) { const j = bt > 2.4 ? Math.sin(Math.min(1, (bt - 2.4) / 1.4) * Math.PI) : 0; p.alx = p.arx = -2.85; p.alz = p.arz = .4 + s * .2; p.by = h * .1 + j * .42; p.llx = -.6 * j; p.lrx = .35 * j; if (b.id === 'bao') { hold(p); p.py = .12 + j * .2; } return; }
    if (b.id === 'pop') { p.alx = -1.5 + s * .5; p.arx = -1.5 - s * .5; p.alz = p.arz = .5; p.bz = s * .2; p.by = h * .07; }
    else if (b.id === 'ink') { p.alx = -1.6 + (bar & 1 ? s : c) * 1.1; p.arx = -1.6 - (bar & 1 ? s : c) * 1.1; p.alz = p.arz = .35; p.llz = p.lrz = .42; p.br = s * .5; p.hy = -s * .5; }
    else if (b.id === 'dot') { p.arx = -2.6; p.arz = .3 + s * .35; p.alx = -.6; p.alz = 1.1 + s * .3; }
    else if (b.id === 'mochi') { p.alx = p.arx = -.5; p.alz = p.arz = 1.25 + s * .35; p.br = c * .3; }
    else { hold(p); p.py = .1 + h * .07; p.pz = s * .2; p.br = s * .35; }
  },
  cheer(p, b, t) { const s = Math.abs(Math.sin(t * 5 + b.off)); p.by = s * .2; p.alx = p.arx = -2.75 + Math.sin(t * 10 + b.off) * .25; p.alz = p.arz = .35; p.llz = p.lrz = .12 + s * .1; p.hx = -.12; p.hz = Math.sin(t * 5 + b.off) * .14; p.eye = Math.sin(t * 5 + b.off) > .2 ? .3 : 1; if (b.id === 'bao') { hold(p); p.py = .12 + s * .05; } if (b.id === 'pop') { p.by = s * .12; } }
};
/* Bao keeps both paws around the carrot */
function hold(p) { p.alx = p.arx = -1.2; p.aly = -.72; p.ary = .5; p.alz = p.arz = -.2; }

/* expression layer: what the face does for each body state */
const ACT = { smash: 1, pound: 1, kick: 1, charge: 1, push: 1 };
function face(p, st, a, b) {
  if (ACT[st]) { p.ba = .42; p.bw = -.3; p.eye = .86; p.ly = -.1; p.mo = st === 'push' ? 0 : .8; p.mx = .85; p.ha = 0; }
  else if (st === 'hurt') { p.es = 1.22; p.bw = 1; p.ba = -.42; p.mo = 1.15; p.mx = .68; p.eye = 1; p.ha = 0; }
  else if (st === 'blow') { p.mo = .42; p.mx = .42; p.bw = .5; p.ha = 0; }
  else if (st === 'jump' || st === 'flip') { p.mo = .85; p.bw = .55; p.es = 1.05; }
  else if (st === 'fall') { p.mo = .55; p.mx = .8; p.bw = .75; p.es = 1.1; p.ly = -.7; }
  else if (st === 'walk') { p.mo = a.run > .35 ? .78 : 0; p.bw = .22; p.lx = Math.sin(b.t * .8) * .25; }
  else if (st === 'cheer' || st === 'dance') { p.mo = 1; p.bw = .45; p.ha = p.eye < .5 ? 1 : 0; p.eye = 1; }
  if (b.joy > 0 && !ACT[st] && st !== 'hurt') { p.ha = 1; p.mo = .9; p.bw = .5; p.hz += .1 * Math.sin(b.t * 14); }
}

const TA = M.ident(), TB = M.ident();
class Bear {
  constructor(eng, id) {
    const d = this.def = DEFS[id]; this.id = id; this.eng = eng; this.off = FB.BEAR_IDS.indexOf(id) * 1.7;
    const b = buildBear(d); this.piv = b.piv; this.mesh = eng.mesh(b.geo); this.fur = eng.mesh(b.fur);
    if (id === 'mochi') { const g = buildBall(); this.ball = eng.mesh(g); this.ballFur = eng.mesh(furOnly(g)); }
    this.skin = { mesh: this.mesh, furMesh: this.fur, m: M.ident(), bones: new Float32Array(16 * NB), tint: [1, 1, 1, 0], vis: true, fur: d.fur, sway: [0, 0, 0] }; for (let i = 0; i < NB; i++) this.skin.bones.set(eng.ident, i * 16);
    this.p = zero(); this.tgt = zero(); this.t = this.off; this.sq = 1; this.sqv = 0; this.phase = 0; this.blink = 1.5 + this.off * .3; this.blinkN = 0; this.joy = 0; this.flopT = 0; this.wigT = 0; this.twitch = 2; this.roll = 0; this.rolling = 0; this.px = this.pz = this.py = 0; this.scale = 1; this.headK = 1;
  }
  squash(v) { this.sqv += v; }
  /* both ears bounce, e.g. on touchdown */
  flop() { this.flopT = .55; }
  /* short delighted squint, e.g. when something nice is picked up */
  smile(s) { this.joy = Math.max(this.joy, s || .9); }
  /* a: {state, speed, vy, k, flip, x,y,z, heading, tilt} */
  update(dt, a) {
    const p = this.p, q = this.tgt; this.t += dt; KEYS.forEach(k => q[k] = 0); q.eye = q.es = q.sm = q.mx = 1; if (this.joy > 0) this.joy -= dt;
    const max = this.def.speed; this.phase += (a.speed || 0) * dt * (2.35 / Math.pow(this.def.height, .75)) * 1.35;
    let st = a.state || 'idle'; const prm = { phase: this.phase, run: M.clamp((a.speed || 0) / max, 0, 1.1), k: a.k || 0, flip: a.flip || 0, clock: a.clock }; POSES[st](q, this, this.t, prm); face(q, st, prm, this);
    /* glance: sideways look towards the camera so the face stays readable from behind */
    if (a.glance && (st === 'walk' || st === 'idle')) { q.hy = q.hy * .35 + a.glance * .85; q.lx = a.glance * .8; q.hz -= a.glance * .1; if (st === 'walk') q.br += a.glance * .12; }
    /* natural blinking with the odd double blink, plus single ear twitches */
    this.blink -= dt; if (this.blink < 0) { this.blinkN = this.blinkN ? 0 : Math.sin(this.t * 57) > .35 ? 1 : 0; this.blink = this.blinkN ? .26 : 1.5 + (Math.sin(this.t * 91) + 1) * 1.15; } if (this.blink < .12 && st !== 'hurt') q.eye = 0;
    this.twitch -= dt; if (this.twitch < 0) { this.twitch = 1.1 + (Math.sin(this.t * 37) + 1) * 1.25; this.twS = Math.sin(this.t * 71) > 0 ? 1 : -1; /* now and then both ears wiggle together */ if (Math.sin(this.t * 53) > .1 && (st === 'idle' || st === 'greet')) this.wigT = .8; } if (this.twitch < .38) q[this.twS > 0 ? 'el' : 'er'] = Math.sin(this.twitch * 33) * .44;
    if (this.wigT > 0) { this.wigT -= dt; const e = Math.sin(this.wigT * 26) * .4 * Math.min(1, this.wigT * 4); q.el = e; q.er = -e; q.hz += Math.sin(this.wigT * 13) * .05; } if (this.flopT > 0) { this.flopT -= dt; q.ear += Math.sin(this.flopT * 20) * 1.1 * this.flopT; }
    const kf = st === 'smash' || st === 'kick' ? 34 : st === 'walk' || st === 'charge' ? 22 : 13; for (const k of KEYS) { if (k === 'rx') { p.rx = st === 'flip' ? q.rx : 0; continue; } p[k] = M.damp(p[k], q[k], k === 'eye' ? 48 : k === 'ha' || k === 'el' || k === 'er' ? 34 : k === 'mo' || k === 'es' || k === 'bw' || k === 'ba' ? 18 : kf, dt); }
    /* spring squash & stretch */
    const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { this.sqv += ((1 - this.sq) * 260 - this.sqv * 15) * h; this.sq += this.sqv * h; } this.sq = M.clamp(this.sq, .55, 1.4);
    const vx = (a.x - this.px) / Math.max(dt, .004), vz = (a.z - this.pz) / Math.max(dt, .004), vy = (a.y - this.py) / Math.max(dt, .004), sw = this.skin.sway, f = v => M.clamp(-v * .09, -.8, .8); sw[0] = M.damp(sw[0], f(vx), 10, dt); sw[2] = M.damp(sw[2], f(vz), 10, dt); sw[1] = M.damp(sw[1], f(vy), 10, dt); this.px = a.x; this.py = a.y; this.pz = a.z;
    this.build(a);
  }
  build(a) {
    const s = this.skin, p = this.p, sc = this.scale, sy = this.sq * sc, sx = sc / Math.sqrt(this.sq);
    if (a.ball) { s.mesh = this.ball; s.furMesh = this.ballFur; s.bones.set(this.eng.ident, 0); M.trs(TA, a.x, a.y + .46 * sy, a.z, 0, a.heading, 0, sx, sy, sx); M.trs(TB, 0, 0, 0, a.roll || 0, 0, 0, 1, 1, 1); M.mul(s.m, TA, TB); return; }
    s.mesh = this.mesh; s.furMesh = this.fur; M.trs(s.m, a.x, a.y, a.z, 0, a.heading, 0, sx, sy, sx);
    const mid = this.def.height * .5; if (p.rx || p.rz) { M.trs(TA, 0, mid, 0, p.rx, 0, p.rz, 1, 1, 1); M.trs(TB, 0, -mid, 0, 0, 0, 0, 1, 1, 1); M.mul(TA, TA, TB); M.mul(s.m, s.m, TA); }
    const b = i => s.bones.subarray(i * 16, i * 16 + 16), set = (i, par, rx, ry, rz, kx, ky, kz, ox, oy, oz) => { const v = this.piv[i]; M.trs(TA, v[0] + (ox || 0), v[1] + (oy || 0), v[2] + (oz || 0), rx, ry, rz, kx === undefined ? 1 : kx, ky === undefined ? 1 : ky, kz === undefined ? 1 : kz); M.trs(TB, -v[0], -v[1], -v[2], 0, 0, 0, 1, 1, 1); M.mul(TA, TA, TB); if (par === null) b(i).set(TA); else { const o = M.mul(TB, b(par), TA); b(i).set(o); } };
    set(B.body, null, p.bx, p.br, p.bz, 1, 1, 1, 0, p.by); const hk = this.headK; set(B.head, B.body, p.hx, p.hy, p.hz, hk, hk, hk); this.rig(set, p);
    set(B.earL, B.head, -p.ear * .5 - Math.abs(p.el) * .4, 0, -p.ear * .3 + p.el); set(B.earR, B.head, -p.ear * .5 - Math.abs(p.er) * .4, 0, p.ear * .3 - p.er);
    set(B.armL, B.body, p.alx, p.aly, p.alz); set(B.armR, B.body, p.arx, p.ary, -p.arz);
    const up = Math.max(0, p.by) * .6; set(B.legL, null, p.llx, p.lly, p.llz, 1, 1, 1, 0, up); set(B.legR, null, p.lrx, p.lry, -p.lrz, 1, 1, 1, 0, up);
    if (this.def.wand) set(B.prop, B.armR, p.px, 0, p.pz); else set(B.prop, B.body, p.pp * -1.35, 0, p.pz - p.pp * .45, 1, 1, 1, 0, p.py, p.pp * .16);
  }
  /* eyes, lash arcs, brows and mouth from the blended expression values */
  rig(set, p) {
    const d = this.def, r = d.eye.r, shut = p.ha > .5 || p.eye < .34, o = shut ? 0 : p.es, oy = shut ? 0 : p.es * M.clamp(p.eye, .1, 1.05), k = shut ? 1 : 0, turn = p.ha > .5 ? 0 : Math.PI, dn = p.ha > .5 ? 0 : -r * .2;
    for (const s of [1, -1]) { const L = s > 0; set(L ? B.eyeL : B.eyeR, B.head, 0, 0, 0, o, oy, o ? 1 : 0); set(L ? B.irL : B.irR, L ? B.eyeL : B.eyeR, 0, 0, 0, 1, 1, 1, p.lx * r * .17, p.ly * r * .15, 0); set(L ? B.laL : B.laR, B.head, 0, 0, turn, k, k, k, 0, dn, 0); set(L ? B.brL : B.brR, B.head, 0, 0, s * p.ba, 1, 1, 1, -s * Math.max(0, p.ba) * r * .3, p.bw * r * .55 - (shut ? r * .1 : 0), 0); }
    set(B.lid, B.head, 0, 0, 0, k ? 0 : 1, k ? 0 : 1, k ? 0 : 1, 0, Math.max(0, p.bw - .1) * r * .5 + (p.es - 1) * r * 1.5, 0);
    const m = p.mo < .3 ? 0 : Math.max(.55, p.mo), sw = m ? 0 : 1; set(B.smile, B.head, 0, 0, 0, sw, sw * p.sm, sw); set(B.open, B.head, 0, 0, 0, m ? p.mx * (.72 + .28 * Math.min(1, m)) : 0, m, m ? 1 : 0);
  }
  /* world position of the wand loop / mouth */
  mouth(a) { const d = this.def, f = d.radius + .15; return [a.x + Math.sin(a.heading) * f, a.y + d.muz.y, a.z + Math.cos(a.heading) * f]; }
}
FB.Bear = Bear;
})();
