/* ============================================================================
 * Five Bears Sky Quest 3D — js/flair.js
 * Decoration only, never gameplay: drifting mist banks, lantern sparkles, sky
 * lanterns, collect / combo star rings, confetti, the rainbow trail, and the
 * little costume each Encore rule puts on the bears.
 * Rule of thumb for every effect here: start beside the bear and move outward,
 * so nothing ever covers a face.
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});
  var M = SQ.Math;
  var Mesh = SQ.Mesh;
  var RAINBOW = [[1, 0.38, 0.46], [1, 0.66, 0.24], [1, 0.90, 0.32], [0.46, 0.92, 0.52], [0.40, 0.76, 1], [0.78, 0.52, 1]];
  var R = Math.random;
  var A = null;

  function T(g, x, y, z, rx, ry, rz, sx, sy, sz, col) { return Mesh.transform(g, x, y, z, rx || 0, ry || 0, rz || 0, sx || 1, sy || 1, sz || 1, col); }
  function mat(x, y, z, rx, ry, rz, s) { return M.m4TRS(M.mat4(), x, y, z, rx || 0, ry || 0, rz || 0, s, s, s); }

  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  function init(engine) {
    A = {};
    var GOLD = [1.0, 0.78, 0.22], PINK = [1.0, 0.62, 0.78], PALE = [1.0, 0.86, 0.92], i, a;

    // Soft mist bank: overlapping puffs, flat-ish underside
    var c = canvas(256, 128), x = c.getContext('2d');
    [[60, 78, 44], [104, 58, 52], [150, 64, 50], [196, 80, 42], [128, 86, 46]].forEach(function (b) {
      var g = x.createRadialGradient(b[0], b[1], 2, b[0], b[1], b[2]);
      g.addColorStop(0, 'rgba(255,255,255,0.62)'); g.addColorStop(0.5, 'rgba(255,255,255,0.30)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 256, 128);
    });
    engine.addTexture('mist', c);
    // Thin bright ring for ground pops
    c = canvas(128, 128); x = c.getContext('2d');
    x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 14; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.stroke();
    x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.stroke();
    engine.addTexture('popRing', c);

    // --- Encore costumes, modelled for a head of radius 0.5 centred on the origin ---
    var petals = [];
    for (i = 0; i < 5; i++) { a = i * Math.PI * 0.4; petals.push(T(Mesh.sphere(0.13, 10, 8), Math.sin(a) * 0.13, 0, Math.cos(a) * 0.13, 0, a, 0, 0.82, 0.30, 1.15, PINK)); }
    petals.push(T(Mesh.sphere(0.075, 10, 8), 0, 0.035, 0, 0, 0, 0, 1, 0.8, 1, GOLD));
    A.blossom = engine.uploadMesh(Mesh.merge(petals));
    // Upside-down blossom parasol, origin at the bottom of the handle
    var par = [T(Mesh.cylinder(0.022, 0.022, 0.72, 8), 0, 0.36, 0, 0, 0, 0, 1, 1, 1, [0.62, 0.42, 0.26])];
    for (i = 0; i < 8; i++) { a = i * Math.PI / 4; par.push(T(Mesh.sphere(0.30, 12, 8), Math.sin(a) * 0.36, 0.72 - 0.03, Math.cos(a) * 0.36, 0.34, a, 0, 0.62, 0.22, 1.25, i % 2 ? PALE : PINK)); }
    par.push(T(Mesh.sphere(0.12, 10, 8), 0, 0.84, 0, 0, 0, 0, 1, 0.7, 1, GOLD));
    A.parasol = engine.uploadMesh(Mesh.merge(par));
    // One feathered wing, root at the origin, spreading to +x
    A.wing = engine.uploadMesh(Mesh.merge([
      T(Mesh.sphere(0.2, 12, 8), 0.20, 0.10, 0, 0, 0, 0.55, 1.35, 0.52, 0.30, [1, 0.96, 0.78]),
      T(Mesh.sphere(0.2, 12, 8), 0.22, -0.02, 0, 0, 0, 0.16, 1.15, 0.44, 0.28, [1, 0.88, 0.48]),
      T(Mesh.sphere(0.2, 12, 8), 0.17, -0.12, 0, 0, 0, -0.2, 0.90, 0.38, 0.26, GOLD)
    ]));
    A.mini = engine.uploadMesh(Mesh.star(0.10, 0.052, 0.035));
    A.halo = engine.uploadMesh(Mesh.torus(0.36, 0.022, 30, 8));
    var crown = [T(Mesh.cylinder(0.225, 0.20, 0.12, 18, false, false), 0, 0.06, 0, 0, 0, 0, 1, 1, 1, GOLD), T(Mesh.torus(0.205, 0.026, 20, 8), 0, 0.01, 0, 0, 0, 0, 1, 1, 1, [1, 0.92, 0.55])];
    for (i = 0; i < 6; i++) {
      a = i * Math.PI / 3;
      crown.push(T(Mesh.cylinder(0.005, 0.075, 0.17, 6), Math.sin(a) * 0.195, 0.19, Math.cos(a) * 0.195, 0, 0, 0, 1, 1, 1, GOLD));
      crown.push(T(Mesh.sphere(0.034, 8, 6), Math.sin(a) * 0.195, 0.285, Math.cos(a) * 0.195, 0, 0, 0, 1, 1, 1, i % 2 ? [0.4, 0.95, 1] : [1, 0.32, 0.26]));
    }
    A.crown = engine.uploadMesh(Mesh.merge(crown));
    var hat = [];
    for (i = 0; i < 4; i++) hat.push(T(Mesh.cylinder(0.205 - (i + 1) * 0.048, 0.205 - i * 0.048, 0.115, 18, false, false), 0, 0.055 + i * 0.112, 0, 0, 0, 0, 1, 1, 1, [[1, 0.42, 0.56], [1, 0.95, 0.80], [0.36, 0.78, 1], [1, 0.95, 0.80]][i]));
    hat.push(T(Mesh.sphere(0.07, 10, 8), 0, 0.47, 0, 0, 0, 0, 1, 1, 1, [1, 0.84, 0.26]));
    A.party = engine.uploadMesh(Mesh.merge(hat));
  }

  /* ------------------------------ Costumes -------------------------------- */
  // hm = head matrix, bodyM = torso matrix, child(parent, x,y,z, rx,ry,rz) from the bear rig
  function costume(engine, id, cfg, hm, bodyM, child, st) {
    if (!A) return;
    var k = cfg.head / 0.5, t = st.time || 0, top = cfg.head * cfg.headS[1];
    function put(gpu, m, s, opt) { M.m4Scale(m, m, s, s, s); engine.draw(gpu, m, opt || { tex: 'white', plush: 0.3, spec: 0.3, shininess: 30 }); }
    if (id === 'float') {
      put(A.blossom, child(hm, cfg.head * 0.42, top * 0.92, cfg.head * 0.18, 0.25, t * 0.2, -0.42), k * 1.15);
      var open = st.float || 0;
      if (open > 0.03 && bodyM) {
        var pm = child(hm, 0, top * 0.90, -cfg.head * 0.18, -0.10, Math.sin(t * 2.2) * 0.5, Math.sin(t * 3) * 0.10);
        put(A.parasol, pm, k * open * 1.12);
      }
    } else if (id === 'dash' && bodyM) {
      var flap = Math.sin(t * (st.speed > 3 || st.anim === 'victory' ? 22 : 5)) * (st.speed > 3 ? 0.45 : 0.22);
      [-1, 1].forEach(function (s) {
        var wm = child(bodyM, s * cfg.torso[0] * 0.34, cfg.torso[2] * 0.20, -cfg.torso[1] * cfg.torsoZ * 0.80, 0, s > 0 ? 0.55 + flap : Math.PI - 0.55 - flap, 0);
        put(A.wing, wm, k * 1.25, { tex: 'white', emissive: [0.20, 0.13, 0.02], plush: 0.4, spec: 0.3, noCull: true });
      });
    } else if (id === 'bighead') {
      var hh = child(hm, 0, top + 0.10 * k, -0.02, 0.16, 0, 0.10 * Math.sin(t * 1.6));
      for (var i = 0; i < 5; i++) {
        var a = t * 1.7 + i * Math.PI * 0.4;
        put(A.mini, child(hh, Math.sin(a) * 0.36 * k, Math.sin(t * 4 + i * 2) * 0.02, Math.cos(a) * 0.36 * k, 0, a * 1.5, 0), k * 1.1, { tex: 'white', tint: [1, 0.88, 0.30, 1], emissive: [0.45, 0.32, 0.05], spec: 0.9, castShadow: false });
      }
      put(A.halo, hh, k, { tex: 'white', tint: [0.55, 0.94, 1, 0.75], emissive: [0.2, 0.4, 0.5], transparent: true, castShadow: false });
    } else if (id === 'crown') {
      var g = 0.16 + 0.08 * Math.sin(t * 4);
      put(A.crown, child(hm, 0, top * 0.93, -cfg.head * 0.04, -0.06, 0, 0.09), k * 1.1, { tex: 'white', emissive: [g, g * 0.45, 0.02], spec: 0.9, shininess: 60 });
    } else if (id === 'party') {
      put(A.party, child(hm, cfg.head * 0.12, top * 0.93, -cfg.head * 0.04, -0.06, t * 0.4, -0.17), k * 1.05);
    }
  }

  /* ----------------------------- Atmosphere ------------------------------- */
  var MIST = {
    1: { rgb: [1, 1, 1], a: 0.62, x: 27, y0: -3, y1: 11 }, 2: { rgb: [0.62, 0.72, 0.84], a: 0.42, x: 25, y0: -5, y1: 8 },
    3: { rgb: [0.72, 0.42, 0.52], a: 0.34, x: 27, y0: -5, y1: 9 }, 4: { rgb: [0.86, 0.42, 0.36], a: 0.32, x: 25, y0: -5, y1: 5 },
    5: { rgb: [0.80, 0.74, 1], a: 0.52, x: 21, y0: -4, y1: 12 }
  };
  function decorate(w) {
    var m = MIST[w.id], end = w.goal ? w.goal.z - 34 : -34, start = w.id === 4 ? 26 : 12, n = w.id === 4 ? 10 : 22, i;
    w.mist = [];
    for (i = 0; i < n; i++) {
      var f = (i * 0.618) % 1, s = i % 2 ? 1 : -1;
      w.mist.push({ x: s * (m.x + ((i * 7) % 5) * 3.4), y: m.y0 + f * (m.y1 - m.y0), z: M.lerp(start, end, i / (n - 1)), sc: 13 + (i * 5) % 9, ph: i * 1.7, rgb: m.rgb, a: m.a * (0.75 + 0.25 * f) });
    }
    w.skyLanterns = [];
    if (w.id === 5 || w.id === 1) for (i = 0; i < 12; i++) {
      w.skyLanterns.push({ x: (i % 2 ? 1 : -1) * (12.5 + (i * 5) % 11), y: (i * 4.7) % 20, z: M.lerp(0, end + 14, i / 11), i: i });
    }
  }

  function renderAmbience(engine, w, t) {
    var cam = engine.camera.pos;
    (w.mist || []).forEach(function (c) {
      var x = c.x + Math.sin(t * 0.07 + c.ph) * 5.5, y = c.y + Math.sin(t * 0.16 + c.ph) * 0.7;
      var a = c.a * M.smoothstep(9, 22, Math.hypot(x - cam[0], y - cam[1], c.z - cam[2]));
      if (a > 0.02) engine.drawBillboard(x, y, c.z, c.sc * 0.5, 'mist', a, false, 2, c.rgb);
    });
    if (w.skyLanterns.length) {
      var wa = SQ.WorldHelpers.ensureAssets(engine);
      w.skyLanterns.forEach(function (l) {
        var y = (l.y + t * 0.45) % 22 - 4, x = l.x + Math.sin(t * 0.3 + l.i) * 1.2, k = M.smoothstep(-4, -1, y) * (1 - M.smoothstep(14, 18, y));
        if (k < 0.03) return;
        var c = w.party ? RAINBOW[l.i % 6] : [1, 0.62, 0.32];
        engine.draw(wa.sphere, M.m4TRS(M.mat4(), x, y, l.z, 0, 0, Math.sin(t + l.i) * 0.08, 0.62 * k, 0.82 * k, 0.62 * k), { tex: 'white', tint: [c[0], c[1], c[2], 1], emissive: [c[0] * 0.55, c[1] * 0.5, c[2] * 0.4], castShadow: false });
        engine.drawBillboard(x, y - 0.1, l.z, 2.4 * k, 'glowSoft', 0.26, false, 1, [1, 0.86, 0.62]);
      });
    }
  }

  function rings(engine, game) {
    (game.rings || []).forEach(function (r) {
      var k = r.t / r.life, s = M.lerp(1.2, r.size, 1 - (1 - k) * (1 - k));
      engine.drawDecal('popRing', r.x, r.y + 0.07, r.z, s, s, 0, [r.c[0], r.c[1], r.c[2], 0.9 * (1 - k)]);
    });
  }
  function ring(game, x, y, z, size, c, life) {
    if (game.rings.length > 8) game.rings.shift();
    game.rings.push({ x: x, y: y, z: z, size: size, c: c, t: 0, life: life || 0.5 });
  }

  /* ---------------------------- Celebrations ------------------------------ */
  // Halo of stars in the camera plane, born just outside the bear and flying away from it
  function starRing(game, n, cols, o) {
    o = o || {};
    var P = game.engine.particles, c = game.engine.camera, p = game.player, spec = SQ.BEAR_SPECS[p.bear];
    var h = spec.height * 0.55, r0 = spec.radius + 0.62 + (o.gap || 0), off = R() * 6.28;
    n = Math.max(5, Math.round(n * (P.density < 1 ? 0.6 : 1)));
    for (var i = 0; i < n; i++) {
      var a = off + i * Math.PI * 2 / n, dx = Math.cos(a), dy = Math.sin(a), k = cols[i % cols.length], sp = (o.speed || 5) * (0.8 + R() * 0.4);
      if (dy < -0.55) dy *= -1;              // nothing useful to see under the feet
      P.spawn({ x: p.x + c.right[0] * dx * r0, y: p.y + h + dy * r0 * 1.15, z: p.z + c.right[2] * dx * r0,
        vx: c.right[0] * dx * sp + p.vx * 0.5, vy: dy * sp + 1.2, vz: c.right[2] * dx * sp + p.vz * 0.5, g: -4, drag: 0.95,
        shape: o.shape === undefined ? 4 : o.shape, size: (o.size || 0.46) * (0.8 + R() * 0.4), sizeEnd: 0.05, vrot: (R() - 0.5) * 9,
        r: k[0], gr: k[1], b: k[2], life: (o.life || 0.75) * (0.8 + R() * 0.4) });
    }
  }

  function collect(game, kind, combo) {
    var p = game.player, big = kind !== 'star';
    var gold = [[1, 0.88, 0.26], [1, 0.97, 0.66]], cols = combo > 2 ? RAINBOW : kind === 'relic' ? [[0.55, 0.92, 1], [0.80, 0.62, 1], [1, 1, 1]] : gold;
    starRing(game, big ? 18 : 9 + combo, cols, { speed: big ? 6.5 : 4.6 + combo * 0.25, size: big ? 0.6 : 0.46 });
    if (big) starRing(game, 14, cols, { shape: 3, speed: 9, size: 0.5, gap: 0.3 });
    if (combo > 2) starRing(game, 6 + combo, RAINBOW, { shape: 5, speed: 6, size: 0.30, life: 1.0, gap: 0.2 });
    if (p.groundY > -100 && p.y - p.groundY < 3) ring(game, p.x, p.groundY, p.z, 3.4 + combo * 0.5 + (big ? 1.6 : 0), cols[combo % cols.length], 0.5);
  }

  function confetti(engine, x, y, z, n, up) {
    var P = engine.particles;
    n = Math.round(n * (P.density < 1 ? 0.5 : 1));
    for (var i = 0; i < n; i++) {
      var c = RAINBOW[i % 6], a = R() * 6.28, s = 1.5 + R() * 4.5;
      P.spawn({ x: x, y: y, z: z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: (up || 8) * (0.6 + R() * 0.6), g: -7, drag: 0.965, sway: 0.8,
        shape: R() < 0.7 ? 5 : 4, size: 0.26 + R() * 0.12, sizeEnd: 0.18, ax: 0.7, vrot: (R() - 0.5) * 12, r: c[0], gr: c[1], b: c[2], life: 1.6 + R() * 0.8 });
    }
  }

  function firework(engine, x, y, z, c) {
    for (var i = 0; i < 26; i++) {
      var a = i * 2.4, e = Math.acos(1 - 2 * (i + 0.5) / 26), s = 5.2;
      engine.particles.spawn({ x: x, y: y, z: z, vx: Math.cos(a) * Math.sin(e) * s, vy: Math.cos(e) * s, vz: Math.sin(a) * Math.sin(e) * s, g: -2.2, drag: 0.95, shape: 3, size: 0.5, sizeEnd: 0.08, vrot: 3, r: c[0], gr: c[1], b: c[2], life: 1.0 + R() * 0.3 });
    }
  }

  // Rainbow road laid on the floor behind the running bear
  function trail(game, dt) {
    var p = game.player, sp = Math.hypot(p.vx, p.vz);
    game.trailT = Math.max(0, game.trailT - dt);
    if (sp < 2) return;
    game._trailAcc = (game._trailAcc || 0) + sp * dt;
    if (game._trailAcc < 0.15) return;
    game._trailAcc = 0;
    var nx = p.vz / sp, nz = -p.vx / sp, fade = Math.min(1, game.trailT);
    for (var i = 0; i < 6; i++) {
      var o = (i - 2.5) * 0.17, c = RAINBOW[i];
      game.engine.particles.spawn({ x: p.x + nx * o - p.vx / sp * 0.5, y: p.y + 0.10, z: p.z + nz * o - p.vz / sp * 0.5, g: 0, size: 0.36, sizeEnd: 0.24, r: c[0], gr: c[1], b: c[2], a: 0.80 * fade, life: 0.85 });
    }
  }

  /* ------------------------- Per-step world flair ------------------------- */
  function update(game, dt) {
    var P = game.engine.particles, p = game.player, w = game.world, i;
    for (i = game.rings.length - 1; i >= 0; i--) { game.rings[i].t += dt; if (game.rings[i].t >= game.rings[i].life) game.rings.splice(i, 1); }
    if (game.trailT > 0) trail(game, dt);

    // Sparks drift up from lanterns near the player
    var L = w.lanternSpots;
    if (L.length && R() < 9 * dt * P.density) {
      var l = L[Math.floor(R() * L.length)];
      if (Math.hypot(l[0] - p.x, l[2] - p.z) < 26) P.spawn({ x: l[0] + (R() - 0.5) * 0.9, y: l[1] + 0.2, z: l[2] + (R() - 0.5) * 0.9, vx: 0.2, vy: 0.7 + R() * 0.6, g: 0, drag: 1, sway: 0.5, shape: R() < 0.5 ? 3 : 0, size: 0.20 + R() * 0.12, sizeEnd: 0.03, r: 1, gr: 0.80, b: 0.42, life: 1.8 + R() });
    }

    // Encore rules leave their own little trace around the bear
    var id = game.mut.id, sp = Math.hypot(p.vx, p.vz);
    p.float = M.damp(p.float || 0, id === 'float' && !p.grounded && !p.rolling && p.y - p.groundY > 0.7 ? 1 : 0, 13, dt);
    if (id === 'float' && !p.grounded && R() < 22 * dt) {
      var a = game.simTime * 7;
      P.spawn({ x: p.x + Math.cos(a) * 1.15, y: p.y + 0.1, z: p.z + Math.sin(a) * 1.15, vy: 0.6, g: -0.6, shape: 1, ay: 0.78, size: 0.30, sizeEnd: 0.2, vrot: 3, r: 1, gr: 0.68, b: 0.84, life: 1.0 });
    } else if (id === 'dash' && sp > 6 && R() < 40 * dt) {
      P.spawn({ x: p.x + (R() - 0.5) * 1.1, y: p.y + 0.12 + R() * 0.35, z: p.z + (R() - 0.5) * 1.1, vx: -p.vx * 0.12, vy: 0.5, vz: -p.vz * 0.12, g: 0, shape: 3, size: 0.40, sizeEnd: 0.05, r: 1, gr: 0.82, b: 0.26, life: 0.5 });
    } else if (id === 'crown' && p.grounded && sp > 3 && R() < 16 * dt) {
      P.spawn({ x: p.x, y: p.y + 0.12, z: p.z, vy: 0.9, g: 0, size: 0.34, sizeEnd: 0.04, r: 1, gr: 0.50, b: 0.14, life: 0.6 });
    }
  }

  // Roaming coloured disco lights for Star Party; must run before the world queues its lanterns
  function lights(engine, w, t, p) {
    if (!w.party) return;
    for (var i = 0; i < 3; i++) {
      var c = RAINBOW[(i * 2 + Math.floor(t * 1.2)) % 6], a = t * 0.9 + i * 2.1;
      engine.addPointLight(p[0] + Math.cos(a) * 4.4, p[1] + 1.6, p[2] + Math.sin(a) * 4.4, c[0] * 1.1, c[1] * 1.1, c[2] * 1.1, 6.5);
    }
  }

  // Clear screen: confetti falls behind and beside the line-up, fireworks bloom in the sky
  function clearShow(game, dt) {
    var P = game.engine.particles, c = game.clearPos, t = game.simTime;
    if (R() < 30 * dt * P.density) {
      var k = RAINBOW[Math.floor(R() * 6)], front = R() < 0.3, x = front ? (R() < 0.5 ? -1 : 1) * (4.9 + R() * 3) : (R() - 0.5) * 15;
      P.spawn({ x: c[0] + x, y: c[1] + 6.2 + R() * 1.6, z: c[2] + (front ? R() * 2 : -1 - R() * 3.4), vy: -1.7 - R(), g: 0, drag: 1, sway: 1.1, shape: R() < 0.75 ? 5 : 4, size: 0.24 + R() * 0.12, sizeEnd: 0.22, ax: 0.72, vrot: (R() - 0.5) * 9, r: k[0], gr: k[1], b: k[2], life: 3.4 + R() });
    }
    if (!(game._fwT > t)) {
      game._fwT = t + 0.9 + R() * 0.7;
      firework(game.engine, c[0] + (R() - 0.5) * 14, c[1] + 4.4 + R() * 2.6, c[2] - 7 - R() * 3, RAINBOW[Math.floor(R() * 6)]);
    }
  }

  SQ.Flair = {
    RAINBOW: RAINBOW,
    init: init, costume: costume, decorate: decorate, renderAmbience: renderAmbience,
    rings: rings, ring: ring, starRing: starRing, collect: collect, confetti: confetti, firework: firework,
    update: update, lights: lights, clearShow: clearShow
  };
})();
