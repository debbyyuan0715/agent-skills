/* Five Bears Adventure 3D - engine.js
 * Self-contained WebGL 2 renderer: maths, procedural geometry, procedural textures,
 * cached + dynamic shadow maps, shell fur, instanced grass, water, sprites, follow-camera maths.
 */
(function () {
'use strict';
const FB = window.FB = window.FB || {};

/* ------------------------------------------------------------------ maths */
const M = {
  clamp: (v, a, b) => v < a ? a : v > b ? b : v,
  lerp: (a, b, t) => a + (b - a) * t,
  damp: (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)),
  smooth: (a, b, x) => { const t = M.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); },
  angDiff: (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; },
  dampAng: (a, b, k, dt) => a + M.angDiff(a, b) * (1 - Math.exp(-k * dt)),
  ident: () => { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
  mul(o, a, b) {
    for (let c = 0; c < 4; c++) {
      const x = b[c * 4], y = b[c * 4 + 1], z = b[c * 4 + 2], w = b[c * 4 + 3];
      const r0 = a[0] * x + a[4] * y + a[8] * z + a[12] * w, r1 = a[1] * x + a[5] * y + a[9] * z + a[13] * w,
        r2 = a[2] * x + a[6] * y + a[10] * z + a[14] * w, r3 = a[3] * x + a[7] * y + a[11] * z + a[15] * w;
      T16[c * 4] = r0; T16[c * 4 + 1] = r1; T16[c * 4 + 2] = r2; T16[c * 4 + 3] = r3;
    }
    o.set(T16); return o;
  },
  /* translate * rotY * rotX * rotZ * scale */
  trs(o, x, y, z, rx, ry, rz, sx, sy, sz) {
    const cx = Math.cos(rx), dx = Math.sin(rx), cy = Math.cos(ry), dy = Math.sin(ry), cz = Math.cos(rz), dz = Math.sin(rz);
    o[0] = (cy * cz + dy * dx * dz) * sx; o[1] = cx * dz * sx; o[2] = (-dy * cz + cy * dx * dz) * sx; o[3] = 0;
    o[4] = (-cy * dz + dy * dx * cz) * sy; o[5] = cx * cz * sy; o[6] = (dy * dz + cy * dx * cz) * sy; o[7] = 0;
    o[8] = dy * cx * sz; o[9] = -dx * sz; o[10] = cy * cx * sz; o[11] = 0;
    o[12] = x; o[13] = y; o[14] = z; o[15] = 1; return o;
  },
  persp(o, fov, asp, n, f) {
    const t = 1 / Math.tan(fov / 2); o.fill(0);
    o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o;
  },
  ortho(o, s, n, f) { o.fill(0); o[0] = 1 / s; o[5] = 1 / s; o[10] = 2 / (n - f); o[14] = (f + n) / (n - f); o[15] = 1; return o; },
  look(o, e, t) {
    let zx = e[0] - t[0], zy = e[1] - t[1], zz = e[2] - t[2], l = 1 / Math.hypot(zx, zy, zz); zx *= l; zy *= l; zz *= l;
    let xx = zz, xz = -zx; l = 1 / (Math.hypot(xx, xz) || 1); xx *= l; xz *= l;
    const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
    o[0] = xx; o[1] = yx; o[2] = zx; o[3] = 0; o[4] = 0; o[5] = yy; o[6] = zy; o[7] = 0; o[8] = xz; o[9] = yz; o[10] = zz; o[11] = 0;
    o[12] = -(xx * e[0] + xz * e[2]); o[13] = -(yx * e[0] + yy * e[1] + yz * e[2]); o[14] = -(zx * e[0] + zy * e[1] + zz * e[2]); o[15] = 1; return o;
  },
  inv(o, a) {
    const b = [], m = a;
    const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3], a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7], a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11], a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
    b[0] = a00 * a11 - a01 * a10; b[1] = a00 * a12 - a02 * a10; b[2] = a00 * a13 - a03 * a10; b[3] = a01 * a12 - a02 * a11; b[4] = a01 * a13 - a03 * a11; b[5] = a02 * a13 - a03 * a12;
    b[6] = a20 * a31 - a21 * a30; b[7] = a20 * a32 - a22 * a30; b[8] = a20 * a33 - a23 * a30; b[9] = a21 * a32 - a22 * a31; b[10] = a21 * a33 - a23 * a31; b[11] = a22 * a33 - a23 * a32;
    const d = 1 / (b[0] * b[11] - b[1] * b[10] + b[2] * b[9] + b[3] * b[8] - b[4] * b[7] + b[5] * b[6]);
    o[0] = (a11 * b[11] - a12 * b[10] + a13 * b[9]) * d; o[1] = (a02 * b[10] - a01 * b[11] - a03 * b[9]) * d; o[2] = (a31 * b[5] - a32 * b[4] + a33 * b[3]) * d; o[3] = (a22 * b[4] - a21 * b[5] - a23 * b[3]) * d;
    o[4] = (a12 * b[8] - a10 * b[11] - a13 * b[7]) * d; o[5] = (a00 * b[11] - a02 * b[8] + a03 * b[7]) * d; o[6] = (a32 * b[2] - a30 * b[5] - a33 * b[1]) * d; o[7] = (a20 * b[5] - a22 * b[2] + a23 * b[1]) * d;
    o[8] = (a10 * b[10] - a11 * b[8] + a13 * b[6]) * d; o[9] = (a01 * b[8] - a00 * b[10] - a03 * b[6]) * d; o[10] = (a30 * b[4] - a31 * b[2] + a33 * b[0]) * d; o[11] = (a21 * b[2] - a20 * b[4] - a23 * b[0]) * d;
    o[12] = (a11 * b[7] - a10 * b[9] - a12 * b[6]) * d; o[13] = (a00 * b[9] - a01 * b[7] + a02 * b[6]) * d; o[14] = (a31 * b[1] - a30 * b[3] - a32 * b[0]) * d; o[15] = (a20 * b[3] - a21 * b[1] + a22 * b[0]) * d;
    return o;
  },
  norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
};
const T16 = new Float32Array(16);

/* seeded random + smooth value noise used by every procedural builder */
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function h3(x, y, z) { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 ^ 91138233); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }
function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let u = x - xi, v = y - yi, w = z - zi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const L = M.lerp;
  return L(L(L(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), L(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v),
    L(L(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), L(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v), w);
}
/* tileable 2D fbm, u,v in 0..1 */
function tfbm(u, v, fx, fy, oct, seed) {
  let s = 0, a = .5, t = 0;
  for (let o = 0; o < oct; o++) {
    const x = u * fx, y = v * fy, xi = Math.floor(x), yi = Math.floor(y); let p = x - xi, q = y - yi; p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q);
    const x0 = xi % fx, x1 = (xi + 1) % fx, y0 = yi % fy, y1 = (yi + 1) % fy;
    s += a * M.lerp(M.lerp(h3(x0, y0, seed + o), h3(x1, y0, seed + o), p), M.lerp(h3(x0, y1, seed + o), h3(x1, y1, seed + o), p), q);
    t += a; a *= .5; fx *= 2; fy *= 2;
  }
  return s / t;
}
const colCache = {};
function rgb(c) {
  if (typeof c !== 'string') return c;
  let r = colCache[c]; if (r) return r;
  const n = parseInt(c.slice(1), 16);
  return colCache[c] = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}
function mixc(a, b, t) { a = rgb(a); b = rgb(b); return [M.lerp(a[0], b[0], t), M.lerp(a[1], b[1], t), M.lerp(a[2], b[2], t)]; }
const lin = c => rgb(c).map(v => Math.pow(v, 2.2));

