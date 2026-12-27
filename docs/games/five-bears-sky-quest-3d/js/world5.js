/* ============================================================================
 * Five Bears Sky Quest 3D — js/world5.js
 * World 5 (bonus): "Sky Shrine Challenge". A starlit floating shrine with five
 * trials, one per bear. Each trial lights that bear's seal, and the portal in
 * front of the main hall only opens once all five seals are lit:
 *   Pop    push the offering stone onto the plate  -> first torii gate opens
 *   Bao    smash the crystal wall on the causeway
 *   Dot    bounce on a soap bubble over the star gap
 *   Mochi  cloud-roll through the low arch
 *   Ink    double-jump the tall ledge and kick the barrier
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});
  var M = SQ.Math;
  var Mesh = SQ.Mesh;
  var H = SQ.WorldHelpers;
  var ORDER = ['pop', 'bao', 'dot', 'mochi', 'ink'];

  var RED = [0.90, 0.26, 0.20], DARK = [0.20, 0.17, 0.28], GOLD = [1.0, 0.80, 0.34], CREAM = [0.96, 0.90, 0.84], ROOF = [0.16, 0.42, 0.50];

  function T(g, x, y, z, rx, ry, rz, col) { return Mesh.transform(g, x, y, z, rx || 0, ry || 0, rz || 0, 1, 1, 1, col); }

  // Torii with a 5.6 wide opening, origin on the floor
  function toriiGeo() {
    var parts = [];
    [-1, 1].forEach(function (s) {
      parts.push(T(Mesh.cylinder(0.27, 0.34, 5.0, 12), s * 3.1, 2.5, 0, 0, 0, 0, RED));
      parts.push(T(Mesh.cylinder(0.42, 0.46, 0.7, 12), s * 3.1, 0.35, 0, 0, 0, 0, DARK));
      parts.push(T(Mesh.box(2.3, 0.42, 0.95), s * 3.9, 5.62, 0, 0, 0, s * 0.13, DARK));   // upswept tips
      parts.push(T(Mesh.box(2.1, 0.30, 0.70), s * 3.7, 5.28, 0, 0, 0, s * 0.11, RED));
    });
    parts.push(T(Mesh.box(6.2, 0.42, 0.95), 0, 5.48, 0, 0, 0, 0, DARK));
    parts.push(T(Mesh.box(6.2, 0.30, 0.70), 0, 5.14, 0, 0, 0, 0, RED));
    parts.push(T(Mesh.box(7.0, 0.34, 0.42), 0, 4.10, 0, 0, 0, 0, RED));
    parts.push(T(Mesh.box(0.8, 0.72, 0.30), 0, 4.62, 0, 0, 0, 0, GOLD));
    return Mesh.merge(parts);
  }

  function hallGeo() {
    var p = [], q = Math.PI / 4;
    p.push(T(Mesh.box(9.6, 0.7, 5.4), 0, 0.35, 0, 0, 0, 0, CREAM));
    p.push(T(Mesh.box(4.0, 0.36, 1.0), 0, 0.18, 3.1, 0, 0, 0, CREAM));
    [-3.9, -1.7, 1.7, 3.9].forEach(function (x) { p.push(T(Mesh.cylinder(0.22, 0.24, 3.2, 10), x, 2.3, 2.1, 0, 0, 0, RED)); });
    p.push(T(Mesh.box(8.0, 3.2, 3.4), 0, 2.3, -0.4, 0, 0, 0, [0.80, 0.70, 0.66]));
    p.push(T(Mesh.box(8.6, 0.34, 0.4), 0, 3.95, 2.1, 0, 0, 0, RED));
    p.push(Mesh.transform(Mesh.cylinder(2.6, 7.4, 1.7, 4), 0, 4.95, 0, 0, q, 0, 1, 1, 0.62, ROOF));
    p.push(Mesh.transform(Mesh.box(4.4, 1.3, 2.2), 0, 6.2, 0, 0, 0, 0, 1, 1, 1, RED));
    p.push(Mesh.transform(Mesh.cylinder(0.5, 5.0, 1.8, 4), 0, 7.6, 0, 0, q, 0, 1, 1, 0.62, ROOF));
    p.push(T(Mesh.sphere(0.36, 10, 8), 0, 8.8, 0, 0, 0, 0, GOLD));
    return Mesh.merge(p);
  }
  function doorGeo() {
    var p = [];
    [-2.8, 0, 2.8].forEach(function (x) { p.push(T(Mesh.box(1.9, 2.1, 0.12), x, 1.9, 1.36, 0, 0, 0, [1, 0.86, 0.56])); });
    return Mesh.merge(p);
  }

  // Four-storey pagoda, about 12 tall: distant skyline only
  function pagodaGeo() {
    var p = [], y = 0, q = Math.PI / 4;
    for (var i = 0; i < 4; i++) {
      var s = 1 - i * 0.17;
      p.push(T(Mesh.box(3.4 * s, 1.7, 3.4 * s), 0, y + 0.85, 0, 0, 0, 0, [0.86, 0.40, 0.42]));
      p.push(T(Mesh.box(3.5 * s, 0.5, 3.5 * s), 0, y + 0.95, 0, 0, 0, 0, [1.0, 0.82, 0.50]));
      p.push(T(Mesh.cylinder(1.5 * s, 4.1 * s, 0.95, 4), 0, y + 2.1, 0, 0, q, 0, ROOF));
      y += 2.45;
    }
    p.push(T(Mesh.cylinder(0.05, 0.16, 2.2, 8), 0, y + 1.0, 0, 0, 0, 0, GOLD));
    return Mesh.merge(p);
  }

  function buildWorld5(engine) {
    var a = H.ensureAssets(engine);
    var w = H.createBaseWorld(5, 'Bonus Sky Shrine Challenge');
    w.weather = 'starlight';
    w.seaY = -20;
    w.env = {
      skyZenith: [0.05, 0.06, 0.24], skyMid: [0.17, 0.15, 0.46], skyHorizon: [0.52, 0.36, 0.68], skyLower: [0.34, 0.27, 0.58],
      sunDir: M.v3Norm([-0.40, 0.34, -0.86]),
      sunColor: [0.92, 0.96, 1.22],
      skyAmbient: [0.56, 0.56, 0.86], groundAmbient: [0.56, 0.42, 0.60],
      rimColor: [0.95, 0.80, 1.25], heroFill: [0.62, 0.56, 0.54],
      grade: { gain: [1.03, 1.0, 1.06], lift: [0.026, 0.018, 0.046], sat: 1.10 },
      fogColor: [0.34, 0.28, 0.56], fogNear: 72, fogFar: 230, starAlpha: 1.0
    };
    var g = [0.40, 0.68, 0.66], r = [0.44, 0.40, 0.60];
    var pave = [0.86, 0.82, 0.98, 1], verm = [0.92, 0.34, 0.26, 1], glow = [1.0, 0.62, 0.34];
    var torii = engine.uploadMesh(toriiGeo());

    w.paper = [];         // hanging paper lanterns { x, y, z, i }
    w.skyStars = [];      // slow floating star ornaments
    function addTorii(x, y, z, sc, bg) {
      sc = sc || 1;
      w.visuals.push({ gpu: torii, mat: M.m4TRS(M.mat4(), x, y, z, 0, 0, 0, sc, sc, sc), tex: 'white', plush: 0.10, spec: 0.35, castShadow: !bg });
      if (bg) return;
      [-1, 1].forEach(function (s) {
        H.addBoxSolid(w, { x: x + s * 3.1 * sc, y: y + 2.5 * sc, z: z, w: 0.6 * sc, h: 5 * sc, d: 0.6 * sc, invisible: true });
        w.paper.push({ x: x + s * 1.9 * sc, y: y + 3.35 * sc, z: z, i: w.paper.length });
      });
    }
    function slab(x, y, z, sw, sd) { H.addBoxSolid(w, { x: x, y: y + 0.04, z: z, w: sw, h: 0.14, d: sd, tex: 'stone', tint: pave }); }

    // --- ISLAND A: offering court. Pop's trial opens the first torii gate ---
    H.addIsland(engine, w, 0, 0, 0, 10.6, 10.4, 8.0, g, r, 51);
    slab(0, 0, 4.4, 3.2, 3.2); slab(0, 0, 0.6, 3.2, 3.2); slab(0, 0, -5.6, 3.2, 4.6);
    w.pushBlocks.push({ id: 'w5_blk', x: -4.4, y: 1.0, z: -2.4, w: 2.0, h: 2.0, d: 2.0, vx: 0, vz: 0, onPlate: false, startPos: [-4.4, 1.0, -2.4],
      bounds: { minX: -5.0, maxX: 6.4, minZ: -3.4, maxZ: -1.4 } });
    w.plates.push({ id: 'w5_pl', x: 2.8, y: 0.12, z: -2.4, r: 1.45, gateId: 'w5_gate', pressed: false });
    w.cues.push({ bear: 'pop', x: -4.4, y: 3.4, z: -2.4, doneFn: function () { return w.seals.pop; } });
    addTorii(0, 0, -8.9);
    w.gates.push({ id: 'w5_gate', x: 0, y: 2.05, z: -8.9, w: 5.6, h: 4.0, d: 0.5, closedY: 2.05, openY: -2.3, curY: 2.05, open: false });
    w.stars.push({ id: 'w5_s1', x: 6.8, y: 1.6, z: -3.6, collected: false, bob: 0.2 });
    H.addLantern(engine, w, -7.4, 0, -1.2, true, glow);
    H.addLantern(engine, w, 7.8, 0, 1.6, false, glow);
    H.addFlower(engine, w, -5.0, 0, 3.0, 2, 1.2); H.addFlower(engine, w, 5.4, 0, 5.0, 0, 1.2); H.addFlower(engine, w, -6.6, 0, -4.6, 2, 1.1);

    // --- CAUSEWAY: Bao's crystal wall ---
    // Two low steps, each within the walk-up height
    H.addBoxSolid(w, { x: 0, y: -0.05, z: -12.0, w: 5.4, h: 0.5, d: 5.0, tex: 'stone', tint: pave });
    H.addBoxSolid(w, { x: 0, y: 0.15, z: -17.0, w: 5.4, h: 0.5, d: 5.0, tex: 'stone', tint: pave });
    addTorii(0, 0.15, -14.6);
    w.crystalCrates.push({ id: 'w5_wall', x: 0, y: 2.0, z: -14.6, w: 5.5, h: 3.7, d: 0.9, broken: false });
    w.cues.push({ bear: 'bao', x: 0, y: 7.2, z: -14.2, doneFn: function () { return w.seals.bao; } });
    w.stars.push({ id: 'w5_s2', x: 0, y: 2.0, z: -17.4, collected: false, bob: 1.1 });

    // --- ISLAND B: moon garden (honey vault, cracked slab, hidden perch) + Dot's launch deck ---
    H.addIsland(engine, w, 0, 0.6, -28.0, 10.4, 9.8, 9.0, g, r, 52);
    slab(0, 0.6, -23.0, 3.2, 4.0); slab(0, 0.6, -28.0, 3.2, 4.0); slab(0, 0.6, -33.0, 3.2, 4.0);
    w.checkpoints.push({ id: 'w5_cp1', x: 3.4, y: 0.6, z: -21.6, active: false });
    w.crackedSlabs.push({ id: 'w5_slab', x: 5.6, y: 0.85, z: -31.0, w: 2.5, h: 0.5, d: 2.5, broken: false, revealBounce: true });
    w.cues.push({ bear: 'pop', x: 5.6, y: 3.4, z: -31.0, doneFn: function () { return w.crackedSlabs[0].broken; } });
    H.addIsland(engine, w, 10.6, 4.6, -35.0, 3.3, 3.3, 4.2, g, r, 53);
    H.addSakura(engine, w, -7.6, 0.6, -24.4, 1.15, 0.6, 0);
    H.addSakura(engine, w, 8.4, 0.6, -25.6, 1.05, 2.2, 1);
    H.addLantern(engine, w, -3.6, 0.6, -34.0, true, glow);
    H.addLantern(engine, w, 3.6, 0.6, -35.4, false, glow);
    H.addBoxSolid(w, { x: 0, y: 0.45, z: -38.6, w: 5.4, h: 0.5, d: 3.4, tex: 'stone', tint: pave });
    w.cues.push({ bear: 'dot', x: 0, y: 3.6, z: -40.2, doneFn: function () { return w.seals.dot; } });

    // --- STAR GAP: only a soap bubble carries the team across ---
    w.stars.push({ id: 'w5_s3', x: 0, y: 4.0, z: -45.6, collected: false, bob: 2.0 });

    // --- ISLAND C: Mochi's low arch, then Ink's ledge and barrier ---
    H.addIsland(engine, w, 0, 1.8, -64.0, 10.4, 13.0, 10.0, g, r, 54);
    slab(0, 1.8, -55.4, 3.4, 5.0); slab(0, 1.8, -61.5, 3.4, 6.0); slab(0, 1.8, -67.4, 3.4, 4.0);
    w.checkpoints.push({ id: 'w5_cp2', x: -4.4, y: 1.8, z: -54.8, active: false });
    w.visuals.push({ gpu: a.arch, mat: M.m4TRS(M.mat4(), 0, 1.8, -61.0, 0, 0, 0, 1, 1, 1), tex: 'stone', tint: [0.86, 0.80, 1.0, 1], baseTint: [0.86, 0.80, 1.0, 1], plush: 0.08, spec: 0.1, seeBox: [0, 4.3, -61.0, 7.0, 5.0, 3.7] });
    H.addBoxSolid(w, { x: 0, y: 3.78, z: -61.0, w: 6.2, h: 1.72, d: 3.0, invisible: true });   // the arch dissolves (seeBox), so the camera need not dive in
    H.addBoxSolid(w, { x: -2.48, y: 3.2, z: -61.0, w: 1.0, h: 2.8, d: 3.0, invisible: true });
    H.addBoxSolid(w, { x: 2.48, y: 3.2, z: -61.0, w: 1.0, h: 2.8, d: 3.0, invisible: true });
    [-1, 1].forEach(function (s) {
      H.addBoxSolid(w, { x: s * 6.4, y: 3.3, z: -61.0, w: 6.8, h: 3.0, d: 0.8, tex: 'wood', tint: verm });
      H.addBoxSolid(w, { x: s * 6.4, y: 4.95, z: -61.0, w: 7.1, h: 0.34, d: 1.5, tex: 'stone', tint: [0.24, 0.30, 0.44, 1] });
    });
    w.windZones.push({ x: 0, y: 3.2, z: -64.0, w: 12, h: 4.0, d: 4.6, fx: 2.4, fz: 0 });
    w.cues.push({ bear: 'mochi', x: 0, y: 6.4, z: -59.0, doneFn: function () { return w.seals.mochi; } });
    w.stars.push({ id: 'w5_s4', x: 0, y: 3.3, z: -65.6, collected: false, bob: 2.9 });
    H.addLantern(engine, w, -3.6, 1.8, -57.6, true, glow);
    H.addLantern(engine, w, 3.6, 1.8, -57.6, false, glow);
    H.addSakura(engine, w, 7.8, 1.8, -68.0, 1.1, 1.4, 1);

    // Ink's ledge: one solid collider (top at 6.3) dressed as an open stilted shrine stage, so sky shows through it
    H.addBoxSolid(w, { x: 0, y: 4.0, z: -73.6, w: 11.6, h: 4.6, d: 5.0, invisible: true });
    function prop(x, y, z, sw, sh, sd, tint, tex) { H.addBoxSolid(w, { x: x, y: y, z: z, w: sw, h: sh, d: sd, tex: tex || 'wood', tint: tint, solid: false }); }
    prop(0, 6.02, -73.6, 11.8, 0.54, 5.1, pave, 'stone');
    prop(0, 5.62, -73.6, 10.9, 0.28, 4.5, [0.30, 0.26, 0.44, 1]);
    prop(0, 1.98, -73.6, 11.7, 0.42, 5.1, [0.62, 0.58, 0.84, 1], 'stone');
    [-71.6, -75.7].forEach(function (z, zi) {
      [-5.3, -2.7, 2.7, 5.3].forEach(function (x) { prop(x, 3.8, z, 0.42, 3.5, 0.42, verm); });
      prop(0, 3.05, z, 11.0, 0.22, 0.24, zi ? [0.62, 0.24, 0.26, 1] : verm);
      prop(0, 4.95, z, 11.0, 0.22, 0.24, zi ? [0.62, 0.24, 0.26, 1] : verm);
    });
    [-4.0, -1.35, 1.35, 4.0].forEach(function (x) { w.paper.push({ x: x, y: 4.42, z: -71.45, i: w.paper.length }); });
    w.camZones.push({ x: 0, w: 21, z0: -56.5, z1: -72.4, yMax: 6.0, pitch: 0.11, lift: 0.75 });
    H.addBoxSolid(w, { x: 0, y: 6.24, z: -71.36, w: 11.58, h: 0.24, d: 0.5, tex: 'white', tint: [1.0, 0.78, 0.32, 1], emissive: [0.24, 0.14, 0.02] });
    w.woodBarriers.push({ id: 'w5_bar', x: 0, y: 7.7, z: -74.4, w: 5.3, h: 2.8, d: 0.85, broken: false });
    [-1, 1].forEach(function (s) { 
      H.addBoxSolid(w, { x: s * 4.3, y: 7.7, z: -74.4, w: 3.2, h: 2.8, d: 0.6, invisible: true });     // open railing beside the barrier
      [2.85, 4.35, 5.75].forEach(function (x) { prop(s * x, 7.35, -74.4, 0.26, 2.1, 0.26, verm); });
      prop(s * 4.3, 8.32, -74.4, 3.4, 0.20, 0.34, [0.30, 0.26, 0.44, 1]); prop(s * 4.3, 7.30, -74.4, 3.0, 0.16, 0.18, verm);
    });
    w.cues.push({ bear: 'ink', x: 0, y: 10.0, z: -72.4, doneFn: function () { return w.seals.ink; } });
    w.stars.push({ id: 'w5_s5', x: 0, y: 9.0, z: -80.6, collected: false, bob: 3.8 });

    // --- FINAL BRIDGE -> ISLAND D: main hall, seal ring and portal ---
    H.addRopeBridge(w, 0, 6.3, -76.0, 0, 7.4, -86.4, 4.4, 6);
    H.addIsland(engine, w, 0, 7.4, -97.0, 11.4, 11.8, 11.0, g, r, 55);
    slab(0, 7.4, -89.4, 3.4, 4.4);
    H.addBoxSolid(w, { x: 0, y: 7.48, z: -97.0, w: 7.0, h: 0.22, d: 7.0, tex: 'stone', tint: pave });
    w.checkpoints.push({ id: 'w5_cp3', x: 3.6, y: 7.4, z: -88.2, active: false });
    addTorii(0, 7.4, -91.6);
    // The victory camera looks back from the bridge side: clear the gate and its lamp out of the group photo
    var gateVis = w.visuals[w.visuals.length - 1];
    w.onClear = function () {
      w.visuals = w.visuals.filter(function (v) { return v !== gateVis; });
      w.paper = w.paper.filter(function (l) { return l.z > -80; });
      w.checkpoints = w.checkpoints.filter(function (c) { return c.id !== 'w5_cp3'; });
    };
    w.goal = { x: 0, y: 7.6, z: -98.4, r: 2.2, locked: function () { return ORDER.some(function (b) { return !w.seals[b]; }); } };
    w.lanternLights.push([0, 10.0, -97.0]);
    var hallM = M.m4TRS(M.mat4(), 0, 7.4, -104.6, 0, 0, 0, 0.92, 0.92, 0.92);
    w.visuals.push({ gpu: engine.uploadMesh(hallGeo()), mat: hallM, tex: 'white', plush: 0.10, spec: 0.22 });
    w.visuals.push({ gpu: engine.uploadMesh(doorGeo()), mat: hallM, tex: 'white', emissive: [0.62, 0.40, 0.14], castShadow: false });
    H.addBoxSolid(w, { x: 0, y: 10.0, z: -104.8, w: 8.8, h: 5.4, d: 4.6, invisible: true });
    H.addLantern(engine, w, -5.4, 7.4, -94.0, true, glow); H.addLantern(engine, w, 5.4, 7.4, -94.0, false, glow);
    H.addLantern(engine, w, -5.8, 7.4, -100.6, false, glow); H.addLantern(engine, w, 5.8, 7.4, -100.6, false, glow);
    H.addSakura(engine, w, -8.4, 7.4, -99.4, 1.2, 0.4, 0); H.addSakura(engine, w, 8.6, 7.4, -99.8, 1.2, 2.6, 1);

    // --- VISTA: far shrine islets, star ornaments, violet cloud banks ---
    [[-30, 2, -20, 6], [31, 5, -34, 6.6], [-33, 7, -62, 7], [32, 3, -74, 6.4], [-30, 11, -104, 7], [30, 12, -112, 7.4]].forEach(function (b, i) {
      var geo = Mesh.island(b[3], b[3] * 0.9, 7.5, g, r, 60 + i), m = M.m4TRS(M.mat4(), b[0], b[1], b[2], 0, i, 0, 1, 1, 1);
      w.visuals.push({ gpu: engine.uploadMesh(geo.top), mat: m, tex: 'grass', castShadow: false });
      w.visuals.push({ gpu: engine.uploadMesh(geo.rock), mat: m, tex: 'rock', castShadow: false });
      addTorii(b[0], b[1], b[2], 0.95, true);
    });
    // Lantern-lit pagodas on the horizon
    var pag = engine.uploadMesh(pagodaGeo());
    [[-25, -3, -112, 1.25], [27, 1, -124, 1.5], [-43, 3, -142, 2.1], [46, -2, -96, 1.7], [-44, -4, -72, 1.5]].forEach(function (b, i) {
      var geo = Mesh.island(5.4, 5.0, 8.0, g, r, 90 + i), m = M.m4TRS(M.mat4(), b[0], b[1], b[2], 0, i * 0.8, 0, b[3], b[3], b[3]);
      w.visuals.push({ gpu: engine.uploadMesh(geo.top), mat: m, tex: 'grass', castShadow: false });
      w.visuals.push({ gpu: engine.uploadMesh(geo.rock), mat: m, tex: 'rock', castShadow: false });
      w.visuals.push({ gpu: pag, mat: m, tex: 'white', plush: 0.1, emissive: [0.16, 0.09, 0.10], castShadow: false });
    });
    for (var s = 0; s < 18; s++) {
      w.skyStars.push({ x: (s % 2 ? 1 : -1) * (12 + (s * 7) % 13), y: 7 + (s * 5) % 9, z: 6 - s * 6.6, sc: 0.8 + (s % 3) * 0.35, i: s });
    }
    for (var c = 0; c < 20; c++) {
      w.clouds.push({ x: ((c * 37) % 110) - 55, y: -7 - (c % 4) * 2.4, z: 16 - c * 7, sc: 2.8 + (c % 4), speed: 0.3 + (c % 3) * 0.2, variant: c % 2 });
    }

    w.seals = { pop: 0, bao: 0, dot: 0, mochi: 0, ink: 0 };
    w.onStep = function (p, game) {
      function light(bear) { if (!w.seals[bear]) { w.seals[bear] = 1; game.onSeal(bear); } }
      if (w.plates[0].pressed) light('pop');
      if (w.crystalCrates[0].broken) light('bao');
      if (w.woodBarriers[0].broken) light('ink');
      if (p.bear === 'mochi' && p.rolling && Math.abs(p.x) < 2 && Math.abs(p.z + 61.0) < 1.5 && p.y < 3) light('mochi');
      if (w.bubbles.some(function (b) { return b.bounceAnim > 0; })) light('dot');
    };
    w.customRender = renderShrine;
    return w;
  }

  var PARTY = [[1, 0.36, 0.42], [1, 0.72, 0.20], [0.40, 0.95, 0.52], [0.36, 0.78, 1], [0.86, 0.46, 1]];

  function renderShrine(engine, w, t, near) {
    var a = H.ensureAssets(engine);
    // Paper lanterns sway under each torii; Star Party makes them cycle colours
    w.paper.forEach(function (l) {
      var sw = Math.sin(t * 1.4 + l.i) * 0.10, c = w.party ? PARTY[(l.i + Math.floor(t * 2)) % 5] : [1.0, 0.44, 0.22];
      var k = 0.55 + 0.15 * Math.sin(t * 3 + l.i);
      engine.draw(a.sphere, M.m4TRS(M.mat4(), l.x + sw * 0.6, l.y, l.z, 0, 0, sw, 0.72, 0.92, 0.72), { tex: 'white', tint: [c[0], c[1], c[2], 1], emissive: [c[0] * k, c[1] * k, c[2] * k], castShadow: false });
      engine.draw(a.cyl, M.m4TRS(M.mat4(), l.x + sw * 0.6, l.y + 0.46, l.z, 0, 0, sw, 0.36, 0.10, 0.36), { tex: 'white', tint: [0.2, 0.16, 0.24, 1], castShadow: false });
      engine.drawBillboard(l.x, l.y, l.z, 2.2, 'glowSoft', 0.22);
    });
    w.skyStars.forEach(function (s) {
      var c = w.party ? PARTY[s.i % 5] : [1.0, 0.90, 0.56], pop = w.party ? 1.25 + 0.25 * Math.sin(t * 6 + s.i) : 1;
      var m = M.m4TRS(M.mat4(), s.x, s.y + Math.sin(t * 0.8 + s.i) * 0.6, s.z, 0, t * 0.6 + s.i, 0.2, s.sc * pop, s.sc * pop, s.sc * pop);
      engine.draw(a.star, m, { tex: 'white', tint: [c[0], c[1], c[2], 1], emissive: [c[0] * 0.45, c[1] * 0.45, c[2] * 0.45], spec: 0.8, castShadow: false });
    });
    // Five bear seals float in an arc over the portal: dim until that bear's trial is done
    ORDER.forEach(function (b, i) {
      var lit = w.seals[b], ang = (i - 2) * 0.42, k = near(w.goal.x, w.goal.y, w.goal.z);
      var x = w.goal.x + Math.sin(ang) * 4.6, y = w.goal.y + 2.2 + Math.cos(ang) * 3.3 + Math.sin(t * 2 + i) * 0.08, z = w.goal.z;
      if (lit) engine.drawBillboard(x, y, z, 2.6 * k, 'glowSoft', 0.55);
      engine.drawBillboard(x, y, z + 0.05, (lit ? 1.35 : 1.05) * k, 'cue_' + b, lit ? 1 : 0.32);
    });
  }

  SQ.WorldBuilders[5] = buildWorld5;
})();
