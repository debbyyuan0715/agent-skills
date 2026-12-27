/* Five Bears Adventure 3D - mech.js
 * Moving machinery and scenery shared by the canyon, the foundry and the boss arena.
 * Collider extras understood by game.js: dyn + vx/vy/vz (carry), w (spin about its centre, rad/s), belt [vx,vz], surf (footstep sound).
 */
(function () {
'use strict';
const FB = window.FB, M = FB.M, SPR = FB.SPR, Ent = FB.Ent, col = Ent.col, set = Ent.set, TAU = Math.PI * 2;
const add = (W, e) => { W.ents.push(e); return e; }, dist = (p, x, z) => Math.hypot(p.x - x, p.z - z);
/* encore run of the foundry: everything that turns is quicker and gilded */
const GOLD = [1.5, 1.22, .6, .1], BRASS = '#d9a441', COPPER = '#c4713f', IRON = '#5a5560', DARK = '#4a3226';

/* toothed wheel lying in the xz plane, top at y = 0 */
const gearGeo = FB.gearGeo = (g, r, h, teeth, o) => {
  o = Object.assign({ col: BRASS, hub: COPPER, spokes: 6, solid: true, face: 'brass', gloss: .45 }, o); const c = o.col;
  g.mat(o.face, c, { gloss: o.gloss, uvs: .5, grad: [.62, 1], emis: o.emis || 0 }); g.at(0, -h / 2, 0, 0, 0, 0, () => g.cyl(r * .97, r * .97, h, Math.max(24, teeth * 2)));
  for (let i = 0; i < teeth; i++) { const a = i / teeth * TAU, w = r * TAU / teeth * .5; g.at(Math.sin(a) * r * 1.02, -h / 2, Math.cos(a) * r * 1.02, 0, a, 0, () => { g.box(w, h * .92, r * .2 + .1, .03); }); }
  g.mat(o.face, FB.mixc(c, '#fff0c0', .3), { gloss: .6, uvs: .7, emis: o.emis || 0 }); g.at(0, .012, 0, Math.PI / 2, 0, 0, () => g.torus(r * .88, .045, 40, 6)); g.at(0, .012, 0, Math.PI / 2, 0, 0, () => g.torus(r * .42, .04, 30, 6));
  g.mat('brass', o.hub, { gloss: .5, uvs: .8, emis: o.emis || 0 }); for (let i = 0; i < o.spokes; i++) { const a = i / o.spokes * TAU; g.at(Math.sin(a) * r * .65, .015, Math.cos(a) * r * .65, 0, a, 0, () => g.box(r * .13, .05, r * .42, .015)); }
  g.at(0, .02, 0, 0, 0, 0, () => g.cyl(r * .2, r * .24, .08, 20)); g.mat('flat', '#f4d480', { gloss: .7 }); g.at(0, .07, 0, 0, 0, 0, () => g.ell(r * .1, .05, r * .1, 14, 6));
  g.mat('flat', '#7c4a2a', { gloss: .5 }); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; g.at(Math.sin(a) * r * .78, .012, Math.cos(a) * r * .78, 0, 0, 0, () => g.ell(.06, .035, .06, 8, 5)); }
};

/* ---- horizontal rotating gear platform; o.rise bobs it up and down */
Ent.spinGear = (W, x, y, z, r, w, o) => {
  o = o || {}; if (W.turbo) w *= 1.6; const teeth = Math.round(r * 5.2), mesh = W.mesh('gear' + r + (o.col || ''), g => { gearGeo(g, r, .42, teeth, { col: o.col || BRASS }); g.mat('brass', IRON, { gloss: .3, uvs: .6, grad: [.5, 1] }); g.at(0, -.42 - 2.4, 0, 0, 0, 0, () => g.cyl(r * .13, r * .16, 4.8, 12)); g.at(0, -.6, 0, 0, 0, 0, () => g.cyl(r * .3, r * .18, .4, 14)); });
  const ob = W.obj(mesh), c = col.cyl(W, x, y - .42, z, r * 1.03, .42, { dyn: true, vx: 0, vy: 0, vz: 0, w, surf: 'metal' }); let a = o.a || 0, t = o.t || 0; if (W.turbo) ob.tint = GOLD;
  return add(W, { type: 'platform', x, y, z, r, done: false, update(dt) { a += w * dt; t += dt; const ny = y + (o.rise ? (o.rise * .5) * (1 - Math.cos(t * TAU / (o.period || 6))) : 0); c.vy = (ny - c.y1) / dt; c.y1 = this.y = ny; c.y0 = ny - .42; set(ob, x, ny, z, 0, a, 0); } });
};
/* ---- bridge that turns a quarter turn, waits, and turns again */
Ent.turnBridge = (W, x, y, z, L, w, o) => {
  o = Object.assign({ dwell: 1.7, turn: 1.2, a: 0 }, o); const mesh = W.mesh('turnbridge' + L, g => {
    const n = Math.round(L / .42); for (let i = 0; i < n; i++) { g.mat('plank', i & 1 ? '#c2925c' : '#ab7c4a', { uvs: .6 }); g.at(0, -.08, -L / 2 + (i + .5) * L / n, 0, 0, 0, () => g.box(w, .16, L / n - .035, .025)); }
    g.mat('wood', '#7c4f2f', { uvs: .8 }); for (const s of [-1, 1]) { g.at(s * w * .36, -.24, 0, 0, 0, 0, () => g.box(.2, .2, L * .97, .03)); g.mat('bamboo', '#c9b36b', { gloss: .2 }); g.at(s * (w / 2 - .04), .02, 0, Math.PI / 2, 0, 0, () => g.cyl(.06, .06, L * .98, 8)); g.mat('wood', '#7c4f2f', { uvs: .8 }); }
    g.mat('wood', '#8e5a35', { uvs: .8 }); g.at(0, -.6, 0, 0, 0, 0, () => g.cyl(.62, .5, .6, 18)); g.mat('flat', BRASS, { gloss: .6 }); g.at(0, -.36, 0, Math.PI / 2, 0, 0, () => g.torus(.63, .05, 24, 6)); g.mat('flat', '#ff9f54', { emis: .55 }); for (const s of [-1, 1]) g.at(0, -.52, s * L * .42, 0, 0, 0, () => g.ell(.16, .2, .16, 12, 8)); g.mat('flat', DARK); for (const s of [-1, 1]) for (const q of [-.34, -.7]) g.at(0, q, s * L * .42, 0, 0, 0, () => g.cyl(.08, .08, .06, 10)); });
  const ob = W.obj(mesh), c = col.box(W, x, y - .3, z, w, .3, L, { yaw: o.a || 1e-6, dyn: true, vx: 0, vy: 0, vz: 0, w: 0, surf: 'wood' }); let t = o.t || 0, prev = null;
  return add(W, { type: 'platform', x, y, z, done: false, update(dt, G) { t += dt; const T = o.dwell + o.turn, k = Math.floor(t / T), f = t - k * T, a = o.a + (k + M.smooth(o.dwell, T, f)) * Math.PI / 2; if (prev === null) prev = a; if (f >= o.dwell && f - dt < o.dwell && dist(G.player, x, z) < 16) G.sfx('creak'); c.w = (a - prev) / dt; prev = a; c.s = Math.sin(a); c.c = Math.cos(a); set(ob, x, y, z, 0, a, 0); }, render(E) { E.sprite(x, y - .6, z, L * .4, L * .4, 0, 1, .6, .25, .1, 1, SPR.glow); } });
};
/* ---- steam vent. mode 'hurt' = timed hazard, 'lift' = rideable updraft */
Ent.steam = (W, x, y, z, o) => {
  o = Object.assign({ on: 1.5, off: 1.9, t: 0, h: 3.2, r: .85, mode: 'hurt' }, o); const lift = o.mode === 'lift';
  const mesh = W.mesh('vent' + lift, g => { g.mat('brass', lift ? '#4f9fa3' : '#b8563a', { gloss: .4, uvs: .7 }); g.lathe([[1.02, 0], [1, .1], [.86, .14], [.8, .05], [0, .05]], 28); g.mat('flat', '#2b2024'); g.at(0, .055, 0, 0, 0, 0, () => g.cyl(.8, .8, .01, 24)); g.mat('brass', BRASS, { gloss: .5 }); for (let i = -2; i < 3; i++) g.at(i * .3, .1, 0, 0, 0, 0, () => g.box(.09, .06, 1.5 * Math.sqrt(1 - i * i * .12), .015)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.at(Math.sin(a) * .93, .13, Math.cos(a) * .93, 0, 0, 0, () => g.ell(.05, .04, .05, 8, 5)); } });
  const ob = W.obj(mesh); set(ob, x, y, z, 0, 0, 0, o.r / .85); col.cyl(W, x, y - .2, z, o.r * 1.15, .3, { surf: 'metal' }); let was = false, em = 0;
  return add(W, { type: lift ? 'lift' : 'steam', x, y: y + .1, z, r: o.r, done: false, t: o.t, active: true, hot: false, update(dt, G) {
    this.t += dt * (G.haz || 1); const T = o.on + o.off, f = this.t % T, p = G.player, d = dist(p, x, z), near = d < 26; this.hot = this.active && (lift || f > o.off); const warn = this.active && !this.hot && f > o.off - .65;
    if (this.hot && !was && d < 12 && !lift) G.sfx('steam', M.clamp(1.3 - d * .09, .25, 1)); was = this.hot; ob.tint = this.hot && !lift ? [1.35, 1, .9, .12] : warn ? [1.25, 1.05, .95, .06 + .06 * Math.sin(this.t * 40)] : [1, 1, 1, 0];
    if (this.hot && G.mode === 'playing' && d < o.r + p.r * .4 && p.y < y + o.h && p.y > y - .4) { if (lift) { p.vy = Math.min(p.vy + 62 * dt, 10.5); if (p.vy > 1) { p.grounded = false; p.stand = null; } p.jumpCut = false; } else G.hurt(x + (p.x - x) * .01, z + (p.z - z) * .01 + .01); }
    if (!near) return; em += dt * (this.hot ? (G.lowFx ? 26 : 13) : warn ? 9 : 1.5); while (em > 1) { em--; const a = Math.random() * TAU, q = Math.random() * o.r * .55, hot = this.hot; W.eng.spawn({ x: x + Math.cos(a) * q, y: y + .15, z: z + Math.sin(a) * q, vx: Math.cos(a) * .3, vy: hot ? o.h * (1.5 + Math.random() * .5) : .9, vz: Math.sin(a) * .3, drag: hot ? .7 : 1, life: hot ? .75 + Math.random() * .2 : .7, s0: hot ? .26 : .1, s1: hot ? .85 : .3, rot: a, vr: 1.4, c: lift ? [.75, .97, 1] : [1, .95, .88], a: hot ? .42 : .3, spr: SPR.puff }); }
  }, render(E) { if (this.hot) E.sprite(x, y + .22, z, o.r * 1.7, o.r * 1.7, 0, lift ? .4 : 1, lift ? .9 : .5, lift ? 1 : .2, .4, 1, SPR.glow, 1); } });
};
/* ---- conveyor belt; slats scroll inside the frame */
Ent.belt = (W, x, y, z, w, d, vx, vz) => {
  if (W.turbo) { vx *= 1.4; vz *= 1.4; } const alongX = Math.abs(vx) > Math.abs(vz), L = alongX ? w : d, wd = alongX ? d : w, sp = .56, n = Math.floor(L / sp), key = 'belt' + L + '_' + wd;
  const frame = W.mesh(key + 'f', g => { g.mat('brass', IRON, { gloss: .3, uvs: .5, grad: [.6, 1] }); g.at(0, -.2, 0, 0, 0, 0, () => g.box(L, .3, wd - .1, .02)); g.mat('brass', BRASS, { gloss: .5, uvs: .5 }); for (const s of [-1, 1]) g.at(0, -.1, s * (wd / 2), 0, 0, 0, () => g.box(L + .16, .34, .14, .04)); for (const s of [-1, 1]) g.at(s * L / 2, -.14, 0, Math.PI / 2, 0, 0, () => g.cyl(.15, .15, wd - .1, 12)); g.mat('flat', COPPER, { gloss: .5 }); for (const s of [-1, 1]) for (let i = 0; i <= 4; i++) g.at(-L / 2 + i * L / 4, -.1, s * (wd / 2 + .08), 0, 0, 0, () => g.ell(.07, .07, .03, 10, 6)); });
  const slats = W.mesh(key + 's', g => { for (let i = 0; i < n; i++) { const p = -L / 2 + (i + .5) * L / n; g.mat('cloth', i & 1 ? '#6a4a3c' : '#7d5946', { uvs: .8 }); g.at(p, -.04, 0, 0, 0, 0, () => g.box(L / n - .07, .07, wd - .2, .015)); g.mat('flat', '#f0b04a', { emis: .3 }); for (const s of [-1, 1]) g.at(p, .002, s * wd * .14, 0, s * .7, 0, () => g.box(.07, .012, wd * .3, .003)); } });
  const o1 = W.obj(frame), o2 = W.obj(slats, W.turbo ? { tint: GOLD } : null), yaw = alongX ? (vx > 0 ? Math.PI : 0) : (vz > 0 ? Math.PI / 2 : -Math.PI / 2); set(o1, x, y, z, 0, yaw); col.box(W, x, y - .5, z, w, .5, d, { belt: [vx, vz], surf: 'metal' }); let t = 0; const v = Math.hypot(vx, vz), q = L / n, ux = vx / v, uz = vz / v;
  return add(W, { type: 'belt', x, y, z, done: false, update(dt) { t = (t + v * dt) % q; const k = t - q / 2; set(o2, x + ux * k, y, z + uz * k, 0, yaw); } });
};
/* ---- stamping press: shakes, slams, lifts */
Ent.press = (W, x, y, z, w, d, o) => {
  o = Object.assign({ period: 3.2, t: 0, up: 3.1 }, o); const mesh = W.mesh('press' + w + '_' + d, g => { g.mat('brass', COPPER, { gloss: .4, uvs: .5, grad: [.7, 1] }); g.at(0, .55, 0, 0, 0, 0, () => g.box(w, 1.1, d, .08)); g.mat('brass', IRON, { gloss: .3, uvs: .6 }); g.at(0, .1, 0, 0, 0, 0, () => g.box(w + .12, .2, d + .12, .04)); g.mat('flat', '#f2c14e', { gloss: .3 }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) g.at(-w * .4 + i * w * .2, .55, s * (d / 2 + .012), 0, 0, .5, () => g.box(.13, .7, .02, .004)); g.mat('brass', '#c9ccd2', { gloss: .7 }); g.at(0, 4.2, 0, 0, 0, 0, () => g.cyl(.24, .24, 6.4, 14)); g.mat('brass', BRASS, { gloss: .5 }); g.at(0, 1.2, 0, 0, 0, 0, () => g.cyl(.42, .5, .24, 16)); });
  const ob = W.obj(mesh), c = col.box(W, x, y + o.up, z, w, 1.1, d, { dyn: true, vx: 0, vy: 0, vz: 0, surf: 'metal', nocam: true }); let hit = false, h = o.up;
  return add(W, { type: 'press', x, y: y + 1, z, done: false, t: o.t, update(dt, G) {
    this.t += dt * (G.haz || 1); const T = o.period, f = (this.t % T) / T, p = G.player; let nh, j = 0; if (f < .46) nh = o.up; else if (f < .6) { nh = o.up + .12; j = Math.sin(this.t * 70) * .04; } else if (f < .65) nh = o.up * (1 - (f - .6) / .05); else if (f < .76) nh = 0; else nh = o.up * M.smooth(.76, 1, f);
    const down = nh < h - .01, d2 = dist(p, x, z); if (down && G.mode === 'playing' && Math.abs(p.x - x) < w / 2 + p.r * .5 && Math.abs(p.z - z) < d / 2 + p.r * .5 && p.y < y + h && p.y + p.h > y + nh) { G.hurt(x, z); const ox = p.x < x ? -1 : 1, oz = p.z < z ? -1 : 1; if (w / 2 - Math.abs(p.x - x) < d / 2 - Math.abs(p.z - z)) p.x = x + ox * (w / 2 + p.r + .05); else p.z = z + oz * (d / 2 + p.r + .05); }
    c.vy = down ? 0 : (nh - h) / dt; h = nh; c.y0 = y + h; c.y1 = y + h + 1.1; if (f >= .65 && !hit) { hit = true; if (d2 < 16) { G.sfx('press', M.clamp(1.2 - d2 * .07, .2, 1)); if (d2 < 7) G.shake(.14); G.dust(x, y, z, 10, 3); } } if (f < .5) hit = false; ob.tint[3] = f > .46 && f < .6 ? .14 : 0; set(ob, x + j, y + h, z); },
    render(E) { const k = 1 - h / (o.up + .12); E.sprite(x, y + .03, z, w * (.42 + .12 * k), d * (.42 + .12 * k), 0, 0, 0, 0, .25 + .3 * k, 0, SPR.blob, 1); } });
};
/* ---- great wheel carrying hanging trays in the yz plane */
Ent.wheel = (W, x, y, z, R, n, omega, w, d) => {
  const rim = W.mesh('wheelrim' + R, g => { for (const s of [-1, 1]) g.at(s * (w / 2 + .42), 0, 0, 0, Math.PI / 2, 0, () => { g.mat('brass', BRASS, { gloss: .45, uvs: .6 }); g.torus(R, .13, 56, 8); g.torus(R * .5, .08, 36, 6); const T = Math.round(R * 7); for (let i = 0; i < T; i++) { const a = i / T * TAU; g.at(Math.cos(a) * (R + .17), Math.sin(a) * (R + .17), 0, 0, 0, a, () => g.box(.24, .2, .2, .03)); } g.mat('wood', '#8a5533', { uvs: .7 }); for (let i = 0; i < n; i++) { const a = i / n * TAU; g.at(Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0, 0, 0, a, () => g.box(R, .16, .14, .03)); } g.mat('brass', COPPER, { gloss: .5 }); g.at(0, 0, 0, Math.PI / 2, 0, 0, () => g.cyl(.55, .55, .34, 22)); }); g.mat('brass', IRON, { gloss: .3 }); g.at(0, 0, 0, 0, 0, Math.PI / 2, () => g.cyl(.2, .2, w + 2.2, 14)); });
  const tray = W.mesh('wheeltray' + w, g => { g.mat('plank', '#c08a52', { uvs: .6 }); g.at(0, -.1, 0, 0, 0, 0, () => g.box(w, .2, d, .04)); g.mat('brass', BRASS, { gloss: .5 }); for (const s of [-1, 1]) { g.at(0, -.1, s * d / 2, 0, 0, 0, () => g.box(w + .06, .24, .08, .02)); g.at(s * (w / 2 + .16), -.1, 0, 0, 0, Math.PI / 2, () => g.cyl(.12, .12, .4, 12)); } g.mat('flat', '#ff9a45', { emis: .7 }); g.at(0, -.36, 0, 0, 0, 0, () => g.ell(.2, .16, .2, 14, 8)); });
  if (W.turbo) omega *= 1.25; const ob = W.obj(rim, W.turbo ? { tint: GOLD } : null), T = []; for (let i = 0; i < n; i++) T.push({ o: W.obj(tray), c: col.box(W, x, y, z, w, .24, d, { dyn: true, vx: 0, vy: 0, vz: 0, surf: 'wood', nocam: true }), e: add(W, { type: 'platform', x, y, z, done: false }) }); let a = 0;
  return add(W, { type: 'decor', x, y, z, update(dt) { a += omega * dt; set(ob, x, y, z, a, 0, 0); T.forEach((q, i) => { const t = -a + i / n * TAU, ny = y + Math.sin(t) * R, nz = z + Math.cos(t) * R, c = q.c; c.vy = (ny - c.y1) / dt; c.vz = (nz - c.z) / dt; if (Math.abs(c.vz) > 30) c.vy = c.vz = 0; c.z = nz; c.y1 = ny; c.y0 = ny - .24; q.e.y = ny; q.e.z = nz; set(q.o, x, ny, nz, Math.sin(a * 3 + i) * .02, 0, 0); }); } });
};
/* ---- rolling toothed wheels that keep coming down a lane; hop over them */
Ent.rollers = (W, a, b, r, speed, gap, w) => {
  const mesh = W.mesh('roller' + r, g => { g.at(0, 0, 0, 0, 0, Math.PI / 2, () => { gearGeo(g, r * .86, w, 9, { col: COPPER, hub: BRASS, spokes: 4 }); }); g.mat('brass', BRASS, { gloss: .5 }); g.at(w * .5, 0, 0, 0, 0, Math.PI / 2, () => g.cyl(r * .16, r * .16, w + .3, 12)); }), L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.floor(L / gap)), T = [], ux = (b[0] - a[0]) / L, uz = (b[2] - a[2]) / L, yaw = Math.atan2(ux, uz); for (let i = 0; i < n; i++) T.push({ o: W.obj(mesh), s: i * L / n });
  return add(W, { type: 'roller', x: a[0], y: a[1], z: a[2], done: false, update(dt, G) { const p = G.player; for (const q of T) { q.s += speed * dt * (G.haz || 1); if (q.s > L) q.s -= L; const x = a[0] + ux * q.s, z = a[2] + uz * q.s, k = q.s / L, y = M.lerp(a[1], b[1], k) + r, sc = M.smooth(0, .06, k) * M.smooth(1, .94, k); set(q.o, x, y, z, q.s / r, yaw, 0, Math.max(.01, sc)); q.x = x; q.z = z; if (sc > .8 && G.mode === 'playing' && dist(p, x, z) < r * .62 + p.r + .1 && p.y < y + r * .55 && p.y + p.h > y - r) { G.hurt(x, z); } if (Math.random() < dt * 5 && dist(p, x, z) < 14) W.eng.spawn({ x, y: y - r + .1, z, vx: (Math.random() - .5) * 2, vy: 1.6, vz: -uz * 2, g: 7, life: .35, s0: .07, c: [1, .75, .3], add: 1, spr: SPR.spark }); } }, render(E) { for (const q of T) if (q.x !== undefined) E.sprite(q.x, a[1] + .04, q.z, r * 1.2, r * 1.2, 0, 0, 0, 0, .4, 0, SPR.blob, 1); } });
};
/* ---- group of purely decorative turning gears: [x,y,z,r,speed,axis('x'|'y'|'z'),colour] */
Ent.decoGears = (W, list) => {
  const T = list.map(q => { const r = Math.round(q[3] * 2) / 2, mesh = W.mesh('deco' + r + (q[6] || '') + (q[8] || ''), g => gearGeo(g, r, .3 + r * .06, Math.max(9, Math.round(r * 5)), { col: q[6] || BRASS, spokes: r > 2 ? 8 : 6, emis: q[8] || 0, face: q[8] ? 'flat' : 'brass', gloss: q[8] ? .8 : .45, hub: q[8] ? '#a85a2c' : COPPER })); return { q, o: W.obj(mesh, W.turbo ? { shadow: false, tint: GOLD } : { shadow: false }) }; }); let t = 0; const sp = W.turbo ? 2.2 : 1;
  return add(W, { type: 'decor', x: 0, y: 0, z: 0, update(dt, G) { t += dt; const p = G.player; for (const { q, o } of T) { o.vis = Math.hypot(q[0] - p.x, q[2] - p.z) < (q[7] || 48); if (!o.vis) continue; const a = t * q[4] * sp; if (q[5] === 'x') { M.trs(TA, q[0], q[1], q[2], 0, 0, -Math.PI / 2, 1, 1, 1); } else if (q[5] === '-x') M.trs(TA, q[0], q[1], q[2], 0, 0, Math.PI / 2, 1, 1, 1); else if (q[5] === 'z') M.trs(TA, q[0], q[1], q[2], Math.PI / 2, 0, 0, 1, 1, 1); else M.trs(TA, q[0], q[1], q[2], 0, 0, 0, 1, 1, 1); M.trs(TB, 0, 0, 0, 0, a, 0, 1, 1, 1); M.mul(o.m, TA, TB); } } });
};
const TA = M.ident(), TB = M.ident();
/* ---- soft halos around lit lanterns (batched) */
Ent.halos = (W, pts, c, s) => add(W, { type: 'decor', x: 0, y: 0, z: 0, t: 0, update(dt) { this.t += dt; }, render(E, G) { const f = G.mode === 'playing' ? G.player : G.stage || G.player; pts.forEach((p, i) => { if (Math.abs(p[0] - f.x) + Math.abs(p[2] - f.z) > 46) return; const k = (s || 1) * (p[3] || 1) * (1 + .05 * Math.sin(this.t * 3 + i * 1.7)); E.sprite(p[0], p[1], p[2], 1.25 * k, 1.25 * k, 0, c[0], c[1], c[2], .34, 1, SPR.glow); }); } });
/* ---- waterfall sheet + spray; yaw 0 faces +z */
Ent.waterfall = (W, x, y0, y1, z, w, yaw, o) => {
  o = o || {}; const f = { mesh: W.eng.quad, m: M.ident(), kind: 2, tint: o.c || [.42, .72, .68, .95], vis: true }; M.trs(f.m, x, (y0 + y1) / 2, z, 0, yaw || 0, 0, w / 2, (y1 - y0) / 2, 1); W.scene.fx.push(f); const cs = Math.cos(yaw || 0), sn = Math.sin(yaw || 0), R = o.range || 60;
  return add(W, { type: 'decor', x, y: y0, z, update(dt, G) { const p = G.mode === 'playing' ? G.player : G.stage || G.player; if (dist(p, x, z) > R || Math.random() > dt * (o.rate || 9)) return; const s = (Math.random() - .5) * w; W.eng.spawn({ x: x + cs * s + sn * .5, y: y0 + .3, z: z - sn * s + cs * .5, vx: sn * 1.2, vy: .9 + Math.random(), vz: cs * 1.2, drag: .8, life: 1.8, s0: .5 * (o.ps || 1), s1: 1.7 * (o.ps || 1), rot: s, c: [.92, 1, .98], a: .22, spr: SPR.puff }); } });
};
/* ---- slanted light shaft (additive sheet that always turns to the camera) */
Ent.shafts = (W, list, c, a) => { const F = list.map(q => { const f = { mesh: W.eng.quad, m: M.ident(), kind: 3, tint: [c[0], c[1], c[2], (q[5] || 1) * a], vis: true }; W.scene.fx.push(f); return { q, f }; }); return add(W, { type: 'decor', x: 0, y: 0, z: 0, update() {}, render(E, G) { for (const { q, f } of F) { const e = E.cam.pos, d = Math.hypot(q[0] - e[0], q[2] - e[2]); f.vis = d < 55 && G.lowFx !== undefined; M.trs(f.m, q[0], q[1], q[2], 0, Math.atan2(e[0] - q[0], e[2] - q[2]), .3, q[3], q[4], 1); } } }); };
/* ---- counts several switches before opening the real gate; lamps show progress */
Ent.multiGate = (W, gate, lamps) => { const mesh = W.mesh('gatelamp', g => { g.mat('brass', BRASS, { gloss: .5 }); g.at(0, 0, -.08, Math.PI / 2, 0, 0, () => g.cyl(.4, .44, .16, 20)); g.mat('flat', '#ffffff', { emis: .5, gloss: .6 }); g.ell(.3, .3, .16, 20, 12); }), O = lamps.map(p => { const o = W.obj(mesh); set(o, p[0], p[1], p[2]); o.tint = [.35, .16, .14, 0]; return o; }); let n = 0; const L = { x: lamps[0][0], y: lamps[0][1], z: lamps[0][2] + .8, r: 6, c: [.4, 1.6, .8], on: 0 }; W.lights.push(L); return { open(G) { if (n >= O.length) return; O[n].tint = [.4, 1.5, .75, .5]; G.sparks(lamps[n][0], lamps[n][1], lamps[n][2] + .3, 12, [[.5, 1, .6], [1, 1, .8]]); n++; L.on = n / O.length; if (n >= O.length) gate.open(G); else { G.sfx('ratchet'); G.lookAt(lamps[n - 1][0], lamps[n - 1][1] - 1, lamps[n - 1][2], 1.8); } } }; };
/* ---- slow swinging brazier / hanging props are plain decor objects: fn(o,t) poses them */
Ent.anim = (W, mesh, fn, range) => { const o = W.obj(mesh); let t = Math.random() * 9; const e = add(W, { type: 'decor', x: 0, y: 0, z: 0, o, update(dt, G) { t += dt; fn(o, t, G, dt); } }); void range; return e; };
FB.COLS = { BRASS, COPPER, IRON, DARK };
})();
