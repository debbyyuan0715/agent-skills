/* Five Bears Adventure 3D - bears.js
 * The five canon bears: procedural plush models on a small rigid skeleton, with pose-blended animation.
 * Models face +Z. The bear's own right hand is at -X.
 */
(function () {
'use strict';
const FB = window.FB, M = FB.M, S = M.smooth, mix = FB.mixc;
const B = { body: 0, head: 1, eyes: 2, armL: 3, armR: 4, legL: 5, legR: 6, earL: 7, earR: 8, prop: 9 };
const GOLD = '#d4923b', GOLD_D = '#c98a2a', CREAM = '#eed6a6', WHITE = '#f3eee6', BLACK = '#2a272c', TAN = '#d8ac72', BROWN = '#4a2f22', PINK = '#f28d8a';

const CUB = {
  leg: { x: .135, piv: .29, r: .118, y: .17, foot: [.125, .085, .165], footZ: .045 },
  body: { prof: [[0, .13], [.15, .14], [.235, .22], [.262, .34], [.245, .46], [.205, .56], [.15, .64], [0, .68]], zs: .88, hip: .27 },
  arm: { x: .205, y: .565, len: .27, r: .078, out: .32 },
  head: { y: .81, r: [.305, .268, .275], piv: .62 }, ear: { x: .222, y: 1.03, z: -.02, r: .098 },
  muz: { y: .742, z: .232, r: [.108, .083, .092] }, nose: [.04, .029, .024], eye: { x: .118, y: .822, z: .238, r: .047 }
};
const DEFS = {
  pop: {
    name: 'pop', height: 1.98, radius: .56, fur: .055,
    speed: 5.5, jump: 9.4, accel: 30,
    leg: { x: .29, piv: .5, r: .235, y: .27, foot: [.23, .14, .3], footZ: .07 },
    body: { prof: [[0, .24], [.3, .25], [.52, .4], [.635, .66], [.645, .9], [.565, 1.14], [.465, 1.36], [.36, 1.56], [.2, 1.72], [0, 1.76]], zs: .82, hip: .5 },
    arm: { x: .455, y: 1.3, len: .72, r: .158, out: .24 },
    head: { y: 1.67, r: [.375, .345, .335], piv: 1.42 }, ear: { x: .285, y: 1.95, z: -.03, r: .115 },
    muz: { y: 1.575, z: .285, r: [.165, .128, .128] }, nose: [.078, .054, .04], eye: { x: .135, y: 1.715, z: .283, r: .052 },
    col: { main: GOLD, limb: GOLD, ear: GOLD, inner: '#c4873a', muz: CREAM, nose: BROWN, brow: '#f0c46a' }, belly: [.0, .82, .43, .45], lids: true, browTilt: -.38
  },
  dot: Object.assign({}, CUB, { name: 'dot', height: 1.1, radius: .33, fur: .05, speed: 6.4, jump: 10, accel: 42, col: { main: GOLD, limb: GOLD, ear: GOLD, inner: '#f0b99a', muz: '#f6e3b8', nose: BROWN, brow: '#7a4a22' }, belly: [0, .36, .175, .185], blush: .95, browTilt: -.2, bow: true, wand: true }),
  mochi: Object.assign({}, CUB, { name: 'mochi', height: 1.08, radius: .34, fur: .052, speed: 6.1, jump: 10, accel: 38, body: Object.assign({}, CUB.body, { prof: [[0, .12], [.16, .13], [.255, .22], [.285, .34], [.262, .46], [.21, .56], [.15, .64], [0, .68]] }), eye: { x: .115, y: .815, z: .24, r: .04 }, col: { main: WHITE, limb: WHITE, ear: WHITE, inner: '#f3cfc4', muz: '#fbf7f0', nose: '#33262a', brow: '#a79f98' }, blush: .85, browTilt: -.12 }),
  ink: Object.assign({}, CUB, { name: 'ink', height: 1.1, radius: .33, fur: .046, speed: 7, jump: 10.2, accel: 48, col: { main: BLACK, limb: BLACK, ear: BLACK, inner: '#4a4248', muz: TAN, nose: '#17131a', brow: '#57505a' }, browTilt: .34 }),
  bao: {
    name: 'bao', height: 1.48, radius: .44, fur: .052, speed: 5.9, jump: 9.7, accel: 34,
    leg: { x: .205, piv: .4, r: .182, y: .24, foot: [.185, .115, .23], footZ: .05 },
    body: { prof: [[0, .19], [.22, .2], [.39, .32], [.455, .52], [.44, .7], [.375, .86], [.28, .97], [0, 1.04]], zs: .88, hip: .4 },
    arm: { x: .36, y: .83, z: .1, len: .42, r: .128, out: .3 },
    head: { y: 1.12, r: [.4, .345, .345], piv: .9 }, ear: { x: .3, y: 1.395, z: -.03, r: .125 },
    muz: { y: 1.035, z: .3, r: [.125, .092, .095] }, nose: [.058, .038, .03], eye: { x: .142, y: 1.125, z: .312, r: .05 },
    col: { main: WHITE, limb: BLACK, ear: BLACK, inner: '#3b363c', muz: '#fbf8f2', nose: '#1e1a1d', brow: null }, patches: true, blackShoulder: [.74, .84], carrot: true, browTilt: 0
  }
};
FB.BEAR_IDS = ['pop', 'dot', 'mochi', 'ink', 'bao']; FB.BEAR_DEFS = DEFS;

function eye(g, d, s) {
  const e = d.eye, r = e.r, dark = '#120c0c', br = '#5a3218';
  g.mat('flat', '#ffffff', { wind: B.eyes, alpha: 0, gloss: .95 });
  g.colorFn = (x, y, z) => { const q = Math.hypot(x + s * r * .1, y) / r; return z < 0 ? [.1, .07, .07] : q < .46 ? FB.rgb(dark) : q < .84 ? mix(dark, br, S(.44, .72, q)) : q < .95 ? mix(br, '#f7f2ec', S(.84, .95, q)) : [.97, .95, .92]; };
  g.at(s * e.x, e.y, e.z, 0, s * .3, 0, () => g.ell(r, r * 1.06, r * .62, 20, 14)); g.colorFn = null;
  g.mat('flat', '#ffffff', { wind: B.eyes, alpha: 0, emis: .9 });
  g.at(s * e.x - r * .3 + s * r * .16, e.y + r * .36, e.z + r * .52, 0, 0, 0, () => g.ell(r * .2, r * .2, r * .12, 8, 6));
  g.at(s * e.x + r * .3 + s * r * .16, e.y - r * .3, e.z + r * .52, 0, 0, 0, () => g.ell(r * .1, r * .1, r * .08, 6, 5));
}
/* builds full mesh in rest pose, returns {geo, furGeo, piv} */
function buildBear(d) {
  const g = new FB.Geo(), c = d.col, H = d.head, L = d.leg, A = d.arm, main = FB.rgb(c.main), limb = FB.rgb(c.limb);
  /* torso with soft belly patch / panda shoulders painted per vertex */
  g.mat('flat', main, { wind: B.body, alpha: 1 });
  const bl = d.belly;
  g.colorFn = (x, y, z) => { let q = main; if (bl && z > 0) { const e = Math.hypot(x / bl[2], (y - bl[1]) / bl[3]); q = mix(main, CREAM, 1 - S(.82, 1.06, e)); } if (d.blackShoulder) { const f = d.blackShoulder; q = mix(q, limb, S(f[0], f[1], y + (z > 0 ? -.05 * (z / .4) : 0))); } return [q[0], q[1], q[2], .95]; };
  g.lathe(d.body.prof, 34, d.body.zs, 4); g.colorFn = null;
  g.mat('flat', d.blackShoulder ? WHITE : main, { wind: B.body, alpha: 1 }).at(0, d.body.hip + .05, -d.body.prof[3][0] * d.body.zs - .01, 0, 0, 0, () => g.ell(A.r * .85, A.r * .8, A.r * .75, 12, 8));
  /* head */
  g.mat('flat', main, { wind: B.head, alpha: .85 }); const hr = H.r, E = d.eye;
  g.colorFn = (x, y, z) => {
    let q = main; if (z < 0) return [q[0], q[1], q[2], .9];
    const ax = Math.abs(x), yy = y + H.y;
    if (false) { const dx = ax - E.x - .012, dy = yy - E.y + .012, ca = Math.cos(.5), sa = Math.sin(.5), u = (dx * ca + dy * sa) / .082, v = (-dx * sa + dy * ca) / .118; q = mix(q, BLACK, 1 - S(.86, 1.08, Math.hypot(u, v))); }
    if (d.blush) { const e = Math.hypot((ax - hr[0] * .68) / .078, (yy - H.y + hr[1] * .26) / .058); q = mix(q, PINK, d.blush * (1 - S(.35, 1.15, e)) * .8); }
    const ey = Math.hypot(ax - E.x, yy - E.y) / E.r; return [q[0], q[1], q[2], .85 * S(1.05, 1.9, ey) + .03];
  };
  g.at(0, H.y, 0, 0, 0, 0, () => g.ell(hr[0], hr[1], hr[2], 46, 34, (p, x, y) => { const k = 1 + .07 * S(.1, -.6, y) * Math.abs(x); p[0] *= k; })); g.colorFn = null;
  if (d.patches) for (const s of [-1, 1]) g.mat('flat', BLACK, { wind: B.head, alpha: .28 }).at(s * (E.x + .012), E.y - .016, E.z - .045, -.12, s * .42, s * .5, () => g.ell(.086, .122, .062, 24, 18));
  /* muzzle, nose, mouth */
  const mz = d.muz; g.mat('flat', c.muz, { wind: B.head, alpha: .3 }).at(0, mz.y, mz.z, 0, 0, 0, () => g.ell(mz.r[0], mz.r[1], mz.r[2], 24, 16));
  g.mat('flat', c.nose, { wind: B.head, alpha: 0, gloss: .6 }).at(0, mz.y + mz.r[1] * .52, mz.z + mz.r[2] * .88, -.25, 0, 0, () => g.ell(d.nose[0], d.nose[1], d.nose[2], 16, 10, (p, x, y) => { p[0] *= 1 + .22 * y; }));
  g.mat('flat', '#5a3a30', { wind: B.head, alpha: 0 }); const zf = (x, y) => mz.z + mz.r[2] * Math.sqrt(Math.max(0, 1 - (x / mz.r[0]) ** 2 - (y / mz.r[1]) ** 2)) + .006, mr = mz.r[0];
  if (d.wand) g.at(0, mz.y - mz.r[1] * .3, zf(0, mz.r[1] * .3) - .004, 0, 0, 0, () => g.ell(.014, .019, .01, 10, 8));
  else { const pts = []; for (let i = -6; i <= 6; i++) { const x = i / 6 * mr * .48, y = -mz.r[1] * (.36 + (d.lids ? .02 : .1) * Math.cos(i / 6 * 1.57) * 2 - .06); pts.push([x, mz.y + y, zf(x, y), mr * .035]); } g.tube(pts, 5); g.tube([[0, mz.y + mz.r[1] * .3, zf(0, mz.r[1] * .3), mr * .03], [0, mz.y - mz.r[1] * .42, zf(0, mz.r[1] * .42), mr * .03]], 5); }
  /* eyes, lids, brows */
  for (const s of [-1, 1]) {
    eye(g, d, s);
    if (d.lids) { g.mat('flat', '#c98c36', { wind: B.eyes, alpha: 0 }).at(s * E.x, E.y + E.r * .06, E.z + .001, -.42, s * .3, s * -.2, () => g.ell(E.r * 1.16, E.r * 1.16, E.r * .82, 16, 12, (p) => { if (p[1] < 0) p[1] *= .02; })); g.mat('flat', main, { wind: B.head, alpha: .25 }).at(s * E.x, E.y - E.r * 1.15, E.z - .012, 0, s * .3, -s * .1, () => g.ell(E.r * 1.05, E.r * .36, E.r * .5, 12, 8)); }
    if (c.brow) g.mat('flat', c.brow, { wind: B.head, alpha: d.lids ? .45 : 0 }).at(s * E.x * 1.05, E.y + E.r * (d.lids ? 2 : 2.05), E.z + (d.lids ? -.012 : .004), -.35, s * .35, Math.PI / 2 + s * d.browTilt, () => g.capsule(E.r * (d.lids ? .4 : .2), E.r * (d.lids ? 1.5 : .85), 8));
    /* ears */
    const e = d.ear, eb = s > 0 ? B.earL : B.earR; g.mat('flat', c.ear, { wind: eb, alpha: .8 }).at(s * e.x, e.y, e.z, 0, s * .28, -s * .5, () => g.ell(e.r, e.r, e.r * .56, 18, 12));
    g.mat('flat', c.inner, { wind: eb, alpha: .35 }).at(s * e.x - s * .004, e.y - .008, e.z + e.r * .34, 0, s * .28, -s * .5, () => g.ell(e.r * .64, e.r * .62, e.r * .34, 14, 10));
    /* legs */
    const lb = s > 0 ? B.legL : B.legR; g.mat('flat', limb, { wind: lb, alpha: .85 }); g.at(s * L.x, L.y, 0, 0, 0, s * .06, () => g.ell(L.r, L.y * .95, L.r * 1.02, 18, 12)); g.at(s * (L.x + .008), L.foot[1] * .93, L.footZ, 0, s * .16, 0, () => { g.ell(L.foot[0], L.foot[1], L.foot[2], 18, 12, p => { if (p[1] < -L.foot[1] * .75) p[1] = -L.foot[1] * .75 - (-p[1] - L.foot[1] * .75) * .2; }); });
    g.mat('flat', d.name === 'mochi' ? '#9d9088' : '#4a3530', { wind: lb, alpha: 0, gloss: .4 }); for (let k = -1; k <= 1; k++) g.at(s * (L.x + .008) + k * L.foot[0] * .52 + s * L.foot[2] * .14, L.foot[1] * .55, L.footZ + L.foot[2] * (.93 - Math.abs(k) * .1), .3, s * .16, 0, () => g.ell(L.foot[0] * .13, L.foot[0] * .15, L.foot[0] * .2, 8, 6));
    /* arms: hang down and slightly out in the rest pose */
    const ab = s > 0 ? B.armL : B.armR; g.push().tr(s * A.x, A.y, A.z || 0, 0, 0, s * A.out);
    g.mat('flat', limb, { wind: ab, alpha: .85 }); g.at(0, -A.len * .45, 0, 0, 0, 0, () => g.ell(A.r, A.len * .62, A.r, 16, 14, (p, x, y) => { const k = 1 + .16 * S(.2, -.7, y); p[0] *= k; p[2] *= k; }));
    g.mat('flat', d.name === 'mochi' ? '#eec4bc' : d.name === 'ink' || d.name === 'bao' ? '#5c4d50' : '#8a5a3a', { wind: ab, alpha: 0 }).at(-s * A.r * .2, -A.len * .93, A.r * .86, .2, 0, 0, () => g.ell(A.r * .42, A.r * .36, A.r * .16, 10, 8));
    g.mat('flat', d.name === 'mochi' ? '#9d9088' : '#4a3530', { wind: ab, alpha: 0, gloss: .4 }); for (let k = -1; k <= 1; k++) g.at(k * A.r * .5, -A.len * 1.09 + Math.abs(k) * A.r * .1, A.r * .45, 0, 0, 0, () => g.ell(A.r * .13, A.r * .22, A.r * .13, 7, 6));
    g.pop();
  }
  if (d.bow) {
    const by = .615, bz = .238;
    g.push().tr(0, by, bz, -.12, 0, 0);
    for (const s of [-1, 1]) {
      const pt = (x, y) => .036 * Math.sqrt(Math.max(0, 1 - (y / .085) ** 2)) * (.5 + x * 4);
      g.mat('cloth', '#d8202a', { wind: B.body, alpha: 0, gloss: .12, uvs: .5 }).at(s * .085, 0, 0, 0, s * .25, s * -.06, () => g.ell(.083, .08, .038, 18, 12, (p, x) => { const k = .42 + .75 * S(-1, .6, x * s); p[1] *= k; p[2] *= .7 + k * .4; }));
      g.mat('flat', '#ffffff', { wind: B.body, alpha: 0 }); for (const q of [[.05, .014, 1], [.074, -.03, 1], [.082, .038, 1], [.108, .004, 1], [.132, .042, .8], [.134, -.036, .8], [.045, -.018, .7]]) g.at(s * q[0], q[1], .034 + pt(q[0], q[1]) * .1 - Math.abs(q[0] - .085) * .28, 0, s * .3 * (q[0] > .1 ? 1.6 : .4), 0, () => g.ell(.0115 * q[2], .0115 * q[2], .005, 9, 6));
    }
    g.mat('cloth', '#b81722', { wind: B.body, alpha: 0 }).at(0, 0, .016, 0, 0, 0, () => g.ell(.03, .036, .033, 12, 8)); g.pop();
  }
  const piv = { [B.body]: [0, d.body.hip, 0], [B.head]: [0, H.piv, 0], [B.eyes]: [0, E.y, E.z], [B.armL]: [A.x, A.y, A.z || 0], [B.armR]: [-A.x, A.y, A.z || 0], [B.legL]: [L.x, L.piv, 0], [B.legR]: [-L.x, L.piv, 0], [B.earL]: [d.ear.x * .85, d.ear.y - d.ear.r * .8, 0], [B.earR]: [-d.ear.x * .85, d.ear.y - d.ear.r * .8, 0], [B.prop]: [0, 0, 0] };
  if (d.wand) {
    const hx = -A.x - Math.sin(A.out) * A.len * .92, hy = A.y - Math.cos(A.out) * A.len * .92; piv[B.prop] = [hx, hy, .03];
    g.push().tr(hx, hy, .03, Math.PI / 2, 0, 0); g.mat('flat', '#f06aa8', { wind: B.prop, alpha: 0, gloss: .55 }); g.at(0, .09, 0, 0, 0, 0, () => g.capsule(.013, .24, 10)); g.at(0, .285, 0, 0, 0, 0, () => g.torus(.066, .0135, 26, 9));
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; g.at(Math.cos(a) * .066, .285 + Math.sin(a) * .066, 0, 0, 0, a, () => g.ell(.0075, .0185, .0185, 8, 6)); } g.pop();
  }
  if (d.carrot) {
    const cz = d.body.prof[3][0] * d.body.zs + .13; piv[B.prop] = [0, .64, cz]; g.push().tr(0, .64, cz, .1, 0, .72);
    g.mat('flat', '#f07d1c', { wind: B.prop, alpha: 0, gloss: .22 }); g.colorFn = (x, y) => { const k = .92 + .1 * Math.sin(y * 70) * (Math.sin(y * 23) > 0 ? 1 : .3); return [.95 * k, .47 * k, .10 * k]; }; g.lathe([[0, -.36], [.022, -.345], [.05, -.24], [.08, -.08], [.106, .08], [.112, .17], [.085, .225], [0, .235]], 20, 1, 4); g.colorFn = null;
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
    g.mat('flat', '#171214', { alpha: 0, gloss: .95 }).at(s * .125, .115, .402, 0, s * .28, 0, () => g.ell(.052, .056, .034, 16, 12)); g.mat('flat', '#ffffff', { alpha: 0, emis: .9 }).at(s * .125 - .014, .137, .433, 0, 0, 0, () => g.ell(.014, .014, .01, 8, 6)); g.mat('flat', '#8f8680', { alpha: 0 }).at(s * .125, .205, .378, -.4, s * .3, Math.PI / 2 - s * .15, () => g.capsule(.009, .042, 7));
    g.mat('flat', w, { alpha: .6 }).at(s * .315, .36, .03, 0, s * .2, -s * .55, () => g.ell(.15, .15, .085, 18, 12)); g.mat('flat', '#f2a9a4', { alpha: .15 }).at(s * .318, .362, .088, 0, s * .2, -s * .55, () => g.ell(.095, .095, .04, 14, 10));
    g.mat('flat', w, { alpha: .7 }).at(s * .19, -.31, .27, .5, 0, 0, () => g.ell(.135, .11, .15, 16, 12)); g.mat('flat', '#f0a49e', { alpha: 0 }).at(s * .19, -.29, .418, .12, 0, 0, () => g.ell(.062, .054, .022, 12, 9)); for (let k = -1; k < 2; k++) g.mat('flat', '#f0a49e', { alpha: 0 }).at(s * .19 + k * .05, -.215 + (k ? 0 : .014), .412, 0, 0, 0, () => g.ell(.02, .02, .014, 8, 6));
    g.mat('flat', w, { alpha: .7 }).at(s * .32, -.09, .29, 0, 0, s * .6, () => g.ell(.1, .135, .1, 16, 12)); g.mat('flat', '#f0a49e', { alpha: 0 }).at(s * .3, -.1, .388, 0, 0, 0, () => g.ell(.04, .036, .018, 10, 8));
  }
  g.mat('flat', '#fbf7f0', { alpha: .2 }).at(0, .02, .415, 0, 0, 0, () => g.ell(.1, .072, .062, 18, 12)); g.mat('flat', '#33262a', { alpha: 0, gloss: .6 }).at(0, .056, .472, 0, 0, 0, () => g.ell(.036, .025, .018, 12, 9)); g.mat('flat', '#5a3a30', { alpha: 0 }); g.tube([[-.035, -.006, .468, .006], [0, -.022, .476, .006], [.035, -.006, .468, .006]], 5); g.mat('flat', w, { alpha: 1 }).at(0, -.1, -.46, 0, 0, 0, () => g.ell(.12, .12, .1, 14, 10));
  return g;
}
/* ---------------------------------------------------------------- posing */
const KEYS = ['by', 'bx', 'bz', 'br', 'hx', 'hy', 'hz', 'alx', 'aly', 'alz', 'arx', 'ary', 'arz', 'llx', 'llz', 'lly', 'lrx', 'lrz', 'lry', 'ear', 'eye', 'px', 'pz', 'py', 'pp', 'rx', 'rz'];
const zero = () => { const o = {}; KEYS.forEach(k => o[k] = 0); o.eye = 1; return o; };
const POSES = {
  idle(p, b, t) {
    const br = Math.sin(t * 2.1), id = b.id; p.by = br * .008; p.hx = br * .02; p.alz = p.arz = .02 + br * .025; p.ear = Math.max(0, Math.sin(t * .9) - .92) * 6;
    const look = Math.sin(t * .55) * Math.sin(t * .23); p.hy = look * .45; p.hz = Math.sin(t * .4) * .05;
    if (id === 'pop') { const sigh = Math.pow(Math.max(0, Math.sin(t * .7)), 6); p.hx = .08 + sigh * .16; p.bx = .02 + sigh * .05; p.by = -sigh * .02 + br * .012; p.alx = p.arx = -.08; }
    if (id === 'ink') { p.llz = p.lrz = .42; p.by = -.055 + br * .012; p.br = -.22; p.hy = .22 + look * .2; p.arx = -1.35 + br * .08; p.arz = .5; p.alx = -.55 - br * .1; p.alz = .85; }
    if (id === 'dot') { p.arx = -1.05 + br * .05; p.ary = .3; p.arz = -.1; p.hz = .1 + Math.sin(t * .8) * .08; }
    if (id === 'mochi') { p.bz = Math.sin(t * 1.3) * .035; p.hz = Math.sin(t * 1.3 + .6) * .07; p.alx = p.arx = -.2; }
    if (id === 'bao') { const mun = Math.max(0, Math.sin(t * .5)) > .8; hold(p); p.py = mun ? .1 : 0; p.pz = mun ? .12 * Math.sin(t * 13) * .4 : 0; p.hx = mun ? .12 + Math.abs(Math.sin(t * 13)) * .07 : .04 + br * .02; }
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
  hurt(p, b, t) { p.alx = p.arx = -2.2; p.alz = p.arz = .9; p.hz = Math.sin(t * 24) * .22; p.eye = .12; p.bx = -.25; p.llx = -.5; p.lrx = .3; },
  push(p, b, t, a) { const s = Math.sin(a.phase * .8); p.alx = p.arx = -1.5; p.alz = p.arz = -.05; p.bx = .38; p.hx = -.2; p.llx = s * .6; p.lrx = -s * .6; },
  /* victory choreography: shared beat, one signature move per bear */
  dance(p, b, t) {
    const w = t * 6.5, s = Math.sin(w), c = Math.cos(w), h = Math.abs(s), bar = Math.floor(t * 2.07 / 4) % 4; p.by = h * .12; p.bz = s * .13; p.hz = -s * .16; p.llz = p.lrz = .14; p.hx = -.08; p.llx = Math.max(0, s) * -.5; p.lrx = Math.max(0, -s) * -.5; p.eye = c > .3 ? .3 : 1; p.ear = h * .4;
    if (bar === 3) { p.alx = p.arx = -2.8; p.alz = p.arz = .4 + s * .2; p.by = h * .22; return; }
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

const TA = M.ident(), TB = M.ident();
class Bear {
  constructor(eng, id) {
    const d = this.def = DEFS[id]; this.id = id; this.eng = eng; this.off = FB.BEAR_IDS.indexOf(id) * 1.7;
    const b = buildBear(d); this.piv = b.piv; this.mesh = eng.mesh(b.geo); this.fur = eng.mesh(b.fur);
    if (id === 'mochi') { const g = buildBall(); this.ball = eng.mesh(g); this.ballFur = eng.mesh(furOnly(g)); }
    this.skin = { mesh: this.mesh, furMesh: this.fur, m: M.ident(), bones: new Float32Array(16 * 12), tint: [1, 1, 1, 0], vis: true, fur: d.fur, sway: [0, 0, 0] }; for (let i = 0; i < 12; i++) this.skin.bones.set(eng.ident, i * 16);
    this.p = zero(); this.tgt = zero(); this.t = this.off; this.sq = 1; this.sqv = 0; this.phase = 0; this.blink = 2; this.roll = 0; this.rolling = 0; this.px = this.pz = this.py = 0; this.scale = 1;
  }
  squash(v) { this.sqv += v; }
  /* a: {state, speed, vy, k, flip, x,y,z, heading, tilt} */
  update(dt, a) {
    const p = this.p, q = this.tgt; this.t += dt; KEYS.forEach(k => q[k] = 0); q.eye = 1;
    const max = this.def.speed; this.phase += (a.speed || 0) * dt * (2.35 / Math.pow(this.def.height, .75)) * 1.35;
    let st = a.state || 'idle'; POSES[st](q, this, this.t, { phase: this.phase, run: M.clamp((a.speed || 0) / max, 0, 1.1), k: a.k || 0, flip: a.flip || 0 });
    this.blink -= dt; if (this.blink < 0) { this.blink = 2 + ((Math.sin(this.t * 91) + 1) * 1.6); } if (this.blink < .13) q.eye = Math.min(q.eye, .08);
    const kf = st === 'smash' || st === 'kick' ? 34 : st === 'walk' || st === 'charge' ? 22 : 13; for (const k of KEYS) { if (k === 'rx') { p.rx = st === 'flip' ? q.rx : 0; continue; } p[k] = M.damp(p[k], q[k], k === 'eye' ? 40 : kf, dt); }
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
    const b = i => s.bones.subarray(i * 16, i * 16 + 16), set = (i, par, rx, ry, rz, kx, ky, kz, ox, oy, oz) => { const v = this.piv[i]; M.trs(TA, v[0] + (ox || 0), v[1] + (oy || 0), v[2] + (oz || 0), rx, ry, rz, kx || 1, ky || 1, kz || 1); M.trs(TB, -v[0], -v[1], -v[2], 0, 0, 0, 1, 1, 1); M.mul(TA, TA, TB); if (par === null) b(i).set(TA); else { const o = M.mul(TB, b(par), TA); b(i).set(o); } };
    set(B.body, null, p.bx, p.br, p.bz, 1, 1, 1, 0, p.by); set(B.head, B.body, p.hx, p.hy, p.hz); set(B.eyes, B.head, 0, 0, 0, 1, p.eye, 1);
    set(B.earL, B.head, -p.ear * .5, 0, -p.ear * .3); set(B.earR, B.head, -p.ear * .5, 0, p.ear * .3);
    set(B.armL, B.body, p.alx, p.aly, p.alz); set(B.armR, B.body, p.arx, p.ary, -p.arz);
    const up = Math.max(0, p.by) * .6; set(B.legL, null, p.llx, p.lly, p.llz, 1, 1, 1, 0, up); set(B.legR, null, p.lrx, p.lry, -p.lrz, 1, 1, 1, 0, up);
    if (this.def.wand) set(B.prop, B.armR, p.px, 0, p.pz); else set(B.prop, B.body, p.pp * -1.35, 0, p.pz - p.pp * .45, 1, 1, 1, 0, p.py, p.pp * .16);
  }
  /* world position of the wand loop / mouth */
  mouth(a) { const d = this.def, f = d.radius + .15; return [a.x + Math.sin(a.heading) * f, a.y + d.muz.y, a.z + Math.cos(a.heading) * f]; }
}
FB.Bear = Bear;
})();
