/* ============================================================================
 * Five Bears Sky Quest 3D — js/worlds.js
 * Shared World Builder Helpers, World 1 ("Cloud-Top Blossom Terrace") with
 * curved S-arc floating archipelago & multi-elevation depth, World Update
 * (tilting rafts, movers, geysers, gates, bubbles), and World Renderer with
 * automatic tree canopy occlusion fading.
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});
  var M = SQ.Math;
  var Mesh = SQ.Mesh;

  function ensureAssets(engine) {
    if (engine._worldAssets) return engine._worldAssets;
    var a = {};
    a.box = engine.uploadMesh(Mesh.box(1, 1, 1, 1));
    a.cyl = engine.uploadMesh(Mesh.cylinder(0.5, 0.5, 1, 14));
    a.sphere = engine.uploadMesh(Mesh.sphere(0.5, 14, 10));
    a.star = engine.uploadMesh(Mesh.star(0.74, 0.35, 0.25));
    a.torus = engine.uploadMesh(Mesh.torus(1, 0.14, 24, 10));
    a.cloud = engine.uploadMesh(Mesh.cloudPuff(1));
    a.cloud2 = engine.uploadMesh(Mesh.cloudPuff(2));
    a.crystal = engine.uploadMesh(Mesh.crystal());
    a.arch = engine.uploadMesh(Mesh.lowArch(4.0, 1.14, 3.0));
    a.archStorm = engine.uploadMesh(Mesh.lowArch(4.0, 1.14, 3.0, [0.46, 0.52, 0.60], [0.36, 0.42, 0.52]));
    a.archLava = engine.uploadMesh(Mesh.lowArch(4.0, 1.14, 3.0, [0.28, 0.24, 0.34], [0.58, 0.28, 0.18]));
    a.seaArch = engine.uploadMesh(Mesh.seaArch(13, 10, 2.5, [0.44, 0.50, 0.58]));
    a.seaStack1 = engine.uploadMesh(Mesh.seaStack(3.8, 16, [0.34, 0.40, 0.48], 1));
    a.seaStack2 = engine.uploadMesh(Mesh.seaStack(4.6, 21, [0.30, 0.36, 0.45], 2));
    a.flowerPink = engine.uploadMesh(Mesh.flowerTuft([1.0, 0.70, 0.84]));
    a.flowerGold = engine.uploadMesh(Mesh.flowerTuft([1.0, 0.86, 0.36]));
    a.flowerWhite = engine.uploadMesh(Mesh.flowerTuft([0.98, 0.98, 1.0]));

    var sak1 = Mesh.sakuraTree(1);
    var sak2 = Mesh.sakuraTree(2);
    a.sakura1 = { trunk: engine.uploadMesh(sak1.trunk), foliage: engine.uploadMesh(sak1.foliage) };
    a.sakura2 = { trunk: engine.uploadMesh(sak2.trunk), foliage: engine.uploadMesh(sak2.foliage) };

    var lan = Mesh.lantern();
    a.lantern = { stone: engine.uploadMesh(lan.stone), glow: engine.uploadMesh(lan.glow) };

    // Vast horizontal sea / cloud / magma floor plane
    a.seaPlane = engine.uploadMesh(Mesh.transform(Mesh.quad(340, 340), 0, 0, 0, -Math.PI * 0.5, 0, 0, 1, 1, 1));
    engine._worldAssets = a;
    return a;
  }

  function createBaseWorld(id, name) {
    return {
      id: id,
      name: name,
      spawn: [0, 0, 5.5],
      checkpoint: [0, 0, 5.5],
      fallY: -14,
      weather: 'sakura',
      seaStyle: 'clouds', // 'clouds' | 'ocean' | 'lava'
      seaY: -22.0,
      env: null,
      visuals: [],
      canopies: [],       // { gpu, mat, tex, x,y,z, r, occluding } -> auto-hidden when blocking camera!
      camSolids: [],      // { x,y,z, w,h,d } -> pulls camera in cleanly
      solids: [],
      movers: [],         // supports optional tiltAmp / tiltSpeed for World 2 rocking rafts!
      bouncers: [],
      geysers: [],        // World 3 thermal geysers: { x,y,z, r, h, power, phase }
      hazards: [],        // World 3 lava pools: { x,y,z, w,h,d }
      pushBlocks: [],
      plates: [],
      gates: [],
      crackedSlabs: [],
      woodBarriers: [],
      kickGongs: [],
      crystalCrates: [],
      windZones: [],
      stars: [],
      goldenStars: [],    // js/extras.js: 3 Golden Honey Stars
      relics: [],         // js/extras.js: 1 Secret Sky Relic
      foes: [],           // js/extras.js: sprites, boulders, gusts, strikes, spinners
      checkpoints: [],
      goal: null,
      cues: [],
      bubbles: [],
      clouds: [],
      lanternLights: [],
      lanternSpots: [],   // every lantern, for drifting sparkles (js/flair.js)
      camZones: [],       // { x, w, z0, z1, yMax, pitch, lift } -> camera eases up inside
      customUpdate: null
    };
  }

  function addIsland(engine, w, cx, topY, cz, rx, rz, depth, grassCol, rockCol, seed, topTex) {
    var geo = Mesh.island(rx, rz, depth, grassCol, rockCol, seed);
    var topGpu = engine.uploadMesh(geo.top);
    var rockGpu = engine.uploadMesh(geo.rock);
    var mat = M.m4TRS(M.mat4(), cx, topY, cz, 0, 0, 0, 1, 1, 1);
    w.visuals.push({ gpu: topGpu, mat: mat, tex: topTex || 'grass', plush: 0.10, spec: 0.06, uvScale: [1, 1] });
    w.visuals.push({ gpu: rockGpu, mat: mat, tex: topTex === 'obsidian' ? 'obsidian' : 'rock', plush: 0.05, spec: 0.05, uvScale: [1, 1] });
    w.solids.push({
      kind: 'island',
      x: cx, y: topY - 1.5, z: cz,
      w: rx * 1.92, h: 3.0, d: rz * 1.92,
      rx: rx * 0.96, rz: rz * 0.96,
      topY: topY,
      solid: true,
      invisible: true
    });
  }

  function addSakura(engine, w, x, y, z, scale, rotY, variant) {
    var a = ensureAssets(engine);
    var sk = (variant % 2 === 0) ? a.sakura1 : a.sakura2;
    var m = M.m4TRS(M.mat4(), x, y, z, 0, rotY || 0, 0, scale, scale, scale);
    w.visuals.push({ gpu: sk.trunk, mat: m, tex: 'bark', plush: 0.08, spec: 0.05, castShadow: true, trunk: [x, y + 1.6 * scale, z, 1.3 * scale, 3.2 * scale] });
    // Register foliage canopy in w.canopies so it fades/hides whenever it would occlude the camera!
    w.canopies.push({
      gpu: sk.foliage, mat: m, tex: 'sakura', plush: 0.40, spec: 0.08,
      x: x, y: y + 3.4 * scale, z: z, r: 2.15 * scale, occluding: false
    });
  }

  function addLantern(engine, w, x, y, z, withLight, tintGlow) {
    var a = ensureAssets(engine);
    var m = M.m4TRS(M.mat4(), x, y, z, 0, 0, 0, 1, 1, 1);
    w.visuals.push({ gpu: a.lantern.stone, mat: m, tex: 'stone', plush: 0.08, spec: 0.1, castShadow: false });
    w.visuals.push({
      gpu: a.lantern.glow, mat: m, tex: 'white',
      emissive: tintGlow || [0.95, 0.72, 0.25], castShadow: false
    });
    w.lanternSpots.push([x, y + 1.9, z]);
    if (withLight) w.lanternLights.push([x, y + 1.9, z]);
  }

  function addFlower(engine, w, x, y, z, kind, scale) {
    var a = ensureAssets(engine);
    var gpu = kind === 1 ? a.flowerGold : kind === 2 ? a.flowerWhite : a.flowerPink;
    var sc = scale || 1.1;
    var m = M.m4TRS(M.mat4(), x, y, z, 0, (x * 1.7 + z) % 6.28, 0, sc, sc, sc);
    w.visuals.push({ gpu: gpu, mat: m, tex: 'white', plush: 0.22, spec: 0.05, castShadow: false });
  }

  function addBoxSolid(w, opts) {
    var h = opts.h || 0.7;
    var b = {
      id: opts.id || null,
      kind: 'box',
      x: opts.x, y: opts.y, z: opts.z,
      w: opts.w, h: h, d: opts.d,
      topY: opts.y + h * 0.5,
      tex: opts.tex || 'wood',
      tint: opts.tint || [1, 1, 1, 1],
      emissive: opts.emissive || [0, 0, 0],
      solid: opts.solid !== false,
      invisible: !!opts.invisible,
      uvScale: opts.uvScale || [1, 1],
      rotY: opts.rotY || 0
    };
    w.solids.push(b);
    if (opts.camSolid) w.camSolids.push({ x: b.x, y: b.y, z: b.z, w: b.w, h: b.h, d: b.d });
    return b;
  }

  // Helper: Rope suspension bridge (series of slightly sagging planks + timber posts!)
  function addRopeBridge(w, ax, ay, az, bx, by, bz, width, segments) {
    segments = segments || 6;
    var dx = bx - ax, dy = by - ay, dz = bz - az;
    var segLen = Math.hypot(dx, dz) / segments;
    for (var i = 0; i < segments; i++) {
      var t = (i + 0.5) / segments;
      var sag = Math.sin(t * Math.PI) * 0.42;
      var px = ax + dx * t;
      var py = ay + dy * t - sag;
      var pz = az + dz * t;
      var isZ = Math.abs(dz) >= Math.abs(dx);
      addBoxSolid(w, {
        x: px, y: py - 0.16, z: pz,
        w: isZ ? width : segLen * 0.92,
        h: 0.34,
        d: isZ ? segLen * 0.92 : width,
        tex: 'wood', tint: [0.88, 0.76, 0.62, 1]
      });
    }
    // Rope posts at both ends
    var isZ2 = Math.abs(dz) >= Math.abs(dx);
    var hw = width * 0.5 + 0.15;
    var ends = [[ax, ay, az], [bx, by, bz]];
    for (var e = 0; e < 2; e++) {
      var ex = ends[e][0], ey = ends[e][1], ez = ends[e][2];
      addBoxSolid(w, { x: ex + (isZ2 ? -hw : 0), y: ey + 0.8, z: ez + (isZ2 ? 0 : -hw), w: 0.28, h: 1.8, d: 0.28, tex: 'bark', solid: false });
      addBoxSolid(w, { x: ex + (isZ2 ? hw : 0), y: ey + 0.8, z: ez + (isZ2 ? 0 : hw), w: 0.28, h: 1.8, d: 0.28, tex: 'bark', solid: false });
    }
  }

  /* ==========================================================================
   * WORLD 1: CLOUD-TOP BLOSSOM TERRACE (Curved Multi-Elevation Adventure)
   * ======================================================================== */
  function buildWorld1(engine) {
    var a = ensureAssets(engine);
    var w = createBaseWorld(1, 'Cloud-Top Blossom Terrace');
    w.spawn = [0, 0, 5.5];
    w.checkpoint = [0, 0, 5.5];
    w.weather = 'sakura';
    w.seaStyle = 'clouds';
    w.seaY = -22.5;
    w.env = {
      skyZenith: [0.14, 0.46, 0.92],
      skyMid: [0.36, 0.72, 0.98],
      skyHorizon: [0.74, 0.89, 0.99],
      skyLower: [0.80, 0.88, 0.98],
      sunDir: M.v3Norm([0.52, 0.84, 0.36]),
      sunColor: [0.88, 0.78, 0.64],
      skyAmbient: [0.46, 0.54, 0.68],
      groundAmbient: [0.46, 0.38, 0.38],
      rimColor: [1.0, 0.90, 0.80],
      heroFill: [0.10, 0.08, 0.05],
      grade: { gain: [1.03, 1.0, 1.0], lift: [0.030, 0.018, 0.034], sat: 1.02 },
      fogColor: [0.74, 0.87, 0.97],
      fogNear: 92,
      fogFar: 265,
      starAlpha: 0.0
    };

    var gLush = [0.74, 0.86, 0.62];
    var gWarm = [0.80, 0.88, 0.64];
    var rWarm = [0.66, 0.54, 0.42];

    // --- ISLAND 1: Blossom Arrival Plaza (0, 0, 0) + Elevated West Gazebo + East Bao Alcove ---
    addIsland(engine, w, 0, 0, 0, 11.0, 10.6, 8.8, gLush, rWarm, 1);
    for (var p = 0; p < 4; p++) {
      addBoxSolid(w, { x: 0, y: 0.04, z: 5.0 - p * 3.0, w: 3.4, h: 0.14, d: 2.1, tex: 'stone', tint: [0.92, 0.89, 0.82, 1] });
    }
    // Star #1 on an elevated scenic stepping terrace (West-Center lookout!)
    addBoxSolid(w, { x: -4.2, y: 0.6, z: -2.6, w: 3.0, h: 1.2, d: 3.0, tex: 'stone', tint: [0.92, 0.88, 0.80, 1] });
    addIsland(engine, w, -10.8, 2.8, -3.2, 4.4, 4.2, 5.2, gWarm, rWarm, 11);
    w.bouncers.push({ id: 'w1_b_lookout', x: -6.8, y: 0.25, z: -2.6, r: 1.25, power: 13.8, anim: 0 });
    w.stars.push({ id: 'star1', x: -10.8, y: 4.4, z: -3.2, collected: false, bob: 0.0 });
    addLantern(engine, w, -12.6, 2.8, -4.6, false);
    addFlower(engine, w, -9.2, 2.8, -1.8, 1, 1.2);

    // East Bao Crystal Crate Alcove -> Star #2
    addIsland(engine, w, 12.6, 0.2, -2.0, 4.6, 4.6, 5.4, gWarm, rWarm, 2);
    addBoxSolid(w, { x: 8.6, y: -0.05, z: -2.0, w: 3.8, h: 0.42, d: 3.2, tex: 'wood', tint: [0.96, 0.88, 0.78, 1] });
    w.crystalCrates.push({ id: 'crate1', x: 9.9, y: 1.0, z: -2.0, w: 1.5, h: 1.8, d: 1.5, broken: false });
    w.crystalCrates.push({ id: 'crate2', x: 9.9, y: 1.0, z: -3.45, w: 1.4, h: 1.6, d: 1.4, broken: false });
    w.crystalCrates.push({ id: 'crate3', x: 9.9, y: 1.0, z: -0.55, w: 1.4, h: 1.6, d: 1.4, broken: false });
    w.stars.push({ id: 'star2', x: 13.8, y: 1.85, z: -2.0, collected: false, bob: 1.1 });
    w.cues.push({
      bear: 'bao', x: 7.6, y: 2.6, z: -2.0,
      doneFn: function () { return w.crystalCrates.every(function (c) { return c.broken || c.extra; }); }
    });

    // Island 1 decor (carefully placed on flanks so camera path stays wide open!)
    addSakura(engine, w, -8.8, 0, 4.4, 1.3, 0.4, 0);
    addSakura(engine, w, 9.4, 0, 5.4, 1.10, 2.1, 1);
    addSakura(engine, w, -8.2, 0, -6.4, 1.25, 1.3, 1);
    addSakura(engine, w, 15.6, 0.2, -4.4, 1.05, 0.9, 0);
    addLantern(engine, w, -8.4, 0, 0.6, true);
    addLantern(engine, w, 8.4, 0, 1.8, false);
    addLantern(engine, w, -4.4, 0, -7.6, false);
    addFlower(engine, w, -4.6, 0, 1.8, 0, 1.2);
    addFlower(engine, w, 4.5, 0, 1.5, 1, 1.2);
    addFlower(engine, w, 4.2, 0, -5.8, 0, 1.2);

    // Curved stepping bridge 1 -> 2 (curving East & climbing to y = 1.4!)
    addBoxSolid(w, { x: 2.2, y: 0.3, z: -12.0, w: 3.8, h: 0.45, d: 4.8, tex: 'wood', tint: [0.94, 0.86, 0.74, 1] });
    addBoxSolid(w, { x: 5.2, y: 0.85, z: -15.6, w: 3.8, h: 0.45, d: 4.6, tex: 'wood', tint: [0.94, 0.86, 0.74, 1] });
    w.bouncers.push({ id: 'bounce1', x: -1.4, y: 0.4, z: -12.6, r: 1.35, power: 16.5, anim: 0 });

    // --- ISLAND 2: Pop's Elevated Terrace (7.5, 1.4, -24.5) ---
    addIsland(engine, w, 7.5, 1.4, -24.5, 10.6, 9.6, 9.2, gLush, rWarm, 3);
    addBoxSolid(w, { x: 7.5, y: 1.44, z: -24.5, w: 9.2, h: 0.14, d: 6.2, tex: 'stone', tint: [0.90, 0.87, 0.80, 1] });
    w.pushBlocks.push({
      id: 'block1', x: 4.3, y: 2.4, z: -24.5, w: 2.0, h: 2.0, d: 2.0,
      vx: 0, vz: 0, onPlate: false, startPos: [4.3, 2.4, -24.5],
      bounds: { minX: 3.4, maxX: 15.0, minZ: -28.5, maxZ: -20.5 }
    });
    w.plates.push({ id: 'plate1', x: 10.0, y: 1.54, z: -24.5, r: 1.45, gateId: 'gate1', pressed: false });
    w.gates.push({
      id: 'gate1', x: 7.0, y: 3.2, z: -33.2, w: 5.4, h: 3.6, d: 0.9,
      closedY: 3.2, openY: -0.8, curY: 3.2, open: false
    });
    addBoxSolid(w, { x: 3.9, y: 3.2, z: -33.2, w: 1.1, h: 3.8, d: 1.2, tex: 'stone', tint: [0.82, 0.79, 0.74, 1], camSolid: true });
    addBoxSolid(w, { x: 10.1, y: 3.2, z: -33.2, w: 1.1, h: 3.8, d: 1.2, tex: 'stone', tint: [0.82, 0.79, 0.74, 1], camSolid: true });
    w.cues.push({
      bear: 'pop', x: 4.3, y: 4.8, z: -24.5,
      doneFn: function () { return w.plates[0].pressed; }
    });
    // Pop's Cracked Slab revealing a secret vertical bounce cloud up to a scenic high sakura perch!
    w.crackedSlabs.push({ id: 'slab1', x: 13.8, y: 1.65, z: -26.8, w: 2.5, h: 0.5, d: 2.5, broken: false, revealBounce: true });
    addIsland(engine, w, 17.5, 5.4, -30.5, 4.0, 4.0, 4.8, gWarm, rWarm, 12);
    addSakura(engine, w, 19.4, 5.4, -32.2, 1.0, 1.8, 0);
    w.checkpoints.push({ id: 'cp1', x: 12.6, y: 1.4, z: -30.5, active: false });

    addSakura(engine, w, -1.4, 1.4, -20.0, 1.15, 1.2, 0);
    addSakura(engine, w, 16.0, 1.4, -20.5, 1.2, 2.7, 1);
    addLantern(engine, w, 13.8, 1.4, -22.2, true);
    addFlower(engine, w, 2.5, 1.4, -20.2, 1, 1.2);

    // Bridge 2 -> 3 (curving back West toward center, climbing to y = 2.2!)
    addRopeBridge(w, 7.0, 1.4, -34.2, 2.0, 2.2, -42.2, 4.0, 5);

    // --- ISLAND 3: Ink's Multi-Tier Timber Courtyard (1.5, 2.2, -51.5) ---
    addIsland(engine, w, 1.5, 2.2, -51.5, 10.6, 10.2, 9.5, gLush, rWarm, 4);
    addBoxSolid(w, { x: -2.7, y: 2.9, z: -47.2, w: 2.4, h: 1.4, d: 2.2, tex: 'wood', tint: [0.92, 0.82, 0.70, 1] });
    addBoxSolid(w, { x: 1.5, y: 3.5, z: -54.5, w: 9.8, h: 2.6, d: 7.4, tex: 'wood', tint: [0.92, 0.82, 0.70, 1] });
    w.woodBarriers.push({ id: 'barrier1', x: 1.5, y: 6.2, z: -51.5, w: 5.2, h: 2.8, d: 0.85, broken: false });
    w.kickGongs.push({ id: 'gong1', x: 1.5, y: 6.1, z: -56.4, hit: false, anim: 0 });
    w.stars.push({ id: 'star3', x: 1.5, y: 6.6, z: -54.2, collected: false, bob: 2.0 });
    w.cues.push({
      bear: 'ink', x: 1.5, y: 8.4, z: -50.4,
      doneFn: function () { return w.woodBarriers[0].broken && w.kickGongs[0].hit; }
    });
    addSakura(engine, w, -6.8, 2.2, -49.0, 1.25, 0.7, 1);
    addSakura(engine, w, 9.8, 2.2, -49.5, 1.25, 2.4, 0);
    addLantern(engine, w, -2.0, 4.8, -51.6, true);
    addLantern(engine, w, 5.0, 4.8, -51.6, false);

    // Launch terrace for Dot's Sky Gap (curving West to x = -6.5!)
    addBoxSolid(w, { x: -1.5, y: 2.1, z: -61.8, w: 5.6, h: 0.5, d: 3.4, tex: 'stone', tint: [0.90, 0.87, 0.80, 1] });
    w.cues.push({
      bear: 'dot', x: -2.2, y: 4.8, z: -62.5,
      doneFn: function () { return w.checkpoints[1] && w.checkpoints[1].active; }
    });
    // Moving Sky Raft to East Blossom Islet -> Star #4
    w.movers.push({
      id: 'raft1',
      x: 5.5, y: 2.3, z: -69.5, w: 3.4, h: 0.5, d: 3.4,
      ax: 3.0, ay: 2.3, az: -69.5,
      bx: 12.2, by: 2.9, bz: -69.5,
      speed: 0.55, phase: 0, dx: 0, dy: 0, dz: 0,
      tex: 'wood', tint: [0.98, 0.88, 0.76, 1]
    });
    addIsland(engine, w, 17.5, 3.0, -69.5, 4.6, 4.6, 5.8, gWarm, rWarm, 5);
    addSakura(engine, w, 19.6, 3.0, -71.5, 1.1, 1.1, 0);
    addLantern(engine, w, 15.6, 3.0, -67.5, false);
    w.stars.push({ id: 'star4', x: 17.5, y: 4.7, z: -69.5, collected: false, bob: 2.9 });

    // --- ISLAND 4: Mochi's Low-Arch Wind Shrine (-6.5, 2.0, -86.5) ---
    addIsland(engine, w, -6.5, 2.0, -86.5, 9.6, 10.6, 9.2, gLush, rWarm, 6);
    addBoxSolid(w, { x: -6.5, y: 2.04, z: -86.5, w: 5.0, h: 0.14, d: 15.0, tex: 'stone', tint: [0.90, 0.88, 0.82, 1] });
    w.checkpoints.push({ id: 'cp2', x: -10.8, y: 2.0, z: -79.2, active: false });

    var archMat = M.m4TRS(M.mat4(), -6.5, 2.0, -88.0, 0, 0, 0, 1, 1, 1);
    w.visuals.push({ gpu: a.arch, mat: archMat, tex: 'stone', plush: 0.08, spec: 0.1 });
    addBoxSolid(w, { x: -6.5, y: 3.98, z: -88.0, w: 6.2, h: 1.72, d: 3.0, invisible: true, camSolid: true });
    addBoxSolid(w, { x: -8.98, y: 3.4, z: -88.0, w: 1.0, h: 2.8, d: 3.0, invisible: true });
    addBoxSolid(w, { x: -4.02, y: 3.4, z: -88.0, w: 1.0, h: 2.8, d: 3.0, invisible: true });
    addBoxSolid(w, { x: -12.5, y: 3.2, z: -88.0, w: 6.0, h: 2.4, d: 1.1, tex: 'stone', tint: [0.82, 0.79, 0.74, 1] });
    addBoxSolid(w, { x: -0.5, y: 3.2, z: -88.0, w: 6.0, h: 2.4, d: 1.1, tex: 'stone', tint: [0.82, 0.79, 0.74, 1] });
    w.windZones.push({ x: -6.5, y: 3.5, z: -90.5, w: 12, h: 4.5, d: 6.8, fx: 2.6, fz: 0 });
    w.stars.push({ id: 'star5', x: -6.5, y: 3.45, z: -92.6, collected: false, bob: 3.8 });
    w.cues.push({
      bear: 'mochi', x: -6.5, y: 5.4, z: -85.2,
      doneFn: function () { return w.stars[4].collected; }
    });
    addSakura(engine, w, -14.2, 2.0, -82.0, 1.2, 0.3, 0);
    addSakura(engine, w, 1.2, 2.0, -82.5, 1.15, 2.0, 1);
    addLantern(engine, w, -10.4, 2.0, -85.4, true);
    addLantern(engine, w, -2.6, 2.0, -85.4, false);

    // --- FINAL ASCENT: Bounce Clouds + Moving Sky Raft curving up to Summit ---
    w.bouncers.push({ id: 'bounce2', x: -5.2, y: 2.5, z: -100.5, r: 1.55, power: 16.0, anim: 0 });
    w.movers.push({
      id: 'raft2',
      x: -2.2, y: 4.4, z: -107.8, w: 3.8, h: 0.55, d: 3.8,
      ax: -5.2, ay: 4.2, az: -107.8,
      bx: 1.2, by: 5.0, bz: -107.8,
      speed: 0.65, phase: 1.57, dx: 0, dy: 0, dz: 0,
      tex: 'wood', tint: [0.98, 0.88, 0.76, 1]
    });
    w.bouncers.push({ id: 'bounce3', x: 0, y: 4.8, z: -113.5, r: 1.55, power: 15.0, anim: 0 });

    // --- ISLAND 5: Cloud-Top Golden Summit & Goal Portal (0, 6.0, -125.0) ---
    addIsland(engine, w, 0, 6.0, -125.0, 10.6, 10.6, 10.0, gWarm, rWarm, 7);
    addBoxSolid(w, { x: 0, y: 6.08, z: -125.0, w: 6.4, h: 0.22, d: 6.4, tex: 'stone', tint: [0.94, 0.90, 0.80, 1] });
    w.goal = { x: 0, y: 6.2, z: -126.0, r: 2.2 };
    w.lanternLights.push([0, 8.6, -126.0]);

    addSakura(engine, w, -7.8, 6.0, -120.5, 1.35, 0.2, 0);
    addSakura(engine, w, 7.8, 6.0, -120.5, 1.35, 2.5, 1);
    addSakura(engine, w, -7.2, 6.0, -131.0, 1.45, 1.3, 1);
    addSakura(engine, w, 7.2, 6.0, -131.0, 1.45, 3.4, 0);
    addSakura(engine, w, 0, 6.0, -134.0, 1.55, 0.8, 0);
    addLantern(engine, w, -4.4, 6.0, -121.5, true);
    addLantern(engine, w, 4.4, 6.0, -121.5, false);
    addFlower(engine, w, -5.2, 6.0, -125.5, 1, 1.3);
    addFlower(engine, w, 5.2, 6.0, -125.5, 0, 1.3);

    // Distant Floating Sky Islands (Vista)
    var bgIslands = [
      [-28, 3.5, -8, 6.5, 5.8, 7.5], [29, 5.0, -16, 7.2, 6.2, 8.2],
      [-32, 2.0, -36, 8.0, 7.0, 9.0], [36, 4.8, -46, 6.8, 6.0, 8.0],
      [-32, 6.8, -66, 6.2, 5.6, 7.2], [38, 3.2, -78, 8.4, 7.2, 9.5],
      [-36, 5.2, -98, 7.5, 6.5, 8.6], [30, 8.2, -112, 6.6, 6.0, 7.8],
      [-24, 9.0, -136, 7.2, 6.5, 8.5], [25, 10.2, -142, 7.8, 6.8, 8.8],
      [0, 12.5, -162, 10.5, 8.5, 11.0]
    ];
    for (var bi = 0; bi < bgIslands.length; bi++) {
      var b = bgIslands[bi];
      var bg = Mesh.island(b[3], b[4], b[5], gWarm, rWarm, 20 + bi);
      var bm = M.m4TRS(M.mat4(), b[0], b[1], b[2], 0, bi * 0.7, 0, 1, 1, 1);
      w.visuals.push({ gpu: engine.uploadMesh(bg.top), mat: bm, tex: 'grass', castShadow: false });
      w.visuals.push({ gpu: engine.uploadMesh(bg.rock), mat: bm, tex: 'rock', castShadow: false });
      addSakura(engine, w, b[0] - 1.2, b[1], b[2] + 0.5, 1.15, bi, bi);
    }

    for (var ci = 0; ci < 28; ci++) {
      w.clouds.push({
        x: ((ci * 37) % 115) - 57,
        y: -7.5 - (ci % 5) * 2.2,
        z: 18 - ci * 5.8,
        sc: 2.6 + (ci % 4) * 1.1,
        speed: 0.35 + (ci % 3) * 0.22,
        variant: ci % 2
      });
    }

    return w;
  }

  /* ----------------------- World Update & Renderer ------------------------ */
  function updateWorld(w, dt, time) {
    for (var i = 0; i < w.movers.length; i++) {
      var mv = w.movers[i];
      var prevX = mv.x, prevY = mv.y, prevZ = mv.z;
      var s = 0.5 - 0.5 * Math.cos(time * mv.speed * 2 + mv.phase);
      mv.x = M.lerp(mv.ax, mv.bx, s);
      mv.y = M.lerp(mv.ay, mv.by, s);
      mv.z = M.lerp(mv.az, mv.bz, s);
      // Optional rocking/tilting motion for World 2 stormy wooden rafts!
      if (mv.tiltAmp) {
        mv.tiltZ = Math.sin(time * (mv.tiltSpeed || 2.1) + mv.phase) * mv.tiltAmp;
        mv.tiltX = Math.cos(time * (mv.tiltSpeed || 1.7) * 0.8 + mv.phase) * mv.tiltAmp * 0.5;
        mv.y += Math.sin(time * 2.4 + mv.phase) * 0.22;
      }
      mv.dx = mv.x - prevX;
      mv.dy = mv.y - prevY;
      mv.dz = mv.z - prevZ;
    }

    for (var g = 0; g < w.gates.length; g++) {
      var gt = w.gates[g];
      var targetY = gt.open ? gt.openY : gt.closedY;
      gt.curY = M.damp(gt.curY, targetY, 6, dt);
      gt.y = gt.curY;
    }

    for (var b = 0; b < w.bouncers.length; b++) {
      if (w.bouncers[b].anim > 0) w.bouncers[b].anim = Math.max(0, w.bouncers[b].anim - dt * 4);
    }
    for (var k = 0; k < w.kickGongs.length; k++) {
      if (w.kickGongs[k].anim > 0) w.kickGongs[k].anim = Math.max(0, w.kickGongs[k].anim - dt * 3);
    }

    for (var c = 0; c < w.clouds.length; c++) {
      var cl = w.clouds[c];
      cl.x += cl.speed * dt;
      if (cl.x > 66) cl.x = -66;
    }

    for (var bi = w.bubbles.length - 1; bi >= 0; bi--) {
      var bub = w.bubbles[bi];
      bub.age += dt;
      if (bub.age >= bub.maxAge) {
        w.bubbles.splice(bi, 1);
        continue;
      }
      var grow = M.smoothstep(0, 0.25, bub.age);
      bub.curR = bub.r * (0.2 + 0.8 * grow);
      bub.x += bub.vx * dt;
      bub.z += bub.vz * dt;
      bub.vx *= Math.pow(0.92, dt * 60);
      bub.vz *= Math.pow(0.92, dt * 60);
      bub.y = bub.baseY + Math.sin(time * 2.4 + bub.phase) * 0.24;
      if (bub.bounceAnim > 0) bub.bounceAnim = Math.max(0, bub.bounceAnim - dt * 5);
    }

    if (w.customUpdate) w.customUpdate(w, dt, time);
  }

  // Anything standing between the camera and the bear turns glassy. Returns the eased opacity.
  function seeThrough(engine, o, x, y, z, w, h, d) {
    var c = engine.camera.pos, t = engine.camera.target, lo = 0, hi = 1.02, hit = true, pad = 0.35;
    var P = [t[0], t[1], t[2]], D = [c[0] - t[0], c[1] - t[1], c[2] - t[2]], C = [x, y, z], H = [w / 2 + pad, h / 2 + 0.1, d / 2 + pad];
    for (var i = 0; i < 3 && hit; i++) {
      if (Math.abs(D[i]) < 1e-5) { hit = Math.abs(P[i] - C[i]) < H[i]; continue; }
      var a = (C[i] - H[i] - P[i]) / D[i], b = (C[i] + H[i] - P[i]) / D[i];
      lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b));
      if (lo > hi) hit = false;
    }
    o.see = M.lerp(o.see === undefined ? 1 : o.see, hit ? 0.2 : 1, 0.16);
    return o.see > 0.97 ? 1 : o.see;
  }
  // Pickups and cue icons shrink away right in front of the lens instead of covering the bear
  function nearScale(engine, x, y, z) {
    var c = engine.camera.pos;
    return M.smoothstep(2.4, 6.0, Math.hypot(x - c[0], y - c[1], z - c[2]));
  }
  function withAlpha(t, a) { return a === 1 ? t : [t ? t[0] : 1, t ? t[1] : 1, t ? t[2] : 1, (t && t[3] !== undefined ? t[3] : 1) * a]; }

  function renderWorld(engine, w, time, playerPos) {
    var a = ensureAssets(engine);
    var px = playerPos ? playerPos[0] : 0, pz = playerPos ? playerPos[2] : 0;

    for (var li = 0; li < w.lanternLights.length; li++) {
      var lp = w.lanternLights[li];
      var d2 = (lp[0] - px) * (lp[0] - px) + (lp[2] - pz) * (lp[2] - pz);
      if (d2 < 950) {
        if (w.id === 3 || w.id === 4) engine.addPointLight(lp[0], lp[1], lp[2], 1.25, 0.55, 0.18, 15);
        else if (w.id === 2) engine.addPointLight(lp[0], lp[1], lp[2], 1.0, 0.82, 0.45, 14);
        else engine.addPointLight(lp[0], lp[1], lp[2], 1.0, 0.78, 0.38, 12);
      }
    }

    // Vast animated Sea Plane below (Clouds / Stormy Ocean / Glowing Magma)
    var seaM = M.m4TRS(M.mat4(), px * 0.2, w.seaY || -22, pz * 0.4 - 45, 0, 0, 0, 1, 1, 1);
    if (w.seaStyle === 'ocean') {
      engine.draw(a.seaPlane, seaM, {
        tex: 'water', tint: [0.85, 0.94, 1.0, 0.96],
        uvScale: [16, 16], uvOffset: [time * 0.045, Math.sin(time * 0.6) * 0.04 + time * 0.02],
        spec: 0.65, shininess: 42, plush: 0.05, castShadow: false
      });
    } else if (w.seaStyle === 'lava') {
      var glowP = 0.25 + 0.12 * Math.sin(time * 2.6);
      engine.draw(a.seaPlane, seaM, {
        tex: 'lava', tint: [1, 1, 1, 1],
        emissive: [glowP * 0.30, glowP * 0.08, 0],
        uvScale: [22, 22], uvOffset: [time * 0.022, time * 0.015],
        unlit: true, castShadow: false
      });
    } else {
      engine.draw(a.seaPlane, seaM, {
        tex: 'clouds', tint: w.id === 5 ? [0.56, 0.50, 0.92, 0.92] : [1, 1, 1, 0.92],
        uvScale: [9, 9], uvOffset: [time * 0.012, time * 0.008],
        unlit: true, transparent: true, noDepthWrite: true, castShadow: false
      });
    }

    // Static sculpted visuals
    for (var v = 0; v < w.visuals.length; v++) {
      var vis = w.visuals[v];
      if (vis.trunk) vis.tint = withAlpha([1, 1, 1, 1], seeThrough(engine, vis, vis.trunk[0], vis.trunk[1], vis.trunk[2], vis.trunk[3], vis.trunk[4], vis.trunk[3]));
      if (vis.seeBox) {
        // Low arch the camera can end up inside (bonus shrine): dissolve it instead of filling the screen
        var bx = vis.seeBox, cp = engine.camera.pos, inside = true;
        for (var bi = 0; bi < 3; bi++) if (Math.abs(cp[bi] - bx[bi]) > bx[bi + 3] / 2 + 0.45) inside = false;
        var sa = seeThrough(engine, vis, bx[0], bx[1], bx[2], bx[3], bx[4], bx[5]);
        if (inside) { sa = 0; vis.see = 0; }
        else if (sa < 1) sa = Math.min(sa, 0.08);
        if (sa < 0.03) continue;
        vis.tint = withAlpha(vis.baseTint, sa);
        vis.transparent = sa < 1;
      }
      engine.draw(vis.gpu, vis.mat, vis);
    }

    // Tree canopies (automatically skipped/faded if occluding the camera view of the bear!)
    for (var cn = 0; cn < w.canopies.length; cn++) {
      var can = w.canopies[cn];
      can.fade = M.lerp(can.fade === undefined ? 1 : can.fade, can.occluding ? 0.04 : 1, 0.2);
      if (can.fade > 0.97) engine.draw(can.gpu, can.mat, { tex: can.tex, plush: can.plush, spec: can.spec, castShadow: true });
      else engine.draw(can.gpu, can.mat, { tex: can.tex, plush: can.plush, spec: 0, tint: [1, 1, 1, can.fade], transparent: true, castShadow: true });
    }

    // Visible solid boxes (bridges, stone paths, crystal bridges, obsidian walls)
    for (var s = 0; s < w.solids.length; s++) {
      var sb = w.solids[s];
      if (sb.invisible) continue;
      var sm = M.m4TRS(M.mat4(), sb.x, sb.y, sb.z, 0, sb.rotY || 0, 0, sb.w, sb.h, sb.d);
      engine.draw(a.box, sm, {
        tex: sb.tex, tint: withAlpha(sb.tint, seeThrough(engine, sb, sb.x, sb.y, sb.z, sb.w, sb.h, sb.d)), emissive: sb.emissive || [0, 0, 0],
        uvScale: sb.uvScale || [1, 1], plush: 0.1, spec: sb.tex === 'crystal' ? 0.85 : 0.1
      });
    }

    // Surface Lava Pools / Magma Hazards (World 3)
    for (var hz = 0; hz < w.hazards.length; hz++) {
      var h = w.hazards[hz];
      var hm = M.m4TRS(M.mat4(), h.x, h.y, h.z, 0, 0, 0, h.w, h.h, h.d);
      engine.draw(a.box, hm, {
        tex: 'lava', tint: [1, 1, 1, 1], emissive: [0.16 + 0.08 * Math.sin(time * 3), 0.05, 0],
        uvScale: [h.w * 0.25, h.d * 0.25], uvOffset: [time * 0.08, time * 0.05],
        unlit: true, castShadow: false
      });
    }

    // Thermal Geysers (World 3 glowing updraft columns)
    for (var gy = 0; gy < w.geysers.length; gy++) {
      var gys = w.geysers[gy];
      var pulse = 0.85 + 0.15 * Math.sin(time * 6 + gys.phase);
      var baseM = M.m4TRS(M.mat4(), gys.x, gys.y + 0.15, gys.z, 0, 0, 0, gys.r * 2.2, 0.35, gys.r * 2.2);
      engine.draw(a.cyl, baseM, { tex: 'obsidian', tint: [0.42, 0.32, 0.38, 1], emissive: [0.4, 0.14, 0.02] });
      var colM = M.m4TRS(M.mat4(), gys.x, gys.y + gys.h * 0.5, gys.z, 0, time * 2.5, 0, gys.r * 1.45 * pulse, gys.h, gys.r * 1.45 * pulse);
      engine.draw(a.cyl, colM, {
        tex: 'beam', tint: [1.0, 0.42, 0.10, 0.50], unlit: true, transparent: true, noDepthWrite: true, castShadow: false
      });
      engine.draw(a.cyl, M.m4Scale(M.mat4(), colM, 0.55, 1, 0.55), {
        tex: 'beam', tint: [1.0, 0.76, 0.34, 0.75], unlit: true, transparent: true, noDepthWrite: true, castShadow: false
      });
      if (Math.random() < 0.35 * engine.particles.density) {
        engine.particles.spawn({ x: gys.x + (Math.random() - 0.5) * gys.r * 1.4, y: gys.y + 0.4, z: gys.z + (Math.random() - 0.5) * gys.r * 1.4,
          vy: 9, g: 0, drag: 1, shape: 3, r: 1, gr: 0.72, b: 0.25, size: 0.34, life: gys.h / 9 });
      }
      var ringG = M.m4TRS(M.mat4(), gys.x, gys.y + ((time * 4.5 + gys.phase) % gys.h), gys.z, 0, 0, 0, gys.r * 0.9, 0.5, gys.r * 0.9);
      engine.draw(a.torus, ringG, {
        tex: 'white', tint: [1.0, 0.72, 0.26, 0.9],
        unlit: true, transparent: true, noDepthWrite: true, castShadow: false
      });
    }

    // Moving Platforms & World 2 Rocking Rafts
    for (var m = 0; m < w.movers.length; m++) {
      var mv = w.movers[m];
      var mm = M.m4TRS(M.mat4(), mv.x, mv.y, mv.z, mv.tiltX || 0, 0, mv.tiltZ || 0, mv.w, mv.h, mv.d);
      engine.draw(a.box, mm, { tex: mv.tex, tint: mv.tint, plush: 0.12, spec: 0.14 });
      if (w.id === 1) {
        var cm = M.m4TRS(M.mat4(), mv.x, mv.y - 0.55, mv.z, 0, 0, 0, 1.25, 0.55, 1.25);
        engine.draw(a.cloud, cm, { tex: 'white', tint: [1, 1, 1, 1], plush: 0.45, castShadow: false });
      }
    }

    // Bounce Clouds / Storm Buoys / Magma Springs
    for (var b = 0; b < w.bouncers.length; b++) {
      var bc = w.bouncers[b];
      var sq = 1 + Math.sin(bc.anim * Math.PI) * 0.35;
      var inv = 1 / Math.sqrt(sq);
      var bm = M.m4TRS(M.mat4(), bc.x, bc.y + Math.sin(time * 2.5 + b) * 0.08, bc.z, 0, 0, 0, bc.r * 0.82 * inv, bc.r * 0.55 * sq, bc.r * 0.82 * inv);
      if (bc.style) {            // Encore pads: glowing crystal ring or a big party star lying flat
        var pc = bc.style === 'star' ? [1.0, 0.82, 0.24] : [0.42, 0.94, 1.0], pr = bc.r * inv, py = bc.y + Math.sin(time * 2.5 + b) * 0.06;
        engine.draw(a.star, M.m4TRS(M.mat4(), bc.x, py + 0.12, bc.z, -Math.PI / 2, 0, time * 0.8, pr * 1.5, pr * 1.5, 1.1 * sq), {
          tex: bc.style === 'star' ? 'white' : 'crystal', tint: [pc[0], pc[1], pc[2], 1], emissive: [pc[0] * 0.36, pc[1] * 0.36, pc[2] * 0.36], spec: 0.9, shininess: 60 });
        engine.draw(a.torus, M.m4TRS(M.mat4(), bc.x, py + 0.05, bc.z, 0, -time, 0, pr, 0.7, pr), { tex: 'white', tint: [1, 1, 1, 1], emissive: [pc[0] * 0.7, pc[1] * 0.7, pc[2] * 0.7], castShadow: false });
        engine.draw(a.cyl, M.m4TRS(M.mat4(), bc.x, py + 1.5, bc.z, 0, 0, 0, pr * 1.5, 3, pr * 1.5), { tex: 'beam', tint: [pc[0], pc[1], pc[2], 0.34], unlit: true, transparent: true, noDepthWrite: true, castShadow: false });
        continue;
      }
      var bTint = w.id === 2 ? [0.78, 0.90, 1.0, 1] : w.id === 3 ? [1.0, 0.76, 0.45, 1] : [1.0, 0.96, 0.82, 1];
      engine.draw(a.cloud, bm, { tex: 'white', tint: bTint, emissive: [0.16, 0.12, 0.04], plush: 0.65 });
      var ringM = M.m4TRS(M.mat4(), bc.x, bc.y + 0.32, bc.z, 0, time * 1.2, 0, bc.r * 0.62, 0.5, bc.r * 0.62);
      engine.draw(a.torus, ringM, { tex: 'white', tint: [1.0, 0.80, 0.22, 1], emissive: [0.35, 0.22, 0.02], castShadow: false });
    }

    // Pushable Blocks
    for (var pb = 0; pb < w.pushBlocks.length; pb++) {
      var blk = w.pushBlocks[pb];
      var pbm = M.m4TRS(M.mat4(), blk.x, blk.y, blk.z, 0, 0, 0, blk.w, blk.h, blk.d);
      engine.draw(a.box, pbm, {
        tex: w.id === 3 ? 'obsidian' : 'stone',
        tint: blk.onPlate ? [1.0, 0.94, 0.68, 1] : [0.88, 0.84, 0.78, 1],
        emissive: blk.onPlate ? [0.22, 0.16, 0.02] : (w.id === 3 ? [0.18, 0.08, 0.02] : [0, 0, 0])
      });
      engine.drawBlobShadow(blk.x, blk.y - blk.h * 0.5 + 0.10, blk.z, 1.65, 0.65);
    }

    // Pressure Plates
    for (var pl = 0; pl < w.plates.length; pl++) {
      var pt = w.plates[pl];
      var pm = M.m4TRS(M.mat4(), pt.x, pt.y - (pt.pressed ? 0.06 : 0), pt.z, 0, 0, 0, pt.r * 2, 0.16, pt.r * 2);
      engine.draw(a.cyl, pm, {
        tex: 'stone',
        tint: pt.pressed ? [0.42, 0.96, 0.54, 1] : [0.98, 0.72, 0.24, 1],
        emissive: pt.pressed ? [0.16, 0.48, 0.20] : [0.28, 0.16, 0.02]
      });
    }

    // Gates
    for (var g = 0; g < w.gates.length; g++) {
      var gt = w.gates[g];
      var gm = M.m4TRS(M.mat4(), gt.x, gt.y, gt.z, 0, 0, 0, gt.w, gt.h, gt.d);
      engine.draw(a.box, gm, {
        tex: w.id === 3 ? 'obsidian' : 'wood',
        tint: withAlpha(w.id === 2 ? [0.46, 0.52, 0.62, 1] : w.id === 3 ? [0.58, 0.34, 0.34, 1] : w.id === 5 ? [0.96, 0.44, 0.34, 1] : [0.76, 0.42, 0.30, 1],
          seeThrough(engine, gt, gt.x, gt.y, gt.z, gt.w, gt.h, gt.d))
      });
    }

    // Cracked Slabs
    for (var cs = 0; cs < w.crackedSlabs.length; cs++) {
      var sl = w.crackedSlabs[cs];
      if (sl.broken) continue;
      var slm = M.m4TRS(M.mat4(), sl.x, sl.y, sl.z, 0, 0, 0, sl.w, sl.h, sl.d);
      engine.draw(a.box, slm, { tex: 'crackedStone', tint: [1, 1, 1, 1], emissive: [0.10, 0.07, 0.01] });
    }

    // Wooden Barriers
    for (var wb = 0; wb < w.woodBarriers.length; wb++) {
      var bar = w.woodBarriers[wb];
      if (bar.broken) continue;
      var barm = M.m4TRS(M.mat4(), bar.x, bar.y, bar.z, 0, 0, 0, bar.w, bar.h, bar.d);
      var barA = seeThrough(engine, bar, bar.x, bar.y, bar.z, bar.w, bar.h, bar.d);
      if (w.id === 5) {
        // Bonus Shrine: while the bear is still below Ink's ledge, the barrier turns glassy so the skyline stays open
        var below = playerPos ? M.smoothstep(5.6, 4.2, playerPos[1]) * M.smoothstep(-80, -76.5, playerPos[2]) : 0;
        bar.vista = M.lerp(bar.vista === undefined ? 1 : bar.vista, 1 - 0.62 * below, 0.08);
        barA *= bar.vista;
      }
      engine.draw(a.box, barm, { tex: 'wood', tint: withAlpha([0.88, 0.62, 0.38, 1], barA), transparent: barA < 0.97, uvScale: [2, 1.5] });
    }

    // Kick Gongs
    for (var kg = 0; kg < w.kickGongs.length; kg++) {
      var gn = w.kickGongs[kg];
      var wob = Math.sin(gn.anim * 22) * 0.25 * gn.anim;
      var postL = M.m4TRS(M.mat4(), gn.x - 1.1, gn.y, gn.z, 0, 0, 0, 0.24, 2.2, 0.24);
      var postR = M.m4TRS(M.mat4(), gn.x + 1.1, gn.y, gn.z, 0, 0, 0, 0.24, 2.2, 0.24);
      var beam = M.m4TRS(M.mat4(), gn.x, gn.y + 1.1, gn.z, 0, 0, 0, 2.7, 0.26, 0.32);
      engine.draw(a.box, postL, { tex: 'wood', tint: [0.78, 0.22, 0.20, 1] });
      engine.draw(a.box, postR, { tex: 'wood', tint: [0.78, 0.22, 0.20, 1] });
      engine.draw(a.box, beam, { tex: 'wood', tint: [0.78, 0.22, 0.20, 1] });
      var disc = M.m4TRS(M.mat4(), gn.x, gn.y + 0.1, gn.z, Math.PI * 0.5 + wob, 0, 0, 1.35, 0.16, 1.35);
      engine.draw(a.cyl, disc, {
        tex: 'white',
        tint: gn.hit ? [0.50, 0.98, 0.54, 1] : [1.0, 0.80, 0.22, 1],
        spec: 0.85, shininess: 48,
        emissive: gn.hit ? [0.22, 0.55, 0.22] : [0.25, 0.16, 0.02]
      });
    }

    // Crystal Crates
    for (var cc = 0; cc < w.crystalCrates.length; cc++) {
      var cr = w.crystalCrates[cc];
      if (cr.broken) continue;
      var crm = M.m4TRS(M.mat4(), cr.x, cr.y, cr.z, 0, 0, 0, cr.w, cr.h, cr.d);
      engine.draw(a.box, crm, {
        tex: 'crystal', tint: [0.88, 0.96, 1.0, 0.95],
        spec: 0.9, shininess: 64, emissive: [0.12, 0.28, 0.38]
      });
      var topCry = M.m4TRS(M.mat4(), cr.x, cr.y + cr.h * 0.45, cr.z, 0, cc, 0, 0.65, 0.65, 0.65);
      engine.draw(a.crystal, topCry, { tex: 'white', spec: 0.9, shininess: 70, emissive: [0.16, 0.36, 0.46] });
    }

    // Golden Stars
    for (var st = 0; st < w.stars.length; st++) {
      var star = w.stars[st];
      if (star.collected) continue;
      var sk = nearScale(engine, star.x, star.y, star.z) * 0.92;
      if (sk < 0.05) continue;
      var sy = star.y + Math.sin(time * 3.0 + star.bob) * 0.22;
      var stm = M.m4TRS(M.mat4(), star.x, sy, star.z, 0, time * 2.1 + star.bob, 0, sk, sk, sk);
      engine.draw(a.star, stm, {
        tex: 'white', tint: [1.0, 0.93, 0.34, 1],
        spec: 0.95, shininess: 72, emissive: [0.36, 0.30, 0.06]
      });
      engine.drawBlobShadow(star.x, star.y - 1.35, star.z, 0.55, 0.35);
    }

    // Checkpoints
    for (var cp = 0; cp < w.checkpoints.length; cp++) {
      var ckp = w.checkpoints[cp];
      var cm2 = M.m4TRS(M.mat4(), ckp.x, ckp.y, ckp.z, 0, 0, 0, 1.25, 1.25, 1.25);
      engine.draw(a.lantern.stone, cm2, { tex: 'stone', tint: [0.88, 0.86, 0.82, 1] });
      engine.draw(a.lantern.glow, cm2, {
        tex: 'white',
        tint: ckp.active ? [1.0, 0.94, 0.42, 1] : [0.58, 0.68, 0.82, 1],
        emissive: ckp.active ? [0.95, 0.75, 0.18] : [0.10, 0.12, 0.16]
      });
      if (ckp.active) {
        var cRing = M.m4TRS(M.mat4(), ckp.x, ckp.y + 2.7, ckp.z, 0, time * 2.4, 0, 0.65, 0.65, 0.65);
        engine.draw(a.torus, cRing, { tex: 'white', tint: [1.0, 0.86, 0.25, 1], emissive: [0.6, 0.45, 0.05] });
      }
    }

    // Goal Portal
    if (w.goal) {
      var glp = w.goal;
      var ring1 = M.m4TRS(M.mat4(), glp.x, glp.y + 2.3, glp.z, Math.PI * 0.5, time * 1.4, 0, 2.2, 2.2, 2.2);
      var ring2 = M.m4TRS(M.mat4(), glp.x, glp.y + 2.3, glp.z, Math.PI * 0.5, -time * 2.0, 0.4, 1.6, 1.6, 1.6);
      var core = M.m4TRS(M.mat4(), glp.x, glp.y + 2.3, glp.z, 0, time * 1.8, 0, 2.3, 2.3, 0.36);
      engine.draw(a.torus, ring1, { tex: 'white', tint: [1.0, 0.84, 0.20, 1], spec: 0.9, shininess: 64, emissive: [0.55, 0.36, 0.05] });
      engine.draw(a.torus, ring2, { tex: 'white', tint: [0.48, 0.94, 1.0, 1], spec: 0.9, shininess: 64, emissive: [0.22, 0.62, 0.85] });
      engine.draw(a.sphere, core, { tex: 'white', bubble: true, transparent: true, castShadow: false, tint: glp.locked && glp.locked() ? [0.45, 0.42, 0.6, 0.5] : [1, 1, 1, 1] });
    }

    // Dot's Floating Iridescent Soap Bubbles
    for (var bu = 0; bu < w.bubbles.length; bu++) {
      var bub = w.bubbles[bu];
      var bSq = 1 - Math.sin(bub.bounceAnim * Math.PI) * 0.26;
      var bm2 = M.m4TRS(M.mat4(), bub.x, bub.y, bub.z, 0, 0, 0, bub.curR * 2 / Math.sqrt(bSq), bub.curR * 2 * bSq, bub.curR * 2 / Math.sqrt(bSq));
      engine.draw(a.sphere, bm2, { tex: 'white', bubble: true, transparent: true, castShadow: false });
    }

    // Drifting 3D clouds
    for (var cl = 0; cl < w.clouds.length; cl++) {
      var cd = w.clouds[cl];
      var cm3 = M.m4TRS(M.mat4(), cd.x, cd.y, cd.z, 0, cl * 0.5, 0, cd.sc, cd.sc * 0.65, cd.sc);
      engine.draw(cd.variant ? a.cloud2 : a.cloud, cm3, {
        tex: 'white',
        tint: w.id === 2 ? [0.38, 0.44, 0.54, 1] : w.id === 3 ? [0.34, 0.20, 0.28, 1] : w.id === 5 ? [0.62, 0.56, 0.92, 1] : [0.98, 0.99, 1.0, 1],
        plush: 0.35, spec: 0.02, castShadow: false
      });
    }

    // Floating Icon-Only Bear Puzzle Cues
    for (var qi = 0; qi < w.cues.length; qi++) {
      var cue = w.cues[qi];
      if (cue.doneFn && cue.doneFn()) continue;
      var cy = cue.y + Math.sin(time * 2.8 + qi) * 0.16;
      var ck = nearScale(engine, cue.x, cy, cue.z);
      if (ck > 0.05) engine.drawBillboard(cue.x, cy, cue.z, 1.3 * ck, 'cue_' + cue.bear, 0.96);
    }

    if (w.customRender) w.customRender(engine, w, time, function (x, y, z) { return nearScale(engine, x, y, z); });
    SQ.Extras.render(engine, w, time, playerPos);
    SQ.Secrets.render(engine, w, time);
    SQ.Flair.renderAmbience(engine, w, time);
  }

  SQ.WorldHelpers = {
    ensureAssets: ensureAssets,
    createBaseWorld: createBaseWorld,
    addIsland: addIsland,
    addSakura: addSakura,
    addLantern: addLantern,
    addFlower: addFlower,
    addBoxSolid: addBoxSolid,
    addRopeBridge: addRopeBridge
  };

  SQ.WorldBuilders = { 1: buildWorld1 };

  SQ.Worlds = {
    build: function (engine, worldNum) {
      var fn = SQ.WorldBuilders[worldNum] || SQ.WorldBuilders[1];
      ensureAssets(engine);
      // Release the previous world's private meshes, then record this world's own uploads
      (engine._worldMeshes || []).forEach(function (m) { engine.freeMesh(m); });
      var own = engine._worldMeshes = [];
      var up = engine.uploadMesh;
      engine.uploadMesh = function (g) { var m = up.call(engine, g); own.push(m); return m; };
      var w;
      SQ.Extras.prepare(engine);
      try {
        w = fn(engine);
        SQ.Extras.populate(engine, w);
        SQ.Secrets.populate(engine, w);
        SQ.Flair.decorate(w);
      } finally { delete engine.uploadMesh; }
      return w;
    },
    update: updateWorld,
    render: renderWorld,
    nearScale: nearScale
  };
})();