/* ------------------------------------------------------- procedural meshes */
/* vertex = pos f32x3 | normal i8x4 | uv f32x2 | colour u8x4 | layer, wind-or-bone, gloss, emissive u8x4  (32 bytes) */
const TEX = { flat: 0, wood: 1, tatami: 2, stone: 3, grass: 4, plaster: 5, bark: 6, sand: 7, gravel: 8, bamboo: 9, cloth: 10, noise: 11, scroll: 12, fur: 13, moss: 14, leaf: 15, pine: 16, bleaf: 17, blossom: 18, plank: 19, brick: 20, brass: 21, paver: 22 };
class Geo {
  constructor() {
    this.nv = 0; this.ni = 0; this._alloc(512); this.idx = new Uint32Array(1536);
    this.m = M.ident(); this.stack = []; this.reset();
  }
  reset() { this.layer = 0; this.col = [1, 1, 1]; this.alpha = 1; this.wind = 0; this.gloss = 0; this.emis = 0; this.uvs = 1; this.grad = null; this.colorFn = null; this.lod = 0; return this; }
  _alloc(n) { const old = this.u8; this.buf = new ArrayBuffer(n * 32); this.f = new Float32Array(this.buf); this.u8 = new Uint8Array(this.buf); this.i8 = new Int8Array(this.buf); if (old) this.u8.set(old); this.cap = n; }
  /* state */
  mat(layer, col, o) { this.reset(); this.layer = TEX[layer]; this.col = rgb(col); if (o) Object.assign(this, o); return this; }
  push() { this.stack.push(this.m.slice()); return this; }
  pop() { this.m = this.stack.pop(); return this; }
  tr(x, y, z, rx, ry, rz, s) { s = s || 1; M.mul(this.m, this.m, M.trs(new Float32Array(16), x, y, z, rx || 0, ry || 0, rz || 0, s, s, s)); return this; }
  /* run fn inside a local transform */
  at(x, y, z, rx, ry, rz, fn, s) { this.push().tr(x, y, z, rx, ry, rz, s); fn(this); return this.pop(); }
  v(x, y, z, nx, ny, nz, u, v, t) {
    if (this.nv >= this.cap) this._alloc(this.cap * 2);
    const m = this.m, i = this.nv++, f = this.f, o = i * 8, b = i * 32;
    f[o] = m[0] * x + m[4] * y + m[8] * z + m[12]; f[o + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; f[o + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
    let a = m[0] * nx + m[4] * ny + m[8] * nz, c = m[1] * nx + m[5] * ny + m[9] * nz, d = m[2] * nx + m[6] * ny + m[10] * nz; const l = 127 / (Math.hypot(a, c, d) || 1);
    this.i8[b + 12] = a * l; this.i8[b + 13] = c * l; this.i8[b + 14] = d * l;
    f[o + 4] = u * this.uvs; f[o + 5] = v * this.uvs;
    let r = this.col[0], g = this.col[1], bl = this.col[2], al = this.alpha;
    if (this.colorFn) { const q = this.colorFn(x, y, z, nx, ny, nz); if (q) { r = q[0]; g = q[1]; bl = q[2]; if (q.length > 3) al = q[3]; } }
    if (this.grad) { const k = M.lerp(this.grad[0], this.grad[1], t === undefined ? 1 : t); r *= k; g *= k; bl *= k; }
    const u8 = this.u8; u8[b + 24] = Math.min(255, r * 255); u8[b + 25] = Math.min(255, g * 255); u8[b + 26] = Math.min(255, bl * 255); u8[b + 27] = al * 255;
    u8[b + 28] = this.layer; u8[b + 29] = this.wind; u8[b + 30] = this.gloss * 255; u8[b + 31] = this.emis * 255;
    return i;
  }
  /* triangle with automatic winding taken from the vertex normals */
  t(a, b, c) {
    if (this.ni + 3 > this.idx.length) { const n = new Uint32Array(this.idx.length * 2); n.set(this.idx); this.idx = n; }
    const f = this.f, i8 = this.i8, A = a * 8, B = b * 8, C = c * 8;
    const ux = f[B] - f[A], uy = f[B + 1] - f[A + 1], uz = f[B + 2] - f[A + 2], vx = f[C] - f[A], vy = f[C + 1] - f[A + 1], vz = f[C + 2] - f[A + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const s = nx * (i8[a * 32 + 12] + i8[b * 32 + 12] + i8[c * 32 + 12]) + ny * (i8[a * 32 + 13] + i8[b * 32 + 13] + i8[c * 32 + 13]) + nz * (i8[a * 32 + 14] + i8[b * 32 + 14] + i8[c * 32 + 14]);
    if (this.lod) (this.fine || (this.fine = [])).push(this.ni);
    this.idx[this.ni++] = a; if (s < 0) { this.idx[this.ni++] = c; this.idx[this.ni++] = b; } else { this.idx[this.ni++] = b; this.idx[this.ni++] = c; }
  }
  q(a, b, c, d) { this.t(a, b, c); this.t(a, c, d); }
  /* smooth normals recomputed from faces, welding coincident vertices */
  renormal(v0, i0) {
    const f = this.f, map = new Map(), id = new Int32Array(this.nv - v0), acc = [];
    for (let i = v0; i < this.nv; i++) { const o = i * 8, k = Math.round(f[o] * 500) + ',' + Math.round(f[o + 1] * 500) + ',' + Math.round(f[o + 2] * 500); let w = map.get(k); if (w === undefined) { w = acc.length; map.set(k, w); acc.push([0, 0, 0]); } id[i - v0] = w; }
    for (let i = i0; i < this.ni; i += 3) {
      const a = this.idx[i], b = this.idx[i + 1], c = this.idx[i + 2], A = a * 8, B = b * 8, C = c * 8;
      const ux = f[B] - f[A], uy = f[B + 1] - f[A + 1], uz = f[B + 2] - f[A + 2], vx = f[C] - f[A], vy = f[C + 1] - f[A + 1], vz = f[C + 2] - f[A + 2];
      const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      for (const k of [a, b, c]) { const w = acc[id[k - v0]]; w[0] += n[0]; w[1] += n[1]; w[2] += n[2]; }
    }
    for (let i = v0; i < this.nv; i++) { const n = acc[id[i - v0]], l = 127 / (Math.hypot(n[0], n[1], n[2]) || 1), b = i * 32; this.i8[b + 12] = n[0] * l; this.i8[b + 13] = n[1] * l; this.i8[b + 14] = n[2] * l; }
  }
  /* ellipsoid centred on origin; warp(p) may displace the unit direction result */
  ell(rx, ry, rz, seg, ring, warp) {
    ry = ry === undefined ? rx : ry; rz = rz === undefined ? rx : rz; seg = seg || 16; ring = ring || 10;
    const v0 = this.nv, i0 = this.ni;
    for (let j = 0; j <= ring; j++) for (let i = 0; i <= seg; i++) {
      const th = j / ring * Math.PI, ph = i / seg * Math.PI * 2, s = Math.sin(th), ux = s * Math.sin(ph), uy = Math.cos(th), uz = s * Math.cos(ph);
      const p = [ux * rx, uy * ry, uz * rz]; if (warp) warp(p, ux, uy, uz);
      this.v(p[0], p[1], p[2], ux / rx, uy / ry, uz / rz, i / seg * 6 * (rx + rz) / 2, j / ring * 3 * ry, (uy + 1) / 2);
    }
    for (let j = 0; j < ring; j++) for (let i = 0; i < seg; i++) { const a = v0 + j * (seg + 1) + i, b = a + seg + 1; if (j > 0) this.t(a, a + 1, b + 1); if (j < ring - 1) this.t(a, b + 1, b); }
    if (warp) this.renormal(v0, i0);
    return this;
  }
  rock(rx, ry, rz, seed, amt, seg) {
    amt = amt === undefined ? .3 : amt; seg = seg || 14;
    return this.ell(rx, ry, rz, seg, Math.round(seg * .7), (p, x, y, z) => {
      let k = 1 + (noise3(x * 1.4 + seed * 7.3, y * 1.4 + seed, z * 1.4) - .5) * amt * 2 + (noise3(x * 3.4 + seed, y * 3.4, z * 3.4 + 9) - .5) * amt * .8;
      if (y < -.35) k *= .96; p[0] *= k; p[1] *= Math.min(k, 1.05); p[2] *= k;
    });
  }
  /* bevelled box centred on origin */
  box(w, h, d, bev) {
    const H = [w / 2, h / 2, d / 2], b = Math.min(bev === undefined ? .03 : bev, H[0] * .9, H[1] * .9, H[2] * .9), id = {};
    for (let ax = 0; ax < 3; ax++) for (let s = 0; s < 8; s++) {
      const sg = [s & 1 ? 1 : -1, s & 2 ? 1 : -1, s & 4 ? 1 : -1], p = [0, 0, 0], n = [0, 0, 0];
      for (let k = 0; k < 3; k++) p[k] = sg[k] * (k === ax ? H[k] : H[k] - b);
      n[ax] = sg[ax]; const o = [0, 1, 2].filter(k => k !== ax); let u = o[0], v = o[1]; if (H[v] > H[u]) { const q = u; u = v; v = q; }
      id[ax + '_' + s] = this.v(p[0], p[1], p[2], n[0], n[1], n[2], p[u] + this.m[12] * .37 + this.m[14] * .21, p[v] + this.m[13] * .3 + ax * .3, (p[1] / H[1] + 1) / 2);
    }
    for (let ax = 0; ax < 3; ax++) { const bit = 1 << ax, o = [0, 1, 2].filter(k => k !== ax).map(k => 1 << k); for (const s of [0, bit]) this.q(id[ax + '_' + s], id[ax + '_' + (s | o[0])], id[ax + '_' + (s | o[0] | o[1])], id[ax + '_' + (s | o[1])]); }
    if (b > .001) {
      for (let a1 = 0; a1 < 3; a1++) for (let a2 = a1 + 1; a2 < 3; a2++) { const a3 = 1 << (3 - a1 - a2); for (let k = 0; k < 4; k++) { const s = (k & 1 ? 1 << a1 : 0) | (k & 2 ? 1 << a2 : 0); this.q(id[a1 + '_' + s], id[a1 + '_' + (s | a3)], id[a2 + '_' + (s | a3)], id[a2 + '_' + s]); } }
      for (let s = 0; s < 8; s++) this.t(id['0_' + s], id['1_' + s], id['2_' + s]);
    }
    return this;
  }
  /* vertical cylinder / cone centred on origin */
  cyl(rt, rb, h, seg, noCaps) {
    seg = seg || 16; const v0 = this.nv, sl = (rb - rt) / h, uu = Math.max(1, Math.round(6 * Math.max(rt, rb)));
    for (let j = 0; j < 2; j++) for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), r = j ? rt : rb; this.v(s * r, j ? h / 2 : -h / 2, c * r, s, sl, c, j * h, i / seg * uu, j); }
    for (let i = 0; i < seg; i++) { const a = v0 + i, b = a + seg + 1; this.q(a, a + 1, b + 1, b); }
    if (!noCaps) for (let j = 0; j < 2; j++) { const r = j ? rt : rb; if (r < .001) continue; const y = j ? h / 2 : -h / 2, n = j ? 1 : -1, c0 = this.v(0, y, 0, 0, n, 0, 0, 0, j); let p = -1; for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, k = this.v(Math.sin(a) * r, y, Math.cos(a) * r, 0, n, 0, Math.sin(a) * r, Math.cos(a) * r, j); if (i) this.t(c0, p, k); p = k; } }
    return this;
  }
  cone(r, h, seg) { return this.cyl(0, r, h, seg); }
  torus(R, r, seg, tube, arc) {
    seg = seg || 24; tube = tube || 10; arc = arc || Math.PI * 2; const v0 = this.nv;
    for (let i = 0; i <= seg; i++) for (let j = 0; j <= tube; j++) { const a = i / seg * arc, b = j / tube * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); this.v((R + r * cb) * ca, (R + r * cb) * sa, r * sb, cb * ca, cb * sa, sb, a * R, j / tube * r * 6, (sa + 1) / 2); }
    for (let i = 0; i < seg; i++) for (let j = 0; j < tube; j++) { const a = v0 + i * (tube + 1) + j, b = a + tube + 1; this.q(a, a + 1, b + 1, b); }
    return this;
  }
  /* surface of revolution. prof = [[radius,y],...]; zs flattens depth; smooth normals */
  lathe(prof, seg, zs, sub) {
    seg = seg || 20; zs = zs || 1; let P = prof;
    if (sub) { P = []; for (let i = 0; i < prof.length - 1; i++) { const a = prof[Math.max(0, i - 1)], b = prof[i], c = prof[i + 1], d = prof[Math.min(prof.length - 1, i + 2)]; for (let k = 0; k < sub; k++) { const t = k / sub, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); P.push([Math.max(0, f(0)), f(1)]); } } P.push(prof[prof.length - 1]); }
    const v0 = this.nv, i0 = this.ni, n = P.length, y0 = P[0][1], y1 = P[n - 1][1]; let len = 0;
    for (let j = 0; j < n; j++) {
      const a = P[Math.max(0, j - 1)], b = P[Math.min(n - 1, j + 1)], dy = b[1] - a[1], dr = b[0] - a[0]; if (j) len += Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]);
      for (let i = 0; i <= seg; i++) { const t = i / seg * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); this.v(s * P[j][0], P[j][1], c * P[j][0] * zs, s * dy, -dr, c * dy / zs, i / seg * 3, len, (P[j][1] - y0) / ((y1 - y0) || 1)); }
    }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const a = v0 + j * (seg + 1) + i, b = a + seg + 1; if (P[j][0] > 1e-4) this.t(a, a + 1, b + 1); if (P[j + 1][0] > 1e-4) this.t(a, b + 1, b); }
    return this;
  }
  capsule(r, h, seg) { const p = [[0, -h / 2 - r]], n = 5; for (let i = 1; i <= n; i++) { const a = i / n * Math.PI / 2; p.push([Math.sin(a) * r, -h / 2 - Math.cos(a) * r]); } for (let i = 0; i < n; i++) { const a = i / n * Math.PI / 2; p.push([Math.cos(a) * r, h / 2 + Math.sin(a) * r]); } p.push([0, h / 2 + r]); return this.lathe(p, seg || 14); }
  /* swept tube through points [[x,y,z,r],...] */
  tube(pts, seg) {
    seg = seg || 8; const v0 = this.nv; let len = 0;
    pts.forEach((p, j) => {
      const a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)], d = M.norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); if (j) len += Math.hypot(p[0] - pts[j - 1][0], p[1] - pts[j - 1][1], p[2] - pts[j - 1][2]);
      const up = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], x = M.norm([up[1] * d[2] - up[2] * d[1], up[2] * d[0] - up[0] * d[2], up[0] * d[1] - up[1] * d[0]]), y = [d[1] * x[2] - d[2] * x[1], d[2] * x[0] - d[0] * x[2], d[0] * x[1] - d[1] * x[0]];
      for (let i = 0; i <= seg; i++) { const t = i / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), n = [x[0] * c + y[0] * s, x[1] * c + y[1] * s, x[2] * c + y[2] * s]; this.v(p[0] + n[0] * p[3], p[1] + n[1] * p[3], p[2] + n[2] * p[3], n[0], n[1], n[2], len, i / seg * Math.max(.4, p[3] * 5), j / (pts.length - 1)); }
    });
    for (let j = 0; j < pts.length - 1; j++) for (let i = 0; i < seg; i++) { const a = v0 + j * (seg + 1) + i, b = a + seg + 1; this.q(a, a + 1, b + 1, b); }
    return this;
  }
  /* flat textured quad: centre, half axes A and B, explicit normal */
  card(c, A, B, n, u0, v0, u1, v1) {
    u0 = u0 || 0; v0 = v0 || 0; u1 = u1 === undefined ? 1 : u1; v1 = v1 === undefined ? 1 : v1;
    const a = this.v(c[0] - A[0] - B[0], c[1] - A[1] - B[1], c[2] - A[2] - B[2], n[0], n[1], n[2], u0, v1, 0), b = this.v(c[0] + A[0] - B[0], c[1] + A[1] - B[1], c[2] + A[2] - B[2], n[0], n[1], n[2], u1, v1, 0),
      d = this.v(c[0] + A[0] + B[0], c[1] + A[1] + B[1], c[2] + A[2] + B[2], n[0], n[1], n[2], u1, v0, 1), e = this.v(c[0] - A[0] + B[0], c[1] - A[1] + B[1], c[2] - A[2] + B[2], n[0], n[1], n[2], u0, v0, 1);
    this.q(a, b, d, e); return this;
  }
  /* regular grid surface from fn(x,z)->y with per-vertex colour from this.colorFn */
  grid(x0, z0, x1, z1, nx, nz, fn) {
    const v0 = this.nv, e = .15;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = M.lerp(x0, x1, i / nx), z = M.lerp(z0, z1, j / nz), y = fn(x, z); this.v(x, y, z, fn(x - e, z) - fn(x + e, z), 2 * e, fn(x, z - e) - fn(x, z + e), x, z, 1); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = v0 + j * (nx + 1) + i, b = a + nx + 1; this.q(a, a + 1, b + 1, b); }
    return this;
  }
  /* move triangles flagged lod:1 (small trim) to the end so distant draws can skip them; returns coarse index count */
  sortLod() { if (!this.fine) return this.ni; const f = new Set(this.fine), a = [], b = []; for (let i = 0; i < this.ni; i += 3) (f.has(i) ? b : a).push(this.idx[i], this.idx[i + 1], this.idx[i + 2]); this.idx.set(a); this.idx.set(b, a.length); this.fine = null; return a.length; }
  bounds() { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < this.nv; i++) for (let k = 0; k < 3; k++) { const v = this.f[i * 8 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } return { lo, hi }; }
}

