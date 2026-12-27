/* ============================================================================
 * Five Bears Sky Quest 3D — js/engine.js
 * Custom WebGL 2 3D Engine: Math, Procedural Meshes, Procedural Textures,
 * Shadow-Mapped Crisp Plush Renderer, Dynamic Sky/Moon/Stars, Weather &
 * Burst Particles, Camera Occlusion & Canopy Fade. Zero URLs / external assets.
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});

  /* -------------------------- Math Helpers -------------------------------- */
  var M = (SQ.Math = {
    clamp: function (v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; },
    lerp: function (a, b, t) { return a + (b - a) * t; },
    smoothstep: function (e0, e1, x) {
      var t = M.clamp((x - e0) / (e1 - e0), 0, 1);
      return t * t * (3 - 2 * t);
    },
    damp: function (a, b, lambda, dt) {
      return M.lerp(a, b, 1 - Math.exp(-lambda * dt));
    },
    wrapAngle: function (a) {
      while (a > Math.PI) a -= Math.PI * 2;
      while (a < -Math.PI) a += Math.PI * 2;
      return a;
    },
    dampAngle: function (a, b, lambda, dt) {
      var diff = M.wrapAngle(b - a);
      return a + diff * (1 - Math.exp(-lambda * dt));
    },
    v3: function (x, y, z) { return [x || 0, y || 0, z || 0]; },
    v3Add: function (a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; },
    v3Sub: function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; },
    v3Scale: function (a, s) { return [a[0] * s, a[1] * s, a[2] * s]; },
    v3Dot: function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; },
    v3Cross: function (a, b) {
      return [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0]
      ];
    },
    v3Len: function (a) { return Math.hypot(a[0], a[1], a[2]); },
    v3Norm: function (a) {
      var l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    },
    mat4: function () {
      var m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
    m4Ident: function (out) {
      out.fill(0);
      out[0] = out[5] = out[10] = out[15] = 1;
      return out;
    },
    m4Copy: function (out, a) { out.set(a); return out; },
    m4Mul: function (out, a, b) {
      var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3],
          a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
          a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11],
          a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
      var b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
      out[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      b0 = b[4]; b1 = b[5]; b2 = b[6]; b3 = b[7];
      out[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      b0 = b[8]; b1 = b[9]; b2 = b[10]; b3 = b[11];
      out[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      b0 = b[12]; b1 = b[13]; b2 = b[14]; b3 = b[15];
      out[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      return out;
    },
    m4Translate: function (out, a, x, y, z) {
      if (out !== a) out.set(a);
      out[12] = a[0] * x + a[4] * y + a[8] * z + a[12];
      out[13] = a[1] * x + a[5] * y + a[9] * z + a[13];
      out[14] = a[2] * x + a[6] * y + a[10] * z + a[14];
      out[15] = a[3] * x + a[7] * y + a[11] * z + a[15];
      return out;
    },
    m4Scale: function (out, a, x, y, z) {
      out[0] = a[0] * x; out[1] = a[1] * x; out[2] = a[2] * x; out[3] = a[3] * x;
      out[4] = a[4] * y; out[5] = a[5] * y; out[6] = a[6] * y; out[7] = a[7] * y;
      out[8] = a[8] * z; out[9] = a[9] * z; out[10] = a[10] * z; out[11] = a[11] * z;
      if (out !== a) {
        out[12] = a[12]; out[13] = a[13]; out[14] = a[14]; out[15] = a[15];
      }
      return out;
    },
    m4RotX: function (out, a, rad) {
      var s = Math.sin(rad), c = Math.cos(rad);
      var a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
          a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
      if (out !== a) out.set(a);
      out[4] = a10 * c + a20 * s; out[5] = a11 * c + a21 * s;
      out[6] = a12 * c + a22 * s; out[7] = a13 * c + a23 * s;
      out[8] = a20 * c - a10 * s; out[9] = a21 * c - a11 * s;
      out[10] = a22 * c - a12 * s; out[11] = a23 * c - a13 * s;
      return out;
    },
    m4RotY: function (out, a, rad) {
      var s = Math.sin(rad), c = Math.cos(rad);
      var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3],
          a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
      if (out !== a) out.set(a);
      out[0] = a00 * c - a20 * s; out[1] = a01 * c - a21 * s;
      out[2] = a02 * c - a22 * s; out[3] = a03 * c - a23 * s;
      out[8] = a00 * s + a20 * c; out[9] = a01 * s + a21 * c;
      out[10] = a02 * s + a22 * c; out[11] = a03 * s + a23 * c;
      return out;
    },
    m4RotZ: function (out, a, rad) {
      var s = Math.sin(rad), c = Math.cos(rad);
      var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3],
          a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
      if (out !== a) out.set(a);
      out[0] = a00 * c + a10 * s; out[1] = a01 * c + a11 * s;
      out[2] = a02 * c + a12 * s; out[3] = a03 * c + a13 * s;
      out[4] = a10 * c - a00 * s; out[5] = a11 * c - a01 * s;
      out[6] = a12 * c - a02 * s; out[7] = a13 * c - a03 * s;
      return out;
    },
    m4TRS: function (out, px, py, pz, rx, ry, rz, sx, sy, sz) {
      M.m4Ident(out);
      out[12] = px; out[13] = py; out[14] = pz;
      if (ry) M.m4RotY(out, out, ry);
      if (rx) M.m4RotX(out, out, rx);
      if (rz) M.m4RotZ(out, out, rz);
      if (sx !== 1 || sy !== 1 || sz !== 1) M.m4Scale(out, out, sx, sy, sz);
      return out;
    },
    m4Perspective: function (out, fovy, aspect, near, far) {
      var f = 1.0 / Math.tan(fovy / 2), nf = 1 / (near - far);
      out.fill(0);
      out[0] = f / aspect;
      out[5] = f;
      out[10] = (far + near) * nf;
      out[11] = -1;
      out[14] = (2 * far * near) * nf;
      return out;
    },
    m4Ortho: function (out, l, r, b, t, n, f) {
      var lr = 1 / (l - r), bt = 1 / (b - t), nf = 1 / (n - f);
      out.fill(0);
      out[0] = -2 * lr;
      out[5] = -2 * bt;
      out[10] = 2 * nf;
      out[12] = (l + r) * lr;
      out[13] = (t + b) * bt;
      out[14] = (f + n) * nf;
      out[15] = 1;
      return out;
    },
    m4LookAt: function (out, eye, target, up) {
      var zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
      var zl = Math.hypot(zx, zy, zz) || 1;
      zx /= zl; zy /= zl; zz /= zl;
      var xx = up[1] * zz - up[2] * zy;
      var xy = up[2] * zx - up[0] * zz;
      var xz = up[0] * zy - up[1] * zx;
      var xl = Math.hypot(xx, xy, xz) || 1;
      xx /= xl; xy /= xl; xz /= xl;
      var yx = zy * xz - zz * xy;
      var yy = zz * xx - zx * xz;
      var yz = zx * xy - zy * xx;
      out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
      out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
      out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
      out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
      out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
      out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
      out[15] = 1;
      return out;
    },
    m4Invert: function (out, a) {
      var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3],
          a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
          a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11],
          a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
      var b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10,
          b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11,
          b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12,
          b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30,
          b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31,
          b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
      var det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
      if (!det) return null;
      det = 1.0 / det;
      out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
      out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
      out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
      out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
      out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
      out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
      out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
      out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
      out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
      out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
      out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
      out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
      out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
      out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
      out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
      out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
      return out;
    },
    m3NormalFromM4: function (out, a) {
      // inverse-transpose, column-major: without the transpose every turned object is lit mirror-wise
      var a00 = a[0], a01 = a[1], a02 = a[2],
          a10 = a[4], a11 = a[5], a12 = a[6],
          a20 = a[8], a21 = a[9], a22 = a[10];
      var b01 = a22 * a11 - a12 * a21,
          b11 = -a22 * a10 + a12 * a20,
          b21 = a21 * a10 - a11 * a20;
      var det = a00 * b01 + a01 * b11 + a02 * b21;
      if (!det) {
        out[0] = 1; out[1] = 0; out[2] = 0;
        out[3] = 0; out[4] = 1; out[5] = 0;
        out[6] = 0; out[7] = 0; out[8] = 1;
        return out;
      }
      det = 1.0 / det;
      out[0] = b01 * det;
      out[3] = (-a22 * a01 + a02 * a21) * det;
      out[6] = (a12 * a01 - a02 * a11) * det;
      out[1] = b11 * det;
      out[4] = (a22 * a00 - a02 * a20) * det;
      out[7] = (-a12 * a00 + a02 * a10) * det;
      out[2] = b21 * det;
      out[5] = (-a21 * a00 + a01 * a20) * det;
      out[8] = (a11 * a00 - a01 * a10) * det;
      return out;
    }
  });

  /* --------------------- Procedural Geometry Builders --------------------- */
  function makeGeo() { return { pos: [], norm: [], uv: [], col: [], idx: [] }; }

  function pushVert(g, x, y, z, nx, ny, nz, u, v, r, gr, b) {
    g.pos.push(x, y, z);
    g.norm.push(nx, ny, nz);
    g.uv.push(u, v);
    g.col.push(r === undefined ? 1 : r, gr === undefined ? 1 : gr, b === undefined ? 1 : b);
  }

  function transformGeo(geo, tx, ty, tz, rx, ry, rz, sx, sy, sz, tint) {
    var m = M.m4TRS(M.mat4(), tx || 0, ty || 0, tz || 0, rx || 0, ry || 0, rz || 0,
      sx === undefined ? 1 : sx, sy === undefined ? 1 : sy, sz === undefined ? 1 : sz);
    var nm = new Float32Array(9);
    M.m3NormalFromM4(nm, m);
    var out = makeGeo();
    var p = geo.pos, n = geo.norm, u = geo.uv, c = geo.col;
    var tr = tint ? tint[0] : 1, tg = tint ? tint[1] : 1, tb = tint ? tint[2] : 1;
    for (var i = 0; i < p.length; i += 3) {
      var vx = p[i], vy = p[i + 1], vz = p[i + 2];
      out.pos.push(
        m[0] * vx + m[4] * vy + m[8] * vz + m[12],
        m[1] * vx + m[5] * vy + m[9] * vz + m[13],
        m[2] * vx + m[6] * vy + m[10] * vz + m[14]
      );
      var nx = n[i], ny = n[i + 1], nz = n[i + 2];
      var rnx = nm[0] * nx + nm[3] * ny + nm[6] * nz;
      var rny = nm[1] * nx + nm[4] * ny + nm[7] * nz;
      var rnz = nm[2] * nx + nm[5] * ny + nm[8] * nz;
      var nl = Math.hypot(rnx, rny, rnz) || 1;
      out.norm.push(rnx / nl, rny / nl, rnz / nl);
      out.col.push(c[i] * tr, c[i + 1] * tg, c[i + 2] * tb);
    }
    for (var j = 0; j < u.length; j++) out.uv.push(u[j]);
    for (var k = 0; k < geo.idx.length; k++) out.idx.push(geo.idx[k]);
    return out;
  }

  function mergeGeos(list) {
    var out = makeGeo();
    var vOff = 0;
    for (var i = 0; i < list.length; i++) {
      var g = list[i];
      if (!g) continue;
      for (var j = 0; j < g.pos.length; j++) out.pos.push(g.pos[j]);
      for (var j2 = 0; j2 < g.norm.length; j2++) out.norm.push(g.norm[j2]);
      for (var j3 = 0; j3 < g.uv.length; j3++) out.uv.push(g.uv[j3]);
      for (var j4 = 0; j4 < g.col.length; j4++) out.col.push(g.col[j4]);
      for (var k = 0; k < g.idx.length; k++) out.idx.push(g.idx[k] + vOff);
      vOff += g.pos.length / 3;
    }
    return out;
  }

  var Mesh = (SQ.Mesh = {
    transform: transformGeo,
    merge: mergeGeos,

    box: function (w, h, d, uvScale) {
      w = (w || 1) * 0.5; h = (h || 1) * 0.5; d = (d || 1) * 0.5;
      var s = uvScale || 1;
      var g = makeGeo();
      var faces = [
        { n: [0, 0, 1], v: [[-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d]], us: w * 2, vs: h * 2 },
        { n: [0, 0, -1], v: [[w, -h, -d], [-w, -h, -d], [-w, h, -d], [w, h, -d]], us: w * 2, vs: h * 2 },
        { n: [0, 1, 0], v: [[-w, h, d], [w, h, d], [w, h, -d], [-w, h, -d]], us: w * 2, vs: d * 2 },
        { n: [0, -1, 0], v: [[-w, -h, -d], [w, -h, -d], [w, -h, d], [-w, -h, d]], us: w * 2, vs: d * 2 },
        { n: [1, 0, 0], v: [[w, -h, d], [w, -h, -d], [w, h, -d], [w, h, d]], us: d * 2, vs: h * 2 },
        { n: [-1, 0, 0], v: [[-w, -h, -d], [-w, -h, d], [-w, h, d], [-w, h, -d]], us: d * 2, vs: h * 2 }
      ];
      var uvs = [[0, 0], [1, 0], [1, 1], [0, 1]];
      for (var f = 0; f < 6; f++) {
        var fc = faces[f], base = f * 4;
        for (var i = 0; i < 4; i++) {
          var p = fc.v[i];
          pushVert(g, p[0], p[1], p[2], fc.n[0], fc.n[1], fc.n[2],
            uvs[i][0] * fc.us * s * 0.25, uvs[i][1] * fc.vs * s * 0.25, 1, 1, 1);
        }
        g.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
      return g;
    },

    sphere: function (rad, segU, segV, sx, sy, sz) {
      rad = rad || 0.5; segU = segU || 18; segV = segV || 12;
      sx = sx === undefined ? 1 : sx;
      sy = sy === undefined ? 1 : sy;
      sz = sz === undefined ? 1 : sz;
      var g = makeGeo();
      for (var iy = 0; iy <= segV; iy++) {
        var v = iy / segV, phi = v * Math.PI;
        var sp = Math.sin(phi), cp = Math.cos(phi);
        for (var ix = 0; ix <= segU; ix++) {
          var u = ix / segU, th = u * Math.PI * 2;
          var nx = sp * Math.cos(th), ny = cp, nz = sp * Math.sin(th);
          var lnx = nx / sx, lny = ny / sy, lnz = nz / sz;
          var nl = Math.hypot(lnx, lny, lnz) || 1;
          pushVert(g, nx * rad * sx, ny * rad * sy, nz * rad * sz,
            lnx / nl, lny / nl, lnz / nl, u, v, 1, 1, 1);
        }
      }
      var row = segU + 1;
      for (var iy2 = 0; iy2 < segV; iy2++) {
        for (var ix2 = 0; ix2 < segU; ix2++) {
          var a = iy2 * row + ix2, b = a + row;
          g.idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
      return g;
    },

    plushBody: function (radTop, radBot, height, segU, segV) {
      segU = segU || 18; segV = segV || 14;
      var g = makeGeo();
      var hh = height * 0.5;
      for (var iy = 0; iy <= segV; iy++) {
        var v = iy / segV, phi = v * Math.PI;
        var sp = Math.sin(phi), cp = Math.cos(phi);
        var rLerp = M.lerp(radTop, radBot, M.smoothstep(0.15, 0.85, v));
        var r = sp * rLerp, y = cp * hh;
        for (var ix = 0; ix <= segU; ix++) {
          var u = ix / segU, th = u * Math.PI * 2;
          var ct = Math.cos(th), st = Math.sin(th);
          var nx = sp * ct, ny = cp * (rLerp / hh), nz = sp * st;
          var nl = Math.hypot(nx, ny, nz) || 1;
          pushVert(g, r * ct, y, r * st, nx / nl, ny / nl, nz / nl, u, v, 1, 1, 1);
        }
      }
      var row = segU + 1;
      for (var iy2 = 0; iy2 < segV; iy2++) {
        for (var ix2 = 0; ix2 < segU; ix2++) {
          var a = iy2 * row + ix2, b = a + row;
          g.idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
      return g;
    },

    cylinder: function (rTop, rBot, h, seg, capTop, capBot) {
      seg = seg || 14;
      if (capTop === undefined) capTop = true;
      if (capBot === undefined) capBot = true;
      var g = makeGeo();
      var hh = h * 0.5;
      var slope = (rBot - rTop) / h;
      var nl = Math.hypot(1, slope);
      for (var iy = 0; iy <= 1; iy++) {
        var y = iy === 0 ? hh : -hh;
        var r = iy === 0 ? rTop : rBot;
        for (var ix = 0; ix <= seg; ix++) {
          var u = ix / seg, th = u * Math.PI * 2;
          var ct = Math.cos(th), st = Math.sin(th);
          pushVert(g, r * ct, y, r * st, ct / nl, slope / nl, st / nl, u, iy, 1, 1, 1);
        }
      }
      var row = seg + 1;
      for (var i = 0; i < seg; i++) {
        g.idx.push(i, i + 1, i + row, i + row, i + 1, i + row + 1);
      }
      if (capTop && rTop > 0.0001) {
        var cIdx = g.pos.length / 3;
        pushVert(g, 0, hh, 0, 0, 1, 0, 0.5, 0.5, 1, 1, 1);
        for (var t = 0; t <= seg; t++) {
          var th2 = (t / seg) * Math.PI * 2;
          pushVert(g, rTop * Math.cos(th2), hh, rTop * Math.sin(th2), 0, 1, 0,
            0.5 + 0.5 * Math.cos(th2), 0.5 + 0.5 * Math.sin(th2), 1, 1, 1);
        }
        for (var t2 = 0; t2 < seg; t2++) g.idx.push(cIdx, cIdx + 1 + t2 + 1, cIdx + 1 + t2);
      }
      if (capBot && rBot > 0.0001) {
        var bIdx = g.pos.length / 3;
        pushVert(g, 0, -hh, 0, 0, -1, 0, 0.5, 0.5, 1, 1, 1);
        for (var b = 0; b <= seg; b++) {
          var th3 = (b / seg) * Math.PI * 2;
          pushVert(g, rBot * Math.cos(th3), -hh, rBot * Math.sin(th3), 0, -1, 0,
            0.5 + 0.5 * Math.cos(th3), 0.5 + 0.5 * Math.sin(th3), 1, 1, 1);
        }
        for (var b2 = 0; b2 < seg; b2++) g.idx.push(bIdx, bIdx + 1 + b2, bIdx + 1 + b2 + 1);
      }
      return g;
    },

    capsule: function (rad, len, segU, segCap) {
      segU = segU || 14; segCap = segCap || 5;
      var g = makeGeo();
      var half = len * 0.5;
      var rings = [];
      for (var i = 0; i <= segCap; i++) {
        var a = (i / segCap) * (Math.PI * 0.5);
        rings.push({ y: half + Math.cos(a) * rad, r: Math.sin(a) * rad, ny: Math.cos(a), nr: Math.sin(a) });
      }
      for (var j = 0; j <= segCap; j++) {
        var a2 = (j / segCap) * (Math.PI * 0.5);
        rings.push({ y: -half - Math.sin(a2) * rad, r: Math.cos(a2) * rad, ny: -Math.sin(a2), nr: Math.cos(a2) });
      }
      for (var ri = 0; ri < rings.length; ri++) {
        var rg = rings[ri];
        for (var ix = 0; ix <= segU; ix++) {
          var u = ix / segU, th = u * Math.PI * 2;
          var ct = Math.cos(th), st = Math.sin(th);
          pushVert(g, rg.r * ct, rg.y, rg.r * st, rg.nr * ct, rg.ny, rg.nr * st, u, ri / (rings.length - 1), 1, 1, 1);
        }
      }
      var row = segU + 1;
      for (var ri2 = 0; ri2 < rings.length - 1; ri2++) {
        for (var ix2 = 0; ix2 < segU; ix2++) {
          var a3 = ri2 * row + ix2, b3 = a3 + row;
          g.idx.push(a3, a3 + 1, b3, b3, a3 + 1, b3 + 1);
        }
      }
      return g;
    },

    torus: function (majorR, minorR, segMajor, segMinor) {
      segMajor = segMajor || 20; segMinor = segMinor || 10;
      var g = makeGeo();
      for (var i = 0; i <= segMajor; i++) {
        var u = i / segMajor, a = u * Math.PI * 2;
        var ca = Math.cos(a), sa = Math.sin(a);
        for (var j = 0; j <= segMinor; j++) {
          var v = j / segMinor, b = v * Math.PI * 2;
          var cb = Math.cos(b), sb = Math.sin(b);
          var r = majorR + minorR * cb;
          pushVert(g, r * ca, minorR * sb, r * sa, cb * ca, sb, cb * sa, u, v, 1, 1, 1);
        }
      }
      var row = segMinor + 1;
      for (var i2 = 0; i2 < segMajor; i2++) {
        for (var j2 = 0; j2 < segMinor; j2++) {
          var p0 = i2 * row + j2, p1 = p0 + row;
          g.idx.push(p0, p1, p0 + 1, p0 + 1, p1, p1 + 1);
        }
      }
      return g;
    },

    // Curved tapered Oni horn
    horn: function (len, baseR, curve) {
      len = len || 1.2; baseR = baseR || 0.24; curve = curve || 0.55;
      var seg = 10, rings = 8;
      var g = makeGeo();
      for (var i = 0; i <= rings; i++) {
        var t = i / rings;
        var r = baseR * Math.pow(1 - t, 0.85) + 0.015;
        var cx = Math.sin(t * 1.4) * curve;
        var cy = t * len;
        var cz = -Math.sin(t * 1.2) * curve * 0.45;
        for (var j = 0; j <= seg; j++) {
          var th = (j / seg) * Math.PI * 2;
          var nx = Math.cos(th), nz = Math.sin(th);
          pushVert(g, cx + nx * r, cy, cz + nz * r, nx, 0.25, nz, j / seg, t, 1, 1, 1);
        }
      }
      var row = seg + 1;
      for (var r2 = 0; r2 < rings; r2++) {
        for (var j2 = 0; j2 < seg; j2++) {
          var a = r2 * row + j2, b = a + row;
          g.idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
      return g;
    },

    star: function (outerR, innerR, depth) {
      outerR = outerR || 0.7; innerR = innerR || 0.33; depth = depth || 0.24;
      var g = makeGeo();
      var pts = [];
      for (var i = 0; i < 10; i++) {
        var a = (i / 10) * Math.PI * 2 + Math.PI * 0.5;
        var r = (i % 2 === 0) ? outerR : innerR;
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      function addTri(p0, p1, p2) {
        var e1 = M.v3Sub(p1, p0), e2 = M.v3Sub(p2, p0);
        var n = M.v3Norm(M.v3Cross(e1, e2));
        var base = g.pos.length / 3;
        pushVert(g, p0[0], p0[1], p0[2], n[0], n[1], n[2], 0.5, 0.5, 1, 1, 1);
        pushVert(g, p1[0], p1[1], p1[2], n[0], n[1], n[2], 1, 0, 1, 1, 1);
        pushVert(g, p2[0], p2[1], p2[2], n[0], n[1], n[2], 0, 1, 1, 1, 1);
        g.idx.push(base, base + 1, base + 2);
      }
      var cf = [0, 0, depth], cb = [0, 0, -depth];
      for (var k = 0; k < 10; k++) {
        var pa = [pts[k][0], pts[k][1], 0];
        var pb = [pts[(k + 1) % 10][0], pts[(k + 1) % 10][1], 0];
        addTri(cf, pa, pb);
        addTri(cb, pb, pa);
      }
      return g;
    },

    island: function (rx, rz, depth, grassColor, rockColor, seed) {
      var seg = 20;
      seed = seed || 1;
      function hash(a) {
        var s = Math.sin(a * 12.9898 + seed * 78.233) * 43758.5453;
        return s - Math.floor(s);
      }
      var gTop = makeGeo();
      var gc = grassColor || [0.64, 0.88, 0.52];
      var rc = rockColor || [0.68, 0.56, 0.44];
      var rimH = 0.55;
      var ringPts = [];
      for (var i = 0; i < seg; i++) {
        var th = (i / seg) * Math.PI * 2;
        var wob = 0.94 + 0.09 * Math.sin(th * 3 + seed) + 0.05 * Math.cos(th * 5 - seed * 2);
        ringPts.push([Math.cos(th) * rx * wob, Math.sin(th) * rz * wob, th]);
      }
      var c0 = 0;
      pushVert(gTop, 0, 0, 0, 0, 1, 0, 0.5, 0.5, gc[0] * 1.04, gc[1] * 1.04, gc[2] * 1.04);
      for (var i2 = 0; i2 <= seg; i2++) {
        var rp = ringPts[i2 % seg];
        pushVert(gTop, rp[0], 0, rp[1], 0, 1, 0, 0.5 + rp[0] * 0.12, 0.5 + rp[1] * 0.12, gc[0], gc[1], gc[2]);
      }
      for (var i3 = 0; i3 < seg; i3++) gTop.idx.push(c0, 1 + i3 + 1, 1 + i3);

      var baseLip = gTop.pos.length / 3;
      for (var row = 0; row <= 1; row++) {
        var y = row === 0 ? 0 : -rimH;
        var scale = row === 0 ? 1.0 : 1.03;
        var shade = row === 0 ? 0.95 : 0.78;
        for (var j = 0; j <= seg; j++) {
          var rp2 = ringPts[j % seg];
          var nx = Math.cos(rp2[2]), nz = Math.sin(rp2[2]);
          pushVert(gTop, rp2[0] * scale, y, rp2[1] * scale, nx, row === 0 ? 0.3 : -0.2, nz,
            (j / seg) * 4, row * 0.5, gc[0] * shade, gc[1] * shade, gc[2] * shade);
        }
      }
      var stride = seg + 1;
      for (var j2 = 0; j2 < seg; j2++) {
        var a = baseLip + j2, b = a + stride;
        gTop.idx.push(a, a + 1, b, b, a + 1, b + 1);
      }

      var gRock = makeGeo();
      var levels = [
        { y: -rimH * 0.9, sc: 0.96, sh: 1.0 },
        { y: -depth * 0.42, sc: 0.78, sh: 0.88 },
        { y: -depth * 0.78, sc: 0.44, sh: 0.74 },
        { y: -depth, sc: 0.08, sh: 0.62 }
      ];
      for (var lv = 0; lv < levels.length; lv++) {
        var L = levels[lv];
        for (var k = 0; k <= seg; k++) {
          var km = k % seg;
          var rp3 = ringPts[km];
          var jag = 1 + (lv > 0 && lv < 3 ? (hash(km * 7 + lv * 13) - 0.5) * 0.22 : 0);
          var x = rp3[0] * L.sc * jag;
          var z = rp3[1] * L.sc * jag;
          var y2 = L.y + (lv === 1 || lv === 2 ? (hash(km * 3 + lv) - 0.5) * 0.4 : 0);
          var nx2 = Math.cos(rp3[2]) * 0.85, nz2 = Math.sin(rp3[2]) * 0.85, ny2 = -0.52;
          pushVert(gRock, x, y2, z, nx2, ny2, nz2, (k / seg) * 4, lv * 0.7,
            rc[0] * L.sh, rc[1] * L.sh, rc[2] * L.sh);
        }
      }
      for (var lv2 = 0; lv2 < levels.length - 1; lv2++) {
        for (var k2 = 0; k2 < seg; k2++) {
          var pa = lv2 * stride + k2, pb = pa + stride;
          gRock.idx.push(pa, pa + 1, pb, pb, pa + 1, pb + 1);
        }
      }
      var botC = gRock.pos.length / 3;
      pushVert(gRock, 0, -depth * 1.05, 0, 0, -1, 0, 0.5, 0.5, rc[0] * 0.58, rc[1] * 0.58, rc[2] * 0.58);
      var lastRing = (levels.length - 1) * stride;
      for (var k3 = 0; k3 < seg; k3++) gRock.idx.push(botC, lastRing + k3, lastRing + k3 + 1);

      return { top: gTop, rock: gRock };
    },

    // Tall coastal rock sea-stack for World 2
    seaStack: function (rad, height, col, seed) {
      seed = seed || 1;
      var parts = [];
      var c = col || [0.38, 0.44, 0.52];
      parts.push(transformGeo(Mesh.cylinder(rad * 0.65, rad * 1.15, height, 9), 0, height * 0.5, 0, 0, seed, 0, 1, 1, 1, c));
      parts.push(transformGeo(Mesh.cylinder(rad * 0.3, rad * 0.72, height * 0.45, 7), rad * 0.35, height * 0.22, -rad * 0.2, 0.1, seed + 1, 0.12, 1, 1, 1, [c[0] * 0.86, c[1] * 0.88, c[2] * 0.92]));
      return mergeGeos(parts);
    },

    // Monumental stone Sea Arch spanning across a chasm (World 2!)
    seaArch: function (span, height, thickness, col) {
      span = span || 12; height = height || 9; thickness = thickness || 2.6;
      var c = col || [0.48, 0.54, 0.62];
      var parts = [];
      var segs = 10;
      var half = span * 0.5;
      for (var i = 0; i <= segs; i++) {
        var a = (i / segs) * Math.PI;
        var x = Math.cos(a) * half;
        var y = Math.sin(a) * (height * 0.65) + height * 0.35;
        var b = Mesh.box(thickness * 1.1, thickness * 1.15, thickness * 1.35);
        parts.push(transformGeo(b, x, y, 0, 0, 0, a - Math.PI * 0.5, 1, 1, 1, c));
      }
      var leg = Mesh.box(thickness * 1.25, height * 0.8, thickness * 1.45);
      parts.push(transformGeo(leg, -half, height * 0.1, 0, 0, 0, 0, 1, 1, 1, [c[0] * 0.85, c[1] * 0.87, c[2] * 0.9]));
      parts.push(transformGeo(leg, half, height * 0.1, 0, 0, 0, 0, 1, 1, 1, [c[0] * 0.85, c[1] * 0.87, c[2] * 0.9]));
      return mergeGeos(parts);
    },

    cloudPuff: function (seed) {
      seed = seed || 1;
      var parts = [];
      var sp = Mesh.sphere(1, 12, 8);
      var blobs = [
        [0, 0.1, 0, 1.35, 0.85, 1.15],
        [-1.05, -0.05, 0.2, 0.95, 0.68, 0.9],
        [1.05, -0.08, -0.15, 1.0, 0.7, 0.92],
        [-0.45, 0.35, -0.35, 0.82, 0.68, 0.8],
        [0.52, 0.3, 0.35, 0.78, 0.62, 0.78]
      ];
      for (var i = 0; i < blobs.length; i++) {
        var b = blobs[i];
        var tint = i === 0 ? [1, 1, 1] : [0.96, 0.98, 1.0];
        parts.push(transformGeo(sp, b[0], b[1], b[2], 0, seed * 0.7, 0, b[3], b[4], b[5], tint));
      }
      return mergeGeos(parts);
    },

    sakuraTree: function (seed) {
      seed = seed || 1;
      var trunkParts = [];
      var cyl = Mesh.cylinder(0.24, 0.38, 2.3, 8);
      trunkParts.push(transformGeo(cyl, 0, 1.15, 0, 0.05, seed, 0.04, 1, 1, 1, [0.42, 0.26, 0.20]));
      var br = Mesh.cylinder(0.13, 0.22, 1.5, 7);
      trunkParts.push(transformGeo(br, 0.52, 2.45, 0.18, 0.18, seed, -0.62, 1, 1, 1, [0.40, 0.24, 0.18]));
      trunkParts.push(transformGeo(br, -0.48, 2.55, -0.22, -0.22, seed, 0.58, 1, 1, 1, [0.40, 0.24, 0.18]));
      trunkParts.push(transformGeo(br, 0.1, 2.68, -0.46, -0.52, seed, 0.1, 0.9, 0.9, 0.9, [0.40, 0.24, 0.18]));

      var sp = Mesh.sphere(1, 12, 9);
      var folParts = [];
      var puffs = [
        [0, 3.55, 0, 1.38, 0.90, 1.38, [1.0, 0.70, 0.82]],
        [0.98, 3.15, 0.32, 1.06, 0.74, 1.04, [0.98, 0.62, 0.76]],
        [-0.95, 3.22, -0.28, 1.08, 0.78, 1.0, [1.0, 0.76, 0.86]],
        [0.24, 3.18, -0.88, 1.0, 0.72, 1.0, [0.96, 0.64, 0.78]],
        [-0.28, 3.92, 0.36, 0.90, 0.68, 0.90, [1.0, 0.80, 0.88]]
      ];
      for (var i = 0; i < puffs.length; i++) {
        var p = puffs[i];
        folParts.push(transformGeo(sp, p[0], p[1], p[2], 0, seed * 1.3, 0, p[3], p[4], p[5], p[6]));
      }
      return { trunk: mergeGeos(trunkParts), foliage: mergeGeos(folParts) };
    },

    lantern: function () {
      var stoneParts = [];
      var base = Mesh.cylinder(0.32, 0.42, 0.26, 6);
      var post = Mesh.cylinder(0.14, 0.18, 1.0, 6);
      var tray = Mesh.cylinder(0.38, 0.26, 0.18, 6);
      var roof = Mesh.cylinder(0.06, 0.56, 0.36, 6);
      var knob = Mesh.sphere(0.11, 8, 6);
      stoneParts.push(transformGeo(base, 0, 0.13, 0, 0, 0, 0, 1, 1, 1, [0.74, 0.72, 0.68]));
      stoneParts.push(transformGeo(post, 0, 0.75, 0, 0, 0, 0, 1, 1, 1, [0.72, 0.70, 0.66]));
      stoneParts.push(transformGeo(tray, 0, 1.32, 0, 0, 0, 0, 1, 1, 1, [0.76, 0.73, 0.68]));
      stoneParts.push(transformGeo(roof, 0, 2.02, 0, 0, 0, 0, 1, 1, 1, [0.64, 0.62, 0.58]));
      stoneParts.push(transformGeo(knob, 0, 2.24, 0, 0, 0, 0, 1, 1, 1, [0.76, 0.73, 0.68]));
      var glow = transformGeo(Mesh.cylinder(0.24, 0.24, 0.46, 6), 0, 1.62, 0, 0, 0, 0, 1, 1, 1, [1.0, 0.88, 0.56]);
      return { stone: mergeGeos(stoneParts), glow: glow };
    },

    crystal: function () {
      var parts = [];
      var c1 = Mesh.cylinder(0.02, 0.38, 1.32, 6);
      var c2 = Mesh.cylinder(0.02, 0.26, 0.94, 6);
      parts.push(transformGeo(c1, 0, 0.66, 0, 0.08, 0.2, 0.06, 1, 1, 1, [0.46, 0.90, 1.0]));
      parts.push(transformGeo(c2, 0.32, 0.44, 0.15, 0.25, 1.1, -0.32, 1, 1, 1, [0.68, 0.84, 1.0]));
      parts.push(transformGeo(c2, -0.28, 0.40, -0.18, -0.22, 2.2, 0.35, 0.9, 0.85, 0.9, [0.38, 0.84, 0.98]));
      return mergeGeos(parts);
    },

    lowArch: function (width, clearH, depth, colMain, colCap) {
      var parts = [];
      var cM = colMain || [0.78, 0.74, 0.68];
      var cC = colCap || [0.68, 0.52, 0.48];
      var pillarW = 0.95, topH = 1.65;
      var pBox = Mesh.box(pillarW, clearH + topH, depth);
      var lintel = Mesh.box(width + pillarW * 2 + 0.5, topH, depth + 0.25);
      var cap = Mesh.box(width + pillarW * 2 + 1.0, 0.35, depth + 0.55);
      var halfW = width * 0.5 + pillarW * 0.5;
      parts.push(transformGeo(pBox, -halfW, (clearH + topH) * 0.5, 0, 0, 0, 0, 1, 1, 1, cM));
      parts.push(transformGeo(pBox, halfW, (clearH + topH) * 0.5, 0, 0, 0, 0, 1, 1, 1, cM));
      parts.push(transformGeo(lintel, 0, clearH + topH * 0.5, 0, 0, 0, 0, 1, 1, 1, cM));
      parts.push(transformGeo(cap, 0, clearH + topH + 0.18, 0, 0, 0, 0, 1, 1, 1, cC));
      return mergeGeos(parts);
    },

    flowerTuft: function (col) {
      var parts = [];
      var sp = Mesh.sphere(0.18, 7, 5);
      var stem = Mesh.cylinder(0.03, 0.04, 0.28, 5);
      var offs = [[-0.22, 0.14], [0.2, -0.15], [0.02, 0.22], [-0.15, -0.2]];
      for (var i = 0; i < offs.length; i++) {
        parts.push(transformGeo(stem, offs[i][0], 0.14, offs[i][1], 0, 0, 0, 1, 1, 1, [0.26, 0.62, 0.24]));
        parts.push(transformGeo(sp, offs[i][0], 0.30, offs[i][1], 0, 0, 0, 1, 0.65, 1, col || [1.0, 0.74, 0.84]));
      }
      return mergeGeos(parts);
    },

    quad: function (w, h) {
      w = (w || 1) * 0.5; h = (h || 1) * 0.5;
      var g = makeGeo();
      pushVert(g, -w, -h, 0, 0, 0, 1, 0, 1, 1, 1, 1);
      pushVert(g, w, -h, 0, 0, 0, 1, 1, 1, 1, 1, 1);
      pushVert(g, w, h, 0, 0, 0, 1, 1, 0, 1, 1, 1);
      pushVert(g, -w, h, 0, 0, 0, 1, 0, 0, 1, 1, 1);
      g.idx.push(0, 1, 2, 0, 2, 3);
      return g;
    },

    disc: function (r, seg) {
      r = r || 1; seg = seg || 20;
      var g = makeGeo();
      pushVert(g, 0, 0, 0, 0, 1, 0, 0.5, 0.5, 1, 1, 1);
      for (var i = 0; i <= seg; i++) {
        var th = (i / seg) * Math.PI * 2;
        pushVert(g, Math.cos(th) * r, 0, Math.sin(th) * r, 0, 1, 0,
          0.5 + 0.5 * Math.cos(th), 0.5 + 0.5 * Math.sin(th), 1, 1, 1);
      }
      for (var i2 = 0; i2 < seg; i2++) g.idx.push(0, 1 + i2 + 1, 1 + i2);
      return g;
    }
  });

  /* --------------------- Procedural Canvas Textures ----------------------- */
  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  // Soft radial decal: stops = [[offset, 'rgba()'], ...]
  function radial(size, stops) {
    var c = makeCanvas(size, size), x = c.getContext('2d'), h = size / 2;
    var gr = x.createRadialGradient(h, h, 0, h, h, h - 1);
    for (var i = 0; i < stops.length; i++) gr.addColorStop(stops[i][0], stops[i][1]);
    x.fillStyle = gr; x.beginPath(); x.arc(h, h, h - 1, 0, Math.PI * 2); x.fill();
    return c;
  }

  function createTextureLibrary(gl) {
    var lib = {};
    function upload(name, canvas, opts) {
      opts = opts || {};
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      var wrap = opts.clamp ? gl.CLAMP_TO_EDGE : gl.REPEAT;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      if (opts.noMip) {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      } else {
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      lib[name] = tex;
      return tex;
    }

    (function () {
      var c = makeCanvas(4, 4), x = c.getContext('2d');
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, 4, 4);
      upload('white', c, { noMip: true });
    })();

    (function () {
      var c = makeCanvas(128, 128), x = c.getContext('2d');
      x.fillStyle = '#f4f2ee'; x.fillRect(0, 0, 128, 128);
      for (var i = 0; i < 1800; i++) {
        var px = (i * 53) % 128, py = (i * 97 + ((i >> 2) * 19)) % 128;
        var br = 224 + ((i * 17) % 30);
        x.fillStyle = 'rgb(' + br + ',' + (br - 2) + ',' + (br - 5) + ')';
        x.fillRect(px, py, 2, 3);
      }
      upload('fur', c);
    })();

    (function () {
      var c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = '#86bf5c'; x.fillRect(0, 0, 256, 256);
      for (var i = 0; i < 420; i++) {
        var px = (i * 73) % 256, py = (i * 139) % 256, r = 10 + (i % 24);
        x.fillStyle = (i % 3 === 0) ? 'rgba(168,214,112,0.26)' : 'rgba(92,150,70,0.20)';
        x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill();
      }
      for (var j = 0; j < 650; j++) {
        var bx = (j * 47 + 11) % 256, by = (j * 89 + 23) % 256;
        x.strokeStyle = (j % 2) ? 'rgba(196,232,140,0.42)' : 'rgba(76,130,60,0.34)';
        x.lineWidth = 1.5;
        x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + ((j % 3) - 1) * 3, by - 7); x.stroke();
      }
      upload('grass', c);
    })();

    (function () {
      var c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = '#cfc5b4'; x.fillRect(0, 0, 256, 256);
      for (var row = 0; row < 4; row++) {
        for (var col = 0; col < 4; col++) {
          var ox = (row % 2) * 32;
          var rx = (col * 64 + ox) % 256, ry = row * 64;
          var v = 196 + ((row * 17 + col * 31) % 26);
          x.fillStyle = 'rgb(' + v + ',' + (v - 7) + ',' + (v - 17) + ')';
          x.fillRect(rx + 2, ry + 2, 60, 60);
          if (rx + 64 > 256) x.fillRect(0, ry + 2, (rx + 64) - 258, 60);
        }
      }
      x.strokeStyle = 'rgba(92,80,68,0.52)'; x.lineWidth = 3;
      for (var r2 = 0; r2 < 4; r2++) {
        x.beginPath(); x.moveTo(0, r2 * 64); x.lineTo(256, r2 * 64); x.stroke();
      }
      upload('stone', c);
    })();

    // Dark volcanic basalt / obsidian with subtle glowing violet/ember veins (World 3 & Boss)
    (function () {
      var c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = '#2c2738'; x.fillRect(0, 0, 256, 256);
      for (var row = 0; row < 4; row++) {
        for (var col = 0; col < 4; col++) {
          var ox = (row % 2) * 32;
          var rx = (col * 64 + ox) % 256, ry = row * 64;
          var v = 38 + ((row * 13 + col * 23) % 20);
          x.fillStyle = 'rgb(' + (v + 6) + ',' + v + ',' + (v + 18) + ')';
          x.fillRect(rx + 2, ry + 2, 60, 60);
          if (rx + 64 > 256) x.fillRect(0, ry + 2, (rx + 64) - 258, 60);
        }
      }
      x.strokeStyle = 'rgba(255,112,36,0.34)'; x.lineWidth = 2.5;
      x.beginPath(); x.moveTo(0, 64); x.lineTo(256, 64); x.moveTo(0, 192); x.lineTo(256, 192); x.stroke();
      upload('obsidian', c);
    })();

    (function () {
      var c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = '#bfb09a'; x.fillRect(0, 0, 256, 256);
      x.strokeStyle = '#2d2219'; x.lineWidth = 5.5; x.lineCap = 'round';
      var cracks = [
        [[128, 128], [85, 70], [35, 30]],
        [[128, 128], [185, 82], [235, 42]],
        [[128, 128], [176, 178], [220, 232]],
        [[128, 128], [76, 188], [28, 226]],
        [[128, 128], [134, 42]],
        [[85, 70], [45, 118]]
      ];
      for (var i = 0; i < cracks.length; i++) {
        x.beginPath();
        x.moveTo(cracks[i][0][0], cracks[i][0][1]);
        for (var j = 1; j < cracks[i].length; j++) x.lineTo(cracks[i][j][0], cracks[i][j][1]);
        x.stroke();
      }
      var gr = x.createRadialGradient(128, 128, 4, 128, 128, 56);
      gr.addColorStop(0, 'rgba(255,195,55,0.65)');
      gr.addColorStop(1, 'rgba(255,195,55,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
      upload('crackedStone', c);
    })();

    (function () {
      var c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = '#92785e'; x.fillRect(0, 0, 256, 256);
      for (var y = 0; y < 256; y += 16) {
        var shade = 122 + Math.floor(Math.sin(y * 0.09) * 22);
        x.fillStyle = 'rgb(' + (shade + 18) + ',' + shade + ',' + (shade - 20) + ')';
        x.fillRect(0, y, 256, 16);
      }
      for (var i = 0; i < 650; i++) {
        x.fillStyle = (i % 2) ? 'rgba(55,40,30,0.26)' : 'rgba(225,205,175,0.18)';
        x.fillRect((i * 83) % 256, (i * 41) % 256, 14, 5);
      }
      upload('rock', c);
    })();

    (function () {
      var c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = '#b97e46'; x.fillRect(0, 0, 256, 256);
      for (var p = 0; p < 4; p++) {
        var py = p * 64;
        x.fillStyle = (p % 2) ? '#be844a' : '#ad723b';
        x.fillRect(0, py + 2, 256, 60);
        x.strokeStyle = 'rgba(82,46,20,0.32)'; x.lineWidth = 2;
        for (var g = 0; g < 6; g++) {
          x.beginPath(); x.moveTo(0, py + 8 + g * 9);
          x.bezierCurveTo(85, py + 4 + g * 9, 170, py + 13 + g * 9, 256, py + 8 + g * 9);
          x.stroke();
        }
        x.fillStyle = 'rgba(64,36,16,0.55)'; x.fillRect(0, py, 256, 3);
      }
      upload('wood', c);
    })();

    (function () {
      var c = makeCanvas(128, 128), x = c.getContext('2d');
      x.fillStyle = '#634134'; x.fillRect(0, 0, 128, 128);
      for (var i = 0; i < 180; i++) {
        x.fillStyle = (i % 3 === 0) ? 'rgba(36,20,14,0.45)' : 'rgba(138,96,78,0.3)';
        x.fillRect((i * 37) % 128, (i * 29) % 128, 14, 3);
      }
      upload('bark', c);
    })();

    (function () {
      var c = makeCanvas(128, 128), x = c.getContext('2d');
      x.fillStyle = '#ffa6c4'; x.fillRect(0, 0, 128, 128);
      for (var i = 0; i < 240; i++) {
        var px = (i * 43) % 128, py = (i * 71) % 128;
        x.fillStyle = (i % 3 === 0) ? '#ffd6e6' : (i % 3 === 1) ? '#f67ca8' : '#ff94b8';
        x.beginPath(); x.ellipse(px, py, 7, 4, (i % 6) * 0.5, 0, Math.PI * 2); x.fill();
      }
      upload('sakura', c);
    })();

    (function () {
      var c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = '#cfe4fc'; x.fillRect(0, 0, 256, 256);
      for (var i = 0; i < 90; i++) {
        var px = (i * 67) % 256, py = (i * 103) % 256, r = 24 + (i % 34);
        var gr = x.createRadialGradient(px, py, 2, px, py, r);
        gr.addColorStop(0, 'rgba(255,255,255,0.68)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = gr; x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill();
      }
      upload('clouds', c);
    })();

    // Rich stormy ocean waves (World 2) & molten magma rivers (World 3 & Boss)
    (function () {
      var c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = '#18476e'; x.fillRect(0, 0, 256, 256);
      for (var i = 0; i < 65; i++) {
        var px = (i * 59) % 256, py = (i * 83) % 256;
        x.fillStyle = (i % 2) ? 'rgba(42,110,156,0.45)' : 'rgba(14,48,80,0.45)';
        x.beginPath(); x.ellipse(px, py, 26, 10, 0.2, 0, Math.PI * 2); x.fill();
      }
      x.strokeStyle = 'rgba(195,234,255,0.48)'; x.lineWidth = 3;
      for (var j = 0; j < 42; j++) {
        var wx = (j * 47) % 256, wy = (j * 71) % 256;
        x.beginPath(); x.arc(wx, wy, 14, 0.2, 2.3); x.stroke();
      }
      upload('water', c);

      // Light-shaft gradient: strong at the base, fading to nothing at the top
      var bc = makeCanvas(8, 128), bx = bc.getContext('2d'), bg = bx.createLinearGradient(0, 128, 0, 0);
      bg.addColorStop(0, 'rgba(255,255,255,0.9)'); bg.addColorStop(0.5, 'rgba(255,255,255,0.45)'); bg.addColorStop(1, 'rgba(255,255,255,0)');
      bx.fillStyle = bg; bx.fillRect(0, 0, 8, 128);
      upload('beam', bc, { clamp: true });

      // Magma: dark cooled crust plates floating on a glowing melt, tiles seamlessly
      var l = makeCanvas(512, 512), lx = l.getContext('2d');
      lx.fillStyle = '#e2500f'; lx.fillRect(0, 0, 512, 512);
      function tiled(cx, cy, r, fn) {
        for (var ox = -512; ox <= 512; ox += 512) for (var oy = -512; oy <= 512; oy += 512) {
          if (cx + ox > -r && cx + ox < 512 + r && cy + oy > -r && cy + oy < 512 + r) fn(cx + ox, cy + oy);
        }
      }
      for (var m = 0; m < 26; m++) {
        tiled((m * 197) % 512, (m * 313) % 512, 80, function (mx, my) {
          var gr = lx.createRadialGradient(mx, my, 4, mx, my, 76);
          gr.addColorStop(0, 'rgba(255,206,84,0.85)'); gr.addColorStop(1, 'rgba(255,140,30,0)');
          lx.fillStyle = gr; lx.fillRect(mx - 80, my - 80, 160, 160);
        });
      }
      for (var cyi = 0; cyi < 7; cyi++) for (var cxi = 0; cxi < 7; cxi++) {
        var sd = cyi * 7 + cxi, jx = Math.sin(sd * 12.9) * 15, jy = Math.sin(sd * 78.2) * 15;
        var pr = 32 + 9 * Math.sin(sd * 4.7);
        tiled((cxi + (cyi % 2) * 0.5 + 0.5) * 73.14 + jx, (cyi + 0.5) * 73.14 + jy, 60, function (px, py) {
          for (var ly = 0; ly < 2; ly++) {
            lx.fillStyle = ly ? '#4a1a1c' : 'rgba(150,34,16,0.75)';
            lx.beginPath();
            for (var k = 0; k < 9; k++) {
              var an = k / 9 * Math.PI * 2 + sd, rr = (pr + (ly ? 0 : 7)) * (0.84 + 0.20 * Math.sin(k * 5.3 + sd * 2.1));
              lx.lineTo(px + Math.cos(an) * rr, py + Math.sin(an) * rr);
            }
            lx.closePath(); lx.fill();
          }
          lx.fillStyle = 'rgba(120,52,48,0.40)';
          lx.beginPath(); lx.ellipse(px - 4, py - 6, pr * 0.5, pr * 0.32, 0.4, 0, Math.PI * 2); lx.fill();
        });
      }
      upload('lava', l);
    })();

    // Magma cracked boss skin (dark obsidian rock with fiery glowing veins)
    (function () {
      var c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = '#2a1d24'; x.fillRect(0, 0, 256, 256);
      x.strokeStyle = '#ff6418'; x.lineWidth = 5;
      for (var i = 0; i < 14; i++) {
        var sx = (i * 47) % 256, sy = (i * 73) % 256;
        x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + 38, sy + 24); x.lineTo(sx + 16, sy + 64); x.stroke();
      }
      x.strokeStyle = '#ffe052'; x.lineWidth = 2;
      for (var j = 0; j < 14; j++) {
        var sx2 = (j * 47) % 256, sy2 = (j * 73) % 256;
        x.beginPath(); x.moveTo(sx2, sy2); x.lineTo(sx2 + 38, sy2 + 24); x.lineTo(sx2 + 16, sy2 + 64); x.stroke();
      }
      upload('magmaRock', c);
    })();

    (function () {
      var c = makeCanvas(128, 128), x = c.getContext('2d');
      x.fillStyle = '#cc2228'; x.fillRect(0, 0, 128, 128);
      x.fillStyle = '#ffffff';
      for (var r = 0; r < 6; r++) {
        for (var col = 0; col < 6; col++) {
          var ox = (r % 2) * 11;
          x.beginPath(); x.arc((col * 22 + ox) % 128, r * 22 + 10, 4.6, 0, Math.PI * 2); x.fill();
        }
      }
      upload('polkaRed', c);
    })();

    (function () {
      var c = makeCanvas(128, 128), x = c.getContext('2d');
      x.fillStyle = '#f27018'; x.fillRect(0, 0, 128, 128);
      x.strokeStyle = 'rgba(176,64,8,0.48)'; x.lineWidth = 3;
      for (var y = 8; y < 128; y += 14) {
        x.beginPath(); x.moveTo((y * 3) % 40, y); x.lineTo(128 - ((y * 5) % 45), y); x.stroke();
      }
      upload('carrot', c);
    })();

    (function () {
      var c = makeCanvas(128, 128), x = c.getContext('2d');
      var gr = x.createLinearGradient(0, 0, 128, 128);
      gr.addColorStop(0, '#62e8ff'); gr.addColorStop(0.5, '#3eb2ff'); gr.addColorStop(1, '#b678ff');
      x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 3;
      x.strokeRect(6, 6, 116, 116);
      x.beginPath(); x.moveTo(6, 6); x.lineTo(122, 122); x.moveTo(122, 6); x.lineTo(6, 122); x.stroke();
      upload('crystal', c);
    })();

    // Contact shadow: dense crisp core with a soft skirt
    upload('blobShadow', radial(128, [[0, 'rgba(16,18,36,0.74)'], [0.5, 'rgba(16,18,36,0.56)'],
      [0.74, 'rgba(16,18,36,0.24)'], [1, 'rgba(16,18,36,0)']]), { clamp: true });
    upload('glowSoft', radial(128, [[0, 'rgba(255,255,255,0.95)'], [0.25, 'rgba(255,255,255,0.45)'],
      [0.6, 'rgba(255,255,255,0.12)'], [1, 'rgba(255,255,255,0)']]), { clamp: true });
    upload('blushSoft', radial(64, [[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,0.75)'],
      [1, 'rgba(255,255,255,0)']]), { clamp: true });

    // Ground warning ring (tinted per attack): bright rim + translucent danger fill
    (function () {
      var c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = 'rgba(255,255,255,0.30)'; x.beginPath(); x.arc(128, 128, 112, 0, 7); x.fill();
      x.strokeStyle = '#fff'; x.lineWidth = 13; x.beginPath(); x.arc(128, 128, 116, 0, 7); x.stroke();
      x.lineWidth = 7; x.setLineDash([22, 16]); x.beginPath(); x.arc(128, 128, 88, 0, 7); x.stroke();
      upload('warnRing', c, { clamp: true });
      var d = makeCanvas(128, 128), y = d.getContext('2d');
      y.fillStyle = 'rgba(255,255,255,0.75)'; y.beginPath(); y.arc(64, 64, 61, 0, 7); y.fill();
      upload('warnFill', d, { clamp: true });
      // Repeating chevron lane (rolling boulders, wind gusts, breath direction)
      var e = makeCanvas(128, 128), z = e.getContext('2d');
      z.fillStyle = 'rgba(255,255,255,0.26)'; z.fillRect(0, 0, 128, 128);
      z.strokeStyle = 'rgba(255,255,255,0.98)'; z.lineWidth = 17; z.lineJoin = 'round'; z.lineCap = 'round';
      z.beginPath(); z.moveTo(42, 28); z.lineTo(82, 64); z.lineTo(42, 100); z.stroke();
      z.fillStyle = '#fff'; z.fillRect(0, 0, 128, 7); z.fillRect(0, 121, 128, 7);
      upload('warnLane', e);
    })();
    upload('telegraphRing', radial(128, [[0, 'rgba(255,80,20,0.38)'], [0.72, 'rgba(255,55,15,0.58)'],
      [0.88, 'rgba(255,210,60,0.95)'], [1, 'rgba(255,60,15,0)']]), { clamp: true });

    // Particle atlas (6 columns): soft dot | sakura petal | streak | 4-point sparkle | chubby star | confetti
    (function () {
      var c = makeCanvas(384, 64), x = c.getContext('2d');
      x.drawImage(radial(64, [[0, 'rgba(255,255,255,1)'], [0.55, 'rgba(255,255,255,0.82)'], [1, 'rgba(255,255,255,0)']]), 0, 0);
      x.fillStyle = '#fff';
      x.beginPath(); x.moveTo(68, 32);
      x.bezierCurveTo(78, 6, 108, 6, 122, 24); x.lineTo(113, 32); x.lineTo(122, 40);
      x.bezierCurveTo(108, 58, 78, 58, 68, 32); x.fill();
      x.fillStyle = 'rgba(236,150,186,0.55)';
      x.beginPath(); x.ellipse(82, 32, 13, 4, 0, 0, 7); x.fill();
      var g = x.createLinearGradient(0, 2, 0, 62);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(136, 2, 48, 60);
      x.fillStyle = '#fff'; x.beginPath();
      for (var i = 0; i < 8; i++) {
        var r = i % 2 ? 7 : 30, a = i * Math.PI / 4;
        x.lineTo(224 + Math.cos(a) * r, 32 + Math.sin(a) * r);
      }
      x.fill();
      // Rounded star with a bright heart, then a rounded paper strip
      x.lineJoin = 'round'; x.lineWidth = 7; x.strokeStyle = 'rgba(214,190,170,1)'; x.beginPath();
      for (var k = 0; k < 10; k++) {
        var sr = k % 2 ? 12.5 : 24, sa = -Math.PI / 2 + k * Math.PI / 5;
        x.lineTo(288 + Math.cos(sa) * sr, 34 - Math.sin(sa) * sr);
      }
      x.closePath(); x.stroke(); x.fill();
      x.fillRect(338, 18, 28, 28); x.fillStyle = 'rgba(200,190,200,1)'; x.fillRect(338, 33, 28, 13);
      upload('particleAtlas', c, { clamp: true, noMip: true });
    })();

    // Puzzle cue badges: the same cute portraits as the HUD + a small ability icon
    ['pop', 'dot', 'mochi', 'ink', 'bao'].forEach(function (id) {
      var c = makeCanvas(256, 256), x = c.getContext('2d');
      x.fillStyle = 'rgba(255,252,245,0.97)'; x.strokeStyle = SQ.BEAR_SPECS[id].accent; x.lineWidth = 14;
      x.beginPath(); x.arc(128, 128, 112, 0, 7); x.fill(); x.stroke();
      var pc = makeCanvas(180, 180);
      SQ.Bears.drawPortrait(pc, id);
      x.drawImage(pc, 38, 30);
      upload('cue_' + id, c, { clamp: true });
    });

    return lib;
  }

  /* -------------------------- Shaders ------------------------------------- */
  var MAIN_VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec3 aNorm;
  layout(location=2) in vec2 aUV;
  layout(location=3) in vec3 aCol;

  uniform mat4 uModel;
  uniform mat4 uVP;
  uniform mat3 uNormalMat;
  uniform mat4 uLightVP;
  uniform vec2 uUVScale;
  uniform vec2 uUVOffset;

  out vec3 vWorldPos;
  out vec3 vNormal;
  out vec2 vUV;
  out vec3 vCol;
  out vec4 vLightPos;
  out vec3 vLocal;
  uniform float uShell;   // 0 = skin, >0 = plush fur shell height (0..1)
  uniform float uFurLen;

  void main() {
    vLocal = aPos;
    // Fur strands droop very slightly with gravity so the plush reads as soft pile
    vec4 wp = uModel * vec4(aPos + aNorm * (uFurLen * uShell), 1.0);
    wp.y -= uFurLen * uShell * uShell * 0.45;
    vWorldPos = wp.xyz;
    vNormal = normalize(uNormalMat * aNorm);
    vUV = aUV * uUVScale + uUVOffset;
    vCol = aCol;
    vLightPos = uLightVP * wp;
    gl_Position = uVP * wp;
  }`;

  var MAIN_FS = `#version 300 es
  precision highp float;

  in vec3 vWorldPos;
  in vec3 vNormal;
  in vec2 vUV;
  in vec3 vCol;
  in vec4 vLightPos;

  uniform sampler2D uTex;
  uniform sampler2D uShadowMap;
  uniform int uUseShadow;

  uniform vec4 uTint;
  uniform vec3 uEmissive;
  uniform float uPlush;
  uniform float uSpec;
  uniform float uShininess;
  uniform float uUnlit;
  uniform float uBubble;
  uniform float uTime;

  uniform vec3 uCamPos;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uSkyAmbient;
  uniform vec3 uGroundAmbient;
  uniform vec3 uFogColor;
  uniform float uFogNear;
  uniform float uFogFar;

  uniform int uPointCount;
  uniform vec3 uPointPos[6];
  uniform vec3 uPointColor[6];
  uniform float uPointRad[6];

  in vec3 vLocal;
  uniform float uShell;
  uniform float uFurLen;
  uniform float uFurDen;
  uniform vec3 uRimColor;
  uniform vec3 uHeroFill;
  uniform float uLightning;
  uniform float uShadowTexel;
  uniform vec3 uGradeGain;
  uniform vec3 uGradeLift;
  uniform float uGradeSat;
  // Per-world colour grade: lift/gain, saturation, then a soft filmic shoulder
  vec3 gradeColor(vec3 c) {
    c = c * uGradeGain + uGradeLift * (1.0 - clamp(c, 0.0, 1.0));
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    c = max(mix(vec3(l), c, uGradeSat), 0.0);
    vec3 over = max(c - vec3(0.80), vec3(0.0));
    return min(c, vec3(0.80)) + over / (1.0 + over * 3.2);
  }

  out vec4 fragColor;

  float hash31(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float sampleShadow(vec4 lp, vec3 N, vec3 L) {
    if (uUseShadow == 0) return 1.0;
    vec3 p = lp.xyz / lp.w * 0.5 + 0.5;
    if (p.x < 0.01 || p.x > 0.99 || p.y < 0.01 || p.y > 0.99 || p.z > 1.0) return 1.0;
    float bias = max(0.0028 * (1.0 - dot(N, L)), 0.0014);
    vec2 texel = vec2(uShadowTexel);
    float s = 0.0;
    for (int x = -1; x <= 1; x++) {
      for (int y = -1; y <= 1; y++) {
        float d = texture(uShadowMap, p.xy + vec2(float(x), float(y)) * texel).r;
        s += (p.z - bias <= d) ? 1.0 : 0.0;
      }
    }
    return mix(0.34, 1.0, s / 9.0);
  }

  void main() {
    vec4 tex = texture(uTex, vUV);
    vec4 base = vec4(vCol, 1.0) * uTint * tex;
    if (base.a < 0.02) discard;

    // Shell-based plush fur: every cell of a 3D lattice grows one tapered strand
    float furRoot = 1.0;
    if (uFurLen > 0.0) {
      vec3 q = vLocal * uFurDen;
      float h = hash31(floor(q));
      float clump = hash31(floor(q * 0.27) + 7.0);   // tufts: neighbouring strands share length
      if (uShell > 0.0 && h * 0.72 + clump * 0.36 < uShell + length(fract(q) - 0.5) * 0.55 * uShell) discard;
      furRoot = mix(0.86, 1.05, uShell) * (0.95 + 0.07 * h + 0.03 * clump);
    }

    vec3 N = normalize(vNormal);
    vec3 V = normalize(uCamPos - vWorldPos);

    if (uBubble > 0.5) {
      float ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      float fres = pow(1.0 - ndv, 2.4);
      float ph = ndv * 5.2 + vWorldPos.y * 1.6 + uTime * 2.4;
      vec3 irid = 0.60 + 0.40 * cos(ph + vec3(0.0, 2.1, 4.2));
      vec3 L = normalize(uSunDir);
      vec3 H = normalize(L + V);
      float sp = pow(max(dot(N, H), 0.0), 72.0) * 1.5;
      vec3 col = mix(vec3(0.72, 0.94, 1.0), irid, 0.78) + vec3(sp);
      float alpha = clamp(0.14 + fres * 0.58 + sp * 0.35, 0.14, 0.78);
      fragColor = vec4(col, alpha);
      return;
    }

    vec3 color;
    if (uUnlit > 0.5) {
      color = base.rgb + uEmissive;
    } else {
      vec3 L = normalize(uSunDir);
      float hemi = N.y * 0.5 + 0.5;
      vec3 ambient = mix(uGroundAmbient, uSkyAmbient, hemi);

      float ndl = dot(N, L);
      float wrap = uFurLen > 0.0 ? 0.55 : 0.18;        // light bleeds through plush pile
      float diff = max(0.0, (ndl + wrap) / (1.0 + wrap));
      float shadow = sampleShadow(vLightPos, N, L);

      vec3 H = normalize(L + V);
      float spec = pow(max(dot(N, H), 0.0), max(uShininess, 2.0)) * uSpec * shadow;

      // Plush velvety rim sheen (crisp silhouettes for Ink, Mochi, Pop, Dot, Bao)
      float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
      float back = 0.55 + 0.45 * clamp(-dot(L, V), 0.0, 1.0);
      vec3 rim = uRimColor * fres * (0.10 + uPlush * 0.55) * (0.45 + 0.55 * hemi) * back * mix(0.6, 1.0, shadow)
        * (0.30 + 0.70 * dot(base.rgb, vec3(0.333)));
      // Soft bounce from below keeps shadow sides colourful instead of muddy
      ambient += uGroundAmbient * 0.22 * (1.0 - hemi);

      vec3 lighting = ambient + uSunColor * diff * shadow + vec3(0.55, 0.66, 0.85) * uLightning * (0.35 + 0.65 * hemi);

      for (int i = 0; i < 6; i++) {
        if (i >= uPointCount) break;
        vec3 toL = uPointPos[i] - vWorldPos;
        float dist = length(toL);
        float att = clamp(1.0 - dist / uPointRad[i], 0.0, 1.0);
        att = att * att;
        float pd = max(dot(N, toL / max(dist, 0.001)), 0.0) * 0.8 + 0.2;
        lighting += uPointColor[i] * att * pd;
      }

      // Bears (plush 0.85) carry their own soft key so canon fur colours survive every world's mood
      if (uPlush > 0.82) {
        lighting += uHeroFill * (0.30 + 0.70 * max(dot(N, V), 0.0));
        rim += (uRimColor * 0.20 + uHeroFill * 0.22) * fres;
      }
      color = base.rgb * furRoot * lighting + vec3(spec) + rim + uEmissive;
    }

    // Gentle distance fog (only far vista — keeps foreground & midground 100% crisp!)
    float distCam = length(uCamPos - vWorldPos);
    float fogT = clamp((distCam - uFogNear) / max(uFogFar - uFogNear, 1.0), 0.0, 1.0);
    fogT = fogT * fogT;
    color = mix(color, uFogColor, fogT * 0.72);

    color = gradeColor(color);
    fragColor = vec4(color, base.a);
  }`;

  var SHADOW_VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aPos;
  uniform mat4 uModel;
  uniform mat4 uLightVP;
  void main() {
    gl_Position = uLightVP * uModel * vec4(aPos, 1.0);
  }`;

  var SHADOW_FS = `#version 300 es
  precision highp float;
  void main() {}`;

  var SKY_VS = `#version 300 es
  precision highp float;
  out vec2 vNDC;
  void main() {
    vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
    vNDC = p;
    gl_Position = vec4(p, 0.9999, 1.0);
  }`;

  var SKY_FS = `#version 300 es
  precision highp float;
  in vec2 vNDC;
  uniform mat4 uInvVP;
  uniform vec3 uCamPos;
  uniform vec3 uSkyZenith;
  uniform vec3 uSkyMid;
  uniform vec3 uSkyHorizon;
  uniform vec3 uSkyLower;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uStarAlpha;
  uniform float uLightning;
  uniform float uTime;
  uniform vec3 uGradeGain;
  uniform vec3 uGradeLift;
  uniform float uGradeSat;
  // Per-world colour grade: lift/gain, saturation, then a soft filmic shoulder
  vec3 gradeColor(vec3 c) {
    c = c * uGradeGain + uGradeLift * (1.0 - clamp(c, 0.0, 1.0));
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    c = max(mix(vec3(l), c, uGradeSat), 0.0);
    vec3 over = max(c - vec3(0.80), vec3(0.0));
    return min(c, vec3(0.80)) + over / (1.0 + over * 3.2);
  }
  out vec4 fragColor;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i), b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    return noise(p) * 0.55 + noise(p * 2.1 + 3.7) * 0.30 + noise(p * 4.3 + 7.1) * 0.15;
  }

  void main() {
    vec4 wp = uInvVP * vec4(vNDC, 1.0, 1.0);
    vec3 dir = normalize(wp.xyz / wp.w - uCamPos);
    float y = dir.y;

    vec3 col;
    if (y >= 0.0) {
      float t1 = smoothstep(0.0, 0.24, y);
      float t2 = smoothstep(0.18, 0.72, y);
      col = mix(uSkyHorizon, uSkyMid, t1);
      col = mix(col, uSkyZenith, t2);
    } else {
      col = mix(uSkyHorizon, uSkyLower, smoothstep(0.0, -0.35, y));
    }

    // Painted sky cloud bands (subtle in night skies)
    if (y > 0.02) {
      vec2 cuv = dir.xz / (y + 0.24) * 1.1 + vec2(uTime * 0.012, uTime * 0.005);
      float cl = smoothstep(0.48, 0.78, fbm(cuv));
      float fade = smoothstep(0.02, 0.22, y) * (1.0 - smoothstep(0.65, 0.96, y));
      float cloudStrength = mix(0.55, 0.18, uStarAlpha);
      vec3 cloudCol = mix(uSkyHorizon * 1.08, vec3(0.98, 0.98, 1.0), 1.0 - uStarAlpha * 0.65);
      col = mix(col, cloudCol, cl * fade * cloudStrength);
    }

    // Sun or Glowing Full Moon disc + halo
    vec3 L = normalize(uSunDir);
    float sd = max(dot(dir, L), 0.0);
    if (uStarAlpha > 0.45) {
      // Crisp bright full moon + silver-blue halo for starry night / crater / boss worlds
      col += vec3(0.72, 0.84, 1.0) * pow(sd, 14.0) * 0.55;
      col += vec3(1.0, 0.99, 0.94) * smoothstep(0.992, 0.9955, sd) * 1.45;
    } else {
      col += uSunColor * pow(sd, 12.0) * 0.34;
      col += vec3(1.0, 0.97, 0.86) * smoothstep(0.9965, 0.9992, sd) * 1.15;
    }

    // Rich bright twinkling starfield for night / lava / boss worlds
    if (uStarAlpha > 0.01 && y > 0.01) {
      vec2 suv = floor(dir.xz / (y + 0.36) * 90.0);
      float h = hash21(suv);
      if (h > 0.972) {
        float tw = 0.62 + 0.38 * sin(uTime * 3.8 + h * 140.0);
        col += vec3(0.98, 0.99, 1.0) * tw * uStarAlpha * smoothstep(0.01, 0.18, y) * 1.25;
      }
    }

    // Storm lightning flash (clamped gently so it never washes out)
    col += vec3(0.65, 0.78, 1.0) * uLightning * 0.48;
    fragColor = vec4(gradeColor(col), 1.0);
  }`;

  var PARTICLE_VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 aCorner;
  layout(location=1) in vec3 aCenter;
  layout(location=2) in vec4 aColor;
  layout(location=3) in vec2 aSizeRot;
  layout(location=4) in vec3 aAspect; // xy = aspect, z = atlas column

  uniform mat4 uVP;
  uniform vec3 uCamRight;
  uniform vec3 uCamUp;

  out vec2 vUV;
  out vec4 vColor;

  void main() {
    float c = cos(aSizeRot.y), s = sin(aSizeRot.y);
    vec2 sc = aCorner * aAspect.xy * aSizeRot.x;
    vec2 r = vec2(sc.x * c - sc.y * s, sc.x * s + sc.y * c);
    vec3 wp = aCenter + uCamRight * r.x + uCamUp * r.y;
    vUV = vec2((aCorner.x + 0.5 + aAspect.z) / 6.0, aCorner.y + 0.5);
    vColor = aColor;
    gl_Position = uVP * vec4(wp, 1.0);
  }`;

  var PARTICLE_FS = `#version 300 es
  precision highp float;
  in vec2 vUV;
  in vec4 vColor;
  uniform sampler2D uTex;
  out vec4 fragColor;
  void main() {
    vec4 t = texture(uTex, vUV);
    float a = t.a * vColor.a;
    if (a < 0.03) discard;
    fragColor = vec4(vColor.rgb * t.rgb, a);
  }`;

  function compileShader(gl, type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function linkProgram(gl, vsSrc, fsSrc) {
    var vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    var fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  }

  /* ----------------------- 3rd-Person Follow Camera ----------------------- */
  function Camera() {
    this.pos = [0, 7, 11];
    this.target = [0, 1.5, 0];
    this.yaw = 0;
    this.pitch = 0.34;
    this.dist = 10.6;
    this.curDist = 10.6;
    this.fov = 48 * Math.PI / 180;
    this.near = 0.25;
    this.far = 380;
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.view = M.mat4();
    this.proj = M.mat4();
    this.vp = M.mat4();
    this.invVP = M.mat4();
    this.right = [1, 0, 0];
    this.up = [0, 1, 0];
    this.forward = [0, 0, -1];
  }

  Camera.prototype.shake = function (mag, dur) {
    this.shakeMag = Math.max(this.shakeMag, mag || 0.25);
    this.shakeTime = Math.max(this.shakeTime, dur || 0.22);
  };

  Camera.prototype.nudge = function (dyaw, dpitch) {
    this.yaw = M.wrapAngle(this.yaw + dyaw);
    if (dpitch) this.pitch = M.clamp(this.pitch + dpitch, 0.10, 0.98);
  };

  // Segment-vs-Sphere intersection check for occlusion/canopy fade
  function segHitsSphere(ax, ay, az, bx, by, bz, cx, cy, cz, r) {
    var abx = bx - ax, aby = by - ay, abz = bz - az;
    var ab2 = abx * abx + aby * aby + abz * abz;
    if (ab2 < 0.0001) return false;
    var t = M.clamp(((cx - ax) * abx + (cy - ay) * aby + (cz - az) * abz) / ab2, 0, 1);
    var px = ax + abx * t - cx, py = ay + aby * t - cy, pz = az + abz * t - cz;
    return (px * px + py * py + pz * pz) < r * r;
  }

  // Ray-vs-AABB hit distance (0..1 along segment) for solid camera pullback
  function segHitsBoxT(ax, ay, az, bx, by, bz, box) {
    var dx = bx - ax, dy = by - ay, dz = bz - az;
    var tmin = 0, tmax = 1;
    var mins = [box.x - box.w * 0.5, box.y - box.h * 0.5, box.z - box.d * 0.5];
    var maxs = [box.x + box.w * 0.5, box.y + box.h * 0.5, box.z + box.d * 0.5];
    var orig = [ax, ay, az], dir = [dx, dy, dz];
    for (var i = 0; i < 3; i++) {
      if (Math.abs(dir[i]) < 1e-5) {
        if (orig[i] < mins[i] || orig[i] > maxs[i]) return 1.0;
      } else {
        var inv = 1 / dir[i];
        var t1 = (mins[i] - orig[i]) * inv;
        var t2 = (maxs[i] - orig[i]) * inv;
        if (t1 > t2) { var tmp = t1; t1 = t2; t2 = tmp; }
        if (t1 > tmin) tmin = t1;
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return 1.0;
      }
    }
    return tmin;
  }

  Camera.prototype.updateFollow = function (dt, focusPos, moveInput, aspect, world) {
    // Portrait screens (e.g. 390x844) need wider vertical FOV + farther/higher framing so bear is centered & path ahead is visible!
    var portraitT = aspect < 1.0 ? M.clamp((1.0 - aspect) / 0.55, 0, 1) : 0;
    this.fov = M.lerp(48, 62, portraitT) * Math.PI / 180;
    var baseDist = M.lerp(this.dist, 14.2, portraitT);
    var basePitch = this.pitch + 0.10 * portraitT;

    // Clamp target Y safely above platform floor so camera NEVER sinks below islands during a fall!
    var minFloorY = (world && world.checkpoint) ? world.checkpoint[1] - 0.6 : -0.6;
    var safeFocusY = Math.max(focusPos[1], minFloorY);
    // Scenic camera zones (bonus shrine ledge): ease the lens up and aim higher while the bear is inside
    var zones = (world && world.camZones) || [], inZone = null;
    for (var zi = 0; zi < zones.length; zi++) {
      var zn = zones[zi];
      if (focusPos[2] < zn.z0 && focusPos[2] > zn.z1 && Math.abs(focusPos[0] - zn.x) < zn.w / 2 && focusPos[1] < zn.yMax) inZone = zn;
    }
    this.zonePitch = M.damp(this.zonePitch || 0, inZone ? inZone.pitch : 0, 2.6, dt);
    this.zoneLift = M.damp(this.zoneLift || 0, inZone ? inZone.lift : 0, 2.6, dt);
    basePitch += this.zonePitch;
    var tx = focusPos[0], ty = safeFocusY + 1.45 + ((world && world.lookUp) || 0) + this.zoneLift, tz = focusPos[2];
    this.target[0] = M.damp(this.target[0], tx, 11, dt);
    this.target[1] = M.damp(this.target[1], ty, 8.5, dt);
    this.target[2] = M.damp(this.target[2], tz, 11, dt);

    // Gentle auto-align only on landscape; keep portrait camera steady behind travel path!
    if (portraitT < 0.3 && moveInput && Math.abs(moveInput[0]) > 0.3 && Math.abs(moveInput[1]) < 0.55) {
      this.yaw = M.wrapAngle(this.yaw - moveInput[0] * 0.22 * dt);
    }

    var cy = Math.cos(basePitch), sy = Math.sin(basePitch);
    var dirX = Math.sin(this.yaw) * cy;
    var dirY = sy;
    var dirZ = Math.cos(this.yaw) * cy;

    // 1. Solid architecture camera pullback (arches/walls/gates)
    var wantDist = baseDist;
    if (world && world.camSolids) {
      var ex0 = this.target[0] + dirX * wantDist;
      var ey0 = this.target[1] + dirY * wantDist;
      var ez0 = this.target[2] + dirZ * wantDist;
      for (var s = 0; s < world.camSolids.length; s++) {
        var hitT = segHitsBoxT(this.target[0], this.target[1], this.target[2], ex0, ey0, ez0, world.camSolids[s]);
        if (hitT < 0.98) {
          wantDist = Math.min(wantDist, Math.max(5.2, hitT * baseDist - 0.55));
        }
      }
    }
    this.curDist = M.damp(this.curDist, wantDist, wantDist < this.curDist ? 18 : 6, dt);

    var desiredX = this.target[0] + dirX * this.curDist;
    var desiredY = Math.max(this.target[1] + dirY * this.curDist, minFloorY + 3.6);
    var desiredZ = this.target[2] + dirZ * this.curDist;

    this.pos[0] = M.damp(this.pos[0], desiredX, 11, dt);
    this.pos[1] = M.damp(this.pos[1], desiredY, 9.5, dt);
    this.pos[2] = M.damp(this.pos[2], desiredZ, 11, dt);
    if (this.pos[1] < minFloorY + 2.8) this.pos[1] = minFloorY + 2.8;

    // 2. Decorative tree canopy / trunk occlusion fade (NEVER cover the bear!)
    if (world && world.canopies) {
      for (var c = 0; c < world.canopies.length; c++) {
        var can = world.canopies[c];
        var dCam = Math.hypot(this.pos[0] - can.x, this.pos[1] - can.y, this.pos[2] - can.z);
        can.occluding = (dCam < can.r + 2.4) ||
          segHitsSphere(this.target[0], this.target[1], this.target[2],
            this.pos[0], this.pos[1], this.pos[2], can.x, can.y, can.z, can.r + 0.55);
      }
    }

    this.computeMatrices(dt, aspect);
  };

  Camera.prototype.updateOrbit = function (dt, center, radius, height, angle, aspect) {
    var portraitT = aspect < 1.0 ? M.clamp((1.0 - aspect) / 0.55, 0, 1) : 0;
    this.fov = M.lerp(48, 58, portraitT) * Math.PI / 180;
    this.target[0] = center[0];
    this.target[1] = center[1];
    this.target[2] = center[2];
    this.pos[0] = center[0] + Math.sin(angle) * radius;
    this.pos[1] = center[1] + height;
    this.pos[2] = center[2] + Math.cos(angle) * radius;
    this.computeMatrices(dt, aspect);
  };

  Camera.prototype.computeMatrices = function (dt, aspect) {
    var ex = this.pos[0], ey = this.pos[1], ez = this.pos[2];
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      var k = this.shakeMag * Math.min(1.2, this.shakeTime / 0.25);
      ex += (Math.random() - 0.5) * 2 * k;
      ey += (Math.random() - 0.5) * 2 * k;
      ez += (Math.random() - 0.5) * 2 * k;
      if (this.shakeTime <= 0) this.shakeMag = 0;
    }
    M.m4Perspective(this.proj, this.fov, aspect || 16 / 9, this.near, this.far);
    M.m4LookAt(this.view, [ex, ey, ez], this.target, [0, 1, 0]);
    M.m4Mul(this.vp, this.proj, this.view);
    M.m4Invert(this.invVP, this.vp);

    this.right[0] = this.view[0]; this.right[1] = this.view[4]; this.right[2] = this.view[8];
    this.up[0] = this.view[1]; this.up[1] = this.view[5]; this.up[2] = this.view[9];
    this.forward[0] = -this.view[2]; this.forward[1] = -this.view[6]; this.forward[2] = -this.view[10];
  };

  /* -------------------------- Particle System ----------------------------- */
  function ParticleSystem(maxCount) {
    this.max = maxCount || 520;
    this.budget = this.max;   // lowered in Performance quality
    this.density = 1;         // weather density multiplier (graphics quality)
    this.boost = 1;           // extra weather for Encore stages
    this.gustX = 0;           // lets world gusts bend petals / rain / embers
    this.list = [];
    this.weatherMode = 'sakura';
    this.lightningFlash = 0;
    this.lightningTimer = 4.2;
    this.onLightning = null;
    this.weatherAcc = 0;
  }

  ParticleSystem.prototype.clear = function () {
    this.list.length = 0;
    this.lightningFlash = 0;
  };

  ParticleSystem.prototype.spawn = function (opts) {
    if (this.list.length >= this.budget) this.list.shift();
    this.list.push({
      x: opts.x || 0, y: opts.y || 0, z: opts.z || 0,
      vx: opts.vx || 0, vy: opts.vy || 0, vz: opts.vz || 0,
      g: opts.g === undefined ? -5 : opts.g,
      size: opts.size || 0.26,
      sizeEnd: opts.sizeEnd === undefined ? (opts.size || 0.26) * 0.2 : opts.sizeEnd,
      ax: opts.ax === undefined ? 1 : opts.ax,
      ay: opts.ay === undefined ? 1 : opts.ay,
      rot: opts.rot === undefined ? Math.random() * 6.28 : opts.rot,
      vrot: opts.vrot || 0,
      r: opts.r === undefined ? 1 : opts.r,
      gr: opts.gr === undefined ? 1 : opts.gr,
      b: opts.b === undefined ? 1 : opts.b,
      a: opts.a === undefined ? 1 : opts.a,
      shape: opts.shape || 0,   // 0 soft dot, 1 sakura petal, 2 streak, 3 sparkle, 4 star, 5 confetti
      life: 0,
      maxLife: opts.life || 0.8,
      sway: opts.sway || 0,
      drag: opts.drag === undefined ? 0.96 : opts.drag
    });
  };

  ParticleSystem.prototype.burst = function (pos, count, cfg) {
    cfg = cfg || {};
    var spd = cfg.speed || 4;
    count = Math.max(4, Math.round(count * (this.density < 1 ? 0.6 : 1)));
    for (var i = 0; i < count; i++) {
      var th = Math.random() * Math.PI * 2;
      var up = (cfg.upBias || 0.5) + (Math.random() - 0.3) * 0.9;
      var s = spd * (0.45 + Math.random() * 0.75);
      this.spawn({
        x: pos[0] + (Math.random() - 0.5) * (cfg.spread || 0.5),
        y: pos[1] + (Math.random() - 0.5) * (cfg.spread || 0.4),
        z: pos[2] + (Math.random() - 0.5) * (cfg.spread || 0.5),
        vx: Math.cos(th) * s,
        vy: up * s,
        vz: Math.sin(th) * s,
        g: cfg.g === undefined ? -7 : cfg.g,
        size: (cfg.size || 0.32) * (0.7 + Math.random() * 0.55),
        sizeEnd: cfg.sizeEnd === undefined ? 0.04 : cfg.sizeEnd,
        vrot: (Math.random() - 0.5) * 6,
        shape: cfg.shape || 0,
        r: cfg.r === undefined ? 1 : cfg.r,
        gr: cfg.gr === undefined ? 0.92 : cfg.gr,
        b: cfg.b === undefined ? 0.55 : cfg.b,
        a: cfg.a === undefined ? 0.95 : cfg.a,
        life: (cfg.life || 0.65) * (0.7 + Math.random() * 0.5)
      });
    }
  };

  ParticleSystem.prototype.update = function (dt, focusPos, camPos) {
    var fx = focusPos ? focusPos[0] : 0;
    var fy = focusPos ? focusPos[1] : 2;
    var fz = focusPos ? focusPos[2] : 0;

    var R = Math.random;
    if (this.weatherMode === 'sakura') {
      this.weatherAcc += dt * 34 * this.density * this.boost;
      while (this.weatherAcc >= 1) {
        this.weatherAcc -= 1;
        var sx = fx + (R() - 0.5) * 34, sy = fy + 5 + R() * 9, sz = fz - 4 + (R() - 0.5) * 34;
        if (camPos && Math.hypot(sx - camPos[0], sy - camPos[1], sz - camPos[2]) < 4.5) continue;
        this.spawn({
          x: sx, y: sy, z: sz, shape: 1,
          vx: 1.1 + R() * 1.1, vy: -0.9 - R() * 0.8, vz: 0.3 + R() * 0.8,
          g: 0, drag: 0.996, size: 0.20 + R() * 0.12, sizeEnd: 0.18,
          ax: 1.0, ay: 0.78, vrot: (R() - 0.5) * 4.6, sway: 0.8 + R(),
          r: 1.0, gr: 0.70 + R() * 0.18, b: 0.82 + R() * 0.12, a: 0.95,
          life: 5.0 + R() * 2.6
        });
      }
    } else if (this.weatherMode === 'starlight' || this.weatherMode === 'starparty') {
      // Slow drifting starlight; Star Party adds coloured falling stars
      var party = this.weatherMode === 'starparty';
      this.weatherAcc += dt * 24 * this.density * this.boost;
      while (this.weatherAcc >= 1) {
        this.weatherAcc -= 1;
        var ux = fx + (R() - 0.5) * 34, uy = fy - 1 + R() * 12, uz = fz - 5 + (R() - 0.5) * 34;
        if (camPos && Math.hypot(ux - camPos[0], uy - camPos[1], uz - camPos[2]) < 4.5) continue;
        var hue = party ? [[1, 0.45, 0.55], [1, 0.85, 0.3], [0.5, 1, 0.6], [0.5, 0.85, 1], [0.9, 0.6, 1]][Math.floor(R() * 5)] : (R() < 0.5 ? [1, 0.93, 0.66] : [0.74, 0.86, 1]);
        this.spawn({
          x: ux, y: uy + (party ? 5 : 0), z: uz, shape: 3, vx: party ? 1.4 : 0.2, vy: party ? -3.4 - R() * 2 : -0.35 - R() * 0.4, vz: 0.1,
          g: 0, drag: 1, size: (party ? 0.42 : 0.24) + R() * 0.2, sizeEnd: 0.10, vrot: party ? 3 : 0.8, sway: party ? 0.5 : 0.35,
          r: hue[0], gr: hue[1], b: hue[2], a: 0.95, life: party ? 2.8 + R() : 3.4 + R() * 1.6
        });
      }
    } else if (this.weatherMode === 'rain' || this.weatherMode === 'goldrain') {
      var gold = this.weatherMode === 'goldrain';
      // Slanted streaks near and far, plus splash rings where drops land around the player
      this.weatherAcc += dt * 260 * this.density;
      while (this.weatherAcc >= 1) {
        this.weatherAcc -= 1;
        if (R() < 0.12) {
          this.spawn({
            x: fx + (R() - 0.5) * 13, y: fy + 0.07, z: fz + (R() - 0.5) * 13,
            vy: 0.5, g: 0, drag: 1, size: 0.10, sizeEnd: 0.42, ax: 1, ay: 0.34, rot: 0, vrot: 0,
            r: gold ? 1.0 : 0.86, gr: gold ? 0.84 : 0.95, b: gold ? 0.35 : 1.0, a: gold ? 0.8 : 0.5, life: 0.26
          });
          continue;
        }
        var rx = fx + (R() - 0.5) * 28, ry = fy + 5 + R() * 10, rz = fz - 3 + (R() - 0.5) * 28;
        if (camPos && Math.hypot(rx - camPos[0], ry - camPos[1], rz - camPos[2]) < 3.4) continue;
        this.spawn({
          x: rx, y: ry, z: rz, shape: 2,
          vx: -4.2, vy: -25, vz: 0.5, g: 0, drag: 1,
          size: 0.40, sizeEnd: 0.40, ax: 0.10 + R() * 0.05, ay: 3.2 + R() * 2.2,
          rot: -0.16, vrot: 0, r: gold ? 1.0 : 0.80, gr: gold ? 0.80 : 0.91, b: gold ? 0.25 : 1.0, a: (gold ? 0.55 : 0.30) + R() * 0.38, life: 0.62
        });
      }
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningFlash = 1.0;
        this.flicker = 0.16;
        this.lightningTimer = 5.0 + R() * 5.5;
        if (this.onLightning) this.onLightning();
      }
      if (this.flicker > 0) {        // natural double flicker
        this.flicker -= dt;
        if (this.flicker <= 0) this.lightningFlash = Math.max(this.lightningFlash, 0.75);
      }
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.6);
    } else if (this.weatherMode === 'embers') {
      this.weatherAcc += dt * 40 * this.density * this.boost;
      while (this.weatherAcc >= 1) {
        this.weatherAcc -= 1;
        var hot = R();
        this.spawn({
          x: fx + (R() - 0.5) * 36, y: fy - 3 + R() * 5, z: fz - 4 + (R() - 0.5) * 36,
          vx: (R() - 0.5) * 1.6, vy: 1.8 + R() * 2.8, vz: (R() - 0.5) * 1.6,
          g: 0.15, drag: 0.992, shape: hot > 0.72 ? 3 : 0, sway: 1.2,
          size: 0.11 + hot * 0.15, sizeEnd: 0.03, vrot: 2,
          r: 1.0, gr: 0.42 + hot * 0.48, b: 0.08 + hot * 0.22, a: 1.0,
          life: 2.8 + R() * 2.0
        });
      }
    }

    for (var i = this.list.length - 1; i >= 0; i--) {
      var p = this.list[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.list.splice(i, 1);
        continue;
      }
      p.vy += p.g * dt;
      var dr = Math.pow(p.drag, dt * 60);
      p.vx *= dr; p.vy *= dr; p.vz *= dr;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.sway) {
        p.x += (Math.sin(p.life * 2.6 + p.sway * 9) * p.sway * 0.7 + this.gustX) * dt;
        p.z += Math.cos(p.life * 2.1 + p.sway * 5) * p.sway * 0.5 * dt;
      }
      p.rot += p.vrot * dt;
    }
  };

  /* -------------------------- WebGL 2 Engine ------------------------------ */
  function Engine(canvas) {
    this.canvas = canvas;
    var gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL 2 not supported');
    this.gl = gl;

    this.progMain = linkProgram(gl, MAIN_VS, MAIN_FS);
    this.progShadow = linkProgram(gl, SHADOW_VS, SHADOW_FS);
    this.progSky = linkProgram(gl, SKY_VS, SKY_FS);
    this.progParticle = linkProgram(gl, PARTICLE_VS, PARTICLE_FS);

    this.locMain = this._cacheUniforms(this.progMain, [
      'uModel', 'uVP', 'uNormalMat', 'uLightVP', 'uUVScale', 'uUVOffset',
      'uTex', 'uShadowMap', 'uUseShadow', 'uTint', 'uEmissive', 'uPlush',
      'uSpec', 'uShininess', 'uUnlit', 'uBubble', 'uTime', 'uCamPos',
      'uSunDir', 'uSunColor', 'uSkyAmbient', 'uGroundAmbient',
      'uFogColor', 'uFogNear', 'uFogFar',
      'uPointCount', 'uPointPos', 'uPointColor', 'uPointRad',
      'uShell', 'uFurLen', 'uFurDen', 'uRimColor', 'uHeroFill', 'uLightning', 'uShadowTexel',
      'uGradeGain', 'uGradeLift', 'uGradeSat'
    ]);
    this.locShadow = this._cacheUniforms(this.progShadow, ['uModel', 'uLightVP']);
    this.locSky = this._cacheUniforms(this.progSky, [
      'uInvVP', 'uCamPos', 'uSkyZenith', 'uSkyMid', 'uSkyHorizon', 'uSkyLower',
      'uSunDir', 'uSunColor', 'uStarAlpha', 'uLightning', 'uTime',
      'uGradeGain', 'uGradeLift', 'uGradeSat'
    ]);
    this.locParticle = this._cacheUniforms(this.progParticle, ['uVP', 'uCamRight', 'uCamUp', 'uTex']);

    this.textures = createTextureLibrary(gl);
    this._sharpen();
    this.camera = new Camera();
    this.particles = new ParticleSystem(900);
    this.quality = 'high';
    this.dprCap = 2;
    this.furShells = 6;
    this.shadowSize = 1536;
    this.time = 0;

    this.env = {
      skyZenith: [0.14, 0.46, 0.90],
      skyMid: [0.38, 0.74, 0.98],
      skyHorizon: [0.76, 0.90, 0.99],
      skyLower: [0.80, 0.89, 0.98],
      sunDir: M.v3Norm([0.52, 0.84, 0.36]),
      sunColor: [0.95, 0.88, 0.76],
      skyAmbient: [0.36, 0.48, 0.66],
      groundAmbient: [0.28, 0.25, 0.22],
      fogColor: [0.74, 0.86, 0.96],
      fogNear: 88,
      fogFar: 250,
      starAlpha: 0.0
    };

    this.pointLights = [];
    this.opaqueQueue = [];
    this.transQueue = [];
    this.overlayQueue = [];
    this.shadowEnabled = false;
    this.lightVP = M.mat4();
    this._normalMat = new Float32Array(9);

    this._initShadowMap();
    this._initParticleBuffers();
    this._initSkyVAO();

    this.gpuQuad = this.uploadMesh(Mesh.quad(1, 1));
    this.gpuDisc = this.uploadMesh(Mesh.disc(1, 28));
    this.gpuPlane = this.uploadMesh(Mesh.transform(Mesh.quad(1, 1), 0, 0, 0, -Math.PI * 0.5, 0, 0, 1, 1, 1));
    this.gpuSphere = this.uploadMesh(Mesh.sphere(1, 16, 12));

    this.resize();
  }

  Engine.prototype._cacheUniforms = function (prog, names) {
    var map = {};
    for (var i = 0; i < names.length; i++) map[names[i]] = this.gl.getUniformLocation(prog, names[i]);
    return map;
  };

  Engine.prototype._initShadowMap = function () {
    var gl = this.gl;
    var size = this.shadowSize;
    if (this.shadowTex) { gl.deleteTexture(this.shadowTex); gl.deleteFramebuffer(this.shadowFBO); }
    this.shadowTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    this.shadowFBO = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFBO);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowTex, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    this.shadowEnabled = (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  // Graphics quality: 'high' (fur, 1536 shadows, full weather) or 'performance'
  Engine.prototype.setQuality = function (q) {
    var perf = q === 'performance';
    this.quality = perf ? 'performance' : 'high';
    this.dprCap = perf ? 1 : 2;
    this.renderScale = perf ? 0.85 : 1;
    this.furShells = perf ? 0 : 6;
    this.particles.budget = perf ? 260 : this.particles.max;
    this.particles.density = perf ? 0.4 : 1;
    var size = perf ? 768 : 1536;
    if (size !== this.shadowSize) { this.shadowSize = size; this._initShadowMap(); }
    this.resize();
  };

  // Registers a canvas-painted texture (faces, HUD popups, telegraph decals...)
  Engine.prototype.addTexture = function (name, canvas, repeat) {
    var gl = this.gl;
    if (this.textures[name]) gl.deleteTexture(this.textures[name]);
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    var wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    this.textures[name] = tex;
  };

  // Keeps ground and sea textures sharp at grazing angles where the GPU supports it
  Engine.prototype._sharpen = function () {
    var gl = this.gl, ext = gl.getExtension('EXT_texture_filter_anisotropic');
    if (!ext) return;
    var n = Math.min(8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
    var self = this;
    ['grass', 'stone', 'wood', 'obsidian', 'lava', 'water', 'clouds', 'crystal', 'rock'].forEach(function (k) {
      if (!self.textures[k]) return;
      gl.bindTexture(gl.TEXTURE_2D, self.textures[k]);
      gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, n);
    });
  };

  Engine.prototype._initSkyVAO = function () {
    this.skyVAO = this.gl.createVertexArray();
  };

  Engine.prototype._initParticleBuffers = function () {
    var gl = this.gl;
    this.partVAO = gl.createVertexArray();
    gl.bindVertexArray(this.partVAO);

    var quad = new Float32Array([-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5]);
    var vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    var maxP = this.particles.max;
    this.partData = new Float32Array(maxP * 12); // center(3) + rgba(4) + sizeRot(2) + aspect(2)
    this.partInstBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.partInstBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this.partData.byteLength, gl.DYNAMIC_DRAW);

    var stride = 12 * 4;
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 0);  gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, stride, 12); gl.vertexAttribDivisor(2, 1);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, stride, 28); gl.vertexAttribDivisor(3, 1);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 3, gl.FLOAT, false, stride, 36); gl.vertexAttribDivisor(4, 1);

    gl.bindVertexArray(null);
  };

  Engine.prototype.resize = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, this.dprCap) * (this.renderScale || 1);
    var w = Math.max(320, Math.floor(this.canvas.clientWidth * dpr));
    var h = Math.max(240, Math.floor(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.width = w;
    this.height = h;
    this.aspect = w / h;
  };

  Engine.prototype.uploadMesh = function (geo) {
    var gl = this.gl;
    var vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    var count = geo.pos.length / 3;
    var interleaved = new Float32Array(count * 11);
    var rad2 = 0;
    for (var q = 0; q < geo.pos.length; q += 3) {
      rad2 = Math.max(rad2, geo.pos[q] * geo.pos[q] + geo.pos[q + 1] * geo.pos[q + 1] + geo.pos[q + 2] * geo.pos[q + 2]);
    }
    for (var i = 0; i < count; i++) {
      var o = i * 11;
      interleaved[o] = geo.pos[i * 3]; interleaved[o + 1] = geo.pos[i * 3 + 1]; interleaved[o + 2] = geo.pos[i * 3 + 2];
      interleaved[o + 3] = geo.norm[i * 3]; interleaved[o + 4] = geo.norm[i * 3 + 1]; interleaved[o + 5] = geo.norm[i * 3 + 2];
      interleaved[o + 6] = geo.uv[i * 2]; interleaved[o + 7] = geo.uv[i * 2 + 1];
      interleaved[o + 8] = geo.col[i * 3]; interleaved[o + 9] = geo.col[i * 3 + 1]; interleaved[o + 10] = geo.col[i * 3 + 2];
    }

    var vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, interleaved, gl.STATIC_DRAW);

    var stride = 11 * 4;
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 24);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 3, gl.FLOAT, false, stride, 32);

    var ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    var use32 = count > 65535;
    var idxArr = use32 ? new Uint32Array(geo.idx) : new Uint16Array(geo.idx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idxArr, gl.STATIC_DRAW);

    gl.bindVertexArray(null);
    return { vao: vao, vbo: vbo, ibo: ibo, count: geo.idx.length, idxType: use32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, radius: Math.sqrt(rad2) };
  };

  Engine.prototype.freeMesh = function (m) {
    if (!m || !m.vao) return;
    this.gl.deleteVertexArray(m.vao);
    this.gl.deleteBuffer(m.vbo);
    this.gl.deleteBuffer(m.ibo);
    m.vao = null;
  };

  Engine.prototype.beginFrame = function (dt) {
    this.time += dt;
    this.opaqueQueue.length = 0;
    this.transQueue.length = 0;
    this.overlayQueue.length = 0;
    this.pointLights.length = 0;
  };

  Engine.prototype.addPointLight = function (x, y, z, r, g, b, radius) {
    if (this.pointLights.length < 6) {
      this.pointLights.push({ pos: [x, y, z], col: [r, g, b], rad: radius || 10 });
    }
  };

  Engine.prototype.draw = function (mesh, modelMat, opts) {
    opts = opts || {};
    var item = {
      mesh: mesh,
      model: modelMat,
      tex: opts.tex || 'white',
      tint: opts.tint || [1, 1, 1, 1],
      emissive: opts.emissive || [0, 0, 0],
      plush: opts.plush === undefined ? 0.15 : opts.plush,
      spec: opts.spec === undefined ? 0.15 : opts.spec,
      shininess: opts.shininess || 24,
      unlit: opts.unlit ? 1 : 0,
      bubble: opts.bubble ? 1 : 0,
      uvScale: opts.uvScale || [1, 1],
      uvOffset: opts.uvOffset || [0, 0],
      castShadow: opts.castShadow !== false,
      noDepthWrite: !!opts.noDepthWrite,
      noCull: !!opts.noCull,
      fur: this.furShells > 0 ? (opts.fur || 0) : 0,
      bias: opts.bias || 0
    };
    // World-space bounding radius (drives view-frustum and shadow-map culling)
    var mm = modelMat;
    item.rad = (mesh.radius || 1) * Math.sqrt(Math.max(
      mm[0] * mm[0] + mm[1] * mm[1] + mm[2] * mm[2],
      mm[4] * mm[4] + mm[5] * mm[5] + mm[6] * mm[6],
      mm[8] * mm[8] + mm[9] * mm[9] + mm[10] * mm[10]));
    if (opts.overlay) {
      this.overlayQueue.push(item);
    } else if (opts.transparent || item.tint[3] < 0.99 || item.bubble) {
      this.transQueue.push(item);
    } else {
      this.opaqueQueue.push(item);
    }
  };

  Engine.prototype.drawBlobShadow = function (x, y, z, radius, alpha) {
    var m = M.m4TRS(M.mat4(), x, y + 0.035, z, 0, 0, 0, radius, 1, radius);
    this.draw(this.gpuDisc, m, {
      tex: 'blobShadow',
      tint: [1, 1, 1, alpha === undefined ? 0.80 : alpha],
      unlit: true, transparent: true, noDepthWrite: true, castShadow: false
    });
  };

  Engine.prototype.drawTelegraphCircle = function (x, y, z, radius, alpha) {
    var m = M.m4TRS(M.mat4(), x, y + 0.08, z, 0, 0, 0, radius, 1, radius);
    this.draw(this.gpuDisc, m, {
      tex: 'telegraphRing',
      tint: [1, 1, 1, alpha === undefined ? 0.9 : alpha],
      unlit: true, transparent: true, noDepthWrite: true, castShadow: false
    });
  };

  Engine.prototype.drawBillboard = function (x, y, z, size, texName, alpha, overlay, aspect, rgb) {
    var c = this.camera;
    var m = M.mat4();
    var sx = size * (aspect || 1);
    m[0] = c.right[0] * sx; m[1] = c.right[1] * sx; m[2] = c.right[2] * sx;
    m[4] = c.up[0] * size;    m[5] = c.up[1] * size;    m[6] = c.up[2] * size;
    m[8] = -c.forward[0];     m[9] = -c.forward[1];     m[10] = -c.forward[2];
    m[12] = x; m[13] = y; m[14] = z; m[15] = 1;
    this.draw(this.gpuQuad, m, {
      tex: texName,
      tint: [rgb ? rgb[0] : 1, rgb ? rgb[1] : 1, rgb ? rgb[2] : 1, alpha === undefined ? 1 : alpha],
      unlit: true, transparent: true, noDepthWrite: true, noCull: true, castShadow: false,
      overlay: !!overlay
    });
  };

  // Flat ground decal (warning rings, lanes, breath sectors)
  Engine.prototype.drawDecal = function (tex, x, y, z, w, d, yaw, tint) {
    this.draw(this.gpuPlane, M.m4TRS(M.mat4(), x, y, z, 0, yaw || 0, 0, w, 1, d), {
      tex: tex, tint: tint || [1, 1, 1, 1], unlit: true, transparent: true, noDepthWrite: true, castShadow: false
    });
  };

  // True if a bounding sphere may touch the clip volume of `vp`
  function sphereInClip(vp, x, y, z, r, lens) {
    var w = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
    var cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12];
    var cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13];
    if (w < -r) return false;
    return Math.abs(cx) <= w + r * lens[0] && Math.abs(cy) <= w + r * lens[1];
  }

  Engine.prototype._sendGrade = function (loc) {
    var gl = this.gl, g = this.env.grade || {};
    gl.uniform3fv(loc.uGradeGain, g.gain || [1, 1, 1]);
    gl.uniform3fv(loc.uGradeLift, g.lift || [0, 0, 0]);
    gl.uniform1f(loc.uGradeSat, g.sat === undefined ? 1.08 : g.sat);
  };

  Engine.prototype.render = function (shadowFocus) {
    var gl = this.gl;
    var cam = this.camera;
    var env = this.env;

    // 1. Directional shadow map pass (size depends on graphics quality)
    if (this.shadowEnabled) {
      var sf = shadowFocus || cam.target;
      var lDir = M.v3Norm(env.sunDir);
      var lEye = [sf[0] + lDir[0] * 38, sf[1] + lDir[1] * 38, sf[2] + lDir[2] * 38];
      var lView = M.m4LookAt(M.mat4(), lEye, sf, [0, 1, 0]);
      var lProj = M.m4Ortho(M.mat4(), -26, 26, -26, 26, 4, 96);
      M.m4Mul(this.lightVP, lProj, lView);

      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFBO);
      gl.viewport(0, 0, this.shadowSize, this.shadowSize);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.FRONT);
      gl.useProgram(this.progShadow);
      gl.uniformMatrix4fv(this.locShadow.uLightVP, false, this.lightVP);

      for (var s = 0; s < this.opaqueQueue.length; s++) {
        var it = this.opaqueQueue[s];
        if (!it.castShadow || !sphereInClip(this.lightVP, it.model[12], it.model[13], it.model[14], it.rad, [1 / 26, 1 / 26])) continue;
        gl.uniformMatrix4fv(this.locShadow.uModel, false, it.model);
        gl.bindVertexArray(it.mesh.vao);
        gl.drawElements(gl.TRIANGLES, it.mesh.count, it.mesh.idxType, 0);
      }
      gl.cullFace(gl.BACK);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    // 2. Main viewport clear + Sky dome
    gl.viewport(0, 0, this.width, this.height);
    gl.clearColor(env.fogColor[0], env.fogColor[1], env.fogColor[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(this.progSky);
    gl.uniformMatrix4fv(this.locSky.uInvVP, false, cam.invVP);
    gl.uniform3fv(this.locSky.uCamPos, cam.pos);
    gl.uniform3fv(this.locSky.uSkyZenith, env.skyZenith);
    gl.uniform3fv(this.locSky.uSkyMid, env.skyMid);
    gl.uniform3fv(this.locSky.uSkyHorizon, env.skyHorizon);
    gl.uniform3fv(this.locSky.uSkyLower, env.skyLower);
    gl.uniform3fv(this.locSky.uSunDir, env.sunDir);
    gl.uniform3fv(this.locSky.uSunColor, env.sunColor);
    gl.uniform1f(this.locSky.uStarAlpha, env.starAlpha || 0);
    gl.uniform1f(this.locSky.uLightning, this.particles.lightningFlash || 0);
    gl.uniform1f(this.locSky.uTime, this.time);
    this._sendGrade(this.locSky);
    gl.bindVertexArray(this.skyVAO);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // 3. Main 3D Opaque Pass
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);

    var L = this.locMain;
    gl.useProgram(this.progMain);
    gl.uniformMatrix4fv(L.uVP, false, cam.vp);
    gl.uniformMatrix4fv(L.uLightVP, false, this.lightVP);
    gl.uniform1i(L.uUseShadow, this.shadowEnabled ? 1 : 0);
    gl.uniform1f(L.uTime, this.time);
    gl.uniform3fv(L.uCamPos, cam.pos);
    gl.uniform3fv(L.uSunDir, env.sunDir);
    gl.uniform3fv(L.uSunColor, env.sunColor);
    gl.uniform3fv(L.uSkyAmbient, env.skyAmbient);
    gl.uniform3fv(L.uGroundAmbient, env.groundAmbient);
    gl.uniform3fv(L.uFogColor, env.fogColor);
    gl.uniform1f(L.uFogNear, env.fogNear);
    gl.uniform1f(L.uFogFar, env.fogFar);
    gl.uniform3fv(L.uRimColor, env.rimColor || [0.9, 0.95, 1.0]);
    gl.uniform3fv(L.uHeroFill, env.heroFill || [0, 0, 0]);
    gl.uniform1f(L.uLightning, this.particles.lightningFlash || 0);
    gl.uniform1f(L.uShadowTexel, 1 / this.shadowSize);
    this._sendGrade(L);

    var pPos = new Float32Array(18), pCol = new Float32Array(18), pRad = new Float32Array(6);
    var pCnt = this.pointLights.length;
    for (var pi = 0; pi < pCnt; pi++) {
      var pl = this.pointLights[pi];
      pPos[pi * 3] = pl.pos[0]; pPos[pi * 3 + 1] = pl.pos[1]; pPos[pi * 3 + 2] = pl.pos[2];
      pCol[pi * 3] = pl.col[0]; pCol[pi * 3 + 1] = pl.col[1]; pCol[pi * 3 + 2] = pl.col[2];
      pRad[pi] = pl.rad;
    }
    gl.uniform1i(L.uPointCount, pCnt);
    gl.uniform3fv(L.uPointPos, pPos);
    gl.uniform3fv(L.uPointColor, pCol);
    gl.uniform1fv(L.uPointRad, pRad);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
    gl.uniform1i(L.uShadowMap, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(L.uTex, 0);

    var self = this;
    // sqrt(1 + f^2) keeps the culling cone conservative for off-axis spheres
    var lens = [Math.hypot(1, cam.proj[0]), Math.hypot(1, cam.proj[5])];
    this.drawCalls = 0;
    function drawItem(it) {
      if (!sphereInClip(cam.vp, it.model[12], it.model[13], it.model[14], it.rad + it.fur, lens)) return;
      self.drawCalls++;
      if (it.noCull) gl.disable(gl.CULL_FACE); else gl.enable(gl.CULL_FACE);
      gl.depthMask(!it.noDepthWrite);
      gl.uniformMatrix4fv(L.uModel, false, it.model);
      M.m3NormalFromM4(self._normalMat, it.model);
      gl.uniformMatrix3fv(L.uNormalMat, false, self._normalMat);
      gl.uniform4fv(L.uTint, it.tint);
      gl.uniform3fv(L.uEmissive, it.emissive);
      gl.uniform1f(L.uPlush, it.plush);
      gl.uniform1f(L.uSpec, it.spec);
      gl.uniform1f(L.uShininess, it.shininess);
      gl.uniform1f(L.uUnlit, it.unlit);
      gl.uniform1f(L.uBubble, it.bubble);
      gl.uniform2fv(L.uUVScale, it.uvScale);
      gl.uniform2fv(L.uUVOffset, it.uvOffset);
      gl.bindTexture(gl.TEXTURE_2D, self.textures[it.tex] || self.textures.white);
      gl.bindVertexArray(it.mesh.vao);
      gl.uniform1f(L.uShell, 0);
      gl.uniform1f(L.uFurLen, it.fur);
      if (it.fur > 0) {
        // Coarser strands farther away keep the pile free of shimmer
        var fd = Math.hypot(it.model[12] - cam.pos[0], it.model[13] - cam.pos[1], it.model[14] - cam.pos[2]) * Math.tan(cam.fov / 2) / self.height * 900;
        gl.uniform1f(L.uFurDen, fd < 1.7 ? 92 : fd < 3.4 ? 62 : 40);
      }
      gl.drawElements(gl.TRIANGLES, it.mesh.count, it.mesh.idxType, 0);
      if (it.fur > 0) {
        for (var sh = 1; sh <= self.furShells; sh++) {
          gl.uniform1f(L.uShell, sh / self.furShells);
          gl.drawElements(gl.TRIANGLES, it.mesh.count, it.mesh.idxType, 0);
        }
      }
    }

    for (var i = 0; i < this.opaqueQueue.length; i++) drawItem(this.opaqueQueue[i]);

    // 4. Transparent Pass
    if (this.transQueue.length > 0) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      var cx = cam.pos[0], cy = cam.pos[1], cz = cam.pos[2];
      this.transQueue.sort(function (a, b) {
        var da = (a.model[12] - cx) * (a.model[12] - cx) + (a.model[13] - cy) * (a.model[13] - cy) + (a.model[14] - cz) * (a.model[14] - cz);
        var db = (b.model[12] - cx) * (b.model[12] - cx) + (b.model[13] - cy) * (b.model[13] - cy) + (b.model[14] - cz) * (b.model[14] - cz);
        return (db - b.bias) - (da - a.bias);
      });
      for (var t = 0; t < this.transQueue.length; t++) drawItem(this.transQueue[t]);
    }

    // 5. Instanced Billboard Particles (skip any particle right against camera lens!)
    var plist = this.particles.list;
    if (plist.length > 0) {
      var data = this.partData;
      var cx2 = cam.pos[0], cy2 = cam.pos[1], cz2 = cam.pos[2];
      var count = 0;
      for (var k = 0; k < plist.length && count < this.particles.max; k++) {
        var p = plist[k];
        var d2 = (p.x - cx2) * (p.x - cx2) + (p.y - cy2) * (p.y - cy2) + (p.z - cz2) * (p.z - cz2);
        if (d2 < 9.0) continue; // Keep camera lens 100% clean!
        var frac = p.life / p.maxLife;
        var alpha = p.a * (frac < 0.12 ? frac / 0.12 : 1 - M.smoothstep(0.55, 1.0, frac));
        var sz = M.lerp(p.size, p.sizeEnd, frac);
        var o = count * 12;
        data[o] = p.x; data[o + 1] = p.y; data[o + 2] = p.z;
        data[o + 3] = p.r; data[o + 4] = p.gr; data[o + 5] = p.b; data[o + 6] = alpha;
        data[o + 7] = sz; data[o + 8] = p.rot;
        data[o + 9] = p.ax; data[o + 10] = p.ay; data[o + 11] = p.shape;
        count++;
      }
      if (count > 0) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.disable(gl.CULL_FACE);
        gl.useProgram(this.progParticle);
        gl.uniformMatrix4fv(this.locParticle.uVP, false, cam.vp);
        gl.uniform3fv(this.locParticle.uCamRight, cam.right);
        gl.uniform3fv(this.locParticle.uCamUp, cam.up);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.textures.particleAtlas);
        gl.uniform1i(this.locParticle.uTex, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.partInstBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, count * 12));
        gl.bindVertexArray(this.partVAO);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, count);
      }
    }

    // 6. Overlay billboards (score / combo popups) always readable on top of the scene
    if (this.overlayQueue.length > 0) {
      gl.useProgram(this.progMain);
      gl.activeTexture(gl.TEXTURE0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.DEPTH_TEST);
      for (var ov = 0; ov < this.overlayQueue.length; ov++) drawItem(this.overlayQueue[ov]);
      gl.enable(gl.DEPTH_TEST);
    }

    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  };

  SQ.Engine = Engine;
})();
