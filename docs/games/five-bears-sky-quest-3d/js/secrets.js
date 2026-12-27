/* ============================================================================
 * Five Bears Sky Quest 3D — js/secrets.js
 * One hidden toy per stage: a Sky Bell to ring or a Golden Honey Pot to bounce
 * on, always off the main route. Touch it, jump on it or hit it with any
 * ability and it answers with a surprise. Each first find is saved; all five
 * open the "Secret Keeper" achievement. The toys stay playable for ever and
 * never carry a box collider, so they cannot block a stage.
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});
  var M = SQ.Math;
  var Mesh = SQ.Mesh;
  var R = Math.random;

  // yaw = where the front looks; islet = [topY offset 0, rx, rz, depth] when the toy brings its own ground
  var LIST = {
    1: { kind: 'bell', x: -14.6, y: 3.0, z: -53.4, yaw: 0.45, islet: [2.7, 2.7, 4.6], show: { petals: 1, trail: 1, cheer: 1 } },
    2: { kind: 'pot', x: 18.0, y: 2.7, z: -66.0, yaw: -0.4, islet: [2.8, 2.8, 12.0], show: { shower: 1, trail: 1 } },
    3: { kind: 'bell', x: 16.6, y: 6.0, z: -83.4, yaw: -0.4, islet: [2.7, 2.7, 4.2], show: { lanterns: 1, trail: 1 } },
    4: { kind: 'pot', x: -13.3, y: 0.0, z: 1.0, yaw: 0.6, show: { cheer: 1, confetti: 1 } },
    5: { kind: 'bell', x: 14.4, y: 2.7, z: -58.6, yaw: -0.4, islet: [2.7, 2.7, 4.4], show: { cheer: 1, lanterns: 1, trail: 1, shower: 1 } }
  };
  var LAND = {
    1: [[0.80, 0.88, 0.64], [0.66, 0.54, 0.42]], 2: [[0.42, 0.62, 0.50], [0.36, 0.42, 0.50]],
    3: [[0.70, 0.66, 0.86], [0.44, 0.36, 0.50], 'obsidian'], 5: [[0.40, 0.68, 0.66], [0.44, 0.40, 0.60]]
  };
  var A = null;

  function T(g, x, y, z, rx, ry, rz, sx, sy, sz, col) { return Mesh.transform(g, x, y, z, rx || 0, ry || 0, rz || 0, sx || 1, sy || 1, sz || 1, col); }

  function face(engine, name, line, blush) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d');
    [-1, 1].forEach(function (s) {
      x.save(); x.translate(64 + s * 27 - 21, 30); x.scale(0.42, 0.42);
      SQ.Bears.paintEye(x, { iris: line, arc: line, lid: 0 }, name === 'happy' ? 'happy' : 'open', s);
      x.restore();
      x.fillStyle = blush; x.beginPath(); x.ellipse(64 + s * 44, 80, 10, 7, 0, 0, 7); x.fill();
    });
    x.save(); x.translate(64 - 17, 62); x.scale(0.34, 0.34); SQ.Bears.paintMouth(x, name === 'happy' ? 'open' : 'smile'); x.restore();
    engine.addTexture('toy_' + name, c);
  }

  function init(engine) {
    var GOLD = [1.0, 0.76, 0.22], DEEP = [0.92, 0.58, 0.12], HONEY = [1.0, 0.62, 0.08], RED = [0.88, 0.27, 0.22], DARK = [0.26, 0.20, 0.30], i;
    A = {};
    // Bell, origin at its hanging point
    A.bell = engine.uploadMesh(Mesh.merge([
      T(Mesh.sphere(0.50, 22, 14), 0, -0.50, 0, 0, 0, 0, 1, 0.92, 1, GOLD),
      T(Mesh.cylinder(0.50, 0.66, 0.62, 24, false, false), 0, -0.80, 0, 0, 0, 0, 1, 1, 1, GOLD),
      T(Mesh.torus(0.655, 0.075, 28, 8), 0, -1.12, 0, 0, 0, 0, 1, 1, 1, DEEP),
      T(Mesh.torus(0.515, 0.035, 26, 8), 0, -0.52, 0, 0, 0, 0, 1, 1, 1, DEEP),
      T(Mesh.torus(0.11, 0.04, 14, 8), 0, 0.02, 0, Math.PI / 2, 0, 0, 1, 1, 1, DEEP),
      T(Mesh.sphere(0.17, 12, 8), 0, -1.22, 0, 0, 0, 0, 1, 1, 1, DEEP)
    ]));
    // Striped pull rope with a fluffy tassel (hangs from the clapper)
    var rope = [];
    for (i = 0; i < 4; i++) rope.push(T(Mesh.cylinder(0.055, 0.055, 0.16, 8), 0, -1.42 - i * 0.16, 0, 0, 0, 0, 1, 1, 1, i % 2 ? [1, 0.97, 0.90] : RED));
    rope.push(T(Mesh.sphere(0.15, 12, 8), 0, -2.08, 0, 0, 0, 0, 1, 1.1, 1, [1, 0.62, 0.74]));
    A.rope = engine.uploadMesh(Mesh.merge(rope));
    // Little torii that carries the bell: 2.9 wide, beam at 3.35
    var fr = [T(Mesh.box(3.5, 0.24, 0.42), 0, 3.52, 0, 0, 0, 0, 1, 1, 1, DARK), T(Mesh.box(3.1, 0.18, 0.30), 0, 3.32, 0, 0, 0, 0, 1, 1, 1, RED)];
    [-1, 1].forEach(function (s) {
      fr.push(T(Mesh.cylinder(0.12, 0.15, 3.3, 12), s * 1.25, 1.65, 0, 0, 0, 0, 1, 1, 1, RED));
      fr.push(T(Mesh.cylinder(0.21, 0.24, 0.32, 12), s * 1.25, 0.16, 0, 0, 0, 0, 1, 1, 1, DARK));
      fr.push(T(Mesh.box(0.55, 0.22, 0.40), s * 1.92, 3.60, 0, 0, 0, s * 0.28, 1, 1, 1, DARK));
    });
    A.frame = engine.uploadMesh(Mesh.merge(fr));
    // Honey pot, origin on the floor: 1.7 wide, rim at 1.5
    var pot = [
      T(Mesh.sphere(0.86, 26, 18), 0, 0.72, 0, 0, 0, 0, 1, 0.84, 1, GOLD),
      T(Mesh.cylinder(0.50, 0.58, 0.16, 22), 0, 0.07, 0, 0, 0, 0, 1, 1, 1, DEEP),
      T(Mesh.cylinder(0.62, 0.58, 0.22, 24), 0, 1.38, 0, 0, 0, 0, 1, 1, 1, [1, 0.90, 0.62]),
      T(Mesh.torus(0.62, 0.075, 26, 8), 0, 1.48, 0, 0, 0, 0, 1, 1, 1, [1, 0.95, 0.76])
    ];
    A.pot = engine.uploadMesh(Mesh.merge(pot));
    var drip = [T(Mesh.sphere(0.58, 20, 10), 0, 1.47, 0, 0, 0, 0, 1, 0.34, 1, HONEY)];
    [[0.5, 0.34], [1.35, 0.20], [2.5, 0.42], [3.6, 0.26], [4.5, 0.38], [5.6, 0.22]].forEach(function (d) {
      drip.push(T(Mesh.capsule(0.095, d[1], 10, 5), Math.sin(d[0]) * 0.70, 1.40 - d[1] / 2, Math.cos(d[0]) * 0.70, 0, 0, 0, 1, 1, 1, HONEY));
    });
    A.honey = engine.uploadMesh(Mesh.merge(drip));
    A.dipper = engine.uploadMesh(Mesh.merge([
      T(Mesh.cylinder(0.045, 0.045, 0.95, 8), 0, 0.42, 0, 0, 0, 0, 1, 1, 1, [0.72, 0.46, 0.24]),
      T(Mesh.sphere(0.13, 10, 8), 0, 0.92, 0, 0, 0, 0, 1, 1, 1, [0.84, 0.58, 0.30])
    ]));
    face(engine, 'open', '#5a2c0c', 'rgba(255,96,96,0.60)');
    face(engine, 'happy', '#5a2c0c', 'rgba(255,96,96,0.75)');
  }

  function populate(engine, w) {
    var d = LIST[w.id], H = SQ.WorldHelpers;
    if (!d) return;
    if (d.islet) {
      var l = LAND[w.id], fl = w.id === 3 ? 1 : w.id === 1 ? 0 : 2;
      H.addIsland(engine, w, d.x, d.y, d.z, d.islet[0], d.islet[1], d.islet[2], l[0], l[1], 70 + w.id, l[2]);
      H.addFlower(engine, w, d.x - 1.6, d.y, d.z + 1.1, fl, 0.9);
      H.addFlower(engine, w, d.x + 1.5, d.y, d.z - 1.2, fl, 1.0);
    }
    w.secret = { id: 's' + w.id, kind: d.kind, x: d.x, y: d.y, z: d.z, yaw: d.yaw, show: d.show, swing: 0, squash: 1, sqV: 0, joy: 0, cool: 0, hits: 0, used: false, found: false };
    w.cheer = null;
    w.wishes = [];        // rising wish lanterns
  }

  /* ----------------------------- Interaction ------------------------------ */
  function trigger(game, s) {
    var p = game.player, w = game.world, E = game.engine, F = SQ.Flair, first = !s.used, fy = s.y + (s.kind === 'bell' ? 2.6 : 1.7);
    s.hits++;
    s.cool = 0.9; s.swing = 1; s.joy = first ? 6 : 2;
    s.sqV = -7;
    p.joy = Math.max(p.joy, first ? 3 : 1);
    SQ.Audio.play(s.kind === 'bell' ? 'bell' : 'honeypot');
    game.input.rumble(0.35, 140);
    F.ring(game, s.x, s.y, s.z, first ? 9 : 5, [1, 0.88, 0.40], first ? 0.8 : 0.5);
    if (!first) { F.confetti(E, s.x, fy, s.z, 10, 6); return; }

    s.used = true;
    SQ.Audio.play('secret');
    SQ.UI.flash('rgba(255,226,130,.34)');
    F.confetti(E, s.x, fy, s.z, s.show.confetti ? 70 : 34, 9);
    F.starRing(game, 16, F.RAINBOW, { speed: 7, size: 0.55 });
    if (p.hearts < p.maxHearts) { p.hearts++; game.popup(p.x, p.y + 2.2, p.z, 'heart', 1.0, 1.3); }
    if (s.show.trail) game.trailT = 9;
    s.party = 4.2;                          // seconds of petals / star shower still to come
    if (s.show.lanterns) for (var i = 0; i < 12; i++) {
      var a = Math.atan2(E.camera.forward[2], E.camera.forward[0]) + (i - 5.5) * 0.24;      // far side of the toy, clear of the bear
      w.wishes.push({ x: s.x + Math.cos(a) * 2.4, y: s.y + 0.4 + (i % 3) * 0.5, z: s.z + Math.sin(a) * 2.4, vx: Math.cos(a) * 0.5, vz: Math.sin(a) * 0.5, t: -i * 0.09, i: i });
    }
    if (s.show.cheer) {
      // The other four ride in on puffs of cloud: beyond the bear and to its sides, faces to the camera
      var c = E.camera, yaw = Math.atan2(c.pos[0] - p.x, c.pos[2] - p.z), fx = -Math.sin(yaw), fz = -Math.cos(yaw), tall = E.aspect < 1;
      w.cheer = { t: 0, life: 6, yaw: yaw, list: SQ.BEAR_ORDER.filter(function (b) { return b !== p.bear; }).map(function (b, k) {
        var side = [-1, 1, -1, 1][k], row = k > 1 ? 1 : 0, off = side * (tall ? 1.9 : 2.9 + row * 1.8), dep = 2.6 + row * 0.7;
        return { id: b, slot: k, x: p.x + fx * dep - fz * off, y: p.y + (tall ? 0.6 + row * 2.6 : 1.0 + row * 0.5), z: p.z + fz * dep + fx * off };
      }) };
    }
    s.found = true;
    if (SQ.Meta.addSecret(w.id)) SQ.UI.toast({ name: 'Secret ' + SQ.Meta.secretTotal() + '/' + SQ.Meta.WORLDS.length, icon: s.kind }, true);
    game.syncHUD();
    SQ.UI.refresh();
  }

  function update(game, dt) {
    var w = game.world, s = w.secret, p = game.player, P = game.engine.particles, i;
    if (!s) return;
    if (s.cool > 0) s.cool -= dt;
    if (s.joy > 0) s.joy -= dt;
    s.swing = Math.max(0, s.swing - dt * 0.42);
    s.sqV += ((1 - s.squash) * 260 - s.sqV * 9) * dt; s.squash = M.clamp(s.squash + s.sqV * dt, 0.6, 1.35);

    var dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), dy = p.y - s.y, spec = SQ.BEAR_SPECS[p.bear], hit = false;
    if (s.kind === 'pot') {
      var rr = 0.86 + spec.radius * 0.7;
      if (d < rr && dy > 0.75 && dy < 1.75 && p.vy <= 0) {          // boing on the lid
        p.y = s.y + 1.62; p.vy = 13.2 * game.mut.bounce; p.grounded = false; p.doubleJumpUsed = false; p.squash = 1.36;
        s.cool = 0; hit = true;
      } else if (d < rr && dy > -0.5 && dy < 0.76) {                  // soft push-out, never a wall
        var k = d > 0.05 ? (rr - d) / d : 0; p.x += dx * k; p.z += dz * k; if (d <= 0.05) p.z += rr;
        hit = true;
      }
    } else {
      if (d < 0.75 + spec.radius && dy > -0.6 && dy < 3.4) hit = true;
      if (dy < 3) [-1, 1].forEach(function (sd) {                       // slim posts nudge the bear aside
        var ox = p.x - (s.x + Math.cos(s.yaw) * 1.25 * sd), oz = p.z - (s.z - Math.sin(s.yaw) * 1.25 * sd), od = Math.hypot(ox, oz), lim = 0.14 + spec.radius * 0.7;
        if (od < lim && od > 0.01) { p.x += ox / od * (lim - od); p.z += oz / od * (lim - od); }
      });
    }
    if (d < 3.3 && Math.abs(dy) < 3 && p.abilityTimer > 0) hit = true;
    // A smash wave travels a little further than a paw
    if (hit && s.cool <= 0) trigger(game, s);

    // Whisper for attention: warm glints, and a faint chime the first time you come close
    if (!s.used && R() < 5 * dt) P.spawn({ x: s.x + (R() - 0.5) * 2, y: s.y + 0.6 + R() * 2.2, z: s.z + (R() - 0.5) * 2, vy: 0.6, g: 0, shape: 3, size: 0.34, sizeEnd: 0.05, vrot: 2, r: 1, gr: 0.90, b: 0.52, life: 1.1 });
    if (!s.used && !s.hinted && d < 13) { s.hinted = true; SQ.Audio.play('hint'); }

    if (s.party > 0) {
      s.party -= dt;
      if (s.show.petals && R() < 60 * dt * P.density) { var a = R() * 6.28, q = 1.8 + R() * 5; P.spawn({ x: p.x + Math.cos(a) * q, y: p.y + 5 + R() * 3, z: p.z + Math.sin(a) * q - 1.5, vx: 0.6, vy: -2.2, g: 0, drag: 1, sway: 1.4, shape: 1, ay: 0.78, size: 0.34, sizeEnd: 0.28, vrot: 4, r: 1, gr: 0.66 + R() * 0.2, b: 0.84, life: 2.4 }); }
      if (s.show.shower && R() < 26 * dt * P.density) { var b = R() * 6.28, e = 2.4 + R() * 5; P.spawn({ x: p.x + Math.cos(b) * e, y: p.y + 7 + R() * 2, z: p.z + Math.sin(b) * e - 2, vx: 1.2, vy: -6.5, g: 0, drag: 1, shape: 4, size: 0.50, sizeEnd: 0.40, vrot: 5, r: 1, gr: 0.86, b: 0.30, life: 1.35 }); }
      if (s.show.lanterns && !(s.fw > game.simTime)) { s.fw = game.simTime + 0.8; SQ.Flair.firework(game.engine, s.x + (R() - 0.5) * 8, s.y + 6 + R() * 3, s.z - 5, SQ.Flair.RAINBOW[Math.floor(R() * 6)]); }
    }
    for (i = w.wishes.length - 1; i >= 0; i--) {
      var l = w.wishes[i]; l.t += dt;
      if (l.t > 0) { l.y += (1.3 + l.t * 0.25) * dt; l.x += l.vx * dt; l.z += l.vz * dt; }
      if (l.t > 7) w.wishes.splice(i, 1);
    }
    if (w.cheer) { w.cheer.t += dt; if (w.cheer.t > w.cheer.life) w.cheer = null; }
  }

  /* -------------------------------- Render -------------------------------- */
  function render(engine, w, t) {
    var s = w.secret;
    if (!s || !A) return;
    var cp = engine.camera.pos, dist = Math.hypot(cp[0] - s.x, cp[1] - s.y - 1.5, cp[2] - s.z);
    var happy = s.joy > 0, fx = Math.sin(s.yaw), fz = Math.cos(s.yaw), m, em = s.used ? 0.16 : 0.10 + 0.06 * Math.sin(t * 3);
    function see(o) { if (dist < 4.2) { o.tint = [1, 1, 1, M.clamp((dist - 1.8) / 2.4, 0.12, 0.98)]; o.transparent = true; } return o; }
    if (dist > 95) return;
    var fw = engine.camera.forward;            // glow sits behind the toy, never over the bear
    engine.drawBillboard(s.x + fw[0] * 1.6, s.y + 1.7, s.z + fw[2] * 1.6, 4.6 + Math.sin(t * 2) * 0.3, 'glowSoft', s.used ? 0.16 : 0.30, false, 1, [1, 0.88, 0.55]);
    if (s.kind === 'bell') {
      engine.draw(A.frame, M.m4TRS(M.mat4(), s.x, s.y, s.z, 0, s.yaw, 0, 1, 1, 1), see({ tex: 'white', plush: 0.1, spec: 0.35 }));
      var sw = Math.sin(t * 7.5) * s.swing * 0.62 + Math.sin(t * 1.3) * 0.035;
      m = M.m4TRS(M.mat4(), s.x, s.y + 3.22, s.z, sw, s.yaw, 0, 1.02, 1.02, 1.02);
      engine.draw(A.bell, m, see({ tex: 'white', emissive: [em, em * 0.62, 0.01], spec: 1.1, shininess: 60 }));
      engine.draw(A.rope, m, see({ tex: 'white', plush: 0.4, spec: 0.1, castShadow: false }));
      var fm = M.m4Copy(M.mat4(), m); M.m4Translate(fm, fm, 0, -0.74, 0.60);
      M.m4RotX(fm, fm, -0.20); M.m4Scale(fm, fm, 0.82, 0.82, 1);
      engine.draw(engine.gpuQuad, fm, { tex: happy ? 'toy_happy' : 'toy_open', unlit: true, transparent: true, noDepthWrite: true, castShadow: false, bias: 0.4 });
      engine.drawBlobShadow(s.x, s.y, s.z, 0.9, 0.45);
    } else {
      var q = s.squash * (1 + Math.sin(t * 2.2) * 0.012), iq = 1 / Math.sqrt(q), hop = happy ? Math.abs(Math.sin(t * 8)) * 0.14 : 0;
      m = M.m4TRS(M.mat4(), s.x, s.y + hop, s.z, 0, s.yaw + (happy ? Math.sin(t * 8) * 0.12 : 0), 0, iq, q, iq);
      engine.draw(A.pot, m, see({ tex: 'white', emissive: [em, em * 0.55, 0.0], spec: 1.0, shininess: 52 }));
      engine.draw(A.honey, m, see({ tex: 'white', emissive: [0.30, 0.13, 0.0], spec: 1.3, shininess: 80 }));
      var dm = M.m4Copy(M.mat4(), m); M.m4Translate(dm, dm, 0.18, 1.35, -0.1); M.m4RotZ(dm, dm, -0.38 + (happy ? Math.sin(t * 9) * 0.2 : 0));
      engine.draw(A.dipper, dm, see({ tex: 'white', plush: 0.2, spec: 0.2 }));
      var pm = M.m4Copy(M.mat4(), m); M.m4Translate(pm, pm, 0, 0.74, 0.90); M.m4Scale(pm, pm, 1.05, 1.05, 1);
      engine.draw(engine.gpuQuad, pm, { tex: happy ? 'toy_happy' : 'toy_open', unlit: true, transparent: true, noDepthWrite: true, castShadow: false, bias: 0.4 });
      engine.drawBlobShadow(s.x, s.y + (w.id === 4 ? 0.10 : 0.02), s.z, 1.25 * (1 - hop), 0.6);
    }
    var wa = SQ.WorldHelpers.ensureAssets(engine);
    w.wishes.forEach(function (l) {
      if (l.t < 0) return;
      var k = M.smoothstep(0, 0.35, l.t) * (1 - M.smoothstep(5.8, 7, l.t)), c = SQ.Flair.RAINBOW[l.i % 6];
      engine.draw(wa.sphere, M.m4TRS(M.mat4(), l.x, l.y, l.z, 0, 0, Math.sin(t * 2 + l.i) * 0.12, 0.56 * k, 0.74 * k, 0.56 * k), { tex: 'white', tint: [c[0], c[1], c[2], 1], emissive: [c[0] * 0.5, c[1] * 0.5, c[2] * 0.5], castShadow: false });
      engine.drawBillboard(l.x, l.y, l.z, 1.9 * k, 'glowSoft', 0.30, false, 1, c);
    });
  }

  // Cheering friends: drawn by the game loop because they need the bear rigs
  function renderCheer(game) {
    var c = game.world.cheer, E = game.engine;
    if (!c) return;
    var wa = SQ.WorldHelpers.ensureAssets(E), k = M.smoothstep(0, 0.45, c.t) * (1 - M.smoothstep(c.life - 0.5, c.life, c.t));
    c.list.forEach(function (b) {
      var y = b.y - (1 - k) * 5 + Math.sin(c.t * 2.4 + b.slot) * 0.12;
      if (k < 0.03) return;
      E.draw(wa.cloud, M.m4TRS(M.mat4(), b.x, y - 0.26, b.z, 0, c.yaw, 0, 0.62 * k, 0.40 * k, 0.55 * k), { tex: 'white', tint: [1, 0.98, 1, 1], emissive: [0.16, 0.14, 0.18], plush: 0.5, castShadow: false });
      SQ.Bears.renderBear(E, game.bearModels[b.id], { x: b.x, y: y, z: b.z, yaw: c.yaw, anim: 'victory', time: c.t, slot: b.slot, costume: game.mut.id, head: 1 + (game.mut.head - 1) * 0.5 });
    });
  }

  SQ.Secrets = {
    LIST: LIST, init: init, populate: populate, update: update, render: render, renderCheer: renderCheer,
    // QA view of every hidden toy: where it is and whether the save already knows it
    describe: function () {
      return SQ.Meta.WORLDS.map(function (n) { var d = LIST[n]; return { world: n, kind: d.kind, pos: [d.x, d.y, d.z], found: SQ.Meta.hasSecret(n) }; });
    }
  };
})();