/* ------------------------------------------------------ procedural textures */
const TS = 256;
function buildTextures(gl, soft) {
  const N = 23, tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
  const mips = Math.log2(TS) + 1; gl.texStorage3D(gl.TEXTURE_2D_ARRAY, mips, gl.RGBA8, TS, TS, N);
  const up = (layer, data) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, TS, TS, 1, gl.RGBA, gl.UNSIGNED_BYTE, data);
  const px = (layer, fn) => { const d = new Uint8Array(TS * TS * 4); for (let y = 0, i = 0; y < TS; y++) for (let x = 0; x < TS; x++, i += 4) { const r = fn(x / TS, y / TS, x, y); if (typeof r === 'number') { d[i] = d[i + 1] = d[i + 2] = M.clamp(r, 0, 1) * 255; } else { d[i] = M.clamp(r[0], 0, 1) * 255; d[i + 1] = M.clamp(r[1], 0, 1) * 255; d[i + 2] = M.clamp(r[2], 0, 1) * 255; } d[i + 3] = 255; } up(layer, d); };
  const F = tfbm, S = M.smooth;
  px(TEX.flat, (u, v) => .78 + F(u, v, 8, 8, 2, 3) * .06);
  px(TEX.wood, (u, v) => { const w = F(u, v, 2, 5, 2, 11), g = F(u, v, 3, 48, 3, 5), r = Math.sin((v * 9 + w * 2.2) * Math.PI * 2); const k = .7 + r * .055 + (g - .5) * .3; return [k * 1.02, k, k * .95]; });
  px(TEX.tatami, (u, v, x, y) => { const row = Math.floor(y / 8), a = (x + (row & 1) * 8) % 16, th = Math.sin((y % 8) / 8 * Math.PI), st = S(0, 2.5, Math.min(a, 16 - a)); const k = .52 + .24 * Math.sqrt(th) * (.55 + .45 * st) + (F(u, v, 40, 32, 2, 8) - .5) * .16; return [k, k * .99, k * .9]; });
  px(TEX.stone, (u, v) => { const a = F(u, v, 5, 5, 5, 21), c = Math.abs(F(u, v, 4, 4, 3, 77) - .5), s = h3(u * TS | 0, v * TS | 0, 5); return .55 + a * .38 - (1 - S(0, .035, c)) * .06 + (s - .5) * .07; });
  px(TEX.grass, (u, v, x, y) => { const a = F(u, v, 6, 6, 4, 31), b = F(u, v, 64, 24, 2, 9); const k = .5 + a * .3 + b * .22; return [k * .98, k, k * .88]; });
  px(TEX.plaster, (u, v) => .72 + F(u, v, 10, 10, 4, 41) * .13);
  px(TEX.bark, (u, v) => { const a = F(u, v, 3, 14, 4, 51), c = Math.abs(F(u, v, 2, 10, 3, 14) - .5); return .42 + a * .45 - (1 - S(0, .06, c)) * .2; });
  px(TEX.sand, (u, v) => { const r = Math.sin(v * 8 * Math.PI * 2); return .73 + r * .09 + (h3(u * TS | 0, v * TS | 0, 3) - .5) * .08; });
  { /* gravel / pebbles: worley cells */
    const c = 12, pt = (i, j) => { i = (i + c) % c; j = (j + c) % c; return [h3(i, j, 90), h3(i, j, 91), h3(i, j, 92)]; };
    px(TEX.gravel, (u, v) => { const x = u * c, y = v * c, xi = Math.floor(x), yi = Math.floor(y); let d1 = 9, d2 = 9, t = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = pt(xi + i, yi + j), d = Math.hypot(xi + i + p[0] - x, yi + j + p[1] - y); if (d < d1) { d2 = d1; d1 = d; t = p[2]; } else if (d < d2) d2 = d; } return (.5 + t * .24) * S(0, .22, d2 - d1) + .28 * (1 - S(0, .22, d2 - d1)) + .06; });
  }
  px(TEX.bamboo, (u, v) => .72 + (F(u, v, 3, 60, 2, 61) - .5) * .16);
  px(TEX.cloth, (u, v, x, y) => .7 + (((x >> 1) + (y >> 1)) & 1) * .06 + F(u, v, 8, 8, 3, 71) * .08);
  px(TEX.noise, (u, v) => [F(u, v, 4, 4, 5, 101), F(u, v, 8, 8, 4, 131), F(u, v, 3, 3, 4, 171)]);
  { /* fur strands: slightly clustered white noise */
    const w = new Float32Array(TS * TS); for (let i = 0; i < w.length; i++) w[i] = h3(i % TS, i / TS | 0, 700);
    const g = (x, y) => w[((y + TS) % TS) * TS + (x + TS) % TS];
    px(TEX.fur, (u, v, x, y) => { const s = (g(x, y) * 4 + (g(x + 1, y) + g(x - 1, y) + g(x, y + 1) + g(x, y - 1)) * 2 + g(x + 1, y + 1) + g(x - 1, y - 1) + g(x + 1, y - 1) + g(x - 1, y + 1)) / 16; return [M.clamp((s - .5) * 2.6 + .5, 0, 1), F(u, v, 10, 10, 3, 181), 0]; });
  }
  /* workshop surfaces: floor boards, masonry, riveted brass plate, cut paving */
  px(TEX.plank, (u, v) => { const n = 6, b = Math.floor(v * n), f = v * n - b, o = h3(b, 3, 210), uu = (u + o) % 1, j = Math.min(uu, 1 - uu) * 256, e = Math.min(f, 1 - f) * 42, g = F(u, v, 3, 60, 3, 211 + b), w = Math.sin((f * 3 + F(u, v, 3, 4, 2, 9) * 2.4) * 6.28); const k = (.6 + h3(b, 1, 212) * .16 + w * .035 + (g - .5) * .24) * (.42 + .58 * S(0, 2.4, Math.min(e, j))); return [k * 1.02, k, k * .95]; });
  px(TEX.brick, (u, v) => { const n = 8, b = Math.floor(v * n), f = v * n - b, x = u * 4 + (b & 1) * .5, c = Math.floor(x) % 4, q = x - Math.floor(x), e = Math.min(Math.min(f, 1 - f) * 32, Math.min(q, 1 - q) * 64), g = F(u, v, 16, 16, 3, 221); return (.5 + h3(b, c, 222) * .24 + (g - .5) * .22) * (.62 + .38 * S(.6, 2.6, e)); });
  px(TEX.brass, (u, v) => { const g = F(u, v, 4, 90, 3, 231), d = F(u, v, 7, 7, 4, 232), x = (u * 2) % 1, y = (v * 2) % 1, e = Math.min(Math.min(x, 1 - x), Math.min(y, 1 - y)) * 128, a = Math.min(x, 1 - x) * 128 - 12, b = Math.min(y, 1 - y) * 128 - 12, rv = Math.hypot(a, b); const k = (.68 + (g - .5) * .16 + (d - .5) * .26) * (.55 + .45 * S(.5, 2.4, e)) + (rv < 5 ? .16 - rv * .012 : rv < 7 ? -.16 : 0); return k; });
  px(TEX.paver, (u, v) => { const n = 4, b = Math.floor(v * n), f = v * n - b, x = u * 3 + (b & 1) * .5, c = Math.floor(x) % 3, q = x - Math.floor(x), e = Math.min(Math.min(f, 1 - f) * 64, Math.min(q, 1 - q) * 85), g = F(u, v, 9, 9, 4, 241); return (.56 + h3(b, c, 242) * .13 + (g - .5) * .3) * (.55 + .45 * S(.8, 4.2, e)); });
  px(TEX.moss, (u, v) => { const a = F(u, v, 9, 9, 4, 191), k = .45 + a * .5; return [k * .95, k, k * .82]; });
  const cv = document.createElement('canvas'); cv.width = cv.height = TS; const c = cv.getContext('2d', { willReadFrequently: true });
  const upc = (layer, bg) => { /* bleed colour into transparent texels so mips keep clean edges */ const d = c.getImageData(0, 0, TS, TS).data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = bg[0]; d[i + 1] = bg[1]; d[i + 2] = bg[2]; } up(layer, new Uint8Array(d.buffer)); };
  { /* wordless floral ink scroll */
    const r = rng(9); c.fillStyle = '#efe6cf'; c.fillRect(0, 0, TS, TS); c.lineCap = 'round'; c.strokeStyle = '#4a3b33';
    c.lineWidth = 7; c.beginPath(); c.moveTo(70, 240); c.quadraticCurveTo(80, 150, 140, 120); c.quadraticCurveTo(180, 90, 176, 40); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(120, 132); c.quadraticCurveTo(80, 110, 70, 70); c.moveTo(160, 100); c.quadraticCurveTo(200, 100, 215, 76); c.stroke();
    for (const p of [[70, 70], [98, 112], [176, 40], [160, 92], [214, 76], [130, 130], [84, 180], [186, 60]]) { for (let k = 0; k < 5; k++) { const a = k * 1.257 + r(); c.fillStyle = k & 1 ? '#d9727f' : '#e58f98'; c.beginPath(); c.ellipse(p[0] + Math.cos(a) * 9, p[1] + Math.sin(a) * 9, 8, 6, a, 0, 7); c.fill(); } c.fillStyle = '#f3d27a'; c.beginPath(); c.arc(p[0], p[1], 3.5, 0, 7); c.fill(); }
    upc(TEX.scroll, [239, 230, 207]);
  }
  const leafs = (layer, n, draw, bg) => { c.clearRect(0, 0, TS, TS); const r = rng(layer * 77); for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 96, sh = .62 + .38 * (i / n); c.save(); c.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); c.rotate(a + (r() - .5) * 1.6); draw(r, sh); c.restore(); } upc(layer, bg); };
  const g8 = s => { const v = Math.round(s * 235); return 'rgb(' + v + ',' + v + ',' + Math.round(v * .93) + ')'; };
  leafs(TEX.leaf, 120, (r, s) => { c.fillStyle = g8(s * (.9 + r() * .1)); c.beginPath(); c.moveTo(-15, 0); c.quadraticCurveTo(0, -12, 17, 0); c.quadraticCurveTo(0, 12, -15, 0); c.fill(); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-13, 0); c.lineTo(14, 0); c.stroke(); }, [170, 170, 158]);
  leafs(TEX.pine, 60, (r, s) => { c.strokeStyle = g8(s); c.lineWidth = 2.6; for (let k = 0; k < 13; k++) { const a = (k / 12 - .5) * 2.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 27, Math.sin(a) * 27); c.stroke(); } }, [160, 160, 150]);
  leafs(TEX.bleaf, 48, (r, s) => { c.fillStyle = g8(s); for (let k = -1; k < 2; k++) { c.save(); c.rotate(k * .5); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(18, -6, 46, 0); c.quadraticCurveTo(18, 6, 0, 0); c.fill(); c.restore(); } }, [170, 170, 155]);
  leafs(TEX.blossom, 78, (r, s) => { for (let k = 0; k < 5; k++) { const a = k * 1.2566; c.fillStyle = g8(s * (.92 + (k & 1) * .08)); c.beginPath(); c.ellipse(Math.cos(a) * 8, Math.sin(a) * 8, 8, 6, a, 0, 7); c.fill(); } c.fillStyle = 'rgb(225,150,140)'; c.beginPath(); c.arc(0, 0, 3.4, 0, 7); c.fill(); }, [205, 200, 195]);
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, soft ? gl.LINEAR_MIPMAP_NEAREST : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an && !soft) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  return tex;
}

