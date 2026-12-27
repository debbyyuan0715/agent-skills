/* ============================================================================
 * Five Bears Sky Quest 3D — js/worlds23.js
 * Full Commercial-Grade Builders for:
 *   - World 2: "Stormy Sea-Arch Bridges" (stormy ocean dusk, rain+lightning,
 *     rocking rafts, monumental sea arches, rope bridges, gale gusts, 5 stars)
 *   - World 3: "Starlight Lava Crater" (starry moonlit night, magma rivers,
 *     thermal geysers, crystal bridges, obsidian islands, lava hazards, 5 stars)
 *   - World 4: "Magma Oni King Crater Colosseum" (boss battle arena)
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});
  var M = SQ.Math;
  var Mesh = SQ.Mesh;
  var H = SQ.WorldHelpers;

  /* ==========================================================================
   * WORLD 2: STORMY SEA-ARCH BRIDGES
   * ======================================================================== */
  function buildWorld2(engine) {
    var a = H.ensureAssets(engine);
    var w = H.createBaseWorld(2, 'Stormy Sea-Arch Bridges');
    w.spawn = [0, 0, 5.5];
    w.checkpoint = [0, 0, 5.5];
    w.fallY = -10.5;
    w.weather = 'rain';
    w.seaStyle = 'ocean';
    w.seaY = -10.2;
    w.env = {
      skyZenith: [0.09, 0.16, 0.28],
      skyMid: [0.18, 0.28, 0.42],
      skyHorizon: [0.34, 0.44, 0.56],
      skyLower: [0.14, 0.24, 0.36],
      sunDir: M.v3Norm([-0.42, 0.72, 0.48]),
      sunColor: [0.74, 0.84, 0.98],
      skyAmbient: [0.28, 0.38, 0.54],
      groundAmbient: [0.24, 0.27, 0.34],
      rimColor: [0.62, 0.80, 1.10],
      heroFill: [0.50, 0.36, 0.20],
      grade: { gain: [0.98, 1.01, 1.08], lift: [0.012, 0.022, 0.046], sat: 1.06 },
      fogColor: [0.30, 0.40, 0.52],
      fogNear: 78,
      fogFar: 220,
      starAlpha: 0.16
    };

    var gCoast = [0.34, 0.60, 0.42];
    var rSlate = [0.36, 0.42, 0.50];
    var warmLantern = [1.0, 0.74, 0.24];

    // --- ISLAND 1: Storm Harbor Pier (0, 0, 0) + Bao Crystal Cargo Deck ---
    H.addIsland(engine, w, 0, 0, 0, 10.6, 10.0, 11.5, gCoast, rSlate, 21);
    H.addBoxSolid(w, { x: 0, y: 0.06, z: 1.0, w: 4.8, h: 0.16, d: 12.0, tex: 'wood', tint: [0.76, 0.66, 0.54, 1] });
    H.addLantern(engine, w, -7.8, 0, 1.0, true, warmLantern);
    H.addLantern(engine, w, 7.6, 0, 3.4, false, warmLantern);
    H.addLantern(engine, w, -4.4, 0, -7.2, false, warmLantern);
    H.addLantern(engine, w, 4.4, 0, -7.2, false, warmLantern);

    // East Cargo Pier: Bao Crystal Crates -> Star #1
    H.addBoxSolid(w, { x: 10.8, y: -0.05, z: -1.5, w: 6.2, h: 0.5, d: 4.6, tex: 'wood', tint: [0.76, 0.64, 0.52, 1] });
    w.crystalCrates.push({ id: 'w2_cr1', x: 9.8, y: 1.0, z: -1.5, w: 1.5, h: 1.8, d: 1.5, broken: false });
    w.crystalCrates.push({ id: 'w2_cr2', x: 9.8, y: 1.0, z: -3.0, w: 1.4, h: 1.6, d: 1.4, broken: false });
    w.crystalCrates.push({ id: 'w2_cr3', x: 9.8, y: 1.0, z: 0.0, w: 1.4, h: 1.6, d: 1.4, broken: false });
    w.stars.push({ id: 'w2_s1', x: 13.0, y: 1.75, z: -1.5, collected: false, bob: 0.2 });
    w.cues.push({
      bear: 'bao', x: 7.4, y: 2.6, z: -1.5,
      doneFn: function () { return w.crystalCrates.every(function (c) { return c.broken || c.extra; }); }
    });

    // Monumental Stone Sea Arch #1 framing the opening crossing!
    w.visuals.push({ gpu: a.seaArch, mat: M.m4TRS(M.mat4(), 0, -6.5, -14.5, 0, 0, 0, 1.35, 1.35, 1.2), tex: 'rock', castShadow: false });

    // Rope Suspension Bridge + Rocking Storm Rafts -> Island 2 (curving West)
    H.addRopeBridge(w, 0, 0, -9.5, -1.8, 0.2, -17.5, 3.6, 5);
    w.movers.push({
      id: 'w2_raft1',
      x: -3.6, y: 0.2, z: -21.8, w: 4.0, h: 0.55, d: 4.2,
      ax: -5.2, ay: 0.2, az: -21.2,
      bx: -1.8, by: 0.4, bz: -22.6,
      speed: 0.65, phase: 0, dx: 0, dy: 0, dz: 0,
      tiltAmp: 0.16, tiltSpeed: 2.2,
      tex: 'wood', tint: [0.80, 0.68, 0.54, 1]
    });
    w.movers.push({
      id: 'w2_raft2',
      x: -7.2, y: 0.6, z: -27.2, w: 4.0, h: 0.55, d: 4.2,
      ax: -8.6, ay: 0.6, az: -26.8,
      bx: -5.4, by: 0.9, bz: -28.0,
      speed: 0.72, phase: 2.1, dx: 0, dy: 0, dz: 0,
      tiltAmp: 0.18, tiltSpeed: 2.5,
      tex: 'wood', tint: [0.80, 0.68, 0.54, 1]
    });
    // Side Sea-Stack Spire with Bounce Buoy -> Star #2
    w.bouncers.push({ id: 'w2_b1', x: 3.2, y: 0.4, z: -21.5, r: 1.4, power: 15.8, anim: 0 });
    H.addIsland(engine, w, 7.6, 4.2, -23.0, 3.8, 3.8, 15.0, gCoast, rSlate, 22);
    H.addLantern(engine, w, 9.2, 4.2, -24.5, false, warmLantern);
    w.stars.push({ id: 'w2_s2', x: 7.6, y: 5.9, z: -23.0, collected: false, bob: 1.3 });

    // --- ISLAND 2: Pop's Sea-Cliff Lighthouse Terrace (-8.5, 1.2, -37.5) ---
    H.addIsland(engine, w, -8.5, 1.2, -37.5, 10.6, 9.8, 13.0, gCoast, rSlate, 23);
    H.addBoxSolid(w, { x: -8.5, y: 1.25, z: -37.5, w: 9.4, h: 0.14, d: 6.4, tex: 'stone', tint: [0.70, 0.74, 0.80, 1] });
    w.pushBlocks.push({
      id: 'w2_blk1', x: -11.8, y: 2.2, z: -37.5, w: 2.0, h: 2.0, d: 2.0,
      vx: 0, vz: 0, onPlate: false, startPos: [-11.8, 2.2, -37.5],
      bounds: { minX: -12.2, maxX: -1.5, minZ: -42.0, maxZ: -36.6 }
    });
    w.plates.push({ id: 'w2_pl1', x: -5.8, y: 1.36, z: -37.5, r: 1.45, gateId: 'w2_gate1', pressed: false });
    w.gates.push({
      id: 'w2_gate1', x: -7.5, y: 3.0, z: -46.2, w: 5.4, h: 3.6, d: 0.9,
      closedY: 3.0, openY: -1.0, curY: 3.0, open: false
    });
    H.addBoxSolid(w, { x: -10.6, y: 3.0, z: -46.2, w: 1.1, h: 3.8, d: 1.2, tex: 'stone', tint: [0.64, 0.68, 0.76, 1], camSolid: true });
    H.addBoxSolid(w, { x: -4.4, y: 3.0, z: -46.2, w: 1.1, h: 3.8, d: 1.2, tex: 'stone', tint: [0.64, 0.68, 0.76, 1], camSolid: true });
    w.cues.push({
      bear: 'pop', x: -11.8, y: 4.7, z: -37.5,
      doneFn: function () { return w.plates[0].pressed; }
    });
    w.crackedSlabs.push({ id: 'w2_slab1', x: -14.2, y: 1.45, z: -40.2, w: 2.5, h: 0.5, d: 2.5, broken: false, revealBounce: true });
    w.checkpoints.push({ id: 'w2_cp1', x: -3.2, y: 1.2, z: -43.0, active: false });
    H.addLantern(engine, w, -2.5, 1.2, -34.5, true, warmLantern);

    // --- CROSSING 2: Gale-Swept Rope Bridge + Mochi Sea-Cave Low Arch (-7.5 -> -1.5) ---
    H.addRopeBridge(w, -7.5, 1.2, -47.2, -3.0, 1.8, -56.5, 3.8, 6);
    w.windZones.push({ x: -5.0, y: 3.0, z: -53.0, w: 14, h: 5.0, d: 14.0, fx: 4.8, fz: 0 });

    // --- ISLAND 3: Mochi Sea-Cave & Ink Watchtower Terrace (2.0, 2.0, -68.0) ---
    H.addIsland(engine, w, 2.0, 2.0, -68.0, 11.2, 11.2, 14.0, gCoast, rSlate, 24);
    H.addBoxSolid(w, { x: -2.0, y: 2.05, z: -63.0, w: 5.0, h: 0.14, d: 9.0, tex: 'stone', tint: [0.68, 0.72, 0.78, 1] });
    // Mochi Low Sea-Stone Archway -> Star #3
    w.visuals.push({ gpu: a.archStorm, mat: M.m4TRS(M.mat4(), -2.0, 2.0, -64.5, 0, 0, 0, 1, 1, 1), tex: 'stone' });
    H.addBoxSolid(w, { x: -2.0, y: 3.98, z: -64.5, w: 6.2, h: 1.72, d: 3.0, invisible: true, camSolid: true });
    H.addBoxSolid(w, { x: -4.48, y: 3.4, z: -64.5, w: 1.0, h: 2.8, d: 3.0, invisible: true });
    H.addBoxSolid(w, { x: 0.48, y: 3.4, z: -64.5, w: 1.0, h: 2.8, d: 3.0, invisible: true });
    w.windZones.push({ x: -2.0, y: 3.5, z: -65.0, w: 10, h: 4.5, d: 8.0, fx: 3.8, fz: 0 });
    w.stars.push({ id: 'w2_s3', x: -2.0, y: 3.5, z: -68.8, collected: false, bob: 2.1 });
    w.cues.push({
      bear: 'mochi', x: -2.0, y: 5.5, z: -61.8,
      doneFn: function () { return w.stars[2].collected; }
    });

    // Ink Elevated Timber Watchtower Deck on East/North of Island 3 -> Star #4
    H.addBoxSolid(w, { x: 5.2, y: 3.4, z: -72.0, w: 8.6, h: 2.8, d: 6.8, tex: 'wood', tint: [0.76, 0.64, 0.52, 1] });
    w.woodBarriers.push({ id: 'w2_bar1', x: 5.2, y: 6.2, z: -69.2, w: 4.8, h: 2.8, d: 0.85, broken: false });
    w.kickGongs.push({ id: 'w2_gong1', x: 5.2, y: 6.1, z: -74.2, hit: false, anim: 0 });
    w.stars.push({ id: 'w2_s4', x: 5.2, y: 6.5, z: -72.0, collected: false, bob: 3.0 });
    w.cues.push({
      bear: 'ink', x: 5.2, y: 8.4, z: -68.0,
      doneFn: function () { return w.woodBarriers[0].broken && w.kickGongs[0].hit; }
    });
    w.checkpoints.push({ id: 'w2_cp2', x: 1.2, y: 2.0, z: -76.2, active: false });
    H.addLantern(engine, w, 1.5, 4.8, -69.5, true, warmLantern);

    // --- CROSSING 3: Grand Sea-Arch Chasm (Dot's Soap Bubbles + Side Ferry to Star #5) ---
    H.addBoxSolid(w, { x: 2.0, y: 2.0, z: -80.2, w: 5.2, h: 0.5, d: 3.4, tex: 'stone', tint: [0.68, 0.72, 0.78, 1] });
    w.cues.push({
      bear: 'dot', x: 2.0, y: 4.8, z: -81.0,
      doneFn: function () { return w.stars[4].collected; }
    });
    // Monumental Stone Sea Arch #2 soaring over the gap!
    w.visuals.push({ gpu: a.seaArch, mat: M.m4TRS(M.mat4(), 0, -5.0, -88.5, 0, 0.18, 0, 1.55, 1.6, 1.3), tex: 'rock', castShadow: false });

    // Side Moving Rocking Ferry -> West Sea-Stack Shrine (Star #5)
    w.movers.push({
      id: 'w2_raft3',
      x: -6.5, y: 2.4, z: -88.5, w: 3.8, h: 0.55, d: 3.8,
      ax: -3.5, ay: 2.3, az: -88.5,
      bx: -12.5, by: 3.0, bz: -88.5,
      speed: 0.58, phase: 0.5, dx: 0, dy: 0, dz: 0,
      tiltAmp: 0.14, tiltSpeed: 2.0,
      tex: 'wood', tint: [0.80, 0.68, 0.54, 1]
    });
    H.addIsland(engine, w, -18.0, 3.2, -88.5, 4.8, 4.8, 15.0, gCoast, rSlate, 25);
    H.addLantern(engine, w, -19.8, 3.2, -90.0, true, warmLantern);
    w.stars.push({ id: 'w2_s5', x: -18.0, y: 5.0, z: -88.5, collected: false, bob: 3.9 });

    // --- ISLAND 4: Storm Beacon Summit & Goal Portal (0, 3.6, -106.0) ---
    H.addIsland(engine, w, 0, 3.6, -106.0, 10.6, 10.4, 15.0, gCoast, rSlate, 26);
    H.addBoxSolid(w, { x: 0, y: 3.68, z: -106.0, w: 6.4, h: 0.22, d: 6.4, tex: 'stone', tint: [0.76, 0.80, 0.86, 1] });
    w.goal = { x: 0, y: 3.8, z: -107.0, r: 2.2 };
    w.lanternLights.push([0, 6.2, -107.0]);
    H.addLantern(engine, w, -4.6, 3.6, -102.5, true, warmLantern);
    H.addLantern(engine, w, 4.6, 3.6, -102.5, false, warmLantern);
    H.addLantern(engine, w, -4.6, 3.6, -110.0, false, warmLantern);
    H.addLantern(engine, w, 4.6, 3.6, -110.0, false, warmLantern);
    w.visuals.push({ gpu: a.seaArch, mat: M.m4TRS(M.mat4(), 0, -2.0, -116.0, 0, 0, 0, 1.4, 1.5, 1.2), tex: 'rock', castShadow: false });

    // Towering Coastal Sea Stacks framing the ocean horizon!
    var stacks = [
      [-24, -10.5, -10, 1.1], [26, -10.5, -18, 1.3], [-30, -10.5, -42, 1.4],
      [28, -10.5, -52, 1.2], [-28, -10.5, -76, 1.35], [30, -10.5, -86, 1.5],
      [-22, -10.5, -114, 1.3], [24, -10.5, -116, 1.25], [0, -10.5, -138, 1.7],
      [-18, -10.5, 16, 1.0], [22, -10.5, 14, 1.1]
    ];
    for (var si = 0; si < stacks.length; si++) {
      var st = stacks[si];
      w.visuals.push({
        gpu: (si % 2 === 0) ? a.seaStack1 : a.seaStack2,
        mat: M.m4TRS(M.mat4(), st[0], st[1], st[2], 0, si * 0.9, 0, st[3], st[3], st[3]),
        tex: 'rock', castShadow: false
      });
    }

    for (var ci = 0; ci < 16; ci++) {
      w.clouds.push({
        x: ((ci * 41) % 110) - 55, y: 15.0 + (ci % 3) * 3.0, z: 12 - ci * 8.5,
        sc: 3.4 + (ci % 3) * 1.1, speed: 0.75, variant: ci % 2
      });
    }

    return w;
  }

  /* ==========================================================================
   * WORLD 3: STARLIGHT LAVA CRATER
   * ======================================================================== */
  function buildWorld3(engine) {
    var a = H.ensureAssets(engine);
    var w = H.createBaseWorld(3, 'Starlight Lava Crater');
    w.spawn = [0, 0, 5.5];
    w.checkpoint = [0, 0, 5.5];
    w.fallY = -10.5;
    w.weather = 'embers';
    w.seaStyle = 'lava';
    w.seaY = -10.2;
    w.env = {
      skyZenith: [0.05, 0.08, 0.22],
      skyMid: [0.12, 0.14, 0.34],
      skyHorizon: [0.38, 0.20, 0.34],
      skyLower: [0.52, 0.16, 0.08],
      sunDir: M.v3Norm([0.24, 0.16, -0.95]), // Glowing full moon framed cleanly in starry night vista!
      sunColor: [0.96, 1.02, 1.24],
      skyAmbient: [0.46, 0.50, 0.78],
      groundAmbient: [0.98, 0.50, 0.34],
      rimColor: [1.15, 0.58, 0.34],
      heroFill: [0.66, 0.62, 0.62],
      grade: { gain: [1.06, 1.0, 1.06], lift: [0.030, 0.012, 0.036], sat: 1.10 },
      fogColor: [0.24, 0.16, 0.32],
      fogNear: 62,
      fogFar: 215,
      starAlpha: 1.0
    };

    var gObs = [0.70, 0.66, 0.86];
    var rBasalt = [0.44, 0.36, 0.50];
    var magmaGlow = [1.0, 0.52, 0.16];

    // --- ISLAND 1: Obsidian Rim Arrival (0, 0, 0) + Thermal Geyser #1 -> Star #1 ---
    H.addIsland(engine, w, 0, 0, 0, 10.6, 10.4, 11.0, gObs, rBasalt, 31, 'obsidian');
    // Glowing lava river channel cutting across left side (hazard!)
    w.hazards.push({ x: -5.8, y: 0.06, z: -2.0, w: 3.4, h: 0.2, d: 8.5 });
    // Glowing Crystal Bridge crossing the magma channel!
    H.addBoxSolid(w, { x: -5.8, y: 0.45, z: -2.0, w: 4.4, h: 0.32, d: 2.6, tex: 'crystal', tint: [0.78, 0.95, 1.0, 1], emissive: [0.14, 0.36, 0.48] });
    // Thermal Geyser #1 launching up to an elevated Starlight Spire -> Star #1!
    w.geysers.push({ x: -8.6, y: 0.0, z: -2.0, r: 1.5, h: 6.2, power: 18.2, phase: 0 });
    H.addIsland(engine, w, -12.5, 4.8, -4.5, 4.2, 4.2, 5.0, gObs, rBasalt, 32, 'obsidian');
    w.stars.push({ id: 'w3_s1', x: -12.5, y: 6.5, z: -4.5, collected: false, bob: 0.4 });
    H.addLantern(engine, w, -8.0, 0, 4.2, true, magmaGlow);
    H.addLantern(engine, w, 8.0, 0, 1.8, false, magmaGlow);

    // Glowing Crystal Bridge 1 -> 2 (curving East & climbing!)
    H.addBoxSolid(w, { x: 3.4, y: 0.8, z: -12.5, w: 3.4, h: 0.36, d: 7.4, tex: 'crystal', tint: [0.78, 0.96, 1.0, 1], emissive: [0.16, 0.38, 0.52] });
    w.geysers.push({ x: 5.8, y: 0.4, z: -17.2, r: 1.45, h: 5.5, power: 16.2, phase: 1.1 });

    // --- ISLAND 2: Ember Forge Terrace (9.5, 2.8, -26.5) ---
    H.addIsland(engine, w, 9.5, 2.8, -26.5, 10.8, 10.2, 13.5, gObs, rBasalt, 33, 'obsidian');
    // Bao Crystal Crates guarding East Magma Alcove -> Star #2
    H.addBoxSolid(w, { x: 18.8, y: 2.75, z: -26.5, w: 6.0, h: 0.42, d: 4.4, tex: 'crystal', tint: [0.80, 0.96, 1.0, 1], emissive: [0.12, 0.32, 0.44] });
    w.crystalCrates.push({ id: 'w3_cr1', x: 17.6, y: 3.8, z: -26.5, w: 1.5, h: 1.8, d: 1.5, broken: false });
    w.crystalCrates.push({ id: 'w3_cr2', x: 17.6, y: 3.8, z: -28.0, w: 1.4, h: 1.6, d: 1.4, broken: false });
    w.stars.push({ id: 'w3_s2', x: 20.6, y: 4.5, z: -26.5, collected: false, bob: 1.2 });
    w.cues.push({
      bear: 'bao', x: 15.2, y: 5.5, z: -26.5,
      doneFn: function () { return w.crystalCrates.every(function (c) { return c.broken || c.extra; }); }
    });

    // Pop Volcanic Rune Push-Block + Plate + Obsidian Gate
    w.pushBlocks.push({
      id: 'w3_blk1', x: 6.4, y: 3.8, z: -26.5, w: 2.0, h: 2.0, d: 2.0,
      vx: 0, vz: 0, onPlate: false, startPos: [6.4, 3.8, -26.5],
      bounds: { minX: 2.0, maxX: 16.0, minZ: -33.0, maxZ: -20.5 }
    });
    w.plates.push({ id: 'w3_pl1', x: 12.0, y: 2.94, z: -26.5, r: 1.45, gateId: 'w3_gate1', pressed: false });
    w.gates.push({
      id: 'w3_gate1', x: 8.5, y: 4.6, z: -35.6, w: 5.4, h: 3.6, d: 0.9,
      closedY: 4.6, openY: 0.6, curY: 4.6, open: false
    });
    H.addBoxSolid(w, { x: 5.4, y: 4.6, z: -35.6, w: 1.1, h: 3.8, d: 1.2, tex: 'obsidian', tint: [0.68, 0.56, 0.64, 1], camSolid: true });
    H.addBoxSolid(w, { x: 11.6, y: 4.6, z: -35.6, w: 1.1, h: 3.8, d: 1.2, tex: 'obsidian', tint: [0.68, 0.56, 0.64, 1], camSolid: true });
    w.cues.push({
      bear: 'pop', x: 6.4, y: 6.2, z: -26.5,
      doneFn: function () { return w.plates[0].pressed; }
    });
    w.checkpoints.push({ id: 'w3_cp1', x: 13.6, y: 2.8, z: -32.6, active: false });
    H.addLantern(engine, w, 4.0, 2.8, -22.5, true, magmaGlow);

    // --- CROSSING 2: Moving Obsidian Ferry + Thermal Geyser over Magma -> Star #3 ---
    w.movers.push({
      id: 'w3_ferry1',
      x: 4.5, y: 3.2, z: -43.0, w: 4.0, h: 0.55, d: 4.0,
      ax: 7.5, ay: 3.0, az: -40.5,
      bx: -1.5, by: 4.2, bz: -47.5,
      speed: 0.55, phase: 0, dx: 0, dy: 0, dz: 0,
      tex: 'obsidian', tint: [0.74, 0.64, 0.78, 1]
    });
    // Mid-magma crystal pillar holding Star #3!
    H.addBoxSolid(w, { x: 7.5, y: 2.6, z: -48.5, w: 3.2, h: 6.0, d: 3.2, tex: 'crystal', tint: [0.76, 0.94, 1.0, 1], emissive: [0.16, 0.36, 0.52] });
    w.stars.push({ id: 'w3_s3', x: 7.5, y: 7.2, z: -48.5, collected: false, bob: 2.2 });

    // --- ISLAND 3: Ink's Starlight Basalt Shrine (-5.5, 4.6, -58.0) ---
    H.addIsland(engine, w, -5.5, 4.6, -58.0, 10.6, 10.2, 15.0, gObs, rBasalt, 34, 'obsidian');
    // Surface magma hazards along left/right edges!
    w.hazards.push({ x: -11.5, y: 4.66, z: -58.0, w: 2.6, h: 0.18, d: 8.0 });
    H.addBoxSolid(w, { x: -5.5, y: 6.0, z: -61.0, w: 9.2, h: 2.8, d: 7.0, tex: 'obsidian', tint: [0.68, 0.62, 0.78, 1] });
    w.woodBarriers.push({ id: 'w3_bar1', x: -5.5, y: 8.8, z: -58.0, w: 5.0, h: 2.8, d: 0.85, broken: false });
    w.kickGongs.push({ id: 'w3_gong1', x: -5.5, y: 8.7, z: -63.0, hit: false, anim: 0 });
    w.cues.push({
      bear: 'ink', x: -5.5, y: 11.0, z: -57.0,
      doneFn: function () { return w.woodBarriers[0].broken && w.kickGongs[0].hit; }
    });
    H.addLantern(engine, w, -9.2, 7.4, -58.2, true, magmaGlow);
    H.addLantern(engine, w, -1.8, 7.4, -58.2, false, magmaGlow);

    // --- CROSSING 3: Wide Lava Cauldron Gap (Dot's Soap Bubbles + Side Geyser -> Star #4) ---
    H.addBoxSolid(w, { x: -3.5, y: 4.5, z: -68.5, w: 5.4, h: 0.5, d: 3.4, tex: 'obsidian', tint: [0.74, 0.68, 0.82, 1] });
    w.cues.push({
      bear: 'dot', x: -3.5, y: 7.3, z: -69.5,
      doneFn: function () { return w.checkpoints[1] && w.checkpoints[1].active; }
    });
    // Side crystal island with thermal geyser -> Star #4
    w.geysers.push({ x: -12.0, y: 3.4, z: -76.0, r: 1.5, h: 6.4, power: 18.0, phase: 2.0 });
    H.addIsland(engine, w, -17.0, 6.2, -77.0, 4.4, 4.4, 16.0, gObs, rBasalt, 35, 'obsidian');
    w.stars.push({ id: 'w3_s4', x: -17.0, y: 8.0, z: -77.0, collected: false, bob: 3.1 });

    // --- ISLAND 4: Mochi's Low Basalt Lava Tube (3.0, 5.2, -89.0) ---
    H.addIsland(engine, w, 3.0, 5.2, -89.0, 10.2, 10.8, 16.0, gObs, rBasalt, 36, 'obsidian');
    w.checkpoints.push({ id: 'w3_cp2', x: -1.5, y: 5.2, z: -81.8, active: false });
    w.visuals.push({ gpu: a.archLava, mat: M.m4TRS(M.mat4(), 3.0, 5.2, -90.5, 0, 0, 0, 1, 1, 1), tex: 'obsidian' });
    H.addBoxSolid(w, { x: 3.0, y: 7.18, z: -90.5, w: 6.2, h: 1.72, d: 3.0, invisible: true, camSolid: true });
    H.addBoxSolid(w, { x: 0.52, y: 6.6, z: -90.5, w: 1.0, h: 2.8, d: 3.0, invisible: true });
    H.addBoxSolid(w, { x: 5.48, y: 6.6, z: -90.5, w: 1.0, h: 2.8, d: 3.0, invisible: true });
    H.addBoxSolid(w, { x: -3.0, y: 6.4, z: -90.5, w: 6.0, h: 2.4, d: 1.1, tex: 'obsidian', tint: [0.52, 0.44, 0.58, 1] });
    H.addBoxSolid(w, { x: 9.0, y: 6.4, z: -90.5, w: 6.0, h: 2.4, d: 1.1, tex: 'obsidian', tint: [0.52, 0.44, 0.58, 1] });
    w.windZones.push({ x: 3.0, y: 6.6, z: -91.5, w: 12, h: 4.5, d: 7.5, fx: -3.2, fz: 0 });
    w.stars.push({ id: 'w3_s5', x: 3.0, y: 6.65, z: -95.2, collected: false, bob: 4.0 });
    w.cues.push({
      bear: 'mochi', x: 3.0, y: 8.6, z: -87.8,
      doneFn: function () { return w.stars[4].collected; }
    });
    H.addLantern(engine, w, -0.4, 5.2, -87.5, true, magmaGlow);
    H.addLantern(engine, w, 6.4, 5.2, -87.5, false, magmaGlow);

    // --- FINAL GEYSER ASCENT -> ISLAND 5: Crater Rim Portal to Boss (0, 8.2, -118.0) ---
    w.geysers.push({ x: 1.8, y: 5.2, z: -102.5, r: 1.6, h: 7.0, power: 18.5, phase: 0.7 });
    H.addBoxSolid(w, { x: 0.8, y: 7.2, z: -108.5, w: 4.2, h: 0.42, d: 4.4, tex: 'crystal', tint: [0.76, 0.94, 1.0, 1], emissive: [0.16, 0.36, 0.52] });
    H.addIsland(engine, w, 0, 8.2, -120.0, 10.6, 10.6, 18.0, gObs, rBasalt, 37, 'obsidian');
    H.addBoxSolid(w, { x: 0, y: 8.28, z: -120.0, w: 6.4, h: 0.22, d: 6.4, tex: 'obsidian', tint: [0.78, 0.72, 0.88, 1] });
    w.goal = { x: 0, y: 8.4, z: -121.0, r: 2.2 };
    w.lanternLights.push([0, 10.8, -121.0]);
    H.addLantern(engine, w, -4.6, 8.2, -116.5, true, magmaGlow);
    H.addLantern(engine, w, 4.6, 8.2, -116.5, false, magmaGlow);
    H.addLantern(engine, w, -4.6, 8.2, -124.5, false, magmaGlow);
    H.addLantern(engine, w, 4.6, 8.2, -124.5, false, magmaGlow);

    // Dramatic Volcanic Rim Spires (placed on outer flanks so center starry sky & full moon shine unobstructed!)
    var spires = [
      [-46, -10.5, -14, 1.0], [44, -10.5, -22, 1.05], [-42, -10.5, -50, 1.2],
      [34, -10.5, -58, 1.35], [-32, -10.5, -86, 1.4], [32, -10.5, -96, 1.45],
      [-28, -10.5, -128, 1.35], [28, -10.5, -130, 1.35]
    ];
    for (var sp = 0; sp < spires.length; sp++) {
      var s = spires[sp];
      w.visuals.push({
        gpu: (sp % 2 === 0) ? a.seaStack1 : a.seaStack2,
        mat: M.m4TRS(M.mat4(), s[0], s[1], s[2], 0, sp * 1.1, 0, s[3], s[3] * 1.25, s[3]),
        tex: 'obsidian', tint: [0.58, 0.48, 0.64, 1], castShadow: false
      });
    }
    return w;
  }

  /* ==========================================================================
   * WORLD 4: MAGMA ONI KING — CRATER COLOSSEUM BOSS ARENA
   * ======================================================================== */
  function buildWorld4(engine) {
    var a = H.ensureAssets(engine);
    var w = H.createBaseWorld(4, 'Magma Oni King Colosseum');
    w.spawn = [0, 0, 11.5];
    w.checkpoint = [0, 0, 11.5];
    w.fallY = -5.5;
    w.weather = 'embers';
    w.seaStyle = 'lava';
    w.seaY = -10.0;
    w.lookUp = 1.5;           // frame the giant boss, not just the floor
    w.env = {
      skyZenith: [0.06, 0.06, 0.20],
      skyMid: [0.22, 0.12, 0.32],
      skyHorizon: [0.64, 0.28, 0.24],
      skyLower: [0.58, 0.16, 0.06],
      sunDir: M.v3Norm([0.32, 0.55, -0.76]),
      sunColor: [1.05, 0.90, 0.86],
      skyAmbient: [0.42, 0.38, 0.58],
      groundAmbient: [0.80, 0.38, 0.26],
      rimColor: [1.25, 0.52, 0.26],
      heroFill: [0.34, 0.30, 0.28],
      grade: { gain: [1.07, 0.98, 1.0], lift: [0.034, 0.010, 0.022], sat: 1.10 },
      fogColor: [0.34, 0.18, 0.28],
      fogNear: 88,
      fogFar: 240,
      starAlpha: 0.95
    };

    var gObs = [0.62, 0.56, 0.72];
    var rBasalt = [0.36, 0.28, 0.38];
    var magmaGlow = [1.0, 0.48, 0.12];

    // Wide circular volcanic colosseum platform (radius 17.8)
    H.addIsland(engine, w, 0, 0, 0, 17.8, 17.8, 14.0, gObs, rBasalt, 40, 'obsidian');
    H.addBoxSolid(w, { x: 0, y: 0.05, z: 0, w: 22.0, h: 0.12, d: 22.0, tex: 'stone', tint: [0.68, 0.62, 0.70, 1] });
    // Decorative concentric gold colosseum battle ring inset
    w.visuals.push({
      gpu: a.torus, mat: M.m4TRS(M.mat4(), 0, 0.14, 0, 0, 0, 0, 9.2, 0.18, 9.2),
      tex: 'white', tint: [0.96, 0.74, 0.28, 1], emissive: [0.28, 0.16, 0.02], castShadow: false
    });

    // 8 Colosseum Stone Pillars + Crimson Battle Banners + Glowing Braziers + Low Stone Rim Parapets!
    var pillarGeo = engine.uploadMesh(Mesh.cylinder(0.88, 1.08, 6.2, 8));
    var capGeo = engine.uploadMesh(Mesh.box(2.3, 0.55, 2.3));
    var bannerGeo = engine.uploadMesh(Mesh.box(1.15, 3.2, 0.14));
    var rimSegGeo = engine.uploadMesh(Mesh.box(5.6, 1.0, 0.85));
    for (var i = 0; i < 8; i++) {
      var th = (i / 8) * Math.PI * 2 + 0.392;
      var px = Math.cos(th) * 16.0, pz = Math.sin(th) * 16.0;
      var hScale = (i % 2 === 0) ? 1.1 : 0.86;
      w.visuals.push({
        gpu: pillarGeo,
        mat: M.m4TRS(M.mat4(), px, 3.0 * hScale, pz, 0, th, 0, 1, hScale, 1),
        tex: 'stone', tint: [0.74, 0.68, 0.78, 1], castShadow: false
      });
      w.visuals.push({
        gpu: capGeo,
        mat: M.m4TRS(M.mat4(), px, 6.1 * hScale, pz, 0, th, 0, 1, 1, 1),
        tex: 'stone', tint: [0.82, 0.74, 0.72, 1], castShadow: false
      });
      // Crimson & gold colosseum banner hanging facing inward!
      var bx = Math.cos(th) * 14.95, bz = Math.sin(th) * 14.95;
      w.visuals.push({
        gpu: bannerGeo,
        mat: M.m4TRS(M.mat4(), bx, 3.3 * hScale, bz, 0, Math.atan2(-px, -pz), 0, 1, 1, 1),
        tex: 'white', tint: [0.82, 0.18, 0.22, 1], emissive: [0.16, 0.03, 0.02], castShadow: false
      });
      // Glowing brazier lantern beside alternating pillars
      if (i % 2 === 0) H.addLantern(engine, w, Math.cos(th) * 14.2, 0, Math.sin(th) * 14.2, i < 4, magmaGlow);
      // Low decorative colosseum rim parapet between pillars (leaving dramatic battle gaps)
      if (i !== 5 && i !== 6) {
        var mth = th + Math.PI / 8;
        w.visuals.push({
          gpu: rimSegGeo,
          mat: M.m4TRS(M.mat4(), Math.cos(mth) * 16.4, 0.45, Math.sin(mth) * 16.4, 0, -mth + Math.PI * 0.5, 0, 1, 1, 1),
          tex: 'stone', tint: [0.68, 0.62, 0.72, 1], castShadow: false
        });
      }
    }

    // Volcanic caldera spires on outer flanks (KEEP center behind Boss open so his horned silhouette pops against the sky!)
    var bossSpires = [
      [-34, -10.5, -18, 1.5], [34, -10.5, -18, 1.5],
      [-32, -10.5, 16, 1.4], [32, -10.5, 16, 1.4],
      [-26, -10.5, -36, 1.4], [26, -10.5, -36, 1.4]
    ];
    for (var sp = 0; sp < bossSpires.length; sp++) {
      var bs = bossSpires[sp];
      w.visuals.push({
        gpu: (sp % 2 === 0) ? a.seaStack1 : a.seaStack2,
        mat: M.m4TRS(M.mat4(), bs[0], bs[1], bs[2], 0, sp * 1.1, 0, bs[3], bs[3] * 1.4, bs[3]),
        tex: 'obsidian', tint: [0.58, 0.46, 0.62, 1], castShadow: false
      });
    }

    return w;
  }

  SQ.WorldBuilders[2] = buildWorld2;
  SQ.WorldBuilders[3] = buildWorld3;
  SQ.WorldBuilders[4] = buildWorld4;
})();
