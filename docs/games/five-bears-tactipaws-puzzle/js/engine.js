/* Five Bears Tacti-Paws - WebGL 2 diorama renderer.
 * World space: tile (x, y) is centred on world (x, 0, y); its top is the plane Y = 0.
 * Frame: engine.begin(); engine.draw(mesh, bones, opts); engine.spr(...); engine.end(dt). */
(function (root) {
  'use strict';

  /* ================= math ================= */
  var M = {
    id: function () { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
    mul: function (a, b) {
      var o = new Float32Array(16);
      for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
      return o;
    },
    T: function (x, y, z) { var m = M.id(); m[12] = x; m[13] = y; m[14] = z; return m; },
    S: function (x, y, z) { var m = M.id(); m[0] = x; m[5] = y === undefined ? x : y; m[10] = z === undefined ? x : z; return m; },
    RX: function (a) { var m = M.id(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; },
    RY: function (a) { var m = M.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; },
    RZ: function (a) { var m = M.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; },
    chain: function () { var m = arguments[0]; for (var i = 1; i < arguments.length; i++) m = M.mul(m, arguments[i]); return m; },
    persp: function (fov, asp, n, f) {
      var t = 1 / Math.tan(fov / 2), m = new Float32Array(16);
      m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f);
      return m;
    },
    ortho: function (l, r, b, t, n, f) {
      var m = M.id();
      m[0] = 2 / (r - l); m[5] = 2 / (t - b); m[10] = -2 / (f - n);
      m[12] = -(r + l) / (r - l); m[13] = -(t + b) / (t - b); m[14] = -(f + n) / (f - n);
      return m;
    },
    look: function (e, c, up) {
      var z = norm(sub(e, c)), x = norm(cross(up, z)), y = cross(z, x);
      return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]);
    }
  };
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
  function rng(seed) {
    var s = seed >>> 0 || 1;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function hex(h) {
    if (typeof h !== 'string') return h;
    var n = parseInt(h.slice(1), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  function mix3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  /* ================= geometry builder ================= */
  var STRIDE = 16;
  // Vertex: pos3 nrm3 uv2 rgb3 emissive1 layer1 bone1 fur1 gloss1
  function Builder() {
    this.v = []; this.i = []; this.n = 0; this.m = M.id(); this.nm = null; this.st = [];
    this.C = [1, 1, 1]; this.L = 0; this.B = 0; this.F = 0; this.G = 0.12; this.E = 0; this.lod = 1;
  }
  var BP = Builder.prototype;
  BP.push = function () { this.st.push(this.m); return this; };
  BP.pop = function () { this.m = this.st.pop(); this.nm = null; return this; };
  BP.x = function (mat) { this.m = M.mul(this.m, mat); this.nm = null; return this; };
  BP.at = function (x, y, z) { return this.x(M.T(x, y, z)); };
  BP.rx = function (a) { return this.x(M.RX(a)); };
  BP.ry = function (a) { return this.x(M.RY(a)); };
  BP.rz = function (a) { return this.x(M.RZ(a)); };
  BP.sc = function (x, y, z) { return this.x(M.S(x, y, z)); };
  // Material: colour, texture layer, gloss, emissive.
  BP.mat = function (c, layer, gloss, em) {
    this.C = hex(c); this.L = layer || 0; this.G = gloss === undefined ? 0.12 : gloss; this.E = em || 0; return this;
  };
  BP.vert = function (x, y, z, nx, ny, nz, u, v, c, fur, layer) {
    var m = this.m, k = this.nm;
    if (!k) {
      k = this.nm = [m[5] * m[10] - m[6] * m[9], m[6] * m[8] - m[4] * m[10], m[4] * m[9] - m[5] * m[8],
        m[9] * m[2] - m[10] * m[1], m[10] * m[0] - m[8] * m[2], m[8] * m[1] - m[9] * m[0],
        m[1] * m[6] - m[2] * m[5], m[2] * m[4] - m[0] * m[6], m[0] * m[5] - m[1] * m[4]];
    }
    var a = k[0] * nx + k[3] * ny + k[6] * nz, b = k[1] * nx + k[4] * ny + k[7] * nz, d = k[2] * nx + k[5] * ny + k[8] * nz;
    var l = Math.sqrt(a * a + b * b + d * d) || 1;
    c = c || this.C;
    this.v.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14],
      a / l, b / l, d / l, u, v, c[0], c[1], c[2], this.E, layer === undefined ? this.L : layer, this.B,
      fur === undefined ? this.F : fur, this.G);
    return this.n++;
  };
  BP.tri = function (a, b, c) {
    // Winding is fixed from the vertex normals, so primitives need not care.
    var v = this.v, A = a * STRIDE, B = b * STRIDE, C = c * STRIDE;
    var ux = v[B] - v[A], uy = v[B + 1] - v[A + 1], uz = v[B + 2] - v[A + 2];
    var wx = v[C] - v[A], wy = v[C + 1] - v[A + 1], wz = v[C + 2] - v[A + 2];
    var d = (uy * wz - uz * wy) * (v[A + 3] + v[B + 3] + v[C + 3]) + (uz * wx - ux * wz) * (v[A + 4] + v[B + 4] + v[C + 4]) + (ux * wy - uy * wx) * (v[A + 5] + v[B + 5] + v[C + 5]);
    if (d < 0) this.i.push(a, c, b); else this.i.push(a, b, c);
  };
  // Bevelled box centred at the origin. o: {seg, top, side, topC, us (world uv scale), noBottom}
  BP.box = function (w, h, d, r, o) {
    o = o || {};
    var H = [w / 2, h / 2, d / 2], off = o.seg === 2 ? [1, 0.414, 0] : [1, 0], self = this;
    r = Math.min(r || 0.001, H[0], H[1], H[2]);
    function ticks(e) { var t = []; off.forEach(function (k) { t.push(-e + r - r * k); }); off.slice().reverse().forEach(function (k) { t.push(e - r + r * k); }); return t; }
    [[0, 2, 1, 1], [0, 2, 1, -1], [1, 0, 2, 1], [1, 0, 2, -1], [2, 0, 1, 1], [2, 0, 1, -1]].forEach(function (f) {
      if (f[0] === 1 && f[3] < 0 && !o.keepBottom) return;
      var a = f[0], ua = f[1], va = f[2], isTop = a === 1, tu = ticks(H[ua]), tv = ticks(H[va]), base = self.n;
      var layer = isTop ? (o.top === undefined ? self.L : o.top) : (o.side === undefined ? self.L : o.side);
      var col = isTop && o.topC ? hex(o.topC) : self.C;
      for (var j = 0; j < tv.length; j++) for (var i = 0; i < tu.length; i++) {
        var p = [0, 0, 0], q = [0, 0, 0], n = [0, 0, 0];
        p[a] = H[a] * f[3]; p[ua] = tu[i]; p[va] = tv[j];
        for (var k = 0; k < 3; k++) { q[k] = clamp(p[k], -H[k] + r, H[k] - r); n[k] = p[k] - q[k]; }
        n = norm(n);
        var u = o.us ? p[ua] * o.us : (p[ua] + H[ua]) / (2 * H[ua]);
        var v = o.us ? p[va] * o.us : (p[va] + H[va]) / (2 * H[va]);
        if (!isTop) v = 1 - v;
        self.vert(q[0] + n[0] * r, q[1] + n[1] * r, q[2] + n[2] * r, n[0], n[1], n[2], u, v, col, undefined, layer);
      }
      var W = tu.length;
      for (j = 0; j < tv.length - 1; j++) for (i = 0; i < W - 1; i++) {
        var s = base + j * W + i;
        self.tri(s, s + 1, s + W + 1); self.tri(s, s + W + 1, s + W);
      }
    });
    return this;
  };
  // Ellipsoid. paint(p) may return {c, f}: colour and fur override; p is the unit-sphere position.
  BP.ball = function (rx, ry, rz, su, sv, paint) {
    su = su || 16; sv = sv || Math.max(6, su >> 1);
    if (this.lod < 1) { su = Math.max(6, Math.round(su * this.lod)); sv = Math.max(4, Math.round(sv * this.lod)); }
    if (ry === undefined) ry = rz = rx;
    var b = this.n;
    for (var j = 0; j <= sv; j++) for (var i = 0; i <= su; i++) {
      var t = j / sv * Math.PI, f = i / su * Math.PI * 2, s = Math.sin(t);
      var p = [s * Math.sin(f), Math.cos(t), s * Math.cos(f)], q = paint && paint(p);
      this.vert(p[0] * rx, p[1] * ry, p[2] * rz, p[0] / rx, p[1] / ry, p[2] / rz, i / su, j / sv, q && q.c, q && q.f);
    }
    for (j = 0; j < sv; j++) for (i = 0; i < su; i++) {
      var k = b + j * (su + 1) + i;
      if (j) this.tri(k, k + 1, k + su + 2);
      if (j < sv - 1) this.tri(k, k + su + 2, k + su + 1);
    }
    return this;
  };
  // Surface of revolution round Y. pts: [[radius, y], ...] bottom to top. sz squashes depth.
  BP.lathe = function (pts, seg, o) {
    o = o || {}; if (this.lod < 1) seg = Math.max(6, Math.round(seg * this.lod));
    var b = this.n, sz = o.sz || 1, n = pts.length, flat = o.flat;
    var rows = [];
    for (var j = 0; j < n; j++) {
      var a = pts[Math.max(0, j - 1)], c = pts[Math.min(n - 1, j + 1)];
      if (flat) {
        if (j < n - 1) { rows.push([pts[j], pts[j], pts[j + 1]]); rows.push([pts[j + 1], pts[j], pts[j + 1]]); }
      } else rows.push([pts[j], a, c]);
    }
    for (j = 0; j < rows.length; j++) {
      var dr = rows[j][2][0] - rows[j][1][0], dy = rows[j][2][1] - rows[j][1][1], r = rows[j][0][0], y = rows[j][0][1];
      for (var i = 0; i <= seg; i++) {
        var f = i / seg * Math.PI * 2, s = Math.sin(f), k = Math.cos(f), p = [s * r, y, k * r * sz], q = o.paint && o.paint(p);
        this.vert(p[0], p[1], p[2], s * dy, -dr, k * dy / sz, i / seg * (o.ur || 1), (rows.length - 1 - j) / (rows.length - 1), q && q.c, q && q.f);
      }
    }
    for (j = 0; j < rows.length - 1; j += flat ? 2 : 1) for (i = 0; i < seg; i++) {
      var g = b + j * (seg + 1) + i;
      if (rows[j][0][0] > 1e-5) this.tri(g, g + 1, g + seg + 2);
      if (rows[j + 1][0][0] > 1e-5) this.tri(g, g + seg + 2, g + seg + 1);
    }
    return this;
  };
  BP.cyl = function (r0, r1, h, seg) {
    var c = Math.min(r0, r1 || r0, h) * 0.18;
    return this.lathe([[0, 0], [r0 - c, 0], [r0, c], [r1, h - c], [Math.max(0, r1 - c), h], [0, h]], seg || 14, { flat: true });
  };
  BP.cone = function (r, h, seg) { return this.lathe([[r, 0], [r * 0.94, h * 0.06], [0, h]], seg || 12, { flat: true }); };
  // Capsule from a to b with end radii.
  BP.limb = function (a, b, r0, r1, seg, paint) {
    var d = sub(b, a), l = Math.sqrt(dot(d, d)), n = norm(d), pts = [], k;
    var cap = (seg || 14) > 10 && this.lod === 1 ? 4 : 2;
    for (k = 0; k <= cap; k++) { var t = k / cap * Math.PI / 2; pts.push([Math.sin(t) * r0, -Math.cos(t) * r0]); }
    for (k = 0; k <= cap; k++) { t = k / cap * Math.PI / 2; pts.push([Math.cos(t) * r1, l + Math.sin(t) * r1]); }
    this.push().at(a[0], a[1], a[2]).ry(Math.atan2(n[0], n[2])).rx(Math.acos(clamp(n[1], -1, 1)));
    this.lathe(pts, seg || 14, { paint: paint });
    return this.pop();
  };
  BP.tube = function (pts, r, seg) { for (var i = 0; i < pts.length - 1; i++) this.limb(pts[i], pts[i + 1], r, r, seg || 6); return this; };
  // Rounded convex slab. poly: [[x, z], ...] counter-clockwise from above; rings: [[inset, y], ...] top to bottom.
  BP.slab = function (poly, rad, rings, us, topC, topL) {
    var pts = [], n = poly.length, i, j, k, self = this;
    for (i = 0; i < n; i++) {
      var p = poly[i], a = poly[(i + n - 1) % n], c = poly[(i + 1) % n], da = Math.hypot(a[0] - p[0], a[1] - p[1]), dc = Math.hypot(c[0] - p[0], c[1] - p[1]), ra = Math.min(rad, da * 0.45), rc = Math.min(rad, dc * 0.45);
      var s = [p[0] + (a[0] - p[0]) / da * ra, p[1] + (a[1] - p[1]) / da * ra], e = [p[0] + (c[0] - p[0]) / dc * rc, p[1] + (c[1] - p[1]) / dc * rc];
      for (k = 0; k <= 4; k++) { var t = k / 4, u = 1 - t; pts.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]); }
    }
    n = pts.length; var len = 0, L = [0], N = pts.map(function (p, i) { var a = pts[(i + n - 1) % n], c = pts[(i + 1) % n], dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz); return [-dz / l, dx / l]; });
    var mx = 0, mz = 0; pts.forEach(function (p) { mx += p[0] / n; mz += p[1] / n; }); if (N[0][0] * (pts[0][0] - mx) + N[0][1] * (pts[0][1] - mz) < 0) N = N.map(function (q) { return [-q[0], -q[1]]; });
    for (i = 0; i < n; i++) { len += Math.hypot(pts[(i + 1) % n][0] - pts[i][0], pts[(i + 1) % n][1] - pts[i][1]); L.push(len); }
    var b = this.n;
    rings.forEach(function (r, j) {
      var a = rings[Math.max(0, j - 1)], c = rings[Math.min(rings.length - 1, j + 1)], ny = a[0] - c[0], nh = a[1] - c[1]; if (j === 0) { ny = 1; nh = 0.35; }
      for (i = 0; i <= n; i++) { var p = pts[i % n], q = N[i % n]; self.vert(p[0] - q[0] * r[0], r[1], p[1] - q[1] * r[0], q[0] * nh, ny, q[1] * nh, L[i] * us, -r[1] * us); }
    });
    for (j = 0; j < rings.length - 1; j++) for (i = 0; i < n; i++) { k = b + j * (n + 1) + i; this.tri(k, k + 1, k + n + 2); this.tri(k, k + n + 2, k + n + 1); }
    var m = this.n, r0 = rings[0], tc = hex(topC); this.vert(mx, r0[1], mz, 0, 1, 0, mx * us, mz * us, tc, undefined, topL);
    for (i = 0; i <= n; i++) { p = pts[i % n]; var q = N[i % n], x = p[0] - q[0] * r0[0], z = p[1] - q[1] * r0[0]; this.vert(x, r0[1], z, 0, 1, 0, x * us, z * us, tc, undefined, topL); }
    for (i = 0; i < n; i++) this.tri(m, m + 1 + i, m + 2 + i);
    return this;
  };
  // Horizontal textured square, texture "up" facing -Z.
  BP.quad = function (s, layer) {
    var b = this.n, h = s / 2;
    this.vert(-h, 0, -h, 0, 1, 0, 0, 0, null, 0, layer); this.vert(h, 0, -h, 0, 1, 0, 1, 0, null, 0, layer);
    this.vert(h, 0, h, 0, 1, 0, 1, 1, null, 0, layer); this.vert(-h, 0, h, 0, 1, 0, 0, 1, null, 0, layer);
    this.tri(b, b + 1, b + 2); this.tri(b, b + 2, b + 3); return this;
  };

  /* ================= textures ================= */
  var LAYER = { TATAMI: 1, PLANK: 2, STONE: 3, CRATE: 4, SHOJI: 5, GRASS: 6, SNOW: 7, ICE: 8, PAPER: 9, SLATE: 10, FACE: 16, SYM: 21, EYE: 26 };
  var LAYERS = 36, TS = 256, NB = 18;
  var GATE_COL = ['#000000', '#e2503f', '#1fa99a', '#8a62d6', '#f0a329', '#3d86dd'];
  var BEAR_ORDER = ['pop', 'dot', 'mochi', 'ink', 'bao'];

  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
  function speckle(g, r, n, a, s) {
    for (var i = 0; i < n; i++) {
      g.fillStyle = (r() < 0.5 ? 'rgba(0,0,0,' : 'rgba(255,255,255,') + (a * r()).toFixed(3) + ')';
      g.fillRect(r() * TS, r() * TS, 1 + r() * s, 1 + r() * s);
    }
  }
  function grain(g, r, x, y, w, h, n, col) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = col;
    for (var i = 0; i < n; i++) {
      var yy = y + r() * h, a = r() * 6, k = r() * 6;
      g.lineWidth = 0.6 + r() * 1.6; g.globalAlpha = 0.12 + r() * 0.3;
      g.beginPath();
      for (var s = 0; s <= 8; s++) { var px = x + w * s / 8, py = yy + Math.sin(s * 0.7 + k) * a * 0.6; if (s) g.lineTo(px, py); else g.moveTo(px, py); }
      g.stroke();
    }
    g.restore(); g.globalAlpha = 1;
  }
  function drawSymbol(g, id, c, r) {
    g.beginPath();
    if (id === 1) { g.moveTo(c, c - r); g.lineTo(c + r * 0.95, c + r * 0.7); g.lineTo(c - r * 0.95, c + r * 0.7); g.closePath(); }
    else if (id === 2) g.rect(c - r * 0.75, c - r * 0.75, r * 1.5, r * 1.5);
    else if (id === 3) g.arc(c, c, r * 0.85, 0, 7);
    else if (id === 4) { g.moveTo(c, c - r); g.lineTo(c + r * 0.8, c); g.lineTo(c, c + r); g.lineTo(c - r * 0.8, c); g.closePath(); }
    else { g.moveTo(c, c + r * 0.85); g.bezierCurveTo(c - r * 1.7, c - r * 0.3, c - r * 0.7, c - r * 1.3, c, c - r * 0.4); g.bezierCurveTo(c + r * 0.7, c - r * 1.3, c + r * 1.7, c - r * 0.3, c, c + r * 0.85); }
    g.lineJoin = 'round'; g.stroke(); g.fill();
  }
  function snowflake(g, c, r, lw) {
    g.lineCap = 'round'; g.lineWidth = lw;
    for (var k = 0; k < 6; k++) {
      g.save(); g.translate(c, c); g.rotate(k * Math.PI / 3); g.beginPath();
      g.moveTo(0, 0); g.lineTo(0, -r); g.moveTo(-r * 0.24, -r * 0.86); g.lineTo(0, -r * 0.62); g.lineTo(r * 0.24, -r * 0.86);
      g.moveTo(-r * 0.2, -r * 0.54); g.lineTo(0, -r * 0.34); g.lineTo(r * 0.2, -r * 0.54); g.stroke(); g.restore();
    }
  }
  function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  function paintLayer(k) {
    var c = canvas(TS), g = c.getContext('2d'), r = rng(k * 977 + 5), i, j;
    function fill(col) { g.fillStyle = col; g.fillRect(0, 0, TS, TS); }
    if (k === LAYER.TATAMI) {
      fill('#f3e4ba');
      for (j = 0; j < TS; j += 4) {
        for (i = 0; i < TS; i += 8) {
          g.fillStyle = 'rgba(' + (120 + r() * 60 | 0) + ',' + (110 + r() * 40 | 0) + ',40,' + (0.10 + r() * 0.16).toFixed(3) + ')';
          g.fillRect(i + (j / 4 % 2 ? 4 : 0), j, 7, 3);
        }
        g.fillStyle = 'rgba(110,84,20,.16)'; g.fillRect(0, j + 3, TS, 1);
      }
      [0, TS - 24].forEach(function (y) {
        g.fillStyle = '#4f7358'; g.fillRect(0, y, TS, 24);
        g.fillStyle = '#c9b36a'; g.fillRect(0, y ? y : 22, TS, 2);
        g.fillStyle = 'rgba(235,225,170,.5)';
        for (i = 12; i < TS; i += 24) { g.beginPath(); g.arc(i, y + 12, 3.4, 0, 7); g.fill(); }
      });
    } else if (k === LAYER.PLANK) {
      fill('#f4e8d6');
      for (j = 0; j < 4; j++) {
        g.fillStyle = 'rgba(' + (110 + r() * 50 | 0) + ',70,30,' + (0.04 + r() * 0.12).toFixed(3) + ')'; g.fillRect(0, j * 64, TS, 64);
        grain(g, r, 0, j * 64, TS, 64, 26, '#7a4a20');
        g.fillStyle = 'rgba(50,24,6,.55)'; g.fillRect(0, j * 64, TS, 2.5);
        g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, j * 64 + 3, TS, 2);
      }
    } else if (k === LAYER.STONE || k === LAYER.SLATE) {
      fill('#ece9e2'); speckle(g, r, 2600, 0.16, 3);
      for (i = 0; i < 26; i++) {
        var x = r() * TS, y = r() * TS, R = 12 + r() * 40, q = g.createRadialGradient(x, y, 0, x, y, R), dk = r() < 0.5;
        q.addColorStop(0, dk ? 'rgba(60,60,60,.16)' : 'rgba(255,255,255,.28)'); q.addColorStop(1, 'rgba(128,128,128,0)');
        g.fillStyle = q; g.fillRect(0, 0, TS, TS);
      }
      g.strokeStyle = 'rgba(40,40,45,.28)'; g.lineWidth = 1.6;
      for (i = 0; i < 3; i++) { x = r() * TS; y = r() * TS; g.beginPath(); g.moveTo(x, y); for (j = 0; j < 5; j++) { x += (r() - 0.5) * 60; y += (r() - 0.3) * 40; g.lineTo(x, y); } g.stroke(); }
      if (k === LAYER.SLATE) {
        g.strokeStyle = 'rgba(60,70,120,.5)'; g.lineWidth = 5; rrect(g, 24, 24, TS - 48, TS - 48, 26); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; rrect(g, 28, 28, TS - 56, TS - 56, 24); g.stroke();
      }
    } else if (k === LAYER.CRATE) {
      fill('#ffe2b0');
      for (j = 0; j < 4; j++) { grain(g, r, 0, j * 64, TS, 64, 16, '#8a5520'); g.fillStyle = 'rgba(70,36,8,.6)'; g.fillRect(0, j * 64 - 2, TS, 4); }
      var beam = function (x0, y0, x1, y1, w) {
        g.lineCap = 'butt'; g.strokeStyle = 'rgba(60,28,4,.55)'; g.lineWidth = w + 10; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        g.strokeStyle = '#ffd596'; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0 - w / 2 + 5); g.lineTo(x1, y1 - w / 2 + 5); g.stroke();
      };
      beam(20, 20, 236, 236, 34); beam(236, 20, 20, 236, 34);
      g.strokeStyle = 'rgba(60,28,4,.6)'; g.lineWidth = 44; g.strokeRect(14, 14, TS - 28, TS - 28);
      g.strokeStyle = '#ffcf8a'; g.lineWidth = 34; g.strokeRect(14, 14, TS - 28, TS - 28);
      g.fillStyle = '#6b4a2a'; [16, 240].forEach(function (a) { [16, 240].forEach(function (b) { g.beginPath(); g.arc(a, b, 6, 0, 7); g.fill(); }); });
    } else if (k === LAYER.SHOJI) {
      fill('#fffaf0'); speckle(g, r, 900, 0.05, 4);
      g.fillStyle = '#c1905a';
      [0, 0.333, 0.667].forEach(function (t) { g.fillRect(t * TS - 3, 0, 6, TS); }); g.fillRect(TS - 3, 0, 6, TS);
      [0.24, 0.48, 0.72].forEach(function (t) { g.fillRect(0, t * TS - 3, TS, 6); });
      g.fillStyle = '#a8763f'; g.fillRect(0, 214, TS, 42); grain(g, r, 0, 214, TS, 42, 14, '#5d3512');
      g.fillStyle = '#7d5227'; g.fillRect(0, 210, TS, 5);
    } else if (k === LAYER.GRASS) {
      fill('#e9f0d4');
      for (i = 0; i < 2400; i++) {
        x = r() * TS; y = r() * TS; g.strokeStyle = r() < 0.5 ? 'rgba(40,80,20,.22)' : 'rgba(255,255,220,.3)'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 4 - r() * 7); g.stroke();
      }
    } else if (k === LAYER.SNOW) {
      fill('#fbfdff');
      for (i = 0; i < 40; i++) { x = r() * TS; y = r() * TS; R = 14 + r() * 40; q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, r() < 0.5 ? 'rgba(160,190,225,.22)' : 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, TS, TS); }
      speckle(g, r, 500, 0.1, 2);
    } else if (k === LAYER.ICE) {
      q = g.createLinearGradient(0, 0, TS, TS); q.addColorStop(0, '#f4fdff'); q.addColorStop(0.5, '#a9e0fa'); q.addColorStop(1, '#d9f6ff');
      g.fillStyle = q; g.fillRect(0, 0, TS, TS);
      g.fillStyle = 'rgba(255,255,255,.55)';
      [[20, 34], [74, 14], [190, 26]].forEach(function (s) { g.beginPath(); g.moveTo(s[0], 0); g.lineTo(s[0] + s[1], 0); g.lineTo(s[0] + s[1] - 130, TS); g.lineTo(s[0] - 130, TS); g.fill(); });
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2;
      for (i = 0; i < 5; i++) { x = r() * TS; y = r() * TS; g.beginPath(); g.moveTo(x, y); for (j = 0; j < 4; j++) { x += (r() - 0.5) * 80; y += (r() - 0.5) * 80; g.lineTo(x, y); } g.stroke(); }
      g.save(); g.translate(128, 128); g.rotate(-Math.PI / 4); g.translate(-128, -128);
      g.strokeStyle = 'rgba(40,120,190,.55)'; snowflake(g, 128, 66, 17); g.strokeStyle = '#ffffff'; snowflake(g, 128, 66, 9); g.restore();
    } else if (k === LAYER.PAPER) {
      fill('#fff6e6'); speckle(g, r, 1200, 0.06, 5);
      for (j = 0; j < TS; j += 32) { g.fillStyle = 'rgba(110,40,10,.4)'; g.fillRect(0, j, TS, 4); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, j + 4, TS, 4); }
    } else if (k >= LAYER.FACE && k < LAYER.FACE + 5) {
      if (root.TactiBears) root.TactiBears.drawFace(g, BEAR_ORDER[k - LAYER.FACE], 128, 134, 98);
    } else if (k >= LAYER.EYE) {
      fill('#2a1510'); if (root.TactiBears) root.TactiBears.paintEye(g, BEAR_ORDER[(k - LAYER.EYE) >> 1], 128, 128, 128, 128, (k - LAYER.EYE) % 2 ? -1 : 1);
    } else if (k >= LAYER.SYM) {
      g.strokeStyle = 'rgba(60,30,10,.45)'; g.fillStyle = '#fffdf4'; g.lineWidth = 16; drawSymbol(g, k - LAYER.SYM + 1, 128, 78);
    } else fill('#ffffff');
    return c;
  }

  // Sprite atlas cells (8 x 4). PIN + n is the marker of bear n.
  var SPR = { GLOW: 0, PETAL: 1, SPARK: 2, SNOW: 3, RING: 4, TILE: 5, CHEV: 6, CHECK: 7, CONF: 8, BLOB: 9, BUBBLE: 11, DOT: 12, STAR: 13, MAPLE: 10, LEAF: 14, CROSS: 15, HEART: 21, NOTE: 22, PIN: 16, FACE: 24 };
  function paintAtlas() {
    var c = canvas(2048, 1024), g = c.getContext('2d'), Z = 256;
    function cell(k, fn) { g.save(); g.translate(k % 8 * Z, (k >> 3) * Z); g.beginPath(); g.rect(0, 0, Z, Z); g.clip(); fn(); g.restore(); }
    function radial(stops) { var q = g.createRadialGradient(128, 128, 0, 128, 128, 124); stops.forEach(function (s) { q.addColorStop(s[0], 'rgba(255,255,255,' + s[1] + ')'); }); g.fillStyle = q; g.fillRect(0, 0, Z, Z); }
    cell(0, function () { radial([[0, 1], [0.15, 0.72], [0.4, 0.26], [0.7, 0.06], [1, 0]]); });
    cell(1, function () { var q = g.createLinearGradient(0, 30, 0, 226); q.addColorStop(0, '#fff'); q.addColorStop(1, '#ffd0de'); g.fillStyle = q; g.beginPath(); g.moveTo(128, 226); g.bezierCurveTo(40, 160, 50, 50, 104, 34); g.lineTo(128, 62); g.lineTo(152, 34); g.bezierCurveTo(206, 50, 216, 160, 128, 226); g.fill(); });
    cell(2, function () { radial([[0, 0.6], [0.2, 0.18], [0.5, 0.03], [1, 0]]); g.fillStyle = '#fff'; g.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, R = i % 2 ? 17 : 118; g.lineTo(128 + Math.sin(a) * R, 128 + Math.cos(a) * R); } g.fill(); });
    cell(3, function () { radial([[0, 1], [0.35, 0.85], [0.7, 0.2], [1, 0]]); });
    cell(4, function () { var q = g.createRadialGradient(128, 128, 60, 128, 128, 126); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(255,255,255,.28)'); q.addColorStop(0.62, 'rgba(255,255,255,1)'); q.addColorStop(0.75, 'rgba(255,255,255,1)'); q.addColorStop(0.83, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, Z, Z); });
    cell(5, function () { rrect(g, 22, 22, 212, 212, 40); g.fillStyle = 'rgba(255,255,255,.34)'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 12; g.stroke(); });
    cell(6, function () { g.strokeStyle = '#fff'; g.lineWidth = 40; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(54, 164); g.lineTo(128, 88); g.lineTo(202, 164); g.stroke(); });
    cell(7, function () { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill(); g.fillStyle = '#35b86b'; g.beginPath(); g.arc(128, 128, 94, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 30; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(80, 132); g.lineTo(114, 166); g.lineTo(178, 96); g.stroke(); });
    cell(8, function () { rrect(g, 64, 40, 128, 176, 20); g.fillStyle = '#fff'; g.fill(); });
    cell(9, function () { radial([[0, 1], [0.35, 0.82], [0.65, 0.3], [0.85, 0.07], [1, 0]]); });
    cell(11, function () { g.lineWidth = 10; g.strokeStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.arc(128, 128, 74, 3.5, 4.5); g.stroke(); });
    cell(12, function () { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 96, 0, 7); g.fill(); });
    cell(13, function () { g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.lineWidth = 24; g.beginPath(); for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5, R = i % 2 ? 48 : 100; g.lineTo(128 + Math.sin(a) * R, 132 - Math.cos(a) * R); } g.closePath(); g.fill(); g.stroke(); });
    cell(14, function () { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(128, 16); g.bezierCurveTo(190, 80, 180, 180, 128, 240); g.bezierCurveTo(76, 180, 66, 80, 128, 16); g.fill(); });
    cell(15, function () { g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 40; g.beginPath(); g.moveTo(68, 68); g.lineTo(188, 188); g.moveTo(188, 68); g.lineTo(68, 188); g.stroke(); });
    cell(21, function () {
      g.beginPath(); g.moveTo(128, 218); g.bezierCurveTo(20, 142, 22, 44, 84, 44); g.bezierCurveTo(110, 44, 124, 62, 128, 78); g.bezierCurveTo(132, 62, 146, 44, 172, 44); g.bezierCurveTo(234, 44, 236, 142, 128, 218); g.closePath();
      g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#fff'; g.stroke(); var q = g.createLinearGradient(0, 44, 0, 218); q.addColorStop(0, '#ff8fae'); q.addColorStop(1, '#f23f6c'); g.fillStyle = q; g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(82, 84, 15, 23, 0.6, 0, 7); g.fill();
    });
    cell(22, function () {
      function note() { g.beginPath(); g.moveTo(100, 180); g.lineTo(100, 62); g.lineTo(190, 44); g.lineTo(190, 160); g.stroke(); [[78, 184], [168, 164]].forEach(function (p) { g.beginPath(); g.ellipse(p[0], p[1], 27, 21, -0.35, 0, 7); g.stroke(); g.fill(); }); }
      g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 44; note(); g.strokeStyle = g.fillStyle = '#7a4fe0'; g.lineWidth = 20; note();
    });
    cell(10, function () {
      g.translate(128, 132); g.fillStyle = '#fff'; g.beginPath(); // five-lobed maple leaf
      for (var i = 0; i < 5; i++) { var a = (i - 2) * 1.12, R = [84, 108, 116, 108, 84][i]; g.lineTo(Math.sin(a - 0.40) * 40, -Math.cos(a - 0.40) * 40); g.lineTo(Math.sin(a - 0.17) * R * 0.62, -Math.cos(a - 0.17) * R * 0.62); g.lineTo(Math.sin(a) * R, -Math.cos(a) * R); g.lineTo(Math.sin(a + 0.17) * R * 0.62, -Math.cos(a + 0.17) * R * 0.62); }
      g.lineTo(26, 40); g.lineTo(6, 34); g.lineTo(6, 112); g.lineTo(-6, 112); g.lineTo(-6, 34); g.lineTo(-26, 40); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#fff'; g.stroke(); g.fill();
    });
    if (root.TactiBears) BEAR_ORDER.forEach(function (id, n) {
      cell(SPR.FACE + n, function () { root.TactiBears.drawFace(g, id, 128, 132, 100); });
      cell(SPR.PIN + n, function () {
        var col = root.TactiBears.INFO[id].ring;
        g.beginPath(); g.moveTo(96, 200); g.lineTo(128, 246); g.lineTo(160, 200); g.closePath(); g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineJoin = 'round'; g.stroke(); g.fill();
        g.beginPath(); g.arc(128, 116, 104, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(128, 116, 94, 0, 7); g.fillStyle = col; g.fill(); g.beginPath(); g.arc(128, 116, 80, 0, 7); g.fillStyle = '#fff6e2'; g.fill();
        root.TactiBears.drawFace(g, id, 128, 122, 56);
      });
    });
    return c;
  }

  /* ================= themes ================= */
  var THEMES = [null, {
    // 1 Sunlit Tatami Courtyard
    name: 'courtyard', bg: ['#fff6e0', '#f7d6a6', '#cf9763'], bokeh: ['#fff7e0', '#ffd99a', '#ffc9d6'], motif: 'room',
    floor: LAYER.TATAMI, tint: ['#fff3dc', '#f3e1c2'], edge: '#cda468', base: '#a86f3e', baseTop: '#8a5a34', trim: '#6f4526', baseLayer: LAYER.PLANK,
    key: [1.50, 1.36, 1.14], sky: [0.62, 0.63, 0.68], ground: [0.46, 0.37, 0.30], rim: [0.55, 0.42, 0.26], lamp: [1.0, 0.55, 0.2], air: 'petal',
    water: ['#2c93c9', '#0f5a93'], shadow: '#5a3010'
  }, {
    // 2 Mossy Bamboo Garden
    name: 'bamboo', bg: ['#eaf7d8', '#a9d6a2', '#4c8a63'], bokeh: ['#ffffff', '#f4ffb8', '#c4f0a8'], motif: 'bamboo',
    floor: LAYER.STONE, tint: ['#d9d8c4', '#c5c9b0'], edge: '#8b9478', base: '#74785e', baseTop: '#6fa045', trim: '#4a523c', baseLayer: LAYER.STONE, topLayer: LAYER.GRASS,
    key: [1.62, 1.54, 1.22], sky: [0.55, 0.68, 0.64], ground: [0.28, 0.38, 0.20], rim: [0.45, 0.56, 0.34], lamp: [0.9, 0.5, 0.2], air: 'leaf',
    water: ['#2fb0c4', '#0c6480'], shadow: '#143a24'
  }, {
    // 3 Autumn Maple Pond
    name: 'maple', bg: ['#fff0d2', '#f7b57c', '#a9513c'], bokeh: ['#fff2c8', '#ffb067', '#ff8a5a'], motif: 'maple',
    floor: LAYER.STONE, tint: ['#ecd9b8', '#dfc6a0'], edge: '#a88560', base: '#8a5f43', baseTop: '#b98a3c', trim: '#5e3a2a', baseLayer: LAYER.STONE, topLayer: LAYER.GRASS,
    key: [1.62, 1.34, 1.04], sky: [0.62, 0.58, 0.62], ground: [0.46, 0.30, 0.20], rim: [0.75, 0.44, 0.22], lamp: [1.1, 0.55, 0.2], air: 'maple',
    water: ['#2a8fb4', '#0d4a74'], shadow: '#4a1c12'
  }, {
    // 4 Winter Wax-Ice Pavilion
    name: 'winter', bg: ['#fafdff', '#c3dcff', '#7ba0ea'], bokeh: ['#ffffff', '#d5ecff', '#e6dcff'], motif: 'winter',
    floor: LAYER.PLANK, tint: ['#ead6b2', '#dcc59d'], edge: '#ad8c62', base: '#8fa9cc', baseTop: '#edf5fc', trim: '#54709c', baseLayer: LAYER.STONE, topLayer: LAYER.SNOW,
    key: [1.40, 1.42, 1.46], sky: [0.60, 0.70, 0.90], ground: [0.38, 0.42, 0.52], rim: [0.5, 0.62, 0.85], lamp: [1.5, 0.85, 0.36], air: 'snow',
    water: ['#2b86cc', '#0b3f86'], shadow: '#1c3460'
  }, {
    // 5 Golden Lantern Grand Hall
    name: 'hall', bg: ['#8a4218', '#6a2c18', '#260f10'], bokeh: ['#ffd35a', '#ffa53c', '#fff0b0'], motif: 'lantern',
    floor: LAYER.PLANK, tint: ['#dca468', '#c98f56'], edge: '#b07a34', base: '#7c2f22', baseTop: '#5e2a1a', trim: '#3a1712', baseLayer: LAYER.PLANK,
    key: [1.26, 1.04, 0.82], sky: [0.50, 0.42, 0.46], ground: [0.46, 0.28, 0.16], rim: [0.95, 0.60, 0.22], lamp: [2.4, 1.25, 0.42], air: 'ember',
    water: ['#24749f', '#0a2f5e'], shadow: '#140405'
  }, {
    // Bonus: Moonlit Tea House. Shares the courtyard's furniture, in evening colours.
    name: 'teahouse', like: 1, lowWall: 0.62, bg: ['#5a4a9e', '#c98bc4', '#ffc9a8'], bokeh: ['#ffe9f4', '#ffc4dd', '#ffe2a6'], motif: 'moon', stars: 0.6,
    floor: LAYER.TATAMI, tint: ['#f6f3d2', '#dcebc4'], edge: '#b9a564', base: '#7a3350', baseTop: '#5f2a48', trim: '#40203c', baseLayer: LAYER.PLANK,
    key: [1.40, 1.22, 1.20], sky: [0.62, 0.56, 0.78], ground: [0.46, 0.32, 0.40], rim: [0.72, 0.48, 0.66], lamp: [1.6, 0.9, 0.4], air: 'petal',
    water: ['#3b8fd0', '#2a3f98'], shadow: '#2c123a'
  }];

  function paintBackdrop(th, W, H) {
    var s = Math.min(1, 900 / Math.max(W, H)), w = Math.max(2, Math.round(W * s)), h = Math.max(2, Math.round(H * s));
    var c = canvas(w, h), g = c.getContext('2d'), r = rng(77), u = Math.max(w, h), i, q, x, y, R;
    function soft(col, a) { var p = hex(col); return 'rgba(' + (p[0] * 255 | 0) + ',' + (p[1] * 255 | 0) + ',' + (p[2] * 255 | 0) + ',' + a + ')'; }
    q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, th.bg[0]); q.addColorStop(0.55, th.bg[1]); q.addColorStop(1, th.bg[2]);
    g.fillStyle = q; g.fillRect(0, 0, w, h);
    if (th.motif === 'room') {
      // Sunlit shoji, far out of focus.
      for (i = -1; i < 9; i++) { x = i * u * 0.13; g.fillStyle = 'rgba(255,253,240,.30)'; g.fillRect(x + u * 0.012, h * 0.03, u * 0.106, h * 0.40); g.fillStyle = 'rgba(176,120,66,.13)'; g.fillRect(x, 0, u * 0.012, h * 0.46); }
      g.fillStyle = 'rgba(176,120,66,.13)'; [0.03, 0.16, 0.29, 0.43].forEach(function (t) { g.fillRect(0, h * t, w, u * 0.007); });
      for (i = 0; i < 4; i++) { q = g.createLinearGradient(0, 0, w * 0.6, h); q.addColorStop(0, 'rgba(255,250,220,.22)'); q.addColorStop(1, 'rgba(255,250,220,0)'); g.fillStyle = q; x = w * (0.05 + i * 0.26); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + u * 0.07, 0); g.lineTo(x + u * 0.42, h); g.lineTo(x + u * 0.22, h); g.fill(); }
    } else if (th.motif === 'bamboo') {
      [[0.40, 0.07, '#8cc78a'], [0.54, 0.06, '#66a96e']].forEach(function (l, k) { g.fillStyle = soft(l[2], 0.40); g.beginPath(); g.moveTo(0, h); for (x = 0; x <= w; x += 6) g.lineTo(x, h * l[0] + Math.sin(x / u * 7 + k * 2) * h * l[1]); g.lineTo(w, h); g.fill(); });
      for (i = 0; i < 28; i++) { x = r() * w; var bw = u * (0.006 + r() * 0.017), a = 0.12 + r() * 0.20; g.fillStyle = soft(i % 2 ? '#5f9a4b' : '#86bd62', a); g.fillRect(x, 0, bw, h); g.fillStyle = soft('#f4ffd8', a); for (y = r() * 60; y < h; y += u * 0.11) g.fillRect(x - 1, y, bw + 2, u * 0.004); }
      for (i = 0; i < 4; i++) { q = g.createLinearGradient(0, 0, w * 0.5, h); q.addColorStop(0, 'rgba(255,255,214,.30)'); q.addColorStop(1, 'rgba(255,255,214,0)'); g.fillStyle = q; x = w * (0.02 + i * 0.27); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + u * 0.06, 0); g.lineTo(x + u * 0.36, h); g.lineTo(x + u * 0.20, h); g.fill(); }
    } else if (th.motif === 'maple') {
      q = g.createRadialGradient(w * 0.74, h * 0.16, 0, w * 0.74, h * 0.16, u * 0.36); q.addColorStop(0, 'rgba(255,248,214,.85)'); q.addColorStop(0.16, 'rgba(255,236,180,.5)'); q.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      [[0.36, 0.05, '#d98a62', 0.45], [0.47, 0.05, '#c4683f', 0.42]].forEach(function (l, k) { g.fillStyle = soft(l[2], l[3]); g.beginPath(); g.moveTo(0, h); for (x = 0; x <= w; x += 6) g.lineTo(x, h * l[0] + Math.sin(x / u * 6 + k * 2.4) * h * l[1]); g.lineTo(w, h); g.fill(); });
      for (i = 0; i < 46; i++) { x = r() * w; y = h * (0.40 + r() * 0.17); R = u * (0.02 + r() * 0.045); g.fillStyle = soft(['#e2573a', '#f08a35', '#f5b142', '#c9412f'][i % 4], 0.20 + r() * 0.18); g.beginPath(); g.ellipse(x, y, R, R * 0.8, 0, 0, 7); g.fill(); }
      q = g.createLinearGradient(0, h * 0.52, 0, h); q.addColorStop(0, 'rgba(255,214,160,0)'); q.addColorStop(0.3, 'rgba(255,214,160,.40)'); q.addColorStop(1, 'rgba(150,70,60,.25)'); g.fillStyle = q; g.fillRect(0, h * 0.5, w, h * 0.5);
    } else if (th.motif === 'winter') {
      q = g.createRadialGradient(w * 0.24, h * 0.18, 0, w * 0.24, h * 0.18, u * 0.30); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(0.14, 'rgba(255,250,235,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      [[0.46, 0.17, '#a3c2f2', 0.6], [0.58, 0.12, '#8badea', 0.6]].forEach(function (l, k) {
        [0, 1].forEach(function (snow) { g.fillStyle = snow ? 'rgba(255,255,255,.55)' : soft(l[2], l[3]); g.beginPath(); g.moveTo(0, h); for (x = 0; x <= w; x += 4) { var t = x / u * (6 + k * 2) + k * 1.7, m = Math.abs(Math.sin(t)) * l[1] + Math.sin(t * 3.1) * 0.012; g.lineTo(x, h * (l[0] - m)); } if (snow) for (x = w; x >= 0; x -= 4) { t = x / u * (6 + k * 2) + k * 1.7; m = Math.abs(Math.sin(t)) * l[1] + Math.sin(t * 3.1) * 0.012; g.lineTo(x, h * (l[0] - m + Math.max(0, m - l[1] * 0.55) * (0.55 + 0.2 * Math.sin(t * 17)))); } else g.lineTo(w, h); g.fill(); });
      });
      q = g.createLinearGradient(0, h * 0.5, 0, h); q.addColorStop(0, 'rgba(235,243,255,0)'); q.addColorStop(0.4, 'rgba(235,243,255,.55)'); q.addColorStop(1, 'rgba(120,145,200,.20)'); g.fillStyle = q; g.fillRect(0, h * 0.5, w, h * 0.5);
    } else if (th.motif === 'moon') {
      // A great moon over lilac hills and blossom.
      x = w * 0.72; y = h * 0.20; R = Math.min(w, h) * 0.13; q = g.createRadialGradient(x, y, R * 0.6, x, y, R * 4.5); q.addColorStop(0, 'rgba(255,240,205,.75)'); q.addColorStop(0.25, 'rgba(255,214,205,.32)'); q.addColorStop(1, 'rgba(255,200,220,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      q = g.createRadialGradient(x - R * 0.3, y - R * 0.3, 0, x, y, R); q.addColorStop(0, '#fffdf0'); q.addColorStop(0.9, '#ffeecb'); q.addColorStop(1, 'rgba(255,238,203,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
      [[0.46, 0.06, '#8a6cc0', 0.55], [0.58, 0.05, '#b073b4', 0.55], [0.70, 0.04, '#d98fb0', 0.5]].forEach(function (l, k) { g.fillStyle = soft(l[2], l[3]); g.beginPath(); g.moveTo(0, h); for (x = 0; x <= w; x += 6) g.lineTo(x, h * l[0] + Math.sin(x / u * (5 + k) + k * 2.1) * h * l[1]); g.lineTo(w, h); g.fill(); });
      for (i = 0; i < 40; i++) { x = r() * w; y = h * (0.52 + r() * 0.20); R = u * (0.014 + r() * 0.034); g.fillStyle = soft(['#ffc2d8', '#ff9fc4', '#ffe0ea'][i % 3], 0.16 + r() * 0.16); g.beginPath(); g.ellipse(x, y, R, R * 0.8, 0, 0, 7); g.fill(); }
    } else {
      // Grand hall: gilded columns fading into warm dusk, strings of lanterns.
      for (i = -1; i < 9; i++) { x = i * u * 0.135 + u * 0.03; q = g.createLinearGradient(x, 0, x + u * 0.05, 0); q.addColorStop(0, 'rgba(120,34,18,.55)'); q.addColorStop(0.4, 'rgba(214,92,40,.50)'); q.addColorStop(1, 'rgba(90,24,16,.55)'); g.fillStyle = q; g.fillRect(x, 0, u * 0.05, h * 0.74); g.fillStyle = 'rgba(255,204,96,.42)'; [0.10, 0.125, 0.70].forEach(function (t) { g.fillRect(x - 2, h * t, u * 0.05 + 4, u * 0.006); }); }
      q = g.createLinearGradient(0, h * 0.55, 0, h); q.addColorStop(0, 'rgba(255,170,70,0)'); q.addColorStop(0.35, 'rgba(255,170,70,.20)'); q.addColorStop(1, 'rgba(40,10,10,.35)'); g.fillStyle = q; g.fillRect(0, h * 0.5, w, h * 0.5);
      for (i = 0; i < 17; i++) { x = r() * w; y = r() * h * 0.56; R = u * (0.018 + r() * 0.036); q = g.createRadialGradient(x, y, 0, x, y, R * 3.4); q.addColorStop(0, 'rgba(255,205,96,.55)'); q.addColorStop(0.3, 'rgba(255,150,50,.24)'); q.addColorStop(1, 'rgba(255,110,30,0)'); g.fillStyle = q; g.fillRect(x - R * 4, y - R * 4, R * 8, R * 8); g.fillStyle = 'rgba(255,222,140,.42)'; g.beginPath(); g.ellipse(x, y, R * 0.8, R, 0, 0, 7); g.fill(); }
    }
    if (th.reflect) {
      // The mirror pond: everything above the waterline again, upside down and cooler.
      y = Math.round(h * 0.56); g.save(); g.translate(0, y * 2); g.scale(1, -1); g.drawImage(c, 0, 0, w, y, 0, 0, w, y); g.restore();
      q = g.createLinearGradient(0, y, 0, h); q.addColorStop(0, 'rgba(255,240,240,.55)'); q.addColorStop(0.05, 'rgba(120,130,205,.30)'); q.addColorStop(1, 'rgba(66,60,140,.62)'); g.fillStyle = q; g.fillRect(0, y, w, h - y);
      for (i = 0; i < 34; i++) { var ly = y + (h - y) * Math.pow(r(), 1.4); g.fillStyle = 'rgba(255,255,255,' + (0.05 + r() * 0.12) + ')'; g.fillRect(r() * w - u * 0.05, ly, u * (0.05 + r() * 0.16), Math.max(1, u * 0.0022)); }
    }
    if (th.stars) for (i = 0; i < 110 * th.stars; i++) { x = r() * w; y = r() * r() * h * 0.6; R = u * (0.0008 + r() * 0.0016); g.fillStyle = 'rgba(255,255,240,' + (0.35 + r() * 0.6) + ')'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }
    if (th.rainbow) {
      R = Math.max(w * 0.46, h * 0.40); q = g.createRadialGradient(w / 2, h * 0.70, R * 0.80, w / 2, h * 0.70, R * 1.12);
      ['255,110,125,0', '167,123,255,.62', '74,168,255,.62', '79,208,138,.62', '255,217,61,.66', '255,159,67,.66', '255,95,109,.62', '255,95,109,0'].forEach(function (k, j) { q.addColorStop(j / 7, 'rgba(' + (j ? k : '167,123,255,0') + ')'); }); g.fillStyle = q; g.fillRect(0, 0, w, h);
    }
    for (i = 0; i < 26; i++) {
      x = r() * w; y = r() * h; R = u * (0.012 + r() * r() * 0.07); var al = 0.05 + r() * 0.12;
      q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, soft(th.bokeh[i % 3], al * 0.7)); q.addColorStop(0.85, soft(th.bokeh[i % 3], al)); q.addColorStop(1, soft(th.bokeh[i % 3], 0));
      g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2);
    }
    q = g.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.56); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, soft(th.shadow, 0.42)); g.fillStyle = q; g.fillRect(0, 0, w, h);
    return c;
  }

  /* ================= shaders ================= */
  var HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;\n';
  var LIGHT = [
    'uniform sampler2DShadow uSh;uniform vec3 uL,uKey,uSky,uGnd,uRim,uEye;uniform vec4 uPL[4];uniform int uNL;uniform vec3 uPC;uniform float uSoft;',
    'float shade(vec4 s){vec3 p=s.xyz*.5+.5;if(p.x<.01||p.x>.99||p.y<.01||p.y>.99)return 1.;p.z-=.0016;float a=0.;',
    'if(uSoft<.5){for(int i=0;i<4;i++)a+=texture(uSh,p+vec3(vec2(i&1,i>>1)*2.-1.,0.)*vec3(1.1/1024.,1.1/1024.,0.));return a*.25;}',
    'for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)a+=texture(uSh,vec3(p.xy+vec2(x,y)*(1.9/1024.),p.z));return a/9.;}',
    'vec3 film(vec3 c){c*=.70;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}'
  ].join('\n');
  var VS_MAIN = HEAD + [
    'layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 aC;layout(location=4)in vec4 aM;',
    'uniform mat4 uVP,uLVP;uniform mat4 uB[18];uniform float uShells,uFurLen,uFirst;',
    'out vec3 vW,vN,vFP;out vec4 vC,vS;out vec2 vU;out vec3 vK;flat out int vLy;',
    'void main(){float h=uShells>0.?(float(gl_InstanceID)+uFirst)/uShells:0.;vec3 p=aP;',
    'mat4 B=uB[int(aM.y+.5)];vN=mat3(B)*aN;vec4 w=B*vec4(p,1.);',
    'if(aM.z>0.){float e=h*uFurLen*aM.z;w.xyz+=normalize(vN)*e;w.y-=h*e*.35;}',
    'vW=w.xyz;vFP=aP;vC=aC;vU=aU;vK=vec3(h,aM.z,aM.w);vLy=int(aM.x+.5);vS=uLVP*vec4(w.xyz+normalize(vN)*.03,1.);gl_Position=uVP*w;}'
  ].join('\n');
  var FS_MAIN = HEAD + [
    'in vec3 vW,vN,vFP;in vec4 vC,vS;in vec2 vU;in vec3 vK;flat in int vLy;out vec4 o;',
    'uniform sampler2DArray uT;uniform sampler3D uF;uniform float uShells,uCut;uniform vec4 uGlow;', LIGHT,
    'void main(){vec3 c=vC.rgb;',
    'vec4 t=texture(uT,vec3(vU,float(vLy)));if(vLy>15)c=c*(1.-t.a)+t.rgb;else if(vLy>0)c*=t.rgb;',
    'c*=c;vec3 N=normalize(vN);float fur=step(.001,vK.y),ao=1.,cov=1.;',
    'if(fur>.5){float n=texture(uF,vFP*4.4).r,m=texture(uF,vFP*.55+.3).r;',
    // Only the shell program discards: a discard anywhere disables early depth rejection.
    '#ifdef SHELL\ncov=smoothstep(-.16,.16,n-mix(.30,.70,vK.x));if(cov<uCut)discard;\n#endif',
    'c*=.96+.18*(m-.5)+.11*(n-.5);if(uShells>0.)ao=mix(.84,1.07,vK.x);N=normalize(N+(vec3(n,m,1.-n)-.5)*.24);}',
    'vec3 V=normalize(uEye-vW);float nl=dot(N,uL),w=.28*fur,df=max(0.,(nl+w)/(1.+w)),nv=max(0.,dot(N,V));',
    'float s=shade(vS);vec3 L=uKey*df*s+mix(uGnd,uSky,N.y*.5+.5)*(.86+.14*s);',
    'for(int i=0;i<uNL;i++){vec3 d=uPL[i].xyz-vW;float r2=dot(d,d);L+=uPC*uPL[i].w*(max(0.,dot(N,d)/sqrt(r2+.001))*.7+.3)/(1.+r2*1.5);}',
    'L*=ao*mix(.62,1.,smoothstep(-1.05,-.12,vW.y));',
    'vec3 q=c*L;float g=vK.z;vec3 Hv=normalize(V+uL);float fr=pow(1.-nv,3.);',
    'q+=(pow(max(0.,dot(N,Hv)),mix(12.,160.,g))*g*1.5*s+fr*g*.5)*(uKey*.6+uSky*.2);',
    'q+=uRim*fr*(.18+.5*fur)*(N.y*.4+.6)*(c*.7+.3);',
    'q+=uGlow.rgb*uGlow.a*(fr*1.3+.05);q=mix(q,c*1.9,vC.a);o=vec4(film(q),cov);}'
  ].join('\n');
  var VS_DEPTH = HEAD + 'layout(location=0)in vec3 aP;layout(location=4)in vec4 aM;uniform mat4 uLVP;uniform mat4 uB[18];void main(){vec4 w=uB[int(aM.y+.5)]*vec4(aP,1.);gl_Position=uLVP*w;}';
  var FS_DEPTH = HEAD + 'void main(){}';
  var VS_BG = HEAD + 'out vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;u=p*.5+.5;gl_Position=vec4(p,.9999,1.);}';
  var FS_BG = HEAD + 'in vec2 u;out vec4 o;uniform sampler2D uT;uniform vec2 uO;void main(){vec2 p=(vec2(u.x,1.-u.y)-.5)*.96+.5+uO;o=vec4(texture(uT,p).rgb+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/200.,1.);}';
  var FS_RESTORE = HEAD + 'uniform sampler2D uT;uniform highp sampler2D uD;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy);o=vec4(texelFetch(uT,p,0).rgb,1.);gl_FragDepth=texelFetch(uD,p,0).r;}';
  var VS_WATER = HEAD + 'layout(location=0)in vec3 aP;layout(location=2)in vec2 aU;layout(location=3)in vec4 aC;uniform mat4 uVP,uLVP;out vec3 vW;out vec2 vU;out vec4 vE,vS;void main(){vW=aP;vU=aU;vE=aC;vS=uLVP*vec4(aP,1.);gl_Position=uVP*vec4(aP,1.);}';
  var FS_WATER = HEAD + [
    'in vec3 vW;in vec2 vU;in vec4 vE,vS;out vec4 o;uniform float uTime;uniform vec2 uAz;uniform vec3 uA,uD;', LIGHT,
    'void main(){vec2 p=vW.xz;float t=uTime;',
    'vec2 g=vec2(cos(p.x*5.+p.y*2.+t*1.1)+.7*cos(p.x*9.-p.y*7.-t*1.6),cos(p.y*6.-p.x*3.+t*.9)+.7*cos(p.y*11.+p.x*5.+t*1.8))*.055;',
    'vec3 N=normalize(vec3(g.x,1.,g.y)),V=normalize(uEye-vW);',
    'float ed=min(min(mix(1.,vU.x,vE.x),mix(1.,1.-vU.x,vE.y)),min(mix(1.,vU.y,vE.z),mix(1.,1.-vU.y,vE.w)));',
    'float dp=smoothstep(0.,.55,ed);vec3 c=mix(uA,uD,dp*.75+g.x*1.2);c*=c;float s=shade(vS);',
    'vec3 q=c*(uKey*(.30+.62*s)+uSky*.8);',
    'float ca=sin(p.x*4.1+sin(p.y*3.3+t*.7)*1.5+t*.6)+sin(p.y*4.7+sin(p.x*3.7-t*.5)*1.5);q+=smoothstep(.16,0.,abs(ca))*.035*uKey*s;',
    // Screen-facing wave glyphs: water stays readable at a glance.
    'vec2 k=vU-.5;vec2 r=vec2(k.x*uAz.x-k.y*uAz.y,k.x*uAz.y+k.y*uAz.x);float wv=0.;for(int i=0;i<2;i++){float yy=float(i)*.23-.115,xx=r.x+(float(i)-.5)*.12;',
    'float d=abs(r.y-yy-sin(xx*22.+t*1.5+float(i))*.032);wv+=smoothstep(.034,.012,d)*smoothstep(.25,.19,abs(xx));}',
    'q=mix(q,vec3(.62,.88,1.)*(uKey*.35+uSky*.55),wv*.72);',
    'float fo=smoothstep(.10+.025*sin(p.x*17.+p.y*15.+t*2.),.03,ed);q=mix(q,(uKey*.5+uSky*.6)*vec3(.82,.95,1.),fo*.62);',
    'vec3 H=normalize(V+uL);q+=pow(max(0.,dot(N,H)),180.)*2.4*uKey*s;q+=pow(1.-max(0.,dot(N,V)),3.)*uSky*.35;',
    'float sp=fract(sin(dot(floor(p*9.),vec2(41.3,289.1)))*4758.5);vec2 f=fract(p*9.)-.5;q+=smoothstep(.16,.0,length(f))*pow(max(0.,sin(t*1.4+sp*60.)),24.)*1.3*uKey;',
    'for(int i=0;i<uNL;i++){vec3 d=uPL[i].xyz-vW;q+=uPC*uPL[i].w*(.05+pow(max(0.,dot(N,normalize(normalize(d)+V))),60.)*1.2)/(1.+dot(d,d));}',
    'o=vec4(film(q),1.)*mix(.86,.96,dp);}'
  ].join('\n');
  var FS_BUBBLE = HEAD + [
    'in vec3 vW,vN;in vec3 vFP;in vec4 vC,vS;in vec2 vU;in vec3 vK;flat in int vLy;out vec4 o;uniform vec3 uEye,uL;uniform float uTime,uOp;',
    'void main(){vec3 N=normalize(vN),V=normalize(uEye-vW);float f=1.-abs(dot(N,V));float a=pow(f,2.2);',
    'vec3 ir=.5+.5*cos(6.283*(f*1.3+N.y*.35+uTime*.12+vec3(0.,.33,.67)));vec3 c=mix(vec3(.80,.95,1.),ir,.42);',
    'float s=pow(max(0.,dot(N,normalize(V+uL))),70.)+.6*pow(max(0.,dot(N,normalize(V+normalize(vec3(.7,.5,.2))))),110.);',
    'float al=.17+a*.72;o=vec4(c*al+s,clamp(al*.85+s,0.,1.))*uOp;}'
  ].join('\n');
  var VS_SPR = HEAD + [
    'layout(location=0)in vec3 iP;layout(location=1)in vec3 iS;layout(location=2)in vec4 iC;layout(location=3)in vec2 iK;',
    'uniform mat4 uVP;uniform vec3 uR,uU;out vec2 vU;out vec4 vC;',
    'void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float c=cos(iS.z),s=sin(iS.z);vec2 e=q*iS.xy*.5;e=vec2(e.x*c-e.y*s,e.x*s+e.y*c);',
    'vec3 w=iP+(iK.y>.5?vec3(e.x,0.,-e.y):uR*e.x+uU*e.y);float k=floor(iK.x+.5);',
    'vU=(vec2(mod(k,8.),floor(k/8.))+vec2(q.x*.49+.5,.5-q.y*.49))*vec2(.125,.25);vC=iC;gl_Position=uVP*vec4(w,1.);}'
  ].join('\n');
  var FS_SPR = HEAD + 'in vec2 vU;in vec4 vC;out vec4 o;uniform sampler2D uT;void main(){vec4 t=texture(uT,vU);o=vec4(t.rgb*vC.rgb,t.a*vC.a);}';

  /* ================= engine ================= */
  function create(cv) {
    var gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    var E = { canvas: cv, gl: gl, ok: !!gl, frames: 0, time: 0, quality: 2, theme: THEMES[1], M: M, SPR: SPR, LAYER: LAYER };
    if (!gl) return E;
    var prog = {}, tex = {}, shadow = {}, still = {}, sprVao, sprBuf, meshes = [], items = [], waterMesh = null, bubbles = [], lost = false;
    var LVP = M.id(), VP = M.id(), eye = [0, 5, 5], right = [1, 0, 0], up = [0, 1, 0], view = { w: 1, h: 1, dpr: 1 };
    var flats = new Float32Array(400 * 12), nFlat = 0, bills = new Float32Array(1100 * 12), nBill = 0;
    var ident = new Float32Array(NB * 16); for (var q0 = 0; q0 < NB; q0++) ident.set(M.id(), q0 * 16);
    E.lights = []; E.lightPos = norm([-0.22, 1, 0.62]);

    function program(vs, fs, name) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) {
        var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h);
        if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(name + ': ' + gl.getShaderInfoLog(h));
        gl.attachShader(p, h);
      });
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(name + ': ' + gl.getProgramInfoLog(p));
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
      for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
      prog[name] = { p: p, u: u };
    }
    function init() {
      program(VS_MAIN, FS_MAIN, 'main'); program(VS_MAIN, FS_MAIN.replace(HEAD, HEAD + '#define SHELL\n'), 'shell'); program(VS_DEPTH, FS_DEPTH, 'depth'); program(VS_BG, FS_BG, 'bg'); program(VS_BG, FS_RESTORE, 'restore');
      program(VS_WATER, FS_WATER, 'water'); program(VS_MAIN, FS_BUBBLE, 'bubble'); program(VS_SPR, FS_SPR, 'spr');
      var an = gl.getExtension('EXT_texture_filter_anisotropic');
      tex.arr = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex.arr);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 9, gl.RGBA8, TS, TS, LAYERS);
      for (var k = 0; k < LAYERS; k++) if (k <= 10 || k >= 16) gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, k, TS, TS, 1, gl.RGBA, gl.UNSIGNED_BYTE, paintLayer(k));
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      E.aniso = function (v) { gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex.arr); gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(v, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }; if (an) E.aniso(E.quality ? 4 : 1);
      tex.atlas = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex.atlas);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, paintAtlas()); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      // Fur strand noise.
      var r = rng(9), N = 32, d = new Uint8Array(N * N * N); for (k = 0; k < d.length; k++) d[k] = r() * 256;
      tex.fur = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, tex.fur); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, N, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, d); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      [shadow, still].forEach(function (shadow) {
      shadow.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shadow.t);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1024, 1024);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
      shadow.f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shadow.f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadow.t, 0);
      gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }); E.stillDirty = true;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); E.msaa = gl.getParameter(gl.SAMPLES) > 1;
      sprVao = gl.createVertexArray(); sprBuf = gl.createBuffer(); gl.bindVertexArray(sprVao); gl.bindBuffer(gl.ARRAY_BUFFER, sprBuf);
      gl.bufferData(gl.ARRAY_BUFFER, bills.byteLength, gl.DYNAMIC_DRAW);
      [[3, 0], [3, 12], [4, 24], [2, 40]].forEach(function (a, i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, a[0], gl.FLOAT, false, 48, a[1]); gl.vertexAttribDivisor(i, 1); });
      gl.bindVertexArray(null);
      tex.bg = null; E.emptyVao = gl.createVertexArray();
      gl.enable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    }
    function upload(m) {
      m.vao = gl.createVertexArray(); gl.bindVertexArray(m.vao);
      m.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferData(gl.ARRAY_BUFFER, m.vd, gl.STATIC_DRAW);
      m.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.id, gl.STATIC_DRAW);
      [[3, 0], [3, 12], [2, 24], [4, 32], [4, 48]].forEach(function (a, i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, a[0], gl.FLOAT, false, 64, a[1]); });
      gl.bindVertexArray(null);
    }
    E.mesh = function (b) {
      // Fur triangles first, so shells redraw only those.
      var fur = [], rest = [];
      for (var i = 0; i < b.i.length; i += 3) (b.v[b.i[i] * STRIDE + 14] > 0 ? fur : rest).push(b.i[i], b.i[i + 1], b.i[i + 2]);
      var m = { vd: new Float32Array(b.v), id: new Uint32Array(fur.concat(rest)), count: b.i.length, fur: fur.length };
      if (m.count) upload(m); meshes.push(m); return m;
    };
    E.free = function (m) {
      if (!m) return;
      if (m.vao) { gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); }
      meshes.splice(meshes.indexOf(m), 1);
    };
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; });
    cv.addEventListener('webglcontextrestored', function () { init(); meshes.forEach(function (m) { if (m.count) upload(m); }); lost = false; cache = { w: 0, h: 0, vp: null }; E.setTheme(E.theme, true); });

    /* ---- quality: 2 full, 1 balanced, 0 light ---- */
    // ?q=0..2 pins the quality; software renderers start light; otherwise it adapts downward.
    var pin = /[?&]q=([012])/.exec(root.location ? root.location.search : ''), info = gl.getExtension('WEBGL_debug_renderer_info');
    if (pin) E.quality = +pin[1]; else if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))) E.quality = 0;
    var slow = 0, slowN = 0;
    function adapt(ms) {
      if (pin || ms > 1500 || E.frames < 8) return; // tab switches and warm-up do not count
      if (ms > 30) { slow += Math.min(ms, 250); slowN++; } else { slow = Math.max(0, slow - ms * 0.6); if (!slow) slowN = 0; }
      if (slow > 1100 && slowN > 5 && E.quality > 0) { E.quality--; slow = slowN = 0; if (!E.quality && gl.getExtension('EXT_texture_filter_anisotropic')) E.aniso(1); E.resize(view.cw, view.ch, true); }
    }
    // User choice from the settings: a number pins the quality, null returns to automatic.
    E.setQuality = function (q) {
      if (/[?&]q=[012]/.test(root.location ? root.location.search : '')) return;
      pin = q === null ? null : [q, q]; if (q === null || q === E.quality) return;
      E.quality = q; slow = slowN = 0; if (E.aniso && gl.getExtension('EXT_texture_filter_anisotropic')) E.aniso(q ? 4 : 1); cache.dirty = true; E.stillDirty = true; if (view.cw) E.resize(view.cw, view.ch, true);
    };
    E.resize = function (w, h, force) {
      var dpr = Math.min(root.devicePixelRatio || 1, [1.25, 1.6, 2][E.quality]);
      if (E.quality === 2 && (root.devicePixelRatio || 1) < 1.5) dpr = root.devicePixelRatio || 1;
      if (!force && view.cw === w && view.ch === h && view.dpr === dpr) return;
      var sized = view.cw !== w || view.ch !== h;
      view.cw = w; view.ch = h; view.dpr = dpr;
      cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
      if (sized || !tex.bg) E.setTheme(E.theme, true);
    };
    E.setTheme = function (th, force) {
      if (typeof th === 'number') th = THEMES[th];
      if (th === E.theme && !force && tex.bg) return;
      E.theme = th; cache.dirty = true; if (th.spin) th.rim = th.rim.slice();
      if (tex.bg) gl.deleteTexture(tex.bg);
      tex.bg = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex.bg);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, paintBackdrop(th, view.cw || 2, view.ch || 2));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };

    /* ---- camera ---- */
    var FOV = 0.40, cam = { t: [0, 0, 0], d: 20, az: Math.PI / 4, el: 0.7 }, goal = null, intro = 0, swayOn = 1, glide = 0;
    function camBasis(c) {
      var ce = Math.cos(c.el), e = [c.t[0] + Math.sin(c.az) * ce * c.d, c.t[1] + Math.sin(c.el) * c.d, c.t[2] + Math.cos(c.az) * ce * c.d];
      var v = M.look(e, c.t, [0, 1, 0]);
      return { eye: e, vp: M.mul(M.persp(FOV, view.cw / view.ch, Math.max(0.5, c.d - 22), c.d + 40), v), r: [v[0], v[4], v[8]], u: [v[1], v[5], v[9]] };
    }
    function projWith(vp, p) {
      var w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
      return { x: ((vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12]) / w * 0.5 + 0.5) * view.cw, y: (0.5 - (vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13]) / w * 0.5) * view.ch };
    }
    // Frames world points inside a CSS-pixel rectangle.
    // o: {zoom, focus: [x, z], center: [x, z]} moves in on a point once zoomed.
    E.frame = function (pts, rect, az, el, snap, o) {
      var c = { t: [0, 0, 0], d: 20, az: az, el: el }, i, k;
      pts.forEach(function (p) { for (k = 0; k < 3; k++) c.t[k] += p[k] / pts.length; });
      for (i = 0; i < 14; i++) {
        var b = camBasis(c), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        pts.forEach(function (p) { var q = projWith(b.vp, p); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); });
        var s = Math.max((x1 - x0) / rect.w, (y1 - y0) / rect.h), unit = 2 * c.d * Math.tan(FOV / 2) / view.ch;
        var dx = ((x0 + x1) / 2 - rect.x - rect.w / 2) * unit, dy = -((y0 + y1) / 2 - rect.y - rect.h / 2) * unit;
        for (k = 0; k < 3; k++) c.t[k] += b.r[k] * dx + b.u[k] * dy;
        c.d = clamp(c.d * s, 3, 90);
      }
      if (o && o.zoom && o.zoom !== 1) {
        var fw = o.focus ? clamp((o.zoom - 1) / 0.6, 0, 1) * 0.9 : 0; c.d = clamp(c.d / o.zoom, 3, 90);
        if (fw) { c.t[0] += (o.focus[0] - o.center[0]) * fw; c.t[2] += (o.focus[1] - o.center[1]) * fw; }
      }
      goal = c; if (snap) { cam = { t: c.t.slice(), d: c.d, az: c.az, el: c.el }; }
    };
    E.intro = function () { if (goal) { cam = { t: goal.t.slice(), d: goal.d, az: goal.az, el: goal.el }; intro = 1; } };
    E.introActive = function () { return intro > 0.004; };
    // Light mode normally snaps the camera; a glide lets a deliberate turn or zoom play smoothly.
    E.glide = function (sec) { glide = Math.max(glide, sec); };
    E.camera = function () { return { az: cam.az, el: cam.el, d: cam.d, goalAz: goal ? goal.az : cam.az, goalD: goal ? goal.d : cam.d, moving: !!goal && (Math.abs(goal.az - cam.az) > 0.02 || Math.abs(goal.d - cam.d) > 0.05) }; };
    function updateCamera(dt) {
      swayOn = E.quality ? 1 : 0; if (!E.quality) intro = 0;
      if (goal) {
        glide = Math.max(0, glide - dt); var k = E.quality || glide > 0 ? 1 - Math.exp(-dt * 8) : 1, i;
        for (i = 0; i < 3; i++) cam.t[i] += (goal.t[i] - cam.t[i]) * k;
        cam.d += (goal.d - cam.d) * k; cam.az += (goal.az - cam.az) * k; cam.el += (goal.el - cam.el) * k; if (Math.abs(goal.az - cam.az) < 0.002) cam.az = goal.az;
        // The key light travels with the camera, so faces stay lit from every side.
        var ly = cam.az - (E.baseAz === undefined ? cam.az : E.baseAz), lc = Math.cos(ly), ls = Math.sin(ly), lp = norm([-0.22 * lc + 0.62 * ls, 1, 0.22 * ls + 0.62 * lc]);
        if (Math.abs(lp[0] - E.lightPos[0]) + Math.abs(lp[2] - E.lightPos[2]) > 1e-4) { E.lightPos = lp; E.stillDirty = true; }
      }
      intro = Math.max(0, intro - dt / 0.95);
      var e = intro * intro * (3 - 2 * intro);
      var b = camBasis({ t: cam.t, d: cam.d * (1 + e * 0.32), az: cam.az - e * 0.3 + Math.sin(E.time * 0.33) * 0.012 * swayOn, el: cam.el + e * 0.10 + Math.sin(E.time * 0.27 + 1) * 0.007 * swayOn });
      VP = b.vp; eye = b.eye; right = b.r; up = b.u;
    }
    E.project = function (x, y, z) { return projWith(VP, [x, y, z]); };
    // Screen point -> world point on the plane Y = h.
    E.pickPlane = function (sx, sy, h) {
      var t = Math.tan(FOV / 2), nx = (sx / view.cw * 2 - 1) * t * view.cw / view.ch, ny = (1 - sy / view.ch * 2) * t, f = cross(up, right), d = [0, 0, 0];
      for (var i = 0; i < 3; i++) d[i] = f[i] + right[i] * nx + up[i] * ny;
      if (Math.abs(d[1]) < 1e-5) return null;
      var k = ((h || 0) - eye[1]) / d[1];
      return k > 0 ? [eye[0] + d[0] * k, eye[2] + d[2] * k] : null;
    };
    E.pickTile = function (sx, sy) { var p = E.pickPlane(sx, sy, 0); return p && [Math.round(p[0]), Math.round(p[1])]; };
    E.pxPerUnit = function () { return view.ch / (2 * cam.d * Math.tan(FOV / 2)); };

    /* ---- per-frame submission ---- */
    E.begin = function () { items.length = 0; bubbles.length = 0; nFlat = nBill = 0; };
    // opts: {shells: wants fur, glow: [r,g,b,a], noShadow}
    E.draw = function (mesh, bones, opts) { if (mesh && mesh.count) items.push([mesh, bones || ident, opts || {}]); };
    E.water = function (mesh) { waterMesh = mesh; };
    E.bubble = function (mesh, mat, op) { var b = new Float32Array(ident); b.set(mat, 0); bubbles.push([mesh, b, op]); };
    // op: opacity, add: 0 normal .. 1 additive, flat: lies on the board
    E.spr = function (cell, x, y, z, sx, sy, rot, r, g, b, op, add, flat) {
      var a = flat ? flats : bills, n = flat ? nFlat : nBill;
      if ((n + 1) * 12 > a.length || op <= 0.003) return;
      var o = n * 12;
      a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = sx; a[o + 4] = sy; a[o + 5] = rot; a[o + 6] = r * op; a[o + 7] = g * op; a[o + 8] = b * op; a[o + 9] = op * (1 - add); a[o + 10] = cell; a[o + 11] = flat ? 1 : 0;
      if (flat) nFlat++; else nBill++;
    };
    function common(P) {
      var u = P.u, th = E.theme, k;
      gl.useProgram(P.p);
      gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uLVP, false, LVP);
      gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uL, E.lightPos);
      if (u.uKey) {
        gl.uniform3fv(u.uKey, th.key); gl.uniform3fv(u.uSky, th.sky); gl.uniform3fv(u.uGnd, th.ground); gl.uniform3fv(u.uRim, th.rim); gl.uniform3fv(u.uPC, th.lamp);
        var pl = new Float32Array(16);
        for (k = 0; k < 4 && k < E.lights.length; k++) { pl.set(E.lights[k], k * 4); pl[k * 4 + 3] = 1 + 0.07 * Math.sin(E.time * 5 + k * 2) + 0.05 * Math.sin(E.time * 11.3 + k); }
        gl.uniform4fv(u.uPL, pl); gl.uniform1i(u.uNL, Math.min(4, E.lights.length)); gl.uniform1f(u.uSoft, E.quality > 0 ? 1 : 0); gl.uniform1i(u.uSh, 1);
      }
      if (u.uTime) gl.uniform1f(u.uTime, E.time); if (u.uAz) { var wa = E.camera().az; gl.uniform2f(u.uAz, Math.cos(wa), Math.sin(wa)); }
    }
    function bindT(unit, target, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target, t); }
    function sprites(arr, n) {
      if (!n) return;
      gl.bindVertexArray(sprVao); gl.bindBuffer(gl.ARRAY_BUFFER, sprBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, arr, 0, n * 12);
      gl.useProgram(prog.spr.p); gl.uniformMatrix4fv(prog.spr.u.uVP, false, VP); gl.uniform3fv(prog.spr.u.uR, right); gl.uniform3fv(prog.spr.u.uU, up);
      bindT(0, gl.TEXTURE_2D, tex.atlas); gl.uniform1i(prog.spr.u.uT, 0);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    }
    // fixed: true = diorama only, false = moving things only, undefined = everything.
    function opaque(fixed) {
      bindT(0, gl.TEXTURE_2D_ARRAY, tex.arr); bindT(1, gl.TEXTURE_2D, shadow.t); bindT(2, gl.TEXTURE_3D, tex.fur);
      var shells = [2, 5, 9][E.quality]; gl.enable(gl.CULL_FACE);
      [prog.main, prog.shell].forEach(function (P, pass) {
        common(P); var u = P.u; if (pass) { var soft = E.msaa; gl[soft ? 'enable' : 'disable'](gl.SAMPLE_ALPHA_TO_COVERAGE); gl.uniform1f(u.uCut, soft ? 0.04 : 0.5); } gl.uniform1i(u.uT, 0); gl.uniform1i(u.uF, 2);
        for (var i = items.length - 1; i >= 0; i--) {
          var it = items[i], o = it[2], m = it[0], gw = o.glow; if ((pass && !(o.shells && m.fur)) || (fixed !== undefined && !!o.still !== fixed)) continue;
          gl.uniformMatrix4fv(u.uB, false, it[1]); gl.uniform1f(u.uShells, o.shells ? shells : 0); gl.uniform1f(u.uFurLen, (o.furLen || 0.034) * [0.55, 0.8, 1][E.quality]); gl.uniform1f(u.uFirst, pass);
          if (gw) gl.uniform4f(u.uGlow, gw[0], gw[1], gw[2], gw[3]); else gl.uniform4f(u.uGlow, 0, 0, 0, 0);
          gl.bindVertexArray(m.vao);
          if (pass) gl.drawElementsInstanced(gl.TRIANGLES, m.fur, gl.UNSIGNED_INT, 0, shells); else gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0);
        }
      });
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    }
    function backdrop() {
      gl.useProgram(prog.bg.p); bindT(0, gl.TEXTURE_2D, tex.bg); gl.uniform1i(prog.bg.u.uT, 0);
      gl.uniform2f(prog.bg.u.uO, Math.sin(E.time * 0.33) * 0.008 * swayOn, Math.sin(E.time * 0.27) * 0.005 * swayOn);
      gl.bindVertexArray(E.emptyVao); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    var cache = { w: 0, h: 0, vp: null };
    function cacheStale() {
      var i, W = cv.width, H = cv.height, stale = cache.dirty !== false || !cache.vp;
      for (i = 0; i < 16 && !stale; i++) stale = Math.abs(cache.vp[i] - VP[i]) > 1e-6;
      if (cache.w !== W || cache.h !== H) {
        stale = true;
        if (cache.c) { gl.deleteTexture(cache.c); gl.deleteTexture(cache.d); gl.deleteRenderbuffer(cache.rc); gl.deleteRenderbuffer(cache.rd); gl.deleteFramebuffer(cache.f); gl.deleteFramebuffer(cache.ms); }
        cache.w = W; cache.h = H;
        cache.c = gl.createTexture(); cache.d = gl.createTexture(); cache.f = gl.createFramebuffer(); cache.ms = gl.createFramebuffer(); cache.rc = gl.createRenderbuffer(); cache.rd = gl.createRenderbuffer();
        gl.activeTexture(gl.TEXTURE0); gl.bindFramebuffer(gl.FRAMEBUFFER, cache.f);
        [[cache.c, gl.RGBA8, gl.COLOR_ATTACHMENT0], [cache.d, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].forEach(function (a) {
          gl.bindTexture(gl.TEXTURE_2D, a[0]); gl.texStorage2D(gl.TEXTURE_2D, 1, a[1], W, H);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, a[2], gl.TEXTURE_2D, a[0], 0);
        });
        gl.bindFramebuffer(gl.FRAMEBUFFER, cache.ms); var n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
        [[cache.rc, gl.RGBA8, gl.COLOR_ATTACHMENT0], [cache.rd, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].forEach(function (a) { gl.bindRenderbuffer(gl.RENDERBUFFER, a[0]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, a[1], W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a[2], gl.RENDERBUFFER, a[0]); });
      }
      return stale;
    }
    function cacheResolve() {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, cache.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, cache.f);
      gl.blitFramebuffer(0, 0, cache.w, cache.h, 0, 0, cache.w, cache.h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      cache.vp = new Float32Array(VP); cache.dirty = false;
    }
    function casters(fixed) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i], m = it[2].caster || it[0]; if (it[2].noShadow || !!it[2].still !== fixed) continue;
        gl.uniformMatrix4fv(prog.depth.u.uB, false, it[1]); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0);
      }
    }
    E.preCamera = function (dt) { E.time += dt; updateCamera(dt); };
    E.end = function (dt, rawMs) {
      if (lost || gl.isContextLost()) return;
      if (rawMs) adapt(rawMs);
      /* shadow map */
      var R = E.shadowR || 7, C = E.shadowC || [0, 0, 0], L = E.lightPos;
      LVP = M.mul(M.ortho(-R, R, -R, R, 1, 40), M.look([C[0] + L[0] * 20, C[1] + L[1] * 20, C[2] + L[2] * 20], C, [0, 0, -1]));
      gl.viewport(0, 0, 1024, 1024); gl.colorMask(false, false, false, false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3); gl.disable(gl.BLEND); gl.depthMask(true);
      gl.useProgram(prog.depth.p); gl.uniformMatrix4fv(prog.depth.u.uLVP, false, LVP);
      // The diorama itself never moves: its depth is drawn once, then copied under the moving casters.
      if (E.stillDirty) { gl.bindFramebuffer(gl.FRAMEBUFFER, still.f); gl.clear(gl.DEPTH_BUFFER_BIT); casters(true); E.stillDirty = false; cache.dirty = true; }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, still.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, shadow.f); gl.blitFramebuffer(0, 0, 1024, 1024, 0, 0, 1024, 1024, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      if (E.quality === 0 && cacheStale()) {
        // Store the diorama before moving casters reach the shadow map, or their shadows would be baked in.
        gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, cache.ms); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.DEPTH_BUFFER_BIT); opaque(true); backdrop(); cacheResolve();
        gl.viewport(0, 0, 1024, 1024); gl.colorMask(false, false, false, false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.enable(gl.CULL_FACE); gl.useProgram(prog.depth.p); bindT(1, gl.TEXTURE_2D, null);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadow.f); casters(false);
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      /* opaque; light mode reuses a stored image of the motionless diorama */
      if (E.quality === 0) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(prog.restore.p); bindT(0, gl.TEXTURE_2D, cache.c); bindT(3, gl.TEXTURE_2D, cache.d);
        gl.uniform1i(prog.restore.u.uT, 0); gl.uniform1i(prog.restore.u.uD, 3); gl.bindVertexArray(E.emptyVao); gl.disable(gl.CULL_FACE); gl.depthFunc(gl.ALWAYS); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE);
        opaque(false); gl.disable(gl.CULL_FACE);
      } else { opaque(); backdrop(); }
      /* translucent */
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (waterMesh && waterMesh.count) {
        common(prog.water); gl.uniform3fv(prog.water.u.uA, hex(E.theme.water[0])); gl.uniform3fv(prog.water.u.uD, hex(E.theme.water[1]));
        gl.bindVertexArray(waterMesh.vao); gl.drawElements(gl.TRIANGLES, waterMesh.count, gl.UNSIGNED_INT, 0);
      }
      gl.depthMask(false);
      sprites(flats, nFlat);
      if (bubbles.length) {
        gl.enable(gl.CULL_FACE); common(prog.bubble); gl.uniform1f(prog.bubble.u.uShells, 0);
        for (var i = 0; i < bubbles.length; i++) { gl.uniformMatrix4fv(prog.bubble.u.uB, false, bubbles[i][1]); gl.uniform1f(prog.bubble.u.uOp, bubbles[i][2]); gl.bindVertexArray(bubbles[i][0].vao); gl.drawElements(gl.TRIANGLES, bubbles[i][0].count, gl.UNSIGNED_INT, 0); }
        gl.disable(gl.CULL_FACE);
      }
      sprites(bills, nBill);
      gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.bindVertexArray(null);
      E.frames++;
    };

    /* ---- particles ---- */
    var parts = [];
    E.burst = function (o) {
      // {cell,x,y,z,n,speed,up,size,life,cols,grav,add,spread,spin}
      for (var i = 0; i < o.n && parts.length < 500; i++) {
        var a = Math.random() * 6.283, s = (o.speed || 1) * (0.4 + Math.random() * 0.8), sp = (o.spread || 0) * Math.sqrt(Math.random());
        parts.push({ c: o.cell, x: o.x + Math.cos(a) * sp, y: o.y, z: o.z + Math.sin(a) * sp, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: (o.up || 0) * (0.6 + Math.random() * 0.7), g: o.grav === undefined ? 3 : o.grav, s: o.size * (0.6 + Math.random() * 0.8), l: 0, m: o.life * (0.7 + Math.random() * 0.6), col: hex(o.cols[i % o.cols.length]), add: o.add || 0, r: Math.random() * 6, vr: (Math.random() - 0.5) * (o.spin || 0), flip: o.flip ? 3 + Math.random() * 8 : 0 });
      }
    };
    E.clearParticles = function () { parts.length = 0; };
    E.particles = function (dt) {
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i]; p.l += dt; if (p.l > p.m) { parts.splice(i, 1); continue; }
        p.vy -= p.g * dt; var dr = Math.exp(-dt * 1.3); p.vx *= dr; p.vz *= dr; if (p.flip) p.vy = Math.max(p.vy, -0.9);
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.vr * dt;
        var k = p.l / p.m, op = Math.min(1, k * 8) * Math.min(1, (1 - k) * 2.5);
        E.spr(p.c, p.x, p.y, p.z, p.s, p.flip ? p.s * (0.15 + 0.85 * Math.abs(Math.cos(p.l * p.flip))) : p.s, p.r, p.col[0], p.col[1], p.col[2], op, p.add, false);
      }
    };
    var airR = rng(4242), AIR = []; for (var ai = 0; ai < 130; ai++) AIR.push([airR(), airR(), airR(), airR(), airR()]);
    function rainbow(h) { return [0, 0.333, 0.667].map(function (o) { return 0.62 + 0.42 * Math.cos(6.2832 * (h + o)); }); }
    // Fine glints under each chapter's falling leaves or petals: r, g, b, size, opacity, height.
    var MOTE = { petal: [1, 0.86, 0.50, 0.10, 0.70, 2.2], leaf: [0.84, 1, 0.42, 0.26, 0.62, 1.7], maple: [1, 0.74, 0.36, 0.11, 0.70, 2.0], snow: [0.80, 0.93, 1, 0.13, 0.85, 1.6], ember: [1, 0.84, 0.46, 0.09, 0.70, 2.4] };
    // Ambient life; a pure function of time so it never needs resetting.
    E.ambient = function (b) {
      var kind = E.theme.air, t = E.time, X = b.w + 5, Z = b.h + 5, n = { snow: 46, ember: 32, sakura: 88, firefly: 46, blizzard: 130, festival: 92, rainbow: 88 }[kind] || 24, el = kind, mote = MOTE[kind]; if (E.calm) n >>= 1;
      if (kind === 'mirror') (b.pond || []).forEach(function (c, i) { var k = (t * 0.32 + i * 0.37) % 1; E.spr(SPR.SPARK, c[0] + Math.sin(i * 5.1 + Math.floor(t * 0.32 + i * 0.37)) * 0.34, -0.02 + k * 0.25, c[1] + Math.cos(i * 3.7) * 0.34, 0.20, 0.20, 0, 1, 0.92, 0.86, Math.sin(k * 3.14) * 0.9, 0.8, false); });
      for (var i = 0; i < n; i++) {
        var a = AIR[i], x = -3 + a[0] * X, z = -3 + a[1] * Z, y, k;
        if (el === 'firefly' && i >= 12) {
          // Fireflies drift around the bears and breathe on and off.
          var fl = Math.max(0, Math.sin(t * (0.9 + a[3]) + a[4] * 40)); x += Math.sin(t * 0.5 + a[4] * 30) * 0.7; z += Math.cos(t * 0.43 + a[2] * 30) * 0.7; y = 0.35 + a[2] * 2.1 + Math.sin(t * 0.8 + a[3] * 20) * 0.25;
          E.spr(SPR.GLOW, x, y, z, 0.62, 0.62, 0, 0.72, 1, 0.32, fl * 0.75, 1, false); E.spr(SPR.SNOW, x, y, z, 0.085, 0.085, 0, 1, 1, 0.72, 0.25 + fl * 0.75, 0.3, false); continue;
        }
        if ((el === 'festival' && i >= 32) || el === 'rainbow') {
          k = (a[2] + t * (0.045 + a[3] * 0.035)) % 1; y = 4 - k * 4.7; x += Math.sin(t * 0.9 + a[4] * 20) * 0.35; z += Math.cos(t * 0.7 + a[4] * 9) * 0.3;
          var rc = el === 'rainbow' ? rainbow(a[0] + a[4] + t * 0.06) : [[1, 0.80, 0.22], [1, 0.95, 0.62], [1, 0.42, 0.30], [1, 0.62, 0.16]][i % 4], ro = Math.min(1, k * 6) * Math.min(1, (1 - k) * 6), fz = 0.10 + a[3] * 0.07;
          if (el === 'rainbow' && i % 3 === 0) E.spr(SPR.SPARK, x, y, z, fz * 2.2, fz * 2.2, t * 0.6, rc[0], rc[1], rc[2], ro * (0.55 + 0.45 * Math.sin(t * 3 + i)), 0.55, false);
          else E.spr(el === 'rainbow' && i % 3 === 1 ? SPR.STAR : SPR.CONF, x, y, z, fz, fz * (0.2 + 0.8 * Math.abs(Math.cos(t * 1.6 + a[4] * 30))), t * 1.1 + a[4] * 9, rc[0], rc[1], rc[2], ro * 0.95, 0, false);
          continue;
        }
        kind = { firefly: 'leaf', festival: 'ember', mirror: 'maple' }[el] || el;
        if (kind !== 'ember') {
          var sp = kind === 'snow' ? 0.30 + a[3] * 0.25 : 0.24 + a[3] * 0.2; k = (a[2] + t * sp / 4.6) % 1; y = 4 - k * 4.6;
          x += Math.sin(t * 0.7 + a[4] * 20) * 0.35 + k * 0.8; z += Math.cos(t * 0.5 + a[4] * 9) * 0.3;
          var op = Math.min(1, k * 6) * Math.min(1, (1 - k) * 6);
          if (kind === 'blizzard') { var fs = i % 5 ? 0.06 + a[4] * 0.07 : 0.15 + a[3] * 0.06; E.spr(SPR.SNOW, x, y, z, fs, fs, 0, 0.93, 0.97, 1, op * 0.92, 0.25, false); }
          else if (kind === 'sakura') { var ps = 0.13 + a[3] * 0.09; E.spr(SPR.PETAL, x, y, z, ps, ps * (0.35 + 0.65 * Math.abs(Math.cos(t * 1.3 + a[4] * 30))), t * 0.8 + a[4] * 9, 1, 0.60 + a[3] * 0.24, 0.74 + a[4] * 0.14, op * 0.95, 0, false); }
          else if (kind === 'snow') E.spr(SPR.SNOW, x, y, z, 0.05 + a[4] * 0.06, 0.05 + a[4] * 0.06, 0, 1, 1, 1, op * 0.85, 0.3, false);
          else if (kind === 'maple') { var mc = [[0.93, 0.27, 0.16], [0.98, 0.52, 0.16], [0.98, 0.72, 0.22]][i % 3]; E.spr(SPR.MAPLE, x, y, z, 0.17, 0.17 * (0.30 + 0.70 * Math.abs(Math.cos(t * 1.1 + a[4] * 30))), t * 0.7 + a[4] * 9, mc[0], mc[1], mc[2], op * 0.95, 0, false); }
          else if (kind === 'leaf') E.spr(SPR.LEAF, x, y, z, 0.075, 0.17 * (0.35 + 0.65 * Math.abs(Math.cos(t * 1.2 + a[4] * 30))), t * 0.9 + a[4] * 9, 0.52 + a[3] * 0.25, 0.80, 0.32, op * 0.92, 0, false);
          else E.spr(SPR.PETAL, x, y, z, 0.13, 0.13 * (0.35 + 0.65 * Math.abs(Math.cos(t * 1.3 + a[4] * 30))), t * 0.8 + a[4] * 9, 1, 0.72 + a[3] * 0.16, 0.80, op * 0.92, 0, false);
        } else if (kind === 'ember') {
          k = (a[2] + t * (0.05 + a[3] * 0.05)) % 1; y = -0.3 + k * 3.6; x += Math.sin(t + a[4] * 20) * 0.25;
          E.spr(SPR.GLOW, x, y, z, 0.13, 0.13, 0, 1, 0.70, 0.26, Math.sin(k * 3.14) * (0.55 + 0.45 * Math.sin(t * 6 + a[4] * 40)), 1, false);
        }
      }
      if (mote && !E.calm) for (i = E.quality ? 18 : 9; i--;) {
        a = AIR[129 - i]; k = Math.sin(t * (0.55 + a[3] * 0.6) + a[4] * 40); if (k <= 0) continue;
        E.spr(el === 'snow' ? SPR.SPARK : SPR.GLOW, -1 + a[0] * (X - 4) + Math.sin(t * 0.31 + a[4] * 30) * 0.5, 0.15 + a[2] * mote[5] + Math.sin(t * 0.45 + a[3] * 20) * 0.18, -1 + a[1] * (Z - 4) + Math.cos(t * 0.27 + a[2] * 30) * 0.5, mote[3] * (0.7 + a[4] * 0.6), mote[3] * (0.7 + a[4] * 0.6), 0, mote[0], mote[1], mote[2], k * mote[4], 0.75, false);
        if (el === 'leaf') E.spr(SPR.SNOW, -1 + a[0] * (X - 4) + Math.sin(t * 0.31 + a[4] * 30) * 0.5, 0.15 + a[2] * mote[5] + Math.sin(t * 0.45 + a[3] * 20) * 0.18, -1 + a[1] * (Z - 4) + Math.cos(t * 0.27 + a[2] * 30) * 0.5, 0.05, 0.05, 0, 1, 1, 0.75, k * 0.9, 0.3, false);
      }
      if (E.theme.spin) { var hue = rainbow(t * 0.12); for (i = 0; i < 3; i++) E.theme.rim[i] = hue[i] * 1.15; }
      function halo(h, i, k) { E.spr(SPR.GLOW, h[0], h[1], h[2], h[3], h[3], 0, h[4], h[5], h[6], (0.34 + 0.04 * Math.sin(t * 5 + i * 2)) * k, 1, false); }
      (b.halos || []).forEach(function (h, i) { halo(h, i, 1); }); (b.sides || []).forEach(function (s) { if (s.rise > 0.5) s.halos.forEach(function (h, i) { halo(h, i, s.rise * 2 - 1); }); });
    };
    init();
    return E;
  }

  /* ================= diorama ================= */
  // p: parsed level; o: {theme: optional replacement for the chapter's own, chapter, seed, goals: [{id,x,y,col}], stage: true for the title}
  function buildBoard(E, p, o) {
    var S = root.TactiSolver, th = o.theme || THEMES[o.chapter], b = new Builder(), f = new Builder(), wb = new Builder(), r = rng(o.seed * 131 + 7);
    var w = p.w, h = p.h, cx = (w - 1) / 2, cz = (h - 1) / 2, ch = th.like || o.chapter, x, y, k, MG = o.stage ? 0.68 : 0.40;
    var out = { w: w, h: h, theme: th, lights: [], halos: [], gates: [], switches: [], sides: [], pond: [], goals: o.goals || [] }, LT = out;
    var goalAt = {}; (o.goals || []).forEach(function (g) { goalAt[g.x + ',' + g.y] = g; });
    function kind(a, c) { return S.tileAt(p, a, c).kind; }
    // Side scenery is built in its own frame, so glow positions go through the builder matrix.
    function spot(a, c, d) { var m = b.m; return [m[0] * a + m[4] * c + m[8] * d + m[12], m[1] * a + m[5] * c + m[9] * d + m[13], m[2] * a + m[6] * c + m[10] * d + m[14]]; }
    function lamp(a, c, d, size) { var q = spot(a, c, d); if (LT.lights.length < 4) LT.lights.push(q); LT.halos.push(q.concat([size, 1, 0.62, 0.24])); }

    /* base: bevelled island with a plinth */
    b.mat(th.base, th.baseLayer, 0.1);
    // The island follows the occupied tiles: empty left, right and front corners are cut away.
    var cut = { l: -99, r: -99, f: -99, b: -99 };
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (o.stage || kind(x, y) !== 'void') { cut.l = Math.max(cut.l, y - x); cut.r = Math.max(cut.r, x - y); cut.f = Math.max(cut.f, x + y); cut.b = Math.max(cut.b, -x - y); }
    cut.l += 1 + MG * 1.5; cut.r += 1 + MG * 1.5; cut.f += 1 + MG * 1.5; cut.b += 1 + MG * 1.5;
    function outline(e) {
      var a = -0.5 - MG - e, X = w - 0.5 + MG + e, Z = h - 0.5 + MG + e, q = [[a, a], [a, Z], [X, Z], [X, a]], d = e * 1.414;
      [[-1, 1, cut.l + d], [1, -1, cut.r + d], [1, 1, cut.f + d]].concat(o.stage ? [] : [[-1, -1, cut.b + d]]).forEach(function (c) {
        var out = []; q.forEach(function (p, i) {
          var n = q[(i + 1) % q.length], dp = c[0] * p[0] + c[1] * p[1] - c[2], dn = c[0] * n[0] + c[1] * n[1] - c[2];
          if (dp <= 0) out.push(p); if ((dp < -0.05 && dn > 0.05) || (dp > 0.05 && dn < -0.05)) { var t = dp / (dp - dn); out.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } else if (dp > 0 && dp <= 0.05) out.push(p);
        }); q = out;
      });
      return q;
    }
    var we = Math.min(w, cut.r - 0.5 - MG * 0.66) - 0.27, he = Math.min(h, cut.l - 0.5 - MG * 0.66) - 0.27, rim = outline(0);
    b.slab(rim, 0.16, [[0.12, -0.24], [0.06, -0.255], [0.018, -0.30], [0, -0.36], [0, -0.98]], 0.5, th.baseTop, th.topLayer || th.baseLayer);
    b.mat(th.trim, th.baseLayer, 0.2).slab(outline(0.10), 0.2, [[0.07, -0.85], [0.02, -0.87], [0, -0.92], [0, -1.02], [0.04, -1.04]], 0.5, th.trim, th.baseLayer);
    if (ch === 1 || ch === 5) b.mat(ch === 1 ? '#d9a35f' : '#f0b53e', 0, ch === 5 ? 0.8 : 0.3).slab(outline(0.03), 0.16, [[0.03, -0.31], [0, -0.33], [0, -0.36], [0.03, -0.38]], 0.5, '#6f4526', 0);

    function tuft(a, c, d, s, col) { f.F = 1.6; f.mat(col, 0, 0); f.push().at(a, c, d).ball(s, s * 0.62, s, 12, 7).pop(); f.F = 0; }
    function stalk(a, c, d, H, R, lean) {
      b.push().at(a, c, d).rz(lean || 0); var seg = 0.34, t = 0, pts = [[R, 0]], ga = hex('#79ac4c'), gb = hex('#b9d98a');
      while (t < H) { t = Math.min(H, t + seg); pts.push([R * 0.95, t - 0.05], [R * 1.16, t - 0.022], [R * 0.97, t + 0.004]); }
      pts.push([0, H + 0.005]); b.mat('#79ac4c', 0, 0.42).lathe(pts, 8, { paint: function (q) { return { c: mix3(gb, ga, smooth(0.0, 0.07, Math.abs(((q[1] + 0.02) % seg + seg) % seg - 0) < seg / 2 ? ((q[1] + 0.02) % seg + seg) % seg : seg - ((q[1] + 0.02) % seg))) }; } });
      b.pop();
    }
    function leaves(a, c, d, n, s) { b.mat('#6fb04a', 0, 0.25); for (var i = 0; i < n; i++) { b.C = hex(i % 2 ? '#5d9c40' : '#86c25a'); b.push().at(a, c, d).ry(r() * 6.28).rz(-0.5 - r() * 0.7).at(s * 0.8, 0, 0).ball(s, 0.012, s * 0.2, 8, 5).pop(); } }
    function rock(a, c, d, s, col, moss) {
      for (var i = 0; i < 3; i++) b.mat(mix3(hex(col), [1, 1, 1], r() * 0.14), LAYER.STONE, 0.12).push().at(a + (r() - 0.5) * s * 0.7, c + s * (0.32 - i * 0.05), d + (r() - 0.5) * s * 0.7).ry(r() * 3).rz((r() - 0.5) * 0.5).box(s * (1.15 - i * 0.2), s * (0.95 - i * 0.18), s * (1 - i * 0.12), s * 0.3, { seg: 2, keepBottom: true }).pop();
      if (moss) tuft(a, c + s * 0.72, d, s * 0.42, moss);
    }
    function lantern(a, c, d, s, col, light) {
      b.mat('#3b2016', 0, 0.3).push().at(a, c + 0.60 * s, d).cyl(0.17 * s, 0.13 * s, 0.09 * s, 14).pop().push().at(a, c - 0.06 * s, d).cyl(0.13 * s, 0.17 * s, 0.09 * s, 14).pop();
      b.mat(col, LAYER.PAPER, 0.1, 0.40); b.push().at(a, c, d).lathe([[0.16 * s, 0.02 * s], [0.28 * s, 0.14 * s], [0.33 * s, 0.31 * s], [0.28 * s, 0.48 * s], [0.16 * s, 0.61 * s]], 18).pop();
      if (light) lamp(a, c + 0.3 * s, d, 1.9 * s); else LT.halos.push(spot(a, c + 0.3 * s, d).concat([1.3 * s, 1, 0.58, 0.22]));
    }
    function stoneLantern(a, c, d, s) {
      b.mat(ch === 4 ? '#c3cfe6' : '#b8b6a4', LAYER.STONE, 0.12).push().at(a, c, d).sc(s);
      b.push().cyl(0.20, 0.16, 0.10, 10).pop().push().at(0, 0.1, 0).cyl(0.075, 0.075, 0.28, 8).pop().push().at(0, 0.37, 0).cyl(0.12, 0.19, 0.08, 6).pop();
      b.mat('#ffc56a', 0, 0, 0.9).push().at(0, 0.45, 0).cyl(0.12, 0.12, 0.17, 6).pop();
      b.mat(ch === 4 ? '#f4f9ff' : '#a4a596', ch === 4 ? LAYER.SNOW : LAYER.STONE, 0.12).push().at(0, 0.62, 0).lathe([[0, 0], [0.27, 0], [0.25, 0.05], [0.07, 0.17], [0, 0.18]], 6, { flat: true }).pop().push().at(0, 0.81, 0).ball(0.05, 0.06, 0.05, 8).pop();
      b.pop(); lamp(a, c + 0.54 * s, d, 1.3);
    }
    function bonsai(a, c, d) {
      b.mat('#3f6f86', 0, 0.55).push().at(a, c, d).lathe([[0, 0], [0.13, 0], [0.19, 0.10], [0.17, 0.11], [0, 0.10]], 16).pop();
      b.mat('#6d4526', 0, 0.1).limb([a, c + 0.08, d], [a + 0.05, c + 0.24, d], 0.035, 0.026).limb([a + 0.05, c + 0.24, d], [a - 0.05, c + 0.36, d], 0.026, 0.016);
      tuft(a - 0.06, c + 0.40, d, 0.15, '#5c9145'); tuft(a + 0.12, c + 0.29, d + 0.03, 0.10, '#6ba351');
    }

    // A small tree: bent trunk, two boughs and puffs of foliage.
    function tree(a, c, d, k, cols, bark) {
      b.mat(bark, 0, 0.1).limb([a, c, d], [a + 0.05 * k, c + 0.62 * k, d], 0.085 * k, 0.055 * k, 10).limb([a + 0.05 * k, c + 0.62 * k, d], [a - 0.26 * k, c + 1.02 * k, d + 0.04], 0.05 * k, 0.025 * k, 8).limb([a + 0.05 * k, c + 0.60 * k, d], [a + 0.32 * k, c + 0.98 * k, d], 0.05 * k, 0.025 * k, 8);
      [[-0.30, 1.10, 0.02, 0.27], [0.34, 1.04, 0.04, 0.26], [0.02, 1.32, 0, 0.32], [0.02, 1.02, 0.12, 0.24], [-0.12, 1.20, -0.12, 0.24], [0.24, 1.24, -0.08, 0.22]].forEach(function (q, i) { tuft(a + q[0] * k, c + q[1] * k, d + q[2] * k, q[3] * k, cols[i % cols.length]); });
    }
    function pine(a, c, d, k) {
      b.mat('#6b4a34', 0, 0.1).push().at(a, c, d).cyl(0.06 * k, 0.05 * k, 0.3 * k, 8).pop();
      for (var i = 0; i < 4; i++) { var R = (0.40 - i * 0.085) * k, yy = c + (0.18 + i * 0.27) * k; b.mat(i % 2 ? '#3f7f74' : '#4a8f7f', 0, 0.1).push().at(a, yy, d).cone(R, 0.40 * k, 12).pop(); b.mat('#ffffff', LAYER.SNOW, 0.15).push().at(a, yy + 0.115 * k, d).cone(R * 0.78, 0.31 * k, 12).pop(); }
    }
    function fallen(a, c, d, n, sp) { for (var i = 0; i < n; i++) { b.mat(['#e2502f', '#f08c2e', '#f6b63e', '#c93f2c'][r() * 4 | 0], 0, 0.1).push().at(a + (r() - 0.5) * sp, c + i * 0.002, d + (r() - 0.5) * sp).ry(r() * 6); for (var j = 0; j < 3; j++) b.push().ry((j - 1) * 0.8).at(0.045, 0, 0).ball(0.055, 0.008, 0.022, 7, 4).pop(); b.pop(); } }
    var REDS = ['#e8502f', '#f58a2c', '#f9b53c', '#d8402f'];

    /* tiles */
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var t = S.tileAt(p, x, y), jig = r(), g = goalAt[x + ',' + y], chk = (x + y) % 2;
      if (t.kind === 'void') {
        if (o.stage || y - x > cut.l - 0.9 || x - y > cut.r - 0.9 || x + y > cut.f - 0.9) continue;
        // Nothing to stand on: low scenery well below the walking surface.
        if (ch === 2) { tuft(x + (r() - 0.5) * 0.4, -0.24, y + (r() - 0.5) * 0.4, 0.13 + r() * 0.08, '#6f9e42'); if (jig > 0.5) { b.mat(jig > 0.75 ? '#ffffff' : '#fff3b8', 0, 0.1); for (k = 0; k < 3; k++) b.push().at(x + (r() - 0.5) * 0.7, -0.19, y + (r() - 0.5) * 0.7).ball(0.035, 0.03, 0.035, 8, 5).pop(); } }
        else if (ch === 3) { if (jig > 0.35) tuft(x + (r() - 0.5) * 0.4, -0.25, y + (r() - 0.5) * 0.4, 0.11 + r() * 0.07, jig > 0.7 ? '#a8983c' : '#c98a34'); fallen(x, -0.225, y, 4, 0.9); }
        else if (ch === 4) { b.mat('#f4faff', LAYER.SNOW, 0.1).push().at(x + (r() - 0.5) * 0.3, -0.26, y + (r() - 0.5) * 0.3).ball(0.32, 0.1, 0.26, 14, 8).pop(); if (jig > 0.6) { b.mat('#bfe2ff', 0, 0.9, 0.2); for (k = 0; k < 2; k++) b.push().at(x + (r() - 0.5) * 0.6, -0.25, y + (r() - 0.5) * 0.6).rz((r() - 0.5) * 0.6).cone(0.06, 0.16 + r() * 0.1, 5).pop(); } }
        else if (ch === 1) { if (jig > 0.4) b.mat('#8d2f3c', 0, 0.08).push().at(x, -0.18, y).box(0.56, 0.1, 0.56, 0.05, { seg: 2 }).pop(); }
        else if (jig > 0.45) { b.mat(jig > 0.72 ? '#b3202c' : '#8f1c34', 0, 0.12).push().at(x, -0.18, y).box(0.54, 0.11, 0.54, 0.05, { seg: 2 }).pop(); b.mat('#f2bd46', 0, 0.7).push().at(x, -0.125, y).ball(0.05, 0.02, 0.05, 10, 6).pop(); }
        continue;
      }
      if (t.kind === 'water') {
        var e = [kind(x - 1, y), kind(x + 1, y), kind(x, y - 1), kind(x, y + 1)];
        out.pond.push([x, y]);
        b.mat(th.water[1], 0, 0).push().at(x, -0.19, y).box(1, 0.02, 1, 0.001).pop();
        var n0 = wb.n, fl = e.map(function (q) { return q === 'water' ? 0 : 1; });
        [[-0.5, -0.5, 0, 0], [0.5, -0.5, 1, 0], [0.5, 0.5, 1, 1], [-0.5, 0.5, 0, 1]].forEach(function (q) { wb.E = fl[3]; wb.vert(x + q[0], -0.09, y + q[1], 0, 1, 0, q[2], q[3], fl); });
        wb.tri(n0, n0 + 1, n0 + 2); wb.tri(n0, n0 + 2, n0 + 3);
        [[-0.5, 0, 1], [0.5, 0, 1], [0, -0.5, 0], [0, 0.5, 0]].forEach(function (q, i) {
          if (e[i] !== 'void') return;
          b.mat(mix3(hex(th.edge), [0, 0, 0], 0.12), LAYER.STONE, 0.15).push().at(x + q[0] * 0.98, -0.13, y + q[1] * 0.98).box(q[2] ? 0.09 : 1.06, 0.2, q[2] ? 1.06 : 0.09, 0.03).pop();
        });
        if (ch === 2 && jig > 0.72 && !g) {
          b.mat('#5fae52', 0, 0.35).push().at(x + 0.27, -0.083, y - 0.27).cyl(0.13, 0.13, 0.014, 14).pop();
          if (jig > 0.86) { b.mat('#ffc2d6', 0, 0.2); for (k = 0; k < 6; k++) b.push().at(x + 0.27, -0.06, y - 0.27).ry(k * 1.047).rz(0.7).at(0.045, 0, 0).ball(0.05, 0.012, 0.024, 8, 5).pop(); b.mat('#ffe27a', 0, 0.1, 0.2).push().at(x + 0.27, -0.045, y - 0.27).ball(0.022).pop(); }
        }
        if (ch === 3 && jig > 0.55 && !g) fallen(x + 0.2, -0.082, y - 0.22, 2, 0.4);
        continue;
      }
      if (t.kind === 'ice') {
        b.mat('#a6dcf4', 0, 0.75).push().at(x, -0.12, y).box(0.98, 0.24, 0.98, 0.045, { top: LAYER.ICE, topC: '#ffffff', side: 0 }).pop();
      } else if (t.kind === 'wall') {
        if (ch === 1) {
          b.push(); if (th.lowWall) b.at(0, -0.24, 0).sc(1, th.lowWall, 1).at(0, 0.24, 0); // low tea chests keep a crowded board readable
          b.mat('#a8713f', LAYER.PLANK, 0.25).push().at(x, 0.13, y).box(0.92, 0.74, 0.92, 0.05, { seg: 2, topC: '#c98f55' }).pop();
          b.mat('#c58a50', LAYER.PLANK, 0.2);
          [0.32, 0.0].forEach(function (yy) { b.push().at(x, yy, y + 0.455).box(0.76, 0.26, 0.04, 0.02).pop().push().at(x + 0.455, yy, y).box(0.04, 0.26, 0.76, 0.02).pop(); });
          b.mat('#e8c15c', 0, 0.8); [0.32, 0.0].forEach(function (yy) { b.push().at(x, yy, y + 0.485).ball(0.034, 0.034, 0.02, 10, 6).pop().push().at(x + 0.485, yy, y).ball(0.02, 0.034, 0.034, 10, 6).pop(); });
          if (jig > 0.5) bonsai(x, 0.5, y);
          else { b.mat(jig > 0.25 ? '#3d7fa3' : '#b5483f', 0, 0.7).push().at(x, 0.5, y).lathe([[0, 0], [0.09, 0], [0.15, 0.12], [0.06, 0.25], [0.085, 0.3], [0.06, 0.3], [0, 0.25]], 18).pop(); b.mat('#7a5a34', 0, 0.1).limb([x, 0.76, y], [x + 0.05, 0.96, y], 0.01, 0.008).limb([x, 0.76, y], [x - 0.07, 0.92, y], 0.01, 0.008); b.mat('#ffb7cb', 0, 0.1); [[0.05, 0.97], [-0.07, 0.93], [0.02, 0.88], [-0.03, 0.84]].forEach(function (q) { b.push().at(x + q[0], q[1], y).ball(0.036).pop(); }); }
          b.pop();
        } else if (ch === 2) {
          b.mat('#8d9a6a', LAYER.GRASS, 0.05).push().at(x, -0.12, y).box(0.98, 0.24, 0.98, 0.06, { seg: 2 }).pop();
          if (jig > 0.8) { stoneLantern(x, 0, y, 0.92); tuft(x + 0.28, 0.0, y + 0.25, 0.12, '#79a94a'); }
          else { rock(x, 0, y, 0.6, '#9a9c90', '#6f9f45'); tuft(x + 0.32, 0.0, y + 0.28, 0.11, '#86b454'); tuft(x - 0.3, 0.0, y + 0.32, 0.09, '#6b9a41'); }
        } else if (ch === 3) {
          b.mat('#a08a48', LAYER.GRASS, 0.05).push().at(x, -0.12, y).box(0.98, 0.24, 0.98, 0.06, { seg: 2 }).pop();
          if (jig > 0.72) { b.mat('#8a5a3a', LAYER.PLANK, 0.1).push().at(x, 0, y).cyl(0.30, 0.25, 0.34, 14).pop(); b.mat('#e9c691', 0, 0.1).push().at(x, 0.335, y).cyl(0.22, 0.22, 0.012, 18).pop(); fallen(x, 0.355, y, 3, 0.3); tuft(x + 0.30, 0.0, y + 0.28, 0.10, '#b99a3a'); }
          else { rock(x, 0, y, 0.50, '#a99684', null); for (k = 0; k < 3; k++) { a = k * 2.1 + jig * 9; tuft(x + Math.cos(a) * 0.17, 0.44 + (k % 2) * 0.10, y + Math.sin(a) * 0.17, 0.19, REDS[(k + (jig * 8 | 0)) % 4]); } fallen(x + 0.18, 0.008, y + 0.34, 3, 0.5); }
        } else if (ch === 4) {
          b.mat('#f2f8ff', LAYER.SNOW, 0.15).push().at(x, -0.1, y).box(0.98, 0.3, 0.98, 0.1, { seg: 2 }).pop();
          if (jig > 0.78) stoneLantern(x, 0.04, y, 0.86);
          else if (jig > 0.56) pine(x, 0.02, y, 0.66);
          else {
            rock(x, 0.02, y, 0.54, '#a9b9da');
            b.mat('#ffffff', LAYER.SNOW, 0.2).push().at(x, 0.46, y).ball(0.24, 0.09, 0.22, 12, 7).pop();
            b.mat('#a5d8ff', 0, 0.9, 0.25); for (k = 0; k < 3; k++) b.push().at(x + 0.26 - k * 0.09, 0.02, y + 0.26 + k * 0.05).rz(0.3 - k * 0.3).cone(0.065, 0.3 - k * 0.05, 5).pop();
          }
        } else {
          b.mat('#8f2f22', LAYER.PLANK, 0.3).push().at(x, 0.05, y).box(0.9, 0.58, 0.9, 0.05, { seg: 2, topC: '#b0452c' }).pop();
          b.mat('#f4bd45', 0, 0.85); [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(function (q) { b.push().at(x + q[0] * 0.42, 0.06, y + q[1] * 0.42).box(0.11, 0.52, 0.11, 0.02).pop(); });
          [[0, 0.455, 0], [0.455, 0, 1], [0, -0.455, 0], [-0.455, 0, 1]].forEach(function (q) { b.push().at(x + q[0], 0.08, y + q[1]).ball(q[2] ? 0.02 : 0.075, 0.075, q[2] ? 0.075 : 0.02, 14, 8).pop(); });
          if (jig > 0.3) lantern(x, 0.4, y, 0.74, jig > 0.65 ? '#ffb03a' : '#ffd050', jig > 0.5);
          else { b.mat('#f4bd45', 0, 0.85).push().at(x, 0.34, y).lathe([[0, 0], [0.16, 0], [0.12, 0.05], [0.24, 0.16], [0.25, 0.24], [0.21, 0.24], [0, 0.20]], 20).pop(); b.mat('#ff8a3a', 0, 0.3); for (k = 0; k < 4; k++) b.push().at(x + Math.cos(k * 1.57) * 0.09 * (k ? 1 : 0), 0.60 + (k ? 0 : 0.08), y + Math.sin(k * 1.57) * 0.09).ball(0.085, undefined, undefined, 12, 8).pop(); }
        }
        continue;
      } else {
        // Floor, switch and gate share the chapter's walking surface.
        b.push().at(x, -0.12, y); if (ch === 1 && chk) b.ry(Math.PI / 2);
        b.mat(th.edge, 0, ch === 5 ? 0.6 : 0.1).box(0.97, 0.24, 0.97, 0.04, { top: th.floor, topC: th.tint[chk], side: 0 }); b.pop();
        if (ch === 2 && jig > 0.45 && !g) { tuft(x + (jig > 0.7 ? 0.42 : -0.42), -0.03, y + 0.41, 0.07, '#7daa4b'); }
        if (ch === 3 && jig > 0.62 && !g) fallen(x - 0.30, 0.008, y - 0.30, 2, 0.24);
        if (ch === 4 && jig > 0.6 && !g) { b.mat('#ffffff', LAYER.SNOW, 0.1).push().at(x - 0.37, -0.01, y - 0.38).ball(0.12, 0.05, 0.1, 10, 6).pop(); }
      }
      if (t.kind === 'switch') {
        b.mat('#8b6a3a', 0, 0.6).push().at(x, 0, y).lathe([[0.45, 0], [0.45, 0.035], [0.42, 0.05], [0.37, 0.05], [0.36, 0.0]], 30).pop();
        out.switches.push({ x: x, y: y, id: t.id, press: 0 });
      }
      if (t.kind === 'gate') {
        var pass = function (q) { return q !== 'void' && q !== 'wall'; };
        var lr = pass(kind(x - 1, y)) + pass(kind(x + 1, y)), ud = pass(kind(x, y - 1)) + pass(kind(x, y + 1)), alongZ = lr >= ud, col = GATE_COL[t.id];
        // Two posts with glowing caps; the door between them is dynamic.
        [-1, 1].forEach(function (s) {
          var px = x + (alongZ ? 0 : s * 0.42), pz = y + (alongZ ? s * 0.42 : 0);
          b.mat('#7b4a2a', LAYER.PLANK, 0.2).push().at(px, 0.36, pz).box(0.13, 0.76, 0.13, 0.03).pop();
          b.mat(col, 0, 0.4, 0.15).push().at(px, 0.76, pz).box(0.19, 0.07, 0.19, 0.025).pop().push().at(px, 0.85, pz).ball(0.07, 0.07, 0.07, 12, 8).pop();
          b.mat('#3f3f46', 0, 0.3).push().at(px, 0.03, pz).box(0.18, 0.1, 0.18, 0.02).pop();
        });
        b.mat(col, 0, 0.2).push().at(x, 0, y).cyl(0.34, 0.34, 0.008, 26).pop().push().at(x, 0.0095, y).ry(Math.PI / 4).quad(0.46, LAYER.SYM + t.id - 1).pop(); // symbol inlay
        out.gates.push({ x: x, y: y, id: t.id, alongZ: alongZ, open: 0 });
      }
      if (g) {
        // Lotus cushion with the owner's face.
        var gc = hex(g.col), lift = t.kind === 'switch' ? 0.05 : 0;
        for (k = 0; k < 12; k++) { b.mat(mix3(gc, [1, 1, 1], k % 2 ? 0.02 : 0.24), 0, 0.2, 0.05).push().at(x, 0.02 + lift, y).ry(k * Math.PI / 6).rz(k % 2 ? 0.10 : 0.24).at(0.32, 0, 0).ball(0.135, 0.028, 0.085, 10, 6).pop(); }
        b.mat(mix3(gc, [1, 1, 1], 0.1), 0, 0.2, 0.1).push().at(x, lift, y).lathe([[0.36, 0], [0.37, 0.03], [0.34, 0.055], [0, 0.06]], 28).pop();
        b.mat('#fff4de', 0, 0.1, 0.06).push().at(x, lift + 0.05, y).lathe([[0.31, 0], [0.305, 0.012], [0, 0.014]], 28).pop();
      }
    }

    /* title backdrop */
    var X0 = -0.5 - MG * 0.66, Z0 = X0, n, i, H, a;
    if (o.stage) {
      H = 2.3; n = Math.max(3, Math.round((we + 0.7) / 1.02)); var SL = we + 0.75, sp = SL / n; b.push().at(-0.62, -0.24, Z0);
      for (i = 0; i < n; i++) b.mat('#ffffff', LAYER.SHOJI, 0.05, 0.10).push().at((i + 0.5) * sp, H / 2 + 0.05, (i % 2) * 0.03).box(sp - 0.05, H - 0.1, 0.03, 0.004).pop();
      b.mat('#8a5a32', LAYER.PLANK, 0.25); for (i = 0; i <= n; i++) b.push().at(i * sp, H / 2, 0.015).box(0.07, H, 0.10, 0.015).pop();
      b.push().at(SL / 2, H + 0.02, 0.015).box(SL + 0.2, 0.10, 0.15, 0.03).pop().push().at(SL / 2, 0.03, 0.015).box(SL + 0.1, 0.07, 0.13, 0.02).pop(); b.pop();
      [6.35, 10.6].forEach(function (lx) { lantern(lx, 1.62, 0.1, 0.62, '#ffd99a', true); b.mat('#4a2c18', 0, 0.1).limb([lx, 2.0, 0.1], [lx, 3.2, 0.1], 0.012, 0.012); });
    }

    /* Scenery on all four edges and corners. Each piece is its own mesh and only
     * stands up while it is behind the board, so no camera angle hides a tile. */
    function edge(L) { // local frame: x runs along the edge, +z points at the board, y = 0 is the ground
      var i, a, H, n, m;
      if (ch === 1) {
        H = 1.10; n = Math.max(1, Math.round(L / 1.02)); var pw = L / n;
        for (i = 0; i < n; i++) b.mat('#ffffff', LAYER.SHOJI, 0.05, 0.10).push().at((i + 0.5) * pw, H / 2 + 0.05, (i % 2) * 0.03).box(pw - 0.05, H - 0.1, 0.03, 0.004).pop();
        b.mat('#8a5a32', LAYER.PLANK, 0.25); for (i = 0; i <= n; i++) b.push().at(i * pw, H / 2, 0.015).box(0.07, H, 0.10, 0.015).pop();
        b.push().at(L / 2, H + 0.02, 0.015).box(L + 0.16, 0.10, 0.15, 0.03).pop().push().at(L / 2, 0.03, 0.015).box(L + 0.1, 0.07, 0.13, 0.02).pop();
        b.mat('#5f7f86', LAYER.PLANK, 0.25).push().at(L / 2, H + 0.11, 0).box(L + 0.24, 0.07, 0.34, 0.03).pop();
      } else if (ch === 2) {
        for (a = 0.04; a < L; a += 0.30) b.mat(a * 10 % 2 > 1 ? '#c7a566' : '#b8955a', 0, 0.25).push().at(a, 0, 0.06).cyl(0.05, 0.05, 0.50 + 0.05 * Math.sin(a * 9), 8).pop();
        b.mat('#8a6a3c', 0, 0.2).limb([0, 0.34, 0.09], [L, 0.34, 0.09], 0.03, 0.03);
        for (i = 0; i < L * 2.1; i++) { a = 0.1 + i / 2.1 + r() * 0.15; if (a > L) break; H = 0.95 + r() * 0.75; stalk(a, 0, -0.06 - r() * 0.05, H, 0.045 + r() * 0.02, (r() - 0.5) * 0.10); if (i % 2) leaves(a, H - 0.22, -0.08, 6, 0.22); }
        for (i = 0; i < L * 2; i++) tuft(i * 0.5 + 0.1, 0.02, 0.16, 0.08 + r() * 0.06, i % 3 ? '#79a848' : '#8dba58');
      } else if (ch === 3) {
        for (a = 0.06; a < L; a += 0.62) { b.mat('#7a4c30', LAYER.PLANK, 0.15).push().at(a, 0, 0.10).cyl(0.05, 0.05, 0.46, 8).pop(); b.mat('#c23f2c', 0, 0.3).push().at(a, 0.43, 0.10).cyl(0.062, 0.05, 0.05, 8).pop(); }
        b.mat('#e2c48a', 0, 0.1); for (a = 0.06; a + 0.62 < L; a += 0.62) b.tube([[a, 0.36, 0.10], [a + 0.155, 0.30, 0.10], [a + 0.31, 0.28, 0.10], [a + 0.465, 0.30, 0.10], [a + 0.62, 0.36, 0.10]], 0.016, 6);
        n = Math.max(1, Math.round(L / 1.15)); for (i = 0; i < n; i++) tree((i + 0.5) * L / n + (r() - 0.5) * 0.2, 0, -0.06, 0.74 + r() * 0.22, i % 2 ? ['#e8502f', '#f0702e', '#d8402f'] : ['#f9b53c', '#f58a2c', '#f7a035'], '#6b4030');
        for (i = 0; i < L * 1.5; i++) fallen(i / 1.5 + 0.3, 0.012, 0.15, 2, 0.3);
      } else if (ch === 4) {
        m = Math.max(1, Math.round(L / 1.5)); H = 1.12;
        b.mat('#3f6fa8', LAYER.PLANK, 0.3); for (i = 0; i <= m; i++) b.push().at(i * L / m, H / 2, 0).box(0.11, H, 0.11, 0.02).pop();
        b.push().at(L / 2, H, 0).box(L + 0.24, 0.09, 0.14, 0.02).pop().push().at(L / 2, 0.40, 0).box(L, 0.05, 0.06, 0.015).pop().push().at(L / 2, 0.22, 0).box(L, 0.05, 0.06, 0.015).pop();
        b.mat('#f2c65a', 0, 0.7); for (i = 0; i <= m; i++) b.push().at(i * L / m, 0.88, 0).box(0.125, 0.04, 0.125, 0.01).pop();
        b.mat('#ffffff', LAYER.SNOW, 0.15).push().at(L / 2, H + 0.09, 0).box(L + 0.32, 0.11, 0.26, 0.05, { seg: 2 }).pop();
        for (a = 0.05; a < L; a += 0.36) b.push().at(a + r() * 0.1, 0.02, 0.05).ball(0.26, 0.11 + r() * 0.07, 0.17, 12, 7).pop();
        b.mat('#c9ecff', 0, 0.95, 0.22); for (a = 0.12; a < L; a += 0.17) b.push().at(a + r() * 0.06, H - 0.03, 0.05).rx(Math.PI).cone(0.024, 0.10 + r() * 0.15, 6).pop();
      } else {
        m = Math.max(1, Math.round(L / 1.7)); H = 1.40;
        for (i = 0; i <= m; i++) { b.mat('#b3301f', 0, 0.55).push().at(i * L / m, 0, 0).cyl(0.085, 0.085, H, 14).pop(); b.mat('#ffc94e', 0, 0.9); [0.02, H - 0.20].forEach(function (yy) { b.push().at(i * L / m, yy, 0).cyl(0.105, 0.105, 0.09, 14).pop(); }); }
        b.mat('#8f2618', LAYER.PLANK, 0.35).push().at(L / 2, H, 0).box(L + 0.34, 0.13, 0.18, 0.03).pop(); b.mat('#ffc94e', 0, 0.9).push().at(L / 2, H + 0.085, 0).box(L + 0.40, 0.045, 0.22, 0.015).pop();
        b.mat('#d9952c', LAYER.PLANK, 0.5, 0.06).push().at(L / 2, 0.24, -0.01).box(L, 0.42, 0.05, 0.02).pop();
        b.mat('#ffd468', 0, 0.85, 0.08); for (a = 0.22; a < L - 0.1; a += 0.42) b.push().at(a, 0.24, 0.022).ball(0.10, 0.10, 0.016, 16, 8).pop();
        for (i = 0; i < m; i++) { a = (i + 0.5) * L / m; b.mat('#3a1712', 0, 0).limb([a, 1.02, 0], [a, H, 0], 0.012, 0.012); lantern(a, 0.62, 0, 0.72, i % 2 ? '#ffd050' : '#ffab35', i === (m >> 1)); }
      }
    }
    function corner() { // same frame, origin at the middle of the corner
      if (ch === 1) { b.mat('#47708a', 0, 0.55).push().at(0, 0, 0.02).lathe([[0, 0], [0.17, 0], [0.25, 0.20], [0.22, 0.22], [0, 0.20]], 18).pop(); tree(0, 0.16, 0.02, 0.98, ['#ffc3d6', '#ffaac5', '#ffd6e2'], '#6b4630'); }
      else if (ch === 2) { stoneLantern(0, 0, 0.04, 1.25); rock(0.42, 0, 0, 0.30, '#9a9c90', '#6f9f45'); rock(-0.42, 0, 0, 0.24, '#8f9184', '#7fae4d'); }
      else if (ch === 3) { tree(0, 0, 0, 1.30, REDS, '#6b4030'); fallen(0, 0.012, 0.12, 7, 0.7); }
      else if (ch === 4) { pine(0, 0, 0, 1.28); b.mat('#ffffff', LAYER.SNOW, 0.1).push().at(0, 0, 0.05).ball(0.36, 0.12, 0.24, 14, 8).pop(); }
      else { b.mat('#8f2618', LAYER.PLANK, 0.35).push().at(0, 0, 0).cyl(0.24, 0.20, 0.30, 8).pop(); b.mat('#ffc94e', 0, 0.9).push().at(0, 0.28, 0).cyl(0.26, 0.26, 0.05, 8).pop(); lantern(0, 0.42, 0, 1.45, '#ffcf4a', true); }
    }
    var poly = o.stage ? [] : outline(0), B0 = b, F0 = f;
    poly.forEach(function (p, i) {
      var q = poly[(i + 1) % poly.length], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz), mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
      if (L < 0.3) return;
      // Outward normal, turned away from the middle of the island.
      var N = [dz / L, -dx / L]; if (N[0] * (mx - cx) + N[1] * (mz - cz) < 0) N = [-N[0], -N[1]];
      var diag = Math.abs(N[0]) > 0.3 && Math.abs(N[1]) > 0.3, ry = Math.atan2(-N[0], -N[1]), len = L - 0.30; if (!diag && len < 0.9) return;
      var side = { n: N, corner: diag, rise: 0, lights: [], halos: [], top: (diag ? [0, 1.40, 1.0, 1.75, 1.35, 0.85] : [0, 1.0, 1.25, 1.05, 1.0, 1.28])[ch] }; LT = side; b = new Builder(); f = new Builder();
      [b, f].forEach(function (u) { u.at(mx - N[0] * MG * 0.36, -0.24, mz - N[1] * MG * 0.36).ry(ry); if (!diag) u.at(-len / 2, 0, 0); });
      if (diag) corner(); else edge(len);
      var hx = Math.cos(ry) * len / 2, hz = -Math.sin(ry) * len / 2; side.pts = diag ? [[mx, side.top, mz]] : [[mx - hx, side.top, mz - hz], [mx + hx, side.top, mz + hz]];
      side.solid = E.mesh(b); side.foliage = E.mesh(f); out.sides.push(side);
    });
    b = B0; f = F0; LT = out;

    out.solid = E.mesh(b); out.foliage = E.mesh(f); out.water = E.mesh(wb);
    out.rim = outline(-0.10); // the walkway around the tiles, where friends gather after a win
    out.bounds = []; outline(0.10).forEach(function (q) { out.bounds.push([q[0], -1.04, q[1]], [q[0], -0.24, q[1]]); });
    // A side stands while the camera is on the opposite half of the board.
    out.stands = function (s, az) { var d = s.n[0] * Math.sin(az) + s.n[1] * Math.cos(az); return s.corner ? d < -0.8 : d < -0.3; };
    out.boundsAt = function (az) { var p = out.bounds.slice(); if (o.stage) p.push([X0, 1.25, Z0]); out.sides.forEach(function (s) { if (out.stands(s, az)) p = p.concat(s.pts); }); return p; };
    out.center = [cx, 0, cz]; out.radius = Math.hypot(w + 1.6, h + 1.6) / 2 + 0.35;
    out.dispose = function () { E.free(out.solid); E.free(out.foliage); E.free(out.water); out.sides.forEach(function (s) { E.free(s.solid); E.free(s.foliage); }); };
    return out;
  }

  /* Shared dynamic props: crate, bubble, switch plates, gate doors, arrow. */
  function buildProps(E) {
    var P = { plate: [], door: [] }, b = new Builder(), k;
    b.mat('#e3a45c', LAYER.CRATE, 0.15).push().at(0, 0.37, 0).box(0.76, 0.74, 0.76, 0.045, { seg: 2 }).pop(); P.crate = E.mesh(b);
    b = new Builder(); b.ball(1, 1, 1, 32, 20); P.bubble = E.mesh(b);
    // Hint arrow: chunky extruded arrow with a white rim, tip at the origin, facing +Z.
    b = new Builder(); var arrow = function (g, z0, z1) {
      var o = [[0, -g * 1.5], [0.27 + g * 1.25, 0.27 + g], [0.115 + g, 0.27 + g], [0.115 + g, 0.56 + g], [-0.115 - g, 0.56 + g], [-0.115 - g, 0.27 + g], [-0.27 - g * 1.25, 0.27 + g]], i, n;
      [[z1, 1], [z0, -1]].forEach(function (f) { n = b.n; o.forEach(function (p) { b.vert(p[0], p[1], f[0], 0, 0, f[1], 0, 0); }); b.tri(n, n + 1, n + 6); b.tri(n + 2, n + 3, n + 4); b.tri(n + 2, n + 4, n + 5); });
      for (i = 0; i < 7; i++) { var p = o[i], q = o[(i + 1) % 7], dx = q[0] - p[0], dy = q[1] - p[1]; n = b.n; [[p, z0], [q, z0], [q, z1], [p, z1]].forEach(function (e) { b.vert(e[0][0], e[0][1], e[1], dy, -dx, 0, 0, 0); }); b.tri(n, n + 1, n + 2); b.tri(n, n + 2, n + 3); }
    };
    b.mat('#ffffff', 0, 0.1, 0.55); arrow(0.045, -0.06, 0.03); b.mat('#ff9a1a', 0, 0.5, 0.45); arrow(0, -0.02, 0.09); P.arrow = E.mesh(b);
    for (k = 1; k <= 5; k++) {
      var c = GATE_COL[k];
      b = new Builder(); b.mat(c, 0, 0.45, 0.06).lathe([[0.36, 0], [0.36, 0.06], [0.33, 0.085], [0, 0.09]], 30); b.push().at(0, 0.093, 0).ry(Math.PI / 4).quad(0.56, LAYER.SYM + k - 1).pop(); P.plate[k] = E.mesh(b);
      // Door spans X; it sinks into the floor when open.
      b = new Builder(); b.mat(c, LAYER.PLANK, 0.2, 0.04).push().at(0, 0.33, 0).box(0.72, 0.62, 0.09, 0.02).pop();
      b.mat('#8a5530', LAYER.PLANK, 0.2).push().at(0, 0.67, 0).box(0.80, 0.09, 0.13, 0.03).pop().push().at(0, 0.06, 0).box(0.74, 0.07, 0.11, 0.02).pop();
      b.mat(mix3(hex(c), [0, 0, 0], 0.15), 0, 0.3).push().at(0, 0.36, 0.05).rx(Math.PI / 2).cyl(0.215, 0.215, 0.02, 24).pop();
      b.C = mix3(hex(c), [0, 0, 0], 0.15); b.push().at(0, 0.36, 0.073).rx(Math.PI / 2).quad(0.44, LAYER.SYM + k - 1).pop().push().at(0, 0.36, -0.05).rx(-Math.PI / 2).cyl(0.215, 0.215, 0.02, 24).pop().push().ry(Math.PI).at(0, 0.36, 0.073).rx(Math.PI / 2).quad(0.44, LAYER.SYM + k - 1).pop();
      P.door[k] = E.mesh(b);
    }
    return P;
  }

  root.TactiEngine = { create: create, Builder: Builder, M: M, SPR: SPR, LAYER: LAYER, THEMES: THEMES, GATE_COL: GATE_COL, hex: hex, mix3: mix3, clamp: clamp, smooth: smooth, rng: rng, rrect: rrect, NB: NB, buildBoard: buildBoard, buildProps: buildProps };
})(typeof globalThis !== 'undefined' ? globalThis : this);