/* sprite atlas, 8x8 cells of 128px. Cells 16+ are free for game icons */
const SPR = { dot: 0, puff: 1, star: 2, spark: 3, petal: 4, leaf: 5, ring: 6, heart: 7, chip: 8, drop: 9, bub: 10, blob: 11, glow: 12, fly: 13, streak: 14, confetti: 15, cue: 16 };
function buildAtlas() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const c = cv.getContext('2d');
  const cell = (i, fn) => { c.save(); c.translate((i % 8) * 128 + 64, (i >> 3) * 128 + 64); c.beginPath(); c.rect(-64, -64, 128, 128); c.clip(); fn(c); c.restore(); };
  const rad = (r, st) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); st.forEach(s => g.addColorStop(s[0], s[1])); return g; };
  cell(0, () => { c.fillStyle = rad(56, [[0, '#fff'], [.55, '#fff'], [1, 'rgba(255,255,255,0)']]); c.fillRect(-64, -64, 128, 128); });
  cell(1, () => { const r = rng(4); for (let i = 0; i < 9; i++) { const a = i * .7, d = i ? 24 : 0; c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); c.fillStyle = rad(30 + r() * 6, [[0, 'rgba(255,255,255,.85)'], [.6, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(-40, -40, 80, 80); c.restore(); } });
  const starP = (R, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = i & 1 ? r : R; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); };
  cell(2, () => { c.lineJoin = 'round'; c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 12; starP(44, 22); c.stroke(); c.fill(); });
  cell(3, () => { c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i & 1 ? 8 : 56; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.fill(); c.fillStyle = rad(30, [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(-64, -64, 128, 128); });
  cell(4, () => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 46); c.bezierCurveTo(-44, 16, -34, -44, -6, -46); c.lineTo(0, -34); c.lineTo(6, -46); c.bezierCurveTo(34, -44, 44, 16, 0, 46); c.fill(); });
  cell(5, () => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 52); c.quadraticCurveTo(-34, 0, 0, -52); c.quadraticCurveTo(34, 0, 0, 52); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 48); c.lineTo(0, -40); c.stroke(); });
  cell(6, () => { c.fillStyle = rad(62, [[0, 'rgba(255,255,255,0)'], [.62, 'rgba(255,255,255,0)'], [.85, '#fff'], [1, 'rgba(255,255,255,0)']]); c.fillRect(-64, -64, 128, 128); });
  cell(7, () => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 46); c.bezierCurveTo(-70, -4, -40, -56, 0, -22); c.bezierCurveTo(40, -56, 70, -4, 0, 46); c.fill(); });
  cell(8, () => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-44, -14); c.lineTo(40, -20); c.lineTo(48, 8); c.lineTo(-30, 18); c.fill(); });
  cell(9, () => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -50); c.bezierCurveTo(10, -14, 30, 4, 30, 22); c.arc(0, 22, 30, 0, Math.PI); c.bezierCurveTo(-30, 4, -10, -14, 0, -50); c.fill(); });
  cell(10, () => { c.fillStyle = rad(56, [[0, 'rgba(255,255,255,.05)'], [.75, 'rgba(255,255,255,.15)'], [.93, 'rgba(255,255,255,.95)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(-64, -64, 128, 128); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-20, -24, 11, 6, -.8, 0, 7); c.fill(); });
  cell(11, () => { c.fillStyle = rad(62, [[0, 'rgba(255,255,255,1)'], [.25, 'rgba(255,255,255,.88)'], [.5, 'rgba(255,255,255,.5)'], [.75, 'rgba(255,255,255,.15)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(-64, -64, 128, 128); });
  cell(12, () => { c.fillStyle = rad(62, [[0, 'rgba(255,255,255,1)'], [.18, 'rgba(255,255,255,.55)'], [.5, 'rgba(255,255,255,.14)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(-64, -64, 128, 128); });
  cell(13, () => { for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(s * 26, -14, 26, 20, s * -.6, 0, 7); c.fill(); c.fillStyle = 'rgba(225,225,225,1)'; c.beginPath(); c.ellipse(s * 20, 20, 18, 14, s * .7, 0, 7); c.fill(); } c.fillStyle = '#333'; c.fillRect(-3, -26, 6, 56); });
  cell(14, () => { const g = c.createLinearGradient(-62, 0, 62, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.6, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 62, 6, 0, 0, 7); c.fill(); });
  cell(15, () => { c.fillStyle = '#fff'; c.fillRect(-30, -18, 60, 36); });
  return { cv, c, cell };
}

/* ----------------------------------------------------------------- shaders */
const COMMON = `
uniform vec3 uCam,uSun,uSunC,uTop,uHor,uGnd,uFocus; uniform vec4 uFog; uniform float uTime,uExp;
vec3 skyc(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uTop,1.-exp(-h*2.6));float s=max(dot(d,uSun),0.);return c+uSunC*(pow(s,6.)*.05+pow(s,48.)*.12);}
vec3 tone(vec3 c){c*=uExp;c=(c*(2.2*c+.10))/(c*(2.05*c+.62)+.13);float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,.96);
#if Q<1
c=clamp(c,0.,1.); return sqrt(c)*(.96+.04*c);}
#else
return pow(clamp(c,0.,1.),vec3(1./2.2));}
#endif

/* warm back light that lifts the plush silhouettes off the scenery */
vec3 warmRim(vec3 a,vec3 n,vec3 V){float f=1.-max(dot(n,V),0.);return (a*.75+.10)*(f*f*f)*mix(uSunC,vec3(1.9,1.12,.5),.62)*smoothstep(-.55,.75,n.y+dot(n,-V)*.2+.25);}
vec3 fogit(vec3 c,vec3 p){vec3 v=p-uCam;float d=length(v);float f=min(uFog.w,1.-exp(-max(d-uFog.y,0.)*uFog.x));f*=clamp(1.15-(p.y-uFog.z)*.012,.35,1.);vec3 q=v/d;q.y=max(q.y,.02);return mix(c,skyc(q),f);}
`;
const LIGHT = `
uniform highp sampler2DShadow uShS,uShD; uniform mat4 uMS,uMD; uniform vec4 uPL[NL]; uniform vec3 uPC[NL];
float shadow(vec3 p,vec3 n){
  vec3 o=p+n*.06; vec3 q=(uMS*vec4(o,1.)).xyz*.5+.5; float s=1.; vec2 e=abs(q.xy-.5);
  if(max(e.x,e.y)<.495){float t=1./2048.;
#if Q>1
    s=(texture(uShS,vec3(q.xy+vec2(-.9,-.4)*t,q.z))+texture(uShS,vec3(q.xy+vec2(.4,-.9)*t,q.z))+texture(uShS,vec3(q.xy+vec2(.9,.4)*t,q.z))+texture(uShS,vec3(q.xy+vec2(-.4,.9)*t,q.z)))*.25;
#else
    s=texture(uShS,q);
#endif
    s=mix(s,1.,smoothstep(.42,.49,max(e.x,e.y)));}
  q=(uMD*vec4(o,1.)).xyz*.5+.5; e=abs(q.xy-.5);
  if(max(e.x,e.y)<.49&&q.z<1.){
#if Q>0
    float t=1.2/1024.; s=min(s,(texture(uShD,vec3(q.xy+vec2(-t,0.),q.z))+texture(uShD,vec3(q.xy+vec2(t,0.),q.z))+texture(uShD,vec3(q.xy+vec2(0.,t),q.z))+texture(uShD,vec3(q.xy-vec2(0.,t),q.z)))*.25);
#else
    s=min(s,texture(uShD,q));
#endif
  }
  return s;}
vec3 lit(vec3 a,vec3 n,vec3 p,float wrap,float gloss,float rim,float ao){
  float sh=shadow(p,n); vec3 V=normalize(uCam-p); float nl=dot(n,uSun);
  float d=clamp((nl+wrap)/(1.+wrap),0.,1.); d*=mix(sh,1.,0.);
  vec3 amb=mix(uGnd,mix(uHor,uTop,.45),n.y*.5+.5)*ao;
  vec3 l=uSunC*d+amb;
#if Q>0
  for(int i=0;i<NL;i++){vec3 w=uPL[i].xyz-p;float r=length(w);float k=clamp(1.-r/uPL[i].w,0.,1.);l+=uPC[i]*k*k*(dot(n,w/max(r,.01))*.5+.5);}
#endif
  vec3 c=a*l; vec3 H=normalize(V+uSun); float f=pow(1.-max(dot(n,V),0.),3.);
  if(gloss>0.)c+=(uSunC*sh*pow(max(dot(n,H),0.),mix(12.,160.,gloss))*gloss*.9+skyc(reflect(-V,n))*f*gloss*.5);
  c+=(a*.6+.12)*f*rim*(uSunC*(.25+.35*sh)*max(0.,nl+.7)+amb*.8);
  return c;}
`;
const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; layout(location=2) in vec2 aU; layout(location=3) in vec4 aC; layout(location=4) in vec4 aM;
#ifdef GRASS
layout(location=5) in vec4 iP; layout(location=6) in vec4 iC;
#endif
#if defined(LITE)
${COMMON}
out vec4 vF; out vec3 vA;
#else
uniform vec3 uFocus; uniform float uTime;
#endif
uniform mat4 uVP,uW;
#ifdef SKIN
uniform mat4 uB[20];
#endif
#ifdef FUR
uniform float uShells,uFurL; uniform vec3 uSway; out float vS; out vec3 vR; out vec3 vRN;
#endif
out vec3 vP,vN; out vec2 vU; out vec4 vC; flat out float vL; out vec2 vG;
void main(){
  vec3 p=aP,n=aN.xyz; vec4 c=aC; float wind=aM.y/255.;
#ifdef SKIN
  mat4 B=uB[int(aM.y+.5)];
#ifdef FUR
  vS=(float(gl_InstanceID)+1.)/uShells; vR=aP; vRN=aN.xyz; float L=uFurL*aC.a; if(aC.a<.02)L=-.02; p+=n*L*vS;
#endif
  vec4 w=uW*(B*vec4(p,1.)); n=normalize(mat3(uW)*(mat3(B)*n)); p=w.xyz;
#ifdef FUR
  p+=(uSway+vec3(0.,-.35,0.))*L*vS*vS;
#endif
  wind=0.;
#elif defined(GRASS)
  float a=iC.a*6.283,s=sin(a),k=cos(a); p*=iP.w; p=vec3(p.x*k+p.z*s,p.y,p.z*k-p.x*s); n=normalize(vec3(n.x*k+n.z*s,n.y,n.z*k-n.x*s)+vec3(0.,1.6,0.));
  float hh=aP.y; vec2 w=vec2(sin(uTime*1.7+iP.x*.6+iP.z*.35),cos(uTime*1.3+iP.z*.7))*.09*hh*hh*2.; vec2 d=iP.xz-uFocus.xz; float q=length(d);
  if(abs(iP.y-uFocus.y)<1.2)w+=d/max(q,.05)*max(0.,.75-q)*hh*1.1; p.xz+=w*iP.w*1.8; p+=iP.xyz; c.rgb*=iC.rgb; wind=0.;
#else
  p=(uW*vec4(p,1.)).xyz; n=normalize(mat3(uW)*n);
  if(wind>0.){float t=uTime*1.25+p.x*.35+p.z*.27; p+=vec3(sin(t),sin(t*1.7+p.y)*.35,cos(t*.8+p.y*.5))*wind*.16+vec3(sin(uTime*4.3+p.x*3.+p.y*2.),0.,cos(uTime*3.7+p.z*3.))*wind*.025;}
#endif
  vP=p; vN=n; vU=aU; vC=vec4(pow(c.rgb,vec3(2.2)),c.a); vL=aM.x; vG=aM.zw/255.;
  gl_Position=uVP*vec4(p,1.);
#ifdef LITE
  vA=mix(uGnd,mix(uHor,uTop,.45),n.y*.5+.5); vec3 fv=p-uCam; float fd=length(fv); float ff=min(uFog.w,1.-exp(-max(fd-uFog.y,0.)*uFog.x)); ff*=clamp(1.15-(p.y-uFog.z)*.012,.35,1.); fv/=fd; fv.y=max(fv.y,.02); vF=vec4(skyc(fv),ff);
#endif
}`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec3 vP,vN; in vec2 vU; in vec4 vC; flat in float vL; in vec2 vG; out vec4 o;
uniform sampler2DArray uT; uniform vec4 uTint;
#ifdef FUR
in float vS; in vec3 vR; in vec3 vRN;
#endif
#ifdef LITE
in vec4 vF; in vec3 vA;
#endif
${COMMON}${LIGHT}
void main(){
  vec3 n=normalize(vN); vec3 a=vC.rgb; float ao=1.,wrap=.12,rim=.35;
#ifdef FUR
  if(vC.a<.02)discard;
  vec3 b=abs(vRN); vec2 u=b.x>b.y&&b.x>b.z?vR.zy:(b.y>b.z?vR.xz:vR.xy); u=u*2.1+vS*vec2(.006,.012);
  vec4 t=texture(uT,vec3(u,13.)); float k=t.r*(.72+.5*t.g); float al=smoothstep(vS*.92-.06,vS*.92+.14,k);
  if(al<.35)discard; a*=mix(.70,1.13,vS)*(.88+.24*t.g); wrap=.45; rim=1.; ao=mix(.72,1.05,vS);
#else
  vec4 t=texture(uT,vec3(vU,vL));
#ifdef CUT
  float da=t.a; if(da<.42)discard;
  vec3 cv=vP-uCam; vec3 ax=uFocus+vec3(0.,.7,0.)-uCam; float L=length(ax); ax/=L; float al=dot(cv,ax); float pd=length(cv-ax*al);
  float hide=(al<L-.8?1.-smoothstep(.9,1.9,pd):0.); hide=max(hide,1.-smoothstep(1.2,2.6,length(cv)));
  if(hide>0.){float dz=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))); if(dz<hide*.88)discard;}
  wrap=.55; rim=.25; ao=vC.a;
  float back=pow(max(dot(normalize(cv),uSun),0.),3.); a*=1.+back*.9;
#endif
  a*=t.rgb*t.rgb*1.75;
#if Q>1
#ifndef CUT
#ifndef GRASS
  if((vL>.5&&vL<11.)||vL>18.5){float h=t.g; vec3 dx=dFdx(vP),dy=dFdy(vP); float hx=dFdx(h),hy=dFdy(h); vec3 r1=cross(dy,n),r2=cross(n,dx); float det=dot(dx,r1); float bs=.05*(1.-smoothstep(9.,20.,distance(uCam,vP))); vec3 g=sign(det)*(hx*r1+hy*r2)*bs; vec3 m=abs(det)*n-g; if(dot(m,m)>0.)n=normalize(m);}
#endif
#endif
#endif
#ifdef SKIN
  wrap=.45; rim=.8; if(vC.a>.02){a*=.80; ao=.8;}
#endif
#ifdef GRASS
  wrap=.6; ao=.85; rim=.0;
#endif
#endif
  a*=uTint.rgb;
#ifdef LITE
  { float nl=dot(n,uSun), d=clamp((nl+wrap)/(1.+wrap),0.,1.); vec3 c=a*vA*ao; if(d>.0)c+=a*uSunC*(d*shadow(vP,n)*mix(1.,ao,.3));
#ifdef PTS
  for(int i=0;i<NL;i++){vec3 w=uPL[i].xyz-vP; float q=dot(w,w), k=max(0.,1.-q/(uPL[i].w*uPL[i].w)); if(k>0.)c+=a*uPC[i]*(k*k*(dot(n,w)*inversesqrt(q+.01)*.5+.5));}
#endif
#if defined(SKIN)||defined(FUR)
  float f=1.-max(dot(n,normalize(uCam-vP)),0.); c+=(a*.6+.12)*(f*f*f*rim)*(uSunC*.5*max(0.,nl+.7)+vA*.8); if(vG.y<.02)c+=warmRim(a,n,normalize(uCam-vP))*.8;
#endif
  if(vG.x>.5)c+=uSunC*pow(max(dot(n,normalize(normalize(uCam-vP)+uSun)),0.),90.)*vG.x;
  c+=a*vG.y*2.4+uTint.a*(a*1.2+.25); c=mix(c,vF.rgb,vF.a); o=vec4(tone(c),1.); return; }
#endif
  vec3 c=lit(a,n,vP,wrap,vG.x,rim,ao);
#if defined(SKIN)||defined(FUR)
  c+=warmRim(a,n,normalize(uCam-vP))*(vG.y>.02?0.:.9);
#endif
  c+=a*vG.y*2.4+uTint.a*(a*1.2+.25);
  o=vec4(tone(fogit(c,vP)),1.);
}`;
const DVS = VS;
const DFS = `#version 300 es
precision mediump float; precision mediump sampler2DArray; in vec2 vU; flat in float vL; uniform sampler2DArray uT;
void main(){
#ifdef CUT
 if(texture(uT,vec3(vU,vL)).a<.4)discard;
#endif
}`;
/* dithered silhouette of the hero where scenery hides it */
const SILFS = `#version 300 es
precision mediump float; uniform vec4 uTint; out vec4 o; void main(){vec2 q=floor(gl_FragCoord.xy*.5); if(mod(q.x+q.y,2.)<.5)discard; o=vec4(uTint.rgb,1.);}`;
const FULLVS = `#version 300 es
out vec2 q; void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);q=p;gl_Position=vec4(p,1.,1.);}`;
const SKYFS = `#version 300 es
precision highp float; precision highp sampler2DArray; in vec2 q; out vec4 o; uniform mat4 uIVP; uniform sampler2DArray uT; uniform float uCloud,uStar;
${COMMON}
void main(){vec4 a=uIVP*vec4(q,1.,1.); vec3 d=normalize(a.xyz/a.w-uCam); vec3 c=skyc(d);
 float s=max(dot(d,uSun),0.); c+=uSunC*smoothstep(.9985,.9995,s)*2.5;
 if(d.y>.015&&uCloud>0.){vec2 u=d.xz/(d.y+.22)*.11+uTime*.0012; float n=texture(uT,vec3(u,11.)).r*.65+texture(uT,vec3(u*2.7+.3,11.)).g*.35; float n2=texture(uT,vec3(u+uSun.xz*.018,11.)).r;
  float k=smoothstep(.47,.66,n)*smoothstep(.015,.2,d.y)*uCloud; vec3 cc=mix(vec3(.72,.78,.9),vec3(1.25,1.18,1.08),smoothstep(-.10,.12,n-n2+.02)); c=mix(c,cc*(uHor*.35+.62),k*.85);}
 if(uStar>0.&&d.y>.03){vec2 u=d.xz/(d.y+.35)*46.,f=fract(u)-.5; float h=fract(sin(dot(floor(u),vec2(12.98,78.23)))*43758.5); c+=vec3(1.,.93,.8)*step(.93,h)*smoothstep(.16*h,.0,length(f))*(.6+.4*sin(uTime*2.+h*90.))*uStar*smoothstep(.03,.25,d.y);}
 o=vec4(tone(c),1.);}`;
const WVS = `#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=3) in vec4 aC; uniform mat4 uVP; out vec3 vP; out vec4 vC; void main(){vP=aP;vC=vec4(pow(aC.rgb,vec3(2.2)),aC.a);gl_Position=uVP*vec4(aP,1.);}`;
const WFS = `#version 300 es
precision highp float; precision highp sampler2DArray; in vec3 vP; in vec4 vC; out vec4 o; uniform sampler2DArray uT;
${COMMON}${LIGHT}
float hgt(vec2 p){
#if Q<1
 return texture(uT,vec3(p*.13+uTime*vec2(.012,.008),11.)).g*1.6;
#endif
 return texture(uT,vec3(p*.11+uTime*vec2(.012,.008),11.)).g+texture(uT,vec3(p*.23-uTime*vec2(.017,-.011),11.)).r*.6;}
void main(){vec2 p=vP.xz;
 if(vC.a>.99){/* molten brass */ float n=texture(uT,vec3(p*.055+uTime*.008,11.)).r,m=texture(uT,vec3(p*.15-uTime*vec2(.018,.011),11.)).g,k=smoothstep(.38,.68,n*.62+m*.48); vec3 c=mix(vC.rgb*vec3(.30,.16,.12),vC.rgb*2.3+vec3(.7,.34,.05)*k*k,k); o=vec4(tone(fogit(c,vP)),1.);return;}
 float h=hgt(p),e=.12; float D=distance(uCam,vP); float am=1.1/(1.+D*.03); vec3 n=normalize(vec3((h-hgt(p+vec2(e,0.)))*am,e*1.6,(h-hgt(p+vec2(0.,e)))*am));
 vec3 V=normalize(uCam-vP); float f=.04+.96*pow(1.-max(dot(n,V),0.),4.); vec3 r=reflect(-V,n); r.y=abs(r.y); float sh=shadow(vP,vec3(0.,1.,0.));
 vec3 base=vC.rgb*(uSunC*(.35+.4*sh)+uHor*.5); float ca=smoothstep(.985,1.08,h); base+=vC.rgb*ca*.7*sh+ca*.05;
 vec3 c=mix(base,skyc(r)*1.02,f*.85); float g=pow(max(dot(r,uSun),0.),220.); c+=uSunC*g*2.2*sh;
 float sp=step(.79,texture(uT,vec3(p*.55+uTime*.02,11.)).g*.5+h*.33)*smoothstep(40.,5.,D); c+=uSunC*sp*.25*sh;
 float al=mix(vC.a,1.,f); o=vec4(tone(fogit(c,vP))*al,al);}`;
const FXVS = `#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; uniform mat4 uVP,uW; uniform float uTime; uniform vec4 uTint; uniform float uKind; out vec3 vP,vN,vO;
void main(){vec3 p=aP; if(uKind<.5){p*=1.+.035*sin(uTime*5.+aP.y*4.+aP.x*3.);} vO=aP; vec4 w=uW*vec4(p,1.); vP=w.xyz; vN=normalize(mat3(uW)*aN.xyz); gl_Position=uVP*w;}`;
const FXFS = `#version 300 es
precision highp float; precision highp sampler2DArray; in vec3 vP,vN,vO; out vec4 o; uniform sampler2DArray uT; uniform vec4 uTint; uniform float uKind;
${COMMON}
void main(){vec3 V=normalize(uCam-vP),n=normalize(vN);
 if(uKind<.5){float f=pow(1.-abs(dot(n,V)),2.2); vec3 ir=.55+.45*cos(6.283*(f*1.1+vO.y*.35+uTime*.12+vec3(0.,.33,.67))); vec3 c=mix(uTint.rgb,ir,.55)*(.35+f*1.3)+skyc(reflect(-V,n))*f*.6; float g=pow(max(dot(reflect(-V,n),normalize(uSun+vec3(0.,.3,0.))),0.),60.); c+=g*2.; float a=clamp(.13+f*.75+g,0.,1.)*uTint.a; o=vec4(tone(c)*a,a);}
 else if(uKind>4.5){/* landing marker */ float r=length(vO.xy); float e=smoothstep(.82,.93,r)*smoothstep(1.,.95,r),b=smoothstep(.02,.0,abs(r-fract(-uTime*1.6)*.9)); float k=(e+.3*(.6+.4*sin(uTime*16.))+b*.5)*smoothstep(1.,.97,r); o=vec4(uTint.rgb*k*uTint.a,k*.45*uTint.a);}
 else if(uKind>3.5){/* shock ring, uTint.a = relative width */ float r=length(vO.xy),w=uTint.a,an=atan(vO.y,vO.x); float n=texture(uT,vec3(an*1.9,r*2.-uTime*.4,11.)).r; float k=smoothstep(1.-w,1.-w*.4,r)*smoothstep(1.,1.-w*.12,r)*(.5+n); o=vec4(uTint.rgb*k*1.5,k*.5);}
 else if(uKind>2.5){/* light shaft */ float x=1.-vO.x*vO.x,y=vO.y*.5+.5; float n=texture(uT,vec3(vO.x*.35+uTime*.01,.3,11.)).r; float k=x*x*smoothstep(0.,.35,y)*smoothstep(1.,.7,y)*(.45+n*.9)*smoothstep(1.5,6.,distance(uCam,vP)); o=vec4(uTint.rgb*k*uTint.a,0.);}
 else if(uKind>1.5){/* falling water */ float x=vO.x+.05*sin(vP.y*1.7+uTime*2.); float s=texture(uT,vec3(x*.8,vP.y*.045+uTime*.42,11.)).r,q=texture(uT,vec3(x*2.1+.3,vP.y*.09+uTime*.7,11.)).g; float k=smoothstep(.36,.66,s*.6+q*.5); vec3 c=mix(uTint.rgb*.62,vec3(1.02,1.08,1.05),k*.85); float a=smoothstep(1.,.72,abs(vO.x)+(q-.5)*.35)*(.72+.28*k)*uTint.a; c=fogit(c,vP); o=vec4(tone(c)*a,a);}
 else{float r=length(vO.xy); float an=atan(vO.y,vO.x); float s=texture(uT,vec3(vec2(an/6.283*2.+r*.9-uTime*.09,r*.6-uTime*.22),11.)).r; float s2=texture(uT,vec3(vec2(an/6.283*3.-r*.7+uTime*.12,r*.5-uTime*.15),11.)).g;
  float k=smoothstep(.38,.75,s*.6+s2*.5+.12*(1.-r)); vec3 c=mix(uTint.rgb*.55,vec3(1.3,1.22,.95),k); c+=pow(max(0.,1.-r),3.)*.8; float a=(.55+.4*k)*smoothstep(1.,.93,r)*uTint.a; o=vec4(clamp(c,0.,1.)*a,a);}
}`;
const BVS = `#version 300 es
precision highp float; layout(location=0) in vec4 iA; layout(location=1) in vec4 iB; layout(location=2) in vec4 iC; layout(location=3) in vec2 iD; uniform mat4 uVP; uniform vec3 uR,uU; out vec2 vU; out vec4 vC; out vec3 vP; flat out float vA;
void main(){vec2 q=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:-1.);
 vec2 s=q*vec2(iA.w,iB.x); float c=cos(iB.y),k=sin(iB.y); s=vec2(s.x*c-s.y*k,s.x*k+s.y*c); vec3 p=iA.xyz+(iD.x>.5?vec3(s.x,0.,s.y):uR*s.x+uU*s.y); vP=p;
 float f=iB.z; vU=(vec2(mod(f,8.),floor(f/8.))+vec2(q.x,-q.y)*.485+.5)/8.; vC=iC; vA=iB.w; gl_Position=uVP*vec4(p,1.); gl_Position.z-=(iD.x>.5?.0016:.0004)*gl_Position.w+iD.y*gl_Position.w;}`;
const BFS = `#version 300 es
precision mediump float; in vec2 vU; in vec4 vC; in highp vec3 vP; flat in float vA; out vec4 o; uniform sampler2D uA; void main(){vec4 t=texture(uA,vU); o=vec4(t.rgb*vC.rgb*vC.a,t.a*vC.a*(1.-vA)); if(max(o.a,max(o.r,max(o.g,o.b)))<.004)discard;}`;

/* ------------------------------------------------------------------ engine */
class Engine {
  constructor(canvas, opt) {
    this.canvas = canvas;
    /* software rasterisers get a lighter path: no MSAA, no anisotropy, cheap shading */
    this.soft = opt && opt.soft !== undefined ? opt.soft : Engine.isSoftware();
    const gl = this.gl = canvas.getContext('webgl2', { antialias: !this.soft, alpha: false, powerPreference: 'high-performance', stencil: false });
    this.ok = !!gl; if (!gl) return;
    this.quality = 2; this.scale = 1; this.progs = {}; this.time = 0; this.stats = { draws: 0, tris: 0 };
    this.tex = buildTextures(gl, this.soft);
    this.atlas = buildAtlas(); this.atlasTex = gl.createTexture(); this.updateAtlas();
    this.shS = this._shadowMap(2048); this.shD = this._shadowMap(1024);
    this.mS = M.ident(); this.mD = M.ident(); this.shCenter = null;
    this.cam = { pos: [0, 3, 8], target: [0, 1, 0], fov: .9, view: M.ident(), proj: M.ident(), vp: M.ident(), ivp: M.ident(), right: [1, 0, 0], up: [0, 1, 0], planes: [] };
    this.ident = M.ident();
    this.sprMax = 1600; this.sprData = new Float32Array(this.sprMax * 14); this.sprFlat = []; this.sprN = [];
    this.sprVao = gl.createVertexArray(); gl.bindVertexArray(this.sprVao); this.sprBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.sprBuf); gl.bufferData(gl.ARRAY_BUFFER, this.sprData.byteLength, gl.DYNAMIC_DRAW);
    [[4, 0], [4, 16], [4, 32], [2, 48]].forEach((a, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, a[0], gl.FLOAT, false, 56, a[1]); gl.vertexAttribDivisor(i, 1); });
    this.emptyVao = gl.createVertexArray(); gl.bindVertexArray(null);
    this.parts = []; this.plc = new Float32Array(24); this.plp = new Float32Array(32); this.pts = false;
    this.focus = [0, 0, 0]; this.maxDpr = 2;
    const g = new Geo(); g.ell(1, 1, 1, 28, 18); this.sphere = this.mesh(g);
    const d = new Geo(); { const c = d.v(0, 0, 0, 0, 0, 1, 0, 0); let p = -1; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, k = d.v(Math.cos(a), Math.sin(a), 0, 0, 0, 1, 0, 0); if (i) d.t(c, p, k); p = k; } } this.disc = this.mesh(d); const q = new Geo(); q.grid(-1, -1, 1, 1, 1, 1, () => 0); for (let i = 0; i < q.nv; i++) { const o = i * 8, z = q.f[o + 2]; q.f[o + 1] = z; q.f[o + 2] = 0; } this.quad = this.mesh(q);
  }
  static isSoftware() { try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; const x = g.getExtension('WEBGL_debug_renderer_info'), n = x ? String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)) : '', l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); return /swiftshader|llvmpipe|software|basic render/i.test(n); } catch (e) { return false; } }
  updateAtlas() { const gl = this.gl; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.atlasTex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.atlas.cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
  _shadowMap(size) {
    const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex: t, fbo: f, size };
  }
  /* program cache keyed by name + defines + quality */
  prog(name, defs) {
    const q = name[0] === 'd' ? 0 : this.quality, pts = this.pts && (name === 'main' || name === 'water'), key = name + '|' + (defs || '') + '|' + q + (pts ? 'p' : ''); let p = this.progs[key]; if (p) return p;
    const src = { main: [VS, FS], depth: [DVS, DFS], sil: [DVS, SILFS], sky: [FULLVS, SKYFS], water: [WVS, WFS], xfx: [FXVS, FXFS], bill: [BVS, BFS] }[name], gl = this.gl;
    const hdr = '#version 300 es\n#define Q ' + q + '\n#define NL ' + (pts ? 8 : 4) + '\n' + (pts ? '#define PTS\n' : '') + (name === 'main' && q === 0 ? '#define LITE\n' : '') + (defs || '').split(' ').filter(Boolean).map(d => '#define ' + d + '\n').join(''), id = gl.createProgram();
    [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].forEach((t, i) => { const s = gl.createShader(t); gl.shaderSource(s, src[i].replace('#version 300 es\n', hdr)); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error('shader', key, gl.getShaderInfoLog(s)); gl.attachShader(id, s); });
    gl.linkProgram(id); if (!gl.getProgramParameter(id, gl.LINK_STATUS) && !gl.isContextLost()) console.error('link', key, gl.getProgramInfoLog(id));
    p = { id, u: {} }; const n = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(id, i), nm = a.name.replace('[0]', ''); p.u[nm] = gl.getUniformLocation(id, a.name); }
    gl.useProgram(id); const smp = { uT: 0, uA: 1, uShS: 2, uShD: 3 }; for (const k in smp) if (p.u[k]) gl.uniform1i(p.u[k], smp[k]);
    return this.progs[key] = p;
  }
  mesh(geo) {
    const gl = this.gl, vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(), coarse = geo.sortLod ? geo.sortLod() : geo.ni; gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(geo.buf, 0, geo.nv * 32), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); const small = geo.nv < 65536; gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, small ? new Uint16Array(geo.idx.subarray(0, geo.ni)) : geo.idx.subarray(0, geo.ni), gl.STATIC_DRAW);
    this._attribs(); gl.bindVertexArray(null); const b = geo.bounds();
    return { vao, vb, ib, coarse, n: geo.ni, type: small ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT, lo: b.lo, hi: b.hi };
  }
  _attribs() { const gl = this.gl, a = [[3, gl.FLOAT, false, 0], [4, gl.BYTE, true, 12], [2, gl.FLOAT, false, 16], [4, gl.UNSIGNED_BYTE, true, 24], [4, gl.UNSIGNED_BYTE, false, 28]]; a.forEach((q, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, q[0], q[1], q[2], 32, q[3]); }); }
  /* instanced batch of a base mesh; data = 8 floats per instance (x,y,z,scale,r,g,b,rot) */
  instances(mesh, data) {
    const gl = this.gl, vao = gl.createVertexArray(), vb = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb); this._attribs(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(5 + i); gl.vertexAttribPointer(5 + i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(5 + i, 1); }
    gl.bindVertexArray(null); const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < data.length; i += 8) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], data[i + k] - 1); hi[k] = Math.max(hi[k], data[i + k] + 1); }
    return { vao, vb, own: true, n: mesh.n, type: mesh.type, count: data.length / 8, lo, hi };
  }
  freeMesh(m) { if (!m) return; const gl = this.gl; gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.vb); if (m.ib) gl.deleteBuffer(m.ib); }
  freeScene(s) { if (!s) return; s.chunks.forEach(c => { this.freeMesh(c.o); this.freeMesh(c.c); }); s.inst.forEach(i => this.freeMesh(i)); s.water.forEach(w => this.freeMesh(w)); s.meshes.forEach(m => this.freeMesh(m)); s.chunks = []; s.inst = []; s.water = []; s.meshes = []; s.objs = []; s.skins = []; s.fx = []; s.hero = null; }
  newScene() { return { chunks: [], inst: [], water: [], meshes: [], objs: [], skins: [], fx: [], lights: [], env: null, hero: null, heroC: [1, .8, .4] }; }
  obj(scene, mesh, o) { const q = Object.assign({ mesh, m: M.ident(), tint: [1, 1, 1, 0], vis: true, shadow: true }, o || {}); scene.objs.push(q); return q; }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight, r = Math.min(window.devicePixelRatio || 1, this.maxDpr) * this.scale;
    const W = Math.max(2, Math.round(w * r)), H = Math.max(2, Math.round(h * r)); if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; } this.aspect = w / h;
  }
  setCamera(pos, target, fov, aspect) {
    const c = this.cam; c.pos = pos; c.target = target; c.fov = fov; M.look(c.view, pos, target); M.persp(c.proj, fov, aspect || this.aspect || 1.7, .12, 420); M.mul(c.vp, c.proj, c.view); M.inv(c.ivp, c.vp);
    const v = c.view, m = c.vp; c.right = [v[0], v[4], v[8]]; c.up = [v[1], v[5], v[9]];
    c.planes = []; for (let i = 0; i < 3; i++) for (const s of [1, -1]) c.planes.push([m[3] + s * m[i], m[7] + s * m[4 + i], m[11] + s * m[8 + i], m[15] + s * m[12 + i]]);
  }
  visible(lo, hi, planes) { for (const p of planes) { const x = p[0] > 0 ? hi[0] : lo[0], y = p[1] > 0 ? hi[1] : lo[1], z = p[2] > 0 ? hi[2] : lo[2]; if (p[0] * x + p[1] * y + p[2] * z + p[3] < 0) return false; } return true; }
  _draw(m, count, coarse) { const gl = this.gl, n = coarse ? m.coarse : m.n; if (!n) return; gl.bindVertexArray(m.vao); if (count) gl.drawElementsInstanced(gl.TRIANGLES, n, m.type, 0, count); else gl.drawElements(gl.TRIANGLES, n, m.type, 0); this.stats.draws++; this.stats.tris += n / 3 * (count || 1); }
  _frame(p, env) {
    const gl = this.gl, u = p.u, c = this.cam; gl.useProgram(p.id);
    if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, c.vp); if (u.uCam) gl.uniform3fv(u.uCam, c.pos); if (u.uTime) gl.uniform1f(u.uTime, this.time % 3600); if (u.uFocus) gl.uniform3fv(u.uFocus, this.focus);
    if (u.uSun) gl.uniform3fv(u.uSun, env.sun); if (u.uSunC) gl.uniform3fv(u.uSunC, env.sunC); if (u.uTop) gl.uniform3fv(u.uTop, env.top); if (u.uHor) gl.uniform3fv(u.uHor, env.hor); if (u.uGnd) gl.uniform3fv(u.uGnd, env.gnd); if (u.uFog) gl.uniform4fv(u.uFog, env.fog); if (u.uExp) gl.uniform1f(u.uExp, env.exp);
    if (u.uMS) gl.uniformMatrix4fv(u.uMS, false, this.mS); if (u.uMD) gl.uniformMatrix4fv(u.uMD, false, this.mD); if (u.uPL) { const k = this.pts ? 8 : 4; gl.uniform4fv(u.uPL, this.plp.subarray(0, k * 4)); gl.uniform3fv(u.uPC, this.plc.subarray(0, k * 3)); }
    if (u.uW) gl.uniformMatrix4fv(u.uW, false, this.ident); if (u.uTint) gl.uniform4f(u.uTint, 1, 1, 1, 0); return p;
  }
  _lightMat(out, env, c, half, size) {
    const s = env.sun, e = [c[0] + s[0] * 90, c[1] + s[1] * 90, c[2] + s[2] * 90], v = M.ident(), p = M.ident(); M.look(v, e, c); const tx = 2 * half / size; v[12] = Math.round(v[12] / tx) * tx; v[13] = Math.round(v[13] / tx) * tx; M.ortho(p, half, 1, 190); return M.mul(out, p, v);
  }
  _planes(m) { const r = []; for (let i = 0; i < 2; i++) for (const s of [1, -1]) r.push([m[3] + s * m[i], m[7] + s * m[4 + i], m[11] + s * m[8 + i], m[15] + s * m[12 + i]]); return r; }
  _depth(sh, mat, fn) {
    const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, sh.fbo); gl.viewport(0, 0, sh.size, sh.size); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3);
    const use = d => { const p = this.prog('depth', d); gl.useProgram(p.id); gl.uniformMatrix4fv(p.u.uVP, false, mat); if (p.u.uW) gl.uniformMatrix4fv(p.u.uW, false, this.ident); if (p.u.uTime) gl.uniform1f(p.u.uTime, 0); return p; }; fn(use); gl.disable(gl.POLYGON_OFFSET_FILL);
  }
  _shadows(scene, env) {
    const gl = this.gl, f = this.focus, k = env.sun.join(); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, null);
    const sc = this.shCenter;
    if (!sc || sc.scene !== scene || sc.k !== k || Math.hypot(f[0] - sc.x, f[2] - sc.z) > 9) {
      const fz = env.shadowAhead || 0; this.shCenter = { scene, k, x: f[0], z: f[2] }; this._lightMat(this.mS, env, [f[0], f[1], f[2] - fz], 34, 2048); const pl = this._planes(this.mS);
      this._depth(this.shS, this.mS, use => { gl.disable(gl.CULL_FACE); use(''); for (const c of scene.chunks) if (c.o && !c.far && this.visible(c.o.lo, c.o.hi, pl)) this._draw(c.o, 0, true); use('CUT'); for (const c of scene.chunks) if (c.c && this.visible(c.c.lo, c.c.hi, pl)) this._draw(c.c); });
    }
    this._lightMat(this.mD, env, f, env.dynHalf || 11, 1024); const R = (env.dynHalf || 11) + 4;
    this._depth(this.shD, this.mD, use => {
      gl.disable(gl.CULL_FACE); let p = use(''); for (const o of scene.objs) if (o.vis && o.shadow && Math.abs(o.m[12] - f[0]) < R && Math.abs(o.m[14] - f[2]) < R) { gl.uniformMatrix4fv(p.u.uW, false, o.m); this._draw(o.mesh); }
      p = use('SKIN'); for (const s of scene.skins) if (s.vis) { gl.uniformMatrix4fv(p.u.uW, false, s.m); gl.uniformMatrix4fv(p.u.uB, false, s.bones); this._draw(s.mesh); }
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.shS.tex); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.shD.tex);
  }
  render(scene, o) {
    const gl = this.gl, env = scene.env, c = this.cam, S = this.stats; S.draws = 0; S.tris = 0; if (gl.isContextLost()) return; o = o || {};
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    this.pts = !!env.pts; const L = scene.lights.filter(l => l.on !== 0).map(l => [l, Math.hypot(l.x - this.focus[0], l.y - this.focus[1], l.z - this.focus[2])]).sort((a, b) => a[1] - b[1]); this.plp.fill(0); this.plc.fill(0);
    for (let i = 0; i < 8; i++) { this.plp[i * 4 + 3] = .001; if (L[i] && L[i][1] < 30) { const l = L[i][0], k = (l.on === undefined ? 1 : l.on) * M.clamp((30 - L[i][1]) / 8, 0, 1) * (.93 + .07 * Math.sin(this.time * 7 + l.x * 3)); this.plp.set([l.x, l.y, l.z, l.r], i * 4); this.plc.set([l.c[0] * k, l.c[1] * k, l.c[2] * k], i * 3); } }
    this._shadows(scene, env);
    const vp = o.viewport || [0, 0, this.canvas.width, this.canvas.height]; gl.viewport(vp[0], vp[1], vp[2], vp[3]);
    if (o.clear) gl.clearColor(o.clear[0], o.clear[1], o.clear[2], 1); gl.clear(gl.DEPTH_BUFFER_BIT | (o.clear ? gl.COLOR_BUFFER_BIT : 0)); gl.enable(gl.CULL_FACE); gl.depthFunc(gl.LEQUAL);
    /* opaque world, front to back */
    const vis = scene.chunks.map(k => { const m = k.o || k.c; const cx = M.clamp(c.pos[0], m.lo[0], m.hi[0]) - c.pos[0], cz = M.clamp(c.pos[2], m.lo[2], m.hi[2]) - c.pos[2]; return { k, d: Math.hypot(cx, cz) }; }).sort((a, b) => a.d - b.d);
    let p = this._frame(this.prog('main', ''), env);
    for (const q of scene.objs) if (q.vis && this._objVis(q)) { gl.uniformMatrix4fv(p.u.uW, false, q.m); gl.uniform4fv(p.u.uTint, q.tint); if (q.flip) gl.frontFace(gl.CW); this._draw(q.mesh); if (q.flip) gl.frontFace(gl.CCW); }
    gl.uniformMatrix4fv(p.u.uW, false, this.ident); gl.uniform4f(p.u.uTint, 1, 1, 1, 0);
    const lodD = [16, 28, 42][this.quality]; for (const q of vis) if (q.k.o && this.visible(q.k.o.lo, q.k.o.hi, c.planes)) this._draw(q.k.o, 0, q.d > lodD);
    if (scene.hero && scene.hero.vis) { const s = scene.hero; p = this.prog('sil', 'SKIN'); gl.useProgram(p.id); gl.uniformMatrix4fv(p.u.uVP, false, c.vp); gl.uniformMatrix4fv(p.u.uW, false, s.m); gl.uniformMatrix4fv(p.u.uB, false, s.bones); gl.uniform4f(p.u.uTint, scene.heroC[0], scene.heroC[1], scene.heroC[2], 1); gl.depthFunc(gl.GREATER); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(0, -20000); this._draw(s.mesh); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); }
    /* characters + fur shells */
    const sk = scene.skins.filter(s => s.vis);
    if (sk.length) {
      p = this._frame(this.prog('main', 'SKIN'), env); for (const s of sk) { gl.uniformMatrix4fv(p.u.uW, false, s.m); gl.uniformMatrix4fv(p.u.uB, false, s.bones); gl.uniform4fv(p.u.uTint, s.tint); this._draw(s.mesh); }
      p = this._frame(this.prog('main', 'SKIN FUR'), env);
      for (const s of sk) { const d = Math.hypot(s.m[12] - c.pos[0], s.m[13] - c.pos[1], s.m[14] - c.pos[2]); if (d > 26) continue; const n = o.shells || Math.max(3, Math.round([6, 9, 14][this.quality] * M.clamp(1.35 - d * .05, .35, 1))); gl.uniformMatrix4fv(p.u.uW, false, s.m); gl.uniformMatrix4fv(p.u.uB, false, s.bones); gl.uniform4fv(p.u.uTint, s.tint); gl.uniform1f(p.u.uShells, n); gl.uniform1f(p.u.uFurL, s.fur); gl.uniform3fv(p.u.uSway, s.sway); this._draw(s.furMesh || s.mesh, n); }
    }
    gl.disable(gl.CULL_FACE);
    p = this._frame(this.prog('main', 'CUT'), env); for (const q of vis) if (q.k.c && this.visible(q.k.c.lo, q.k.c.hi, c.planes)) this._draw(q.k.c);
    p = this._frame(this.prog('main', 'GRASS'), env); const gd = [26, 38, 55][this.quality];
    for (const q of scene.inst) { const dx = M.clamp(c.pos[0], q.lo[0], q.hi[0]) - c.pos[0], dz = M.clamp(c.pos[2], q.lo[2], q.hi[2]) - c.pos[2], d = Math.hypot(dx, dz); if (d < gd && this.visible(q.lo, q.hi, c.planes)) this._draw(q, Math.ceil(q.count * [.55, .8, 1][this.quality] * (d > gd * .6 ? .6 : 1))); }
    /* sky fills what is left */
    if (!o.clear) { p = this._frame(this.prog('sky'), env); gl.uniformMatrix4fv(p.u.uIVP, false, c.ivp); gl.uniform1f(p.u.uCloud, env.cloud === undefined ? 1 : env.cloud); gl.uniform1f(p.u.uStar, env.stars || 0); gl.bindVertexArray(this.emptyVao); gl.drawArrays(gl.TRIANGLES, 0, 3); S.draws++; }
    /* transparent */
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    if (scene.water.length) { p = this._frame(this.prog('water'), env); for (const w of scene.water) if (this.visible(w.lo, w.hi, c.planes)) this._draw(w); }
    if (scene.fx.some(f => f.vis)) { p = this._frame(this.prog('xfx'), env); for (const f of scene.fx) if (f.vis) { gl.uniformMatrix4fv(p.u.uW, false, f.m); gl.uniform4fv(p.u.uTint, f.tint); gl.uniform1f(p.u.uKind, f.kind); if (f.kind < .5) gl.enable(gl.CULL_FACE); this._draw(f.mesh); gl.disable(gl.CULL_FACE); } }
    this._sprites(env); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
  }
  _objVis(o) { const m = o.m, s = Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]), Math.hypot(m[8], m[9], m[10])), h = o.mesh, r = s * Math.max(Math.hypot(h.lo[0], h.lo[1], h.lo[2]), Math.hypot(h.hi[0], h.hi[1], h.hi[2])); for (const p of this.cam.planes) if (p[0] * m[12] + p[1] * m[13] + p[2] * m[14] + p[3] < -r * Math.hypot(p[0], p[1], p[2])) return false; return true; }
  /* one-frame sprite. bias pulls the sprite toward the camera (for icons that must stay readable) */
  sprite(x, y, z, sx, sy, rot, r, g, b, a, add, spr, flat, bias) { (flat ? this.sprFlat : this.sprN).push(x, y, z, sx, sy, rot, spr, add, r, g, b, a, flat ? 1 : 0, bias || 0); }
  /* persistent particle */
  spawn(o) { if (this.parts.length > 700) this.parts.shift(); this.parts.push(Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, t: 0, life: 1, s0: .2, s1: 0, rot: 0, vr: 0, c: [1, 1, 1], a: 1, add: 0, spr: 0, flat: 0, sway: 0, flip: 0 }, o)); }
  updateParts(dt) {
    const P = this.parts; let w = 0; for (let i = 0; i < P.length; i++) { const p = P[i]; p.t += dt; if (p.t >= p.life || (p.minY !== undefined && p.y < p.minY)) continue; const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy = p.vy * k - p.g * dt; p.vz *= k; p.x += (p.vx + (p.sway ? Math.sin(p.t * 2.1 + p.rot) * p.sway : 0)) * dt; p.y += p.vy * dt; p.z += (p.vz + (p.sway ? Math.cos(p.t * 1.7 + p.rot) * p.sway : 0)) * dt; p.rot += p.vr * dt; P[w++] = p; } P.length = w;
  }
  _sprites(env) {
    for (const p of this.parts) { const k = p.t / p.life, s = M.lerp(p.s0, p.s1, p.ease ? 1 - (1 - k) * (1 - k) : k), a = p.a * Math.min(1, k * 8) * Math.min(1, (1 - k) * (p.fade || 2.5)); this.sprite(p.x, p.y, p.z, p.flip ? s * Math.abs(Math.cos(p.t * p.flip)) : s, s * (p.asp || 1), p.rot, p.c[0], p.c[1], p.c[2], a, p.add, p.spr, p.flat); }
    const A = this.sprFlat, B = this.sprN, n = Math.min(this.sprMax, (A.length + B.length) / 14); if (n) {
      const all = A.concat(B); this.sprData.set(all.length > this.sprData.length ? all.slice(0, this.sprData.length) : all); const gl = this.gl, p = this._frame(this.prog('bill'), env); gl.uniform3fv(p.u.uR, this.cam.right); gl.uniform3fv(p.u.uU, this.cam.up);
      gl.bindVertexArray(this.sprVao); gl.bindBuffer(gl.ARRAY_BUFFER, this.sprBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.sprData.subarray(0, n * 14)); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n); this.stats.draws++;
    }
    A.length = 0; B.length = 0;
  }
  /* environment helper: accepts sRGB colours, returns linear uniforms */
  env(d) {
    const s = (c, k) => lin(c).map(v => v * k);
    return { sun: M.norm(d.sun), sunC: s(d.sunColor, d.sunPower), top: s(d.skyTop, d.skyPower || 1), hor: s(d.skyHorizon, d.skyPower || 1), gnd: s(d.ground, d.groundPower || .6), fog: [d.fogDensity, d.fogStart, d.fogBase || 0, d.fogMax || .8], exp: d.exposure || 1, cloud: d.clouds === undefined ? 1 : d.clouds, shadowAhead: d.shadowAhead || 0, dynHalf: d.dynHalf, pts: !!d.points, stars: d.stars || 0 };
  }
}
/* BVS vertex ids 0..5 -> two triangles */
FB.M = M; FB.Geo = Geo; FB.TEX = TEX; FB.SPR = SPR; FB.Engine = Engine; FB.rng = rng; FB.noise3 = noise3; FB.rgb = rgb; FB.mixc = mixc; FB.lin = lin;
})();
