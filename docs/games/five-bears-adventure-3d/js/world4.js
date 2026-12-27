/* Five Bears Adventure 3D - world4.js
 * Bonus stage "Secret Sky-Lantern Challenge": floating garden isles above a moonlit sea of clouds, joined by paper-lantern
 * platforms and lantern lifts. Short, but every bear opens one leg of the way.
 */
(function () {
'use strict';
const FB = window.FB, M = FB.M, mix = FB.mixc, S = M.smooth, noise = FB.noise3, Kit = FB.Kit, E = FB.Ent, col = E.col, set = E.set, SPR = FB.SPR, TAU = Math.PI * 2;
const PAPER = ['#ff8a5c', '#ffd06a', '#ff9fb4', '#8fd6c6', '#b9a4f2'];

/* floating isle: grassy cap, craggy underside. deep = height of the sheer upper wall (for climbs) */
Kit.skyIsle = (B, x, z, r, y, o) => {
  o = Object.assign({ deep: 1.3 }, o); const g = B.solid(x, z), sd = B.rnd() * 60, seg = Math.max(26, Math.round(r * 7)), D = o.deep, T = r * .95, prof = [[.02, y - D - T], [r * .16, y - D - T * .86], [r * .42, y - D - T * .52], [r * .7, y - D - T * .22], [r * .93, y - D], [r * .97, y - D * .6], [r * .98, y - D * .3], [r * 1.02, y - .35], [r * 1.0, y - .08], [r * .985, y - .01]];
  g.mat('stone', '#ffffff', { uvs: 1 }); g.colorFn = (a, b, c) => { const an = Math.atan2(a, c), st = .7 + .5 * noise(an * 1.3 + sd, b * 1.1, sd), m = S(y - 1.5, y - .15, b + (noise(a * 1.1 + sd, b * .7, c * 1.1) - .5) * 2); return mix([.50 * st, .45 * st, .58 * st], [.33, .52, .40], m); };
  g.at(x, 0, z, 0, 0, 0, () => { const v0 = g.nv, i0 = g.ni; g.lathe(prof, seg); for (let i = v0; i < g.nv; i++) { const p = i * 8, a = (i - v0) % (seg + 1) / seg * TAU, yy = g.f[p + 1], sa = Math.sin(a), ca = Math.cos(a), lip = S(y - .05, y - .8, yy), f = 1 + lip * ((noise(sa * 2.1 + sd, yy * .4, ca * 2.1) - .5) * .42 + (noise(sa * 5 + sd, yy * 1.1, ca * 5) - .5) * .2); g.f[p] = x + (g.f[p] - x) * f; g.f[p + 2] = z + (g.f[p + 2] - z) * f; g.f[p + 4] = i % (seg + 1) / seg * Math.round(r); g.f[p + 5] = yy * .4; } g.renormal(v0, i0); }); g.colorFn = null;
  g.mat('grass', '#ffffff', { uvs: .42 }); const rn = Math.max(3, Math.round(r / 1.1)), v = []; for (let j = 0; j <= rn; j++) for (let i = 0; i <= seg; i++) { const q = j / rn * r * .995, a = i / seg * TAU, px = x + Math.sin(a) * q, pz = z + Math.cos(a) * q, pt = S(1.5, .7, Math.abs(px - x + Math.sin(pz * .5 + sd) * .5)) * (o.path === false ? 0 : 1); g.col = mix(mix('#4f8a66', '#8cc08a', noise(px * .35, sd, pz * .35)), '#d9cfae', pt * .7); v.push(g.v(px, y + (j === rn ? -.05 : .004), pz, 0, 1, 0, px, pz)); }
  for (let j = 0; j < rn; j++) for (let i = 0; i < seg; i++) { const a = v[j * (seg + 1) + i], b = a + 1, c = v[(j + 1) * (seg + 1) + i], d = c + 1; if (j) g.t(a, b, d); g.t(a, d, c); }
  const c = col.cyl(B.W, x, y - D - .4, z, r, D + .4, { surf: 'grass' }); c.rough = true; B.W.patches.push({ x0: x - r, x1: x + r, z0: z - r, z1: z + r, x, z, r, fn: () => y });
  /* lanterns hang from the rim, small stones break the edge */
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + sd, q = r * .84, l = .7 + B.rnd() * 1.3, hx = x + Math.sin(a) * q, hz = z + Math.cos(a) * q, hy = y - D - .5; g.mat('flat', '#6b4a3a'); g.tube([[hx, hy + 1, hz, .025], [hx, hy - l + .3, hz, .02]], 5); Kit.chochin(B, hx, hy - l, hz, .85, PAPER[i % 5]); B.halo.push([hx, hy - l, hz, .9]); }
  for (let i = 0; i < Math.round(r * 2.4); i++) { const a = B.rnd() * TAU; if (Math.abs(Math.sin(a)) < .42) continue; Kit.rock(B, x + Math.sin(a) * r * .97, z + Math.cos(a) * r * .97, .22 + B.rnd() * .25, .16 + B.rnd() * .16, .24, { y: y - .06, solid: false, c: '#8b86a0', seg: 8 }); }
  Kit.grass(B, x - r, z - r, x + r, z + r, Math.round(r * r * 7), '#4a8a64', '#a5d79a', (px, pz) => Math.hypot(px - x, pz - z) < r * .94 && Math.abs(px - x) > 1.2 + B.rnd() * .6);
  for (const s of [-1, 1]) Kit.flowers(B, x + s * r * .56, z + (B.rnd() - .5) * r * .8, 1.1, 12, ['#ffffff', '#ffd1e6', '#d9c8ff', '#fff0a8']);
};

/* paper lantern big enough to stand on. o: {b, period, t, r, c, rise} - b makes it travel, rise keeps it hidden until open() */
E.skyPad = (W, a, o) => {
  o = Object.assign({ r: 1.3, period: 7, t: 0, c: 0 }, o); const R = o.r, mesh = W.mesh('skypad' + R + '_' + o.c, g => {
    g.mat('cloth', PAPER[o.c % 5], { emis: .14, uvs: .5 }); g.lathe([[R * .55, -1.75], [R * .9, -1.5], [R * 1.05, -1.0], [R * .98, -.5], [R * .8, -.26]], 30); g.mat('flat', '#7a3b2c', { gloss: .3 }); for (const q of [[-1.5, .9], [-1.0, 1.05], [-.5, .98]]) g.at(0, q[0], 0, Math.PI / 2, 0, 0, () => g.torus(R * q[1] + .01, .022, 34, 5));
    g.mat('wood', '#a4532f', { uvs: .8, gloss: .2 }); g.lathe([[R * .5, -.32], [R * .98, -.3], [R * 1.03, -.2], [R * 1.03, -.05], [R * .98, 0]], 34, 1, 1); g.mat('plank', '#d9a566', { uvs: .8 }); g.lathe([[R * .98, 0], [0, .005]], 34); g.mat('flat', '#ffd873', { gloss: .6, emis: .3 }); g.at(0, .012, 0, Math.PI / 2, 0, 0, () => g.torus(R * .8, .035, 34, 5)); g.at(0, .01, 0, 0, 0, 0, () => g.cyl(R * .26, R * .26, .02, 20));
    g.mat('wood', '#7a3b2c'); g.at(0, -1.8, 0, 0, 0, 0, () => g.cyl(R * .56, R * .5, .14, 20)); g.mat('flat', '#ffcf5a', { emis: .3 }); g.at(0, -2.15, 0, 0, 0, 0, () => g.cone ? g.cone(.13, .55, 10) : g.cyl(.05, .13, .5, 10)); });
  const ob = W.obj(mesh), c = col.cyl(W, a[0], a[1] - .34, a[2], R, .34, { dyn: true, vx: 0, vy: 0, vz: 0, surf: 'wood' }), b = o.b || a; let t = o.t, up = o.rise ? 0 : 1, on = !o.rise, w = 0; if (o.rise) { c.off = true; ob.vis = false; }
  return E.near && (W.ents.push({ type: 'platform', x: a[0], y: a[1], z: a[2], done: false, open() { on = true; }, update(dt, G) {
    if (!on) return; if (up < 1) { up = Math.min(1, up + dt / 1.5); ob.vis = true; c.off = up < .5; } t += dt * (o.b ? 1 : 1); const u = (t / o.period) % 1, k = !o.b ? 0 : u < .14 ? 0 : u < .5 ? S(.14, .5, u) : u < .64 ? 1 : 1 - S(.64, 1, u), p = G.player, ride = p.stand === c ? 1 : 0; w = M.damp(w, ride, 6, dt);
    const nx = M.lerp(a[0], b[0], k), nz = M.lerp(a[2], b[2], k), ny = M.lerp(a[1], b[1], k) + Math.sin(t * 1.3 + a[2]) * .05 - w * .07 - (1 - S(0, 1, up)) * 9; c.vx = (nx - c.x) / dt; c.vy = (ny - c.y1) / dt; c.vz = (nz - c.z) / dt; this.x = c.x = nx; this.z = c.z = nz; this.y = c.y1 = ny; c.y0 = ny - .34; set(ob, nx, ny, nz, Math.sin(t * .9 + a[2]) * .012, t * .05, Math.cos(t * 1.1) * .012);
    if (up < 1 && Math.random() < dt * 30) W.eng.spawn({ x: nx + (Math.random() - .5) * 2, y: ny - 1, z: nz + (Math.random() - .5) * 2, vy: -1, life: .8, s0: .16, s1: .02, c: [1, .8, .4], add: 1, spr: SPR.spark, vr: 4 });
  }, render(E3) { if (on) { E3.sprite(this.x, this.y - 1, this.z, R * 4, R * 4, 0, 1, .68, .36, .26, 1, SPR.glow); } } }), W.ents[W.ents.length - 1]);
};

/* little paper lanterns that drift through the sky around the player; hue() lets the encore party recolour them */
E.skyLanterns = (W, o) => {
  o = Object.assign({ n: 18, lo: -5, hi: 13, r0: 9, r1: 30 }, o); const mesh = W.mesh('skylant', g => { g.mat('cloth', '#ffffff', { emis: .3, uvs: .8 }); g.lathe([[.2, -.42], [.36, -.3], [.44, 0], [.38, .32], [.22, .46], [0, .47]], 16, 1, 2); g.mat('flat', '#8a4a30'); g.at(0, -.42, 0, Math.PI / 2, 0, 0, () => g.torus(.2, .03, 14, 5)); }), L = [], r = FB.rng(o.seed || 77);
  for (let i = 0; i < o.n; i++) { const c = FB.lin(PAPER[i % 5]), a = i / o.n * TAU + r() * .3, d = M.lerp(o.r0, o.r1, (i * .618) % 1); L.push({ o: W.obj(mesh, { shadow: false, tint: [c[0], c[1], c[2], .12] }), c: [c[0], c[1], c[2]], x: Math.sin(a) * d, z: Math.cos(a) * d, y: M.lerp(o.lo, o.hi, r()), s: .8 + r() * .8, v: .18 + r() * .25, p: r() * 6 }); }
  const span = o.r1 * 2; let base = null; const e = { type: 'decor', x: 0, y: 0, z: 0, t: 0, L, update(dt, G) { this.t += dt; const f = G.mode === 'playing' || G.mode === 'paused' ? G.player : G.stage || G.player; if (base === null) base = f.y; base = M.damp(base, f.y, .5, dt); L.forEach((q, i) => { q.y += q.v * dt; if (q.y > o.hi) q.y = o.lo; const wr = (v, c) => { let k = (v - c) % span; if (k > span / 2) k -= span; if (k < -span / 2) k += span; return c + k; }; q.X = wr(q.x + Math.sin(this.t * .2 + q.p) * 1.2, f.x); q.Z = wr(q.z, f.z); const near = Math.hypot(q.X - f.x, q.Z - f.z); if (near < o.r0 * .8) { const k = o.r0 * .8 / Math.max(.5, near); q.X = f.x + (q.X - f.x) * k; q.Z = f.z + (q.Z - f.z) * k; } q.Y = base + q.y; const s = q.s * S(o.lo, o.lo + 1.5, q.y) * S(o.hi, o.hi - 1.5, q.y); q.k = s; if (this.hue) { const h = this.hue(i, this.t); q.c = h; q.o.tint[0] = h[0]; q.o.tint[1] = h[1]; q.o.tint[2] = h[2]; } set(q.o, q.X, q.Y, q.Z, Math.sin(this.t + q.p) * .08, q.p, Math.cos(this.t * .8 + q.p) * .08, Math.max(.001, s)); }); }, render(E3) { for (const q of L) if (q.k > .05) E3.sprite(q.X, q.Y, q.Z, 2.1 * q.k, 2.1 * q.k, 0, q.c[0], q.c[1] * .9, q.c[2] * .8, .3, 1, SPR.glow); } };
  W.ents.push(e); return e;
};

/* a charge ends where its target stood, so Bao never rockets over the rim */
const brake = e => { const h = e.onHit; e.onHit = (k, G, s) => { const ok = h.call(e, k, G, s); if (ok && k === 'charge') G.player.actT = Math.max(G.player.actT, .94); return ok; }; return e; };
const nightAir = (dt, G, f) => { const e = G.eng, R = Math.random; if (R() < dt * (G.lowFx ? 12 : 7)) e.spawn({ x: f.x + (R() - .5) * 18, y: f.y + .2 + R() * 4, z: f.z + (R() - .6) * 18, vx: (R() - .5) * .3, vy: .15 + R() * .2, sway: .4, life: 4, s0: .06, s1: .03, c: R() < .6 ? [1, .85, .45] : [.7, .95, 1], a: 1, add: 1, spr: SPR.dot }); if (R() < dt * 3) e.spawn({ x: f.x + (R() - .5) * 20, y: f.y + 3 + R() * 3, z: f.z + (R() - .7) * 18, vx: .6, vy: -.6, sway: .8, life: 7, s0: .085, s1: .085, flip: 2.5, rot: R() * 6, vr: 1.2, c: [1, .74, .84], a: 1, spr: SPR.petal, minY: f.y - 5 }); };

FB.Worlds.register({
  id: 'sky', slot: 4, available: true,
  env: { points: true, sun: [-.42, .74, .46], sunColor: '#dfe2ff', sunPower: 1.3, skyTop: '#121840', skyHorizon: '#7c4a86', skyPower: .85, ground: '#5d5a8c', groundPower: .85, fogDensity: .008, fogStart: 30, fogBase: -9, fogMax: .7, exposure: 1.05, clouds: .5, stars: 1.8, dynHalf: 15 },
  build(B, W) {
    const r = B.rnd; B.halo = []; W.spawn = [0, .05, 2.4, Math.PI]; W.killY = -7; W.ambientFn = nightAir; W.heroC = [1, .86, .5]; let ci = 0;
    const cp = (x, z, sx, sz) => { const y = B.ground(x, z); Kit.lantern(B, x, z, 1, { open: true, moss: false }); E.checkpoint(W, x, y, z, ++ci, sx, B.ground(sx, sz) + .05, sz); };
    const lamp = (x, z, s) => { const y = B.ground(x, z); Kit.lantern(B, x, z, s || .85); B.halo.push([x, y + 1.05 * (s || .85) + .1, z]); };

    /* cloud sea and moon */
    { const g = B.far(); g.colorFn = (a, b, c) => mix('#3d3672', '#b793c4', S(-13.4, -7.6, b + (noise(a * .1, b * .2, c * .1) - .5) * 3)); g.mat('flat', '#ffffff'); for (let i = 0; i < 330; i++) { const a = r() * TAU, d = 7 + Math.pow(r(), .7) * 110, x = Math.sin(a) * d, z = -60 + Math.cos(a) * d * 1.25, k = 3.2 + r() * 4.5 + d * .07, h = 1.8 + r() * 2.6 + d * .015; g.at(x, -13.4 + r() * 1.8, z, 0, r() * 3, 0, () => g.ell(k, h, k * (.6 + r() * .4), 14, 7)); } g.colorFn = null; }
    { const moon = W.obj(W.mesh('moon', g => { g.mat('flat', '#ffe9b4', { emis: .55 }); g.ell(1, 1, 1, 34, 22); g.mat('flat', '#e0b878', { emis: .4 }); for (const q of [[-.35, .3, .2], [.3, .1, .14], [-.05, -.35, .17], [.4, -.4, .1]]) g.at(q[0], q[1], Math.sqrt(1 - q[0] * q[0] - q[1] * q[1]) - .02, 0, 0, 0, () => g.ell(q[2], q[2], .04, 14, 8)); }), { shadow: false, tint: [.85, .8, .72, .1] }); W.ents.push({ type: 'decor', x: 0, y: 0, z: 0, update(dt, G) { const f = G.mode === 'playing' || G.mode === 'paused' ? G.player : G.stage || G.player; set(moon, f.x + 27, f.y + 12, f.z - 88, 0, 0, 0, 6.5); this.f = f; }, render(X) { const f = this.f; if (f) X.sprite(f.x + 27, f.y + 12, f.z - 89, 40, 40, 0, 1, .82, .8, .3, 1, SPR.glow); } }); }

    /* ==== I0 start ==== */
    Kit.skyIsle(B, 0, 0, 5.6, 0); Kit.tree(B, -3.6, 1.9, { kind: 'cherry', s: .72, y: 0 }); lamp(1.9, -3.6); lamp(-1.9, -3.6); Kit.bush(B, 3.7, 1.6, .55, { y: 0, flowers: '#ffd1dc' });
    E.skyPad(W, [0, .3, -7.6], { c: 1 }); E.skyPad(W, [1.6, .8, -11.4], { c: 2 }); E.skyPad(W, [-2.2, 1.2, -15], { b: [2.2, 1.2, -15], period: 6.4, c: 3 });

    /* ==== I1 ink: lashed gate, then the windy walk for mochi ==== */
    Kit.skyIsle(B, 0, -22.5, 5.2, 1.4); cp(-2.5, -19.6, 0, -19.4); Kit.poleGate(B, 0, 1.36, -26, 4.1, 3.5); Kit.fence(B, -3.7, -26, -2.05, -26, 2.6); Kit.fence(B, 2.05, -26, 3.7, -26, 2.6); E.cue(W, 0, 3.6, -25, 'ink', E.barrier(W, 0, 1.36, -26, 3.7, 2.7)); Kit.pine(B, 3.5, -22.6, .6, 1.4);
    { const g = B.solid(0, -33), n = 24, z0 = -27.4, L = 11.1, yy = t => 1.42 + t * 1.2; for (let i = 0; i < n; i++) { const t = (i + .5) / n, z = z0 - t * L; g.mat('plank', mix('#a07a58', '#d0a878', r()), { uvs: .7 }); g.at((r() - .5) * .07, yy(t) - .07, z, 0, (r() - .5) * .05, 0, () => g.box(1.72, .14, L / n - .04, .025)); col.box(W, 0, yy(t) - .35, z, 1.7, .35, L / n + .03, { surf: 'wood' }); if (i % 6 === 2) { Kit.chochin(B, 0, yy(t) - 1, z, .9, PAPER[i % 5]); B.halo.push([0, yy(t) - 1, z]); } } g.mat('bamboo', '#c9a65c', { gloss: .2 }); for (const s of [-1, 1]) g.tube([[s * .8, yy(0) - .2, z0, .09], [s * .8, yy(.5) - .2, z0 - L / 2, .09], [s * .8, yy(1) - .2, z0 - L, .09]], 8); }
    E.wind(W, -1.7, .8, -37.2, 1.7, 6, -28.8, 1, .02, 60, { pulse: 4.4 }); const wst = E.star(W, 0, 2.75, -33, 3); wst.noMag = true; E.cue(W, 0, 4.1, -27.8, 'mochi', wst);

    /* ==== I2 dot: bubble climb ==== */
    Kit.skyIsle(B, 0, -44, 5.8, 2.6); cp(-2.6, -40.4, 0, -40.8); E.bounce(W, -3.9, 2.6, -43.4, 15); E.relicShell(W, 3.7, 2.56, -46, 'ink', 0); E.walker(W, .5, 2.6, -44.6, -1.6, -44.4, 1.8, -44.8); lamp(2.6, -40.4); let up = false; E.cue(W, 0, 5.7, -48.7, 'dot', { get done() { return up; } }); W.ents.push({ type: 'decor', x: 0, y: 0, z: 0, update(dt, G) { if (G.player.y > 6.6 && G.player.z < -50) up = true; } });
    Kit.skyIsle(B, 0, -55.6, 5.5, 6.8, { deep: 4.7 }); cp(2.7, -52.4, .2, -52.6); E.harmony(W, B, 0, 6.8, -56, 2.2); Kit.tree(B, -4, -55.6, { kind: 'cherry', s: .7, y: 6.8 }); Kit.bush(B, 4.2, -57, .5, { y: 6.8, flowers: '#ffffff' });

    /* ==== rope bridge, bao ==== */
    Kit.ropeBridge(B, [0, 6.82, -60.9], [0, 7.6, -69.6], 1.75, { sag: .35 }); const c1 = brake(E.crate(W, 0, 6.66, -62.4, 1.3, 0)); E.crate(W, 0, 7.98, -62.4, 1.2, .05); E.cue(W, 0, 10.1, -62.4, 'bao', c1);
    Kit.skyIsle(B, 0, -75.2, 5.8, 7.6); cp(-2.4, -71.2, 0, -71.4); E.pendulum(W, 0, 7.6, -74.4, { period: 2.9 }); brake(E.relicShell(W, 3.7, 7.56, -77.4, 'bao', 1)); E.acorn(W, -3.4, 13.9, -77.2, 2, { need: 'dot' }); lamp(1.9, -79.4); lamp(-1.9, -79.4);

    /* ==== lantern lifts ==== */
    E.skyPad(W, [0, 7.6, -82.7], { b: [0, 11, -82.7], period: 6.5, c: 0 }); E.skyPad(W, [-2.6, 11, -86.5], { b: [2.6, 11, -86.5], period: 7, t: 1.5, c: 4 }); E.skyPad(W, [0, 11.2, -90.2], { b: [0, 12.4, -93], period: 6.5, t: 3, c: 1 });

    /* ==== I5 pop: the big switch calls up the last lanterns ==== */
    Kit.skyIsle(B, 0, -101.4, 6, 12.4); cp(-2.6, -97, 0, -97.2); const pads = [E.skyPad(W, [0, 13.1, -109.7], { rise: true, c: 2 }), E.skyPad(W, [1.2, 13.9, -113], { rise: true, c: 3 }), E.skyPad(W, [0, 14.6, -116.2], { rise: true, c: 1 })];
    const sw = E.switch(W, -2.6, 12.38, -102.4, { open(G) { pads.forEach(p => p.open(G)); G.sfx('gate'); G.lookAt(0, 13.6, -112, 2.1); } }); E.cue(W, -2.6, 14.6, -102.4, 'pop', sw); E.walker(W, 3.2, 12.4, -101, 3.2, -100.4, 3.2, -103); Kit.pine(B, 5, -100.4, .6, 12.4); lamp(1.9, -106); lamp(-1.9, -106);

    /* ==== goal ==== */
    Kit.skyIsle(B, 0, -122.4, 5.2, 15); { const g = B.solid(0, -123), R = 1.9, y = 15, z = -123.8; g.mat('stone', '#a79fc0', { uvs: .8 }); g.at(0, y + R * .93, z, 0, 0, 0, () => g.torus(R + .22, .3, 48, 12)); g.mat('flat', '#ffd36a', { gloss: .7, emis: .25 }); g.at(0, y + R * .93, z + .2, 0, 0, 0, () => g.torus(R + .56, .07, 48, 8)); g.mat('stone', '#8f88a8', { uvs: .6 }); g.at(0, y + .02, z + .2, 0, 0, 0, () => g.box(4.4, .24, 2, .06)); for (const s of [-1, 1]) col.box(W, s * 2.35, y - .2, z, .7, 4.4, .6); col.box(W, 0, y - .2, z + .2, 4.4, .34, 2); E.goal(W, 0, y + .12, z, R); for (const s of [-1, 1]) { lamp(s * 2.9, -120.6, 1); Kit.chochin(B, s * 2.7, y + 3.4, z, 1, PAPER[s + 1]); B.halo.push([s * 2.7, y + 3.4, z]); g.mat('bamboo', '#c9a65c'); g.at(s * 3.1, y + 2, z - .1, 0, 0, 0, () => g.cyl(.07, .09, 4.4, 8)); g.at(s * 2.9, y + 4.05, z - .05, 0, 0, Math.PI / 2, () => g.cyl(.05, .05, .8, 8)); } Kit.tree(B, 3.6, -125, { kind: 'cherry', s: .75, y: 15 }); Kit.tree(B, -3.7, -124.8, { kind: 'cherry', s: .7, y: 15 }); }

    /* small far isles give the sky depth */
    for (const q of [[-19, -14, 2.6, -1], [20, -34, 3.2, 3], [-22, -62, 3.4, 7], [19, -88, 3, 9], [-18, -108, 2.8, 13], [17, -8, 2.2, 4]]) { Kit.skyIsle(B, q[0], q[1], q[2], q[3], { path: false }); Kit.tree(B, q[0], q[1], { kind: 'cherry', s: .8, y: q[3], solid: false }); }

    /* ==== stars ==== (index 3 rides the windy walk) */
    [[0, 1.5, -7.6], [0, 2.5, -15], [-3.1, 2.4, -22.6], null, [-3.9, 7, -43.4], [-3.2, 7.8, -53], [0, 8.3, -66.2], [0, 8.7, -78.2], [0, 12.3, -86.5], [3.4, 13.4, -99], [1.2, 15.1, -113], [-2.7, 15.9, -118.7]].forEach((p, i) => { if (p) E.star(W, p[0], p[1], p[2], i); });
    W.skyLant = E.skyLanterns(W, { n: 20 }); E.halos(W, B.halo, [1, .7, .4], .9); for (const q of [[0, 2, 0], [0, 4, -56], [0, 14.6, -101]]) W.lights.push({ x: q[0] + 2, y: q[1] + (q[2] === -56 ? 5 : 0), z: q[2], r: 7, c: [1, .62, .3] });
    E.butterflies(W, [[-2, 0, 1], [2, 1.4, -21], [-2, 6.8, -54], [1, 15, -120]]);
  }
});
})();
