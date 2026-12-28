/* engine.js - namespace, math, seeded RNG, object pools, spatial hash. No DOM: also runs in Node for simulation tests. */
(function (G) {
  'use strict';
  const FB = (G.FB = G.FB || {});
  FB.VERSION = '1.1.0-stage2';
  const TAU = (FB.TAU = Math.PI * 2);
  FB.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  FB.lerp = (a, b, t) => a + (b - a) * t;
  FB.damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  FB.rand = (a, b) => a + Math.random() * (b - a);
  FB.pick = (arr) => arr[(Math.random() * arr.length) | 0];
  FB.angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  /** Seedable RNG (mulberry32): simulation runs are reproducible. */
  FB.makeRng = (seed) => {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  FB.ease = {
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    outQuint: (t) => 1 - Math.pow(1 - t, 5),
    inCubic: (t) => t * t * t,
    inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    outBack: (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
    outElastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (TAU / 3)) + 1),
  };
  const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  FB.rgba = (c, a) => { const h = hex(c); return `rgba(${h[0]},${h[1]},${h[2]},${a})`; };
  FB.mix = (c1, c2, t) => { const a = hex(c1), b = hex(c2), v = a.map((x, i) => Math.round(x + (b[i] - x) * t)); return '#' + ((1 << 24) | (v[0] << 16) | (v[1] << 8) | v[2]).toString(16).slice(1); };
  FB.fmtTime = (s) => { s = Math.max(0, Math.floor(s)); return ((s / 60) | 0) + ':' + String(s % 60).padStart(2, '0'); };

  /** Array-backed object pool. Live objects are items[0..n-1]; dead ones are swapped past the end and reused. */
  FB.Pool = class Pool {
    constructor(make, max) { this.make = make; this.items = []; this.n = 0; this.max = max; }
    add() {
      if (this.n >= this.max) return null;
      if (this.n === this.items.length) this.items.push(this.make());
      const o = this.items[this.n++]; o.dead = false; return o;
    }
    /** Remove everything flagged dead (order is not preserved). */
    sweep() { const a = this.items; for (let i = this.n - 1; i >= 0; i--) if (a[i].dead) { const last = --this.n, t = a[i]; a[i] = a[last]; a[last] = t; } }
    clear() { this.n = 0; }
  };

  /** Uniform grid rebuilt every step; stores indices in linked lists, so no per-frame allocation. */
  FB.Hash = class Hash {
    constructor(w, h, cell, pad) { this.c = cell; this.pad = pad; this.cols = Math.ceil((w + pad * 2) / cell) + 1; this.rows = Math.ceil((h + pad * 2) / cell) + 1; this.head = new Int32Array(this.cols * this.rows).fill(-1); this.next = new Int32Array(1024); this.out = []; }
    ix(x) { return FB.clamp(((x + this.pad) / this.c) | 0, 0, this.cols - 1); }
    iy(y) { return FB.clamp(((y + this.pad) / this.c) | 0, 0, this.rows - 1); }
    build(pool) {
      this.head.fill(-1); this.pool = pool; if (pool.n > this.next.length) this.next = new Int32Array(pool.n * 2);
      for (let i = 0; i < pool.n; i++) { const e = pool.items[i], k = this.iy(e.y) * this.cols + this.ix(e.x); this.next[i] = this.head[k]; this.head[k] = i; }
    }
    /** All pooled objects whose circle (radius <= 90) may touch the query circle. The returned array is reused by the next query. */
    query(x, y, r) {
      const o = this.out; o.length = 0; const m = r + 90, x0 = this.ix(x - m), x1 = this.ix(x + m), y0 = this.iy(y - m), y1 = this.iy(y + m), it = this.pool.items;
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) for (let k = this.head[j * this.cols + i]; k >= 0; k = this.next[k]) { const e = it[k]; if (e.dead) continue; const dx = e.x - x, dy = e.y - y, R = r + e.r; if (dx * dx + dy * dy <= R * R) o.push(e); }
      return o;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
