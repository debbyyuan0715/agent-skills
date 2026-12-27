/* ============================================================================
 * Five Bears Sky Quest 3D — js/bears.js
 * All 5 Canon 3D Bears (Pop, Dot, Mochi, Ink, Bao) faithful to canon-bible.md
 * and canon-reference.jpg: plush sculpted bodies, distinct proportions,
 * accessories, hierarchical limb animation, blinking, and HUD portrait painter.
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});
  var M = SQ.Math;
  var Mesh = SQ.Mesh;

  var BEAR_ORDER = (SQ.BEAR_ORDER = ['pop', 'dot', 'mochi', 'ink', 'bao']);

  // Distinct stats & gameplay dimensions per bear
  var BEAR_SPECS = (SQ.BEAR_SPECS = {
    pop: {
      id: 'pop',
      height: 2.08,
      radius: 0.62,
      speed: 8.6,
      jumpVel: 11.8,
      accent: '#e09a35',
      abilityCooldown: 0.55
    },
    dot: {
      id: 'dot',
      height: 1.46,
      radius: 0.48,
      speed: 9.2,
      jumpVel: 12.6,
      accent: '#ef6fa4',
      abilityCooldown: 0.60
    },
    mochi: {
      id: 'mochi',
      height: 1.28,
      radius: 0.44,
      speed: 9.4,
      jumpVel: 12.2,
      accent: '#78bce8',
      abilityCooldown: 0.48
    },
    ink: {
      id: 'ink',
      height: 1.28,
      radius: 0.44,
      speed: 9.8,
      jumpVel: 12.9,
      accent: '#ff6438',
      abilityCooldown: 0.42
    },
    bao: {
      id: 'bao',
      height: 1.72,
      radius: 0.56,
      speed: 9.0,
      jumpVel: 12.0,
      accent: '#f07420',
      abilityCooldown: 0.82
    }
  });

  // Helper to create a colored part record
  function part(mesh, opts) {
    return {
      mesh: mesh,
      tex: (opts && opts.tex) || 'fur',
      tint: (opts && opts.tint) || [1, 1, 1, 1],
      plush: (opts && opts.plush !== undefined) ? opts.plush : 0.48,
      spec: (opts && opts.spec !== undefined) ? opts.spec : 0.08,
      shininess: (opts && opts.shininess) || 18,
      emissive: (opts && opts.emissive) || [0, 0, 0],
      bubble: !!(opts && opts.bubble),
      transparent: !!(opts && opts.transparent)
    };
  }

  function buildClaws(xOff, yOff, zOff, scale, col) {
    var cl = Mesh.sphere(0.055 * scale, 6, 5, 0.7, 0.65, 1.35);
    var list = [];
    for (var i = -1; i <= 1; i++) {
      list.push(Mesh.transform(cl, xOff + i * 0.075 * scale, yOff, zOff, 0.25, 0, 0, 1, 1, 1, col));
    }
    return Mesh.merge(list);
  }

  function buildFaceParts(cfg) {
    var parts = [];
    var s = cfg.headScale || 1;
    var r = cfg.headR;

    // Ears (outer + inner)
    var earOuter = Mesh.sphere(r * 0.30, 10, 8, 1.0, 1.0, 0.58);
    var earInner = Mesh.sphere(r * 0.17, 8, 6, 1.0, 1.0, 0.50);
    var ex = r * 0.72, ey = r * 0.76, ez = -r * 0.05;
    parts.push(Mesh.transform(earOuter, -ex, ey, ez, 0, 0, 0.3, 1, 1, 1, cfg.earCol));
    parts.push(Mesh.transform(earOuter, ex, ey, ez, 0, 0, -0.3, 1, 1, 1, cfg.earCol));
    parts.push(Mesh.transform(earInner, -ex * 0.98, ey * 0.97, ez + r * 0.12, 0, 0, 0.3, 1, 1, 1, cfg.innerEarCol));
    parts.push(Mesh.transform(earInner, ex * 0.98, ey * 0.97, ez + r * 0.12, 0, 0, -0.3, 1, 1, 1, cfg.innerEarCol));

    // Snout / Muzzle
    if (cfg.snoutCol) {
      var sn = Mesh.sphere(r * (cfg.snoutScale || 0.38), 12, 10, 1.12, 0.85, 0.88);
      parts.push(Mesh.transform(sn, 0, -r * 0.16, r * 0.78, 0, 0, 0, 1, 1, 1, cfg.snoutCol));
    }

    // Nose
    var nose = Mesh.sphere(r * (cfg.noseScale || 0.16), 10, 8, 1.25, 0.82, 0.85);
    parts.push(Mesh.transform(nose, 0, -r * 0.04, r * (cfg.snoutCol ? 1.06 : 0.96), 0, 0, 0, 1, 1, 1, cfg.noseCol || [0.18, 0.12, 0.09]));

    // Subtle smile curve (tiny dark arc beneath nose)
    var mouth = Mesh.torus(r * 0.11, r * 0.022, 10, 6);
    parts.push(Mesh.transform(mouth, 0, -r * 0.20, r * (cfg.snoutCol ? 0.99 : 0.89), Math.PI * 0.5, 0, 0, 1, 0.7, 0.45, [0.22, 0.14, 0.10]));

    // Panda eye patches (Bao only)
    if (cfg.eyePatchCol) {
      var patch = Mesh.sphere(r * 0.25, 10, 8, 1.05, 0.86, 0.35);
      parts.push(Mesh.transform(patch, -r * 0.38, r * 0.10, r * 0.84, 0, -0.32, 0.26, 1, 1, 1, cfg.eyePatchCol));
      parts.push(Mesh.transform(patch, r * 0.38, r * 0.10, r * 0.84, 0, 0.32, -0.26, 1, 1, 1, cfg.eyePatchCol));
    }

    // Pink cheek blush (Dot & Mochi)
    if (cfg.blushCol) {
      var bl = Mesh.sphere(r * 0.17, 9, 7, 1.18, 0.76, 0.35);
      parts.push(Mesh.transform(bl, -r * 0.52, -r * 0.12, r * 0.78, 0, -0.45, 0, 1, 1, 1, cfg.blushCol));
      parts.push(Mesh.transform(bl, r * 0.52, -r * 0.12, r * 0.78, 0, 0.45, 0, 1, 1, 1, cfg.blushCol));
    }

    // Brows (Pop gentle sleepy/tired outward-drooping brows from canon-reference.jpg; Ink determined brows)
    if (cfg.browStyle === 'tired') {
      var br = Mesh.capsule(r * 0.045, r * 0.16, 8, 4);
      // Outer ends slope gently DOWN (/  \) for Pop's mild, sleepy, polite dad look — never angry!
      parts.push(Mesh.transform(br, -r * 0.34, r * 0.34, r * 0.87, 0, 0, 1.78, 1, 1, 0.7, cfg.browCol));
      parts.push(Mesh.transform(br, r * 0.34, r * 0.34, r * 0.87, 0, 0, -1.78, 1, 1, 0.7, cfg.browCol));
      // Heavy horizontal-drooping eyelids resting gently over the top of his eyes
      var lid = Mesh.sphere(r * 0.16, 10, 8, 1.18, 0.54, 0.65);
      parts.push(Mesh.transform(lid, -r * 0.34, r * 0.21, r * 0.88, 0.08, -0.18, -0.06, 1, 1, 1, cfg.furCol));
      parts.push(Mesh.transform(lid, r * 0.34, r * 0.21, r * 0.88, 0.08, 0.18, 0.06, 1, 1, 1, cfg.furCol));
    } else if (cfg.browStyle === 'fierce') {
      var br2 = Mesh.capsule(r * 0.04, r * 0.14, 7, 3);
      parts.push(Mesh.transform(br2, -r * 0.34, r * 0.28, r * 0.86, 0, 0, 1.82, 1, 1, 0.7, [0.35, 0.32, 0.32]));
      parts.push(Mesh.transform(br2, r * 0.34, r * 0.28, r * 0.86, 0, 0, -1.82, 1, 1, 0.7, [0.35, 0.32, 0.32]));
    }

    return Mesh.merge(parts);
  }

  function buildEyesGeo(r, eyeScale) {
    var es = eyeScale || 1.0;
    var eye = Mesh.sphere(r * 0.125 * es, 10, 8, 1, 1.05, 0.75);
    var spec = Mesh.sphere(r * 0.042 * es, 7, 5);
    var parts = [];
    var ex = r * 0.35, ey = r * 0.11, ez = r * 0.88;
    parts.push(Mesh.transform(eye, -ex, ey, ez, 0, 0, 0, 1, 1, 1, [0.10, 0.07, 0.05]));
    parts.push(Mesh.transform(eye, ex, ey, ez, 0, 0, 0, 1, 1, 1, [0.10, 0.07, 0.05]));
    // Crisp glossy eye specular dots
    parts.push(Mesh.transform(spec, -ex + r * 0.045, ey + r * 0.045, ez + r * 0.085, 0, 0, 0, 1, 1, 1, [1, 1, 1]));
    parts.push(Mesh.transform(spec, ex + r * 0.045, ey + r * 0.045, ez + r * 0.085, 0, 0, 0, 1, 1, 1, [1, 1, 1]));
    return Mesh.merge(parts);
  }

  /* ----------------------- Build All 5 Bear Rigs -------------------------- */
  function createBearModels(engine) {
    var models = {};

    function uploadRig(spec) {
      return {
        id: spec.id,
        cfg: spec,
        body: spec.bodyParts.map(function (p) { return { gpu: engine.uploadMesh(p.geo), mat: p.mat }; }),
        head: spec.headParts.map(function (p) { return { gpu: engine.uploadMesh(p.geo), mat: p.mat }; }),
        eyes: { gpu: engine.uploadMesh(spec.eyesGeo), mat: part(null, { tex: 'white', spec: 0.9, shininess: 80, plush: 0.05 }) },
        armL: spec.armLParts.map(function (p) { return { gpu: engine.uploadMesh(p.geo), mat: p.mat }; }),
        armR: spec.armRParts.map(function (p) { return { gpu: engine.uploadMesh(p.geo), mat: p.mat }; }),
        legL: spec.legLParts.map(function (p) { return { gpu: engine.uploadMesh(p.geo), mat: p.mat }; }),
        legR: spec.legRParts.map(function (p) { return { gpu: engine.uploadMesh(p.geo), mat: p.mat }; }),
        ball: spec.ballGeo ? { gpu: engine.uploadMesh(spec.ballGeo), mat: spec.ballMat } : null
      };
    }

    // --- 1. POP (Tall stocky golden dad bear, pear body, cream belly, heavy eyelids) ---
    (function () {
      var gold = [0.89, 0.64, 0.26];
      var cream = [0.96, 0.87, 0.69];
      var brown = [0.36, 0.22, 0.13];
      var torso = Mesh.plushBody(0.46, 0.68, 1.24, 18, 14);
      var belly = Mesh.transform(Mesh.sphere(0.47, 14, 12, 0.96, 1.12, 0.56), 0, -0.08, 0.36, -0.1, 0, 0, 1, 1, 1, cream);
      var tail = Mesh.transform(Mesh.sphere(0.15, 8, 6), 0, -0.44, -0.58, 0, 0, 0, 1, 1, 1, gold);
      var bodyGeo = Mesh.merge([Mesh.transform(torso, 0, 0, 0, 0, 0, 0, 1, 1, 1, gold), belly, tail]);

      var headBase = Mesh.transform(Mesh.sphere(0.46, 16, 12, 1.02, 0.95, 0.96), 0, 0, 0, 0, 0, 0, 1, 1, 1, gold);
      var headFace = buildFaceParts({
        headR: 0.46, furCol: gold, earCol: gold, innerEarCol: [0.55, 0.36, 0.20],
        snoutCol: cream, snoutScale: 0.42, noseScale: 0.18, noseCol: [0.22, 0.14, 0.09],
        browStyle: 'tired', browCol: [0.76, 0.50, 0.18]
      });

      var armGeo = Mesh.merge([
        Mesh.transform(Mesh.capsule(0.16, 0.46, 10, 5), 0, -0.25, 0, 0, 0, 0, 1, 1, 1, gold),
        buildClaws(0, -0.54, 0.08, 1.0, brown)
      ]);
      var legGeo = Mesh.merge([
        Mesh.transform(Mesh.capsule(0.19, 0.28, 10, 5), 0, -0.18, 0, 0, 0, 0, 1, 1, 1.05, gold),
        Mesh.transform(Mesh.sphere(0.20, 10, 8, 1.05, 0.58, 1.38), 0, -0.35, 0.10, 0, 0, 0, 1, 1, 1, gold),
        buildClaws(0, -0.40, 0.30, 1.1, brown)
      ]);

      models.pop = uploadRig({
        id: 'pop',
        bodyY: 0.98, headOff: [0, 0.72, 0.04],
        armLOff: [-0.56, 0.16, 0.02], armROff: [0.56, 0.16, 0.02],
        legLOff: [-0.27, -0.54, 0], legROff: [0.27, -0.54, 0],
        bodyParts: [{ geo: bodyGeo, mat: part(null, { plush: 0.55 }) }],
        headParts: [{ geo: Mesh.merge([headBase, headFace]), mat: part(null, { plush: 0.55 }) }],
        eyesGeo: buildEyesGeo(0.46, 0.88),
        armLParts: [{ geo: armGeo, mat: part(null, { plush: 0.55 }) }],
        armRParts: [{ geo: armGeo, mat: part(null, { plush: 0.55 }) }],
        legLParts: [{ geo: legGeo, mat: part(null, { plush: 0.55 }) }],
        legRParts: [{ geo: legGeo, mat: part(null, { plush: 0.55 }) }]
      });
    })();

    // --- 2. DOT (Small golden cub, red white-polka-dot bow tie, pink bubble wand) ---
    (function () {
      var gold = [0.91, 0.66, 0.28];
      var cream = [0.97, 0.88, 0.70];
      var brown = [0.36, 0.22, 0.13];
      var torso = Mesh.plushBody(0.32, 0.42, 0.68, 16, 12);
      var belly = Mesh.transform(Mesh.sphere(0.28, 12, 10, 0.95, 1.08, 0.52), 0, -0.05, 0.24, 0, 0, 0, 1, 1, 1, cream);
      var tail = Mesh.transform(Mesh.sphere(0.11, 8, 6), 0, -0.24, -0.36, 0, 0, 0, 1, 1, 1, gold);
      var bodyGeo = Mesh.merge([Mesh.transform(torso, 0, 0, 0, 0, 0, 0, 1, 1, 1, gold), belly, tail]);

      // Red polka-dot bow tie + neck ribbon collar (clearly visible from front, side AND behind!)
      var collar = Mesh.transform(Mesh.torus(0.28, 0.055, 16, 8), 0, 0.30, 0.02, 0, 0, 0, 1.05, 1.0, 1.02, [1, 1, 1]);
      var wingL = Mesh.transform(Mesh.cylinder(0.06, 0.18, 0.26, 6), -0.17, 0.30, 0.30, 0, 0, Math.PI * 0.5, 1, 1, 0.58, [1, 1, 1]);
      var wingR = Mesh.transform(Mesh.cylinder(0.06, 0.18, 0.26, 6), 0.17, 0.30, 0.30, 0, 0, -Math.PI * 0.5, 1, 1, 0.58, [1, 1, 1]);
      var knot = Mesh.transform(Mesh.sphere(0.085, 8, 6, 1, 0.9, 0.8), 0, 0.30, 0.33, 0, 0, 0, 1, 1, 1, [1, 1, 1]);
      var bowGeo = Mesh.merge([collar, wingL, wingR, knot]);

      var headBase = Mesh.transform(Mesh.sphere(0.42, 16, 12, 1.04, 0.96, 0.96), 0, 0, 0, 0, 0, 0, 1, 1, 1, gold);
      var headFace = buildFaceParts({
        headR: 0.42, furCol: gold, earCol: gold, innerEarCol: [0.62, 0.40, 0.22],
        snoutCol: cream, snoutScale: 0.36, noseScale: 0.15, noseCol: [0.22, 0.14, 0.09],
        blushCol: [0.95, 0.52, 0.50]
      });

      var armGeo = Mesh.merge([
        Mesh.transform(Mesh.capsule(0.11, 0.28, 9, 4), 0, -0.15, 0, 0, 0, 0, 1, 1, 1, gold),
        buildClaws(0, -0.32, 0.05, 0.72, brown)
      ]);
      // Pink bubble wand held in Dot's right paw (angled slightly out so it reads clearly from behind!)
      var wandStick = Mesh.transform(Mesh.cylinder(0.028, 0.028, 0.42, 7), 0.11, -0.16, 0.18, 0.38, 0, -0.45, 1, 1, 1, [0.98, 0.42, 0.68]);
      var wandRing = Mesh.transform(Mesh.torus(0.125, 0.028, 14, 7), 0.20, 0.04, 0.28, Math.PI * 0.5, 0, -0.25, 1, 1, 1, [1.0, 0.48, 0.74]);
      var wandGeo = Mesh.merge([wandStick, wandRing]);
      var miniBub = Mesh.transform(Mesh.sphere(0.105, 10, 8), 0.20, 0.04, 0.30, 0, 0, 0, 1, 1, 0.5, [1, 1, 1]);

      var legGeo = Mesh.merge([
        Mesh.transform(Mesh.capsule(0.13, 0.18, 9, 4), 0, -0.12, 0, 0, 0, 0, 1, 1, 1, gold),
        Mesh.transform(Mesh.sphere(0.14, 9, 7, 1.05, 0.58, 1.32), 0, -0.24, 0.07, 0, 0, 0, 1, 1, 1, gold),
        buildClaws(0, -0.27, 0.20, 0.75, brown)
      ]);

      models.dot = uploadRig({
        id: 'dot',
        bodyY: 0.62, headOff: [0, 0.56, 0.02],
        armLOff: [-0.39, 0.12, 0.02], armROff: [0.39, 0.14, 0.05],
        legLOff: [-0.18, -0.32, 0], legROff: [0.18, -0.32, 0],
        bodyParts: [
          { geo: bodyGeo, mat: part(null, { plush: 0.58 }) },
          { geo: bowGeo, mat: part(null, { tex: 'polkaRed', plush: 0.25, spec: 0.2 }) }
        ],
        headParts: [{ geo: Mesh.merge([headBase, headFace]), mat: part(null, { plush: 0.58 }) }],
        eyesGeo: buildEyesGeo(0.42, 1.14),
        armLParts: [{ geo: armGeo, mat: part(null, { plush: 0.58 }) }],
        armRParts: [
          { geo: armGeo, mat: part(null, { plush: 0.58 }) },
          { geo: wandGeo, mat: part(null, { tex: 'white', spec: 0.65, shininess: 50, plush: 0.1 }) },
          { geo: miniBub, mat: part(null, { tex: 'white', bubble: true, transparent: true }) }
        ],
        legLParts: [{ geo: legGeo, mat: part(null, { plush: 0.58 }) }],
        legRParts: [{ geo: legGeo, mat: part(null, { plush: 0.58 }) }]
      });
    })();

    // --- 3. MOCHI (Small fluffy white cub, pink blush, soft pale-pink inner ears) ---
    (function () {
      var white = [0.97, 0.95, 0.92];
      var torso = Mesh.plushBody(0.30, 0.39, 0.60, 16, 12);
      var tail = Mesh.transform(Mesh.sphere(0.11, 8, 6), 0, -0.20, -0.34, 0, 0, 0, 1, 1, 1, white);
      var bodyGeo = Mesh.merge([Mesh.transform(torso, 0, 0, 0, 0, 0, 0, 1, 1, 1, white), tail]);

      var headBase = Mesh.transform(Mesh.sphere(0.39, 16, 12, 1.06, 0.94, 0.96), 0, 0, 0, 0, 0, 0, 1, 1, 1, white);
      var headFace = buildFaceParts({
        headR: 0.39, furCol: white, earCol: white, innerEarCol: [0.94, 0.74, 0.78],
        snoutCol: null, noseScale: 0.13, noseCol: [0.22, 0.16, 0.14],
        blushCol: [0.98, 0.66, 0.72]
      });

      var armGeo = Mesh.transform(Mesh.capsule(0.105, 0.24, 9, 4), 0, -0.13, 0, 0, 0, 0, 1, 1, 1, white);
      var legGeo = Mesh.merge([
        Mesh.transform(Mesh.capsule(0.12, 0.16, 9, 4), 0, -0.10, 0, 0, 0, 0, 1, 1, 1, white),
        Mesh.transform(Mesh.sphere(0.13, 9, 7, 1.02, 0.6, 1.25), 0, -0.21, 0.06, 0, 0, 0, 1, 1, 1, white)
      ]);

      // Fluffy cloud-ball form for Mochi's Cloud-Roll ability!
      var sp = Mesh.sphere(0.46, 16, 12);
      var puffParts = [Mesh.transform(sp, 0, 0, 0, 0, 0, 0, 1.04, 0.96, 1.04, white)];
      var earB = Mesh.sphere(0.14, 8, 6);
      puffParts.push(Mesh.transform(earB, -0.28, 0.34, 0.08, 0, 0, 0, 1, 1, 1, white));
      puffParts.push(Mesh.transform(earB, 0.28, 0.34, 0.08, 0, 0, 0, 1, 1, 1, white));

      models.mochi = uploadRig({
        id: 'mochi',
        bodyY: 0.56, headOff: [0, 0.49, 0.02],
        armLOff: [-0.36, 0.09, 0.02], armROff: [0.36, 0.09, 0.02],
        legLOff: [-0.16, -0.28, 0], legROff: [0.16, -0.28, 0],
        bodyParts: [{ geo: bodyGeo, mat: part(null, { plush: 0.72 }) }],
        headParts: [{ geo: Mesh.merge([headBase, headFace]), mat: part(null, { plush: 0.72 }) }],
        eyesGeo: buildEyesGeo(0.39, 1.05),
        armLParts: [{ geo: armGeo, mat: part(null, { plush: 0.72 }) }],
        armRParts: [{ geo: armGeo, mat: part(null, { plush: 0.72 }) }],
        legLParts: [{ geo: legGeo, mat: part(null, { plush: 0.72 }) }],
        legRParts: [{ geo: legGeo, mat: part(null, { plush: 0.72 }) }],
        ballGeo: Mesh.merge(puffParts),
        ballMat: part(null, { plush: 0.85 })
      });
    })();

    // --- 4. INK (Small fluffy black cub, tan/cream muzzle ONLY, martial-arts stance) ---
    (function () {
      var black = [0.18, 0.17, 0.18];
      var tan = [0.89, 0.77, 0.59];
      var torso = Mesh.plushBody(0.29, 0.37, 0.58, 16, 12);
      var tail = Mesh.transform(Mesh.sphere(0.10, 8, 6), 0, -0.20, -0.32, 0, 0, 0, 1, 1, 1, black);
      var bodyGeo = Mesh.merge([Mesh.transform(torso, 0, 0, 0, 0, 0, 0, 1, 1, 1, black), tail]);

      var headBase = Mesh.transform(Mesh.sphere(0.39, 16, 12, 1.04, 0.95, 0.96), 0, 0, 0, 0, 0, 0, 1, 1, 1, black);
      var headFace = buildFaceParts({
        headR: 0.39, furCol: black, earCol: black, innerEarCol: [0.28, 0.25, 0.25],
        snoutCol: tan, snoutScale: 0.37, noseScale: 0.14, noseCol: [0.10, 0.08, 0.08],
        browStyle: 'fierce'
      });

      var armGeo = Mesh.transform(Mesh.capsule(0.105, 0.25, 9, 4), 0, -0.14, 0, 0, 0, 0, 1, 1, 1, black);
      var legGeo = Mesh.merge([
        Mesh.transform(Mesh.capsule(0.12, 0.17, 9, 4), 0, -0.11, 0, 0, 0, 0, 1, 1, 1, black),
        Mesh.transform(Mesh.sphere(0.13, 9, 7, 1.05, 0.58, 1.3), 0, -0.22, 0.06, 0, 0, 0, 1, 1, 1, black)
      ]);

      models.ink = uploadRig({
        id: 'ink',
        bodyY: 0.56, headOff: [0, 0.48, 0.02],
        armLOff: [-0.33, 0.13, 0.02], armROff: [0.33, 0.13, 0.02],
        legLOff: [-0.20, -0.27, 0], legROff: [0.20, -0.27, 0],
        stance: 'martial',
        bodyParts: [{ geo: bodyGeo, mat: part(null, { plush: 0.92 }) }],
        headParts: [{ geo: Mesh.merge([headBase, headFace]), mat: part(null, { plush: 0.92 }) }],
        eyesGeo: buildEyesGeo(0.39, 1.12),
        armLParts: [{ geo: armGeo, mat: part(null, { plush: 0.92 }) }],
        armRParts: [{ geo: armGeo, mat: part(null, { plush: 0.92 }) }],
        legLParts: [{ geo: legGeo, mat: part(null, { plush: 0.92 }) }],
        legRParts: [{ geo: legGeo, mat: part(null, { plush: 0.92 }) }]
      });
    })();

    // --- 5. BAO (Medium plump panda: white face/belly, black ears/patches/chest-band/limbs, big orange carrot) ---
    (function () {
      var white = [0.96, 0.95, 0.93];
      var black = [0.16, 0.15, 0.16];
      var torso = Mesh.transform(Mesh.plushBody(0.42, 0.56, 0.94, 18, 14), 0, 0, 0, 0, 0, 0, 1, 1, 1, white);
      // Panda black upper shoulder/chest band + black lower hip band
      var chestBand = Mesh.transform(Mesh.cylinder(0.43, 0.49, 0.30, 16), 0, 0.28, 0, 0, 0, 0, 1.02, 1, 0.98, black);
      var hipBand = Mesh.transform(Mesh.sphere(0.50, 14, 10, 1.02, 0.56, 0.98), 0, -0.34, 0, 0, 0, 0, 1, 1, 1, black);
      var tail = Mesh.transform(Mesh.sphere(0.13, 8, 6), 0, -0.32, -0.48, 0, 0, 0, 1, 1, 1, black);
      var bodyGeo = Mesh.merge([torso, chestBand, hipBand, tail]);

      // Big orange carrot held across Bao's belly (angled so tip & green leaves peek out from behind too!)
      var carrotBody = Mesh.transform(Mesh.cylinder(0.16, 0.045, 0.74, 10), 0.14, 0.02, 0.50, 0.14, 0, 0.78, 1, 1, 1, [1, 1, 1]);
      var carrotTopTip = Mesh.transform(Mesh.sphere(0.155, 9, 7), -0.10, 0.24, 0.48, 0, 0, 0.78, 1, 0.7, 1, [1, 1, 1]);
      var leaf = Mesh.sphere(0.125, 7, 5, 0.55, 1.65, 0.45);
      var carrotLeaves = Mesh.merge([
        Mesh.transform(leaf, -0.24, 0.36, 0.46, 0.1, 0, 0.75, 1, 1, 1, [0.28, 0.68, 0.20]),
        Mesh.transform(leaf, -0.14, 0.44, 0.48, -0.1, 0.3, 0.35, 1, 1, 1, [0.34, 0.76, 0.24]),
        Mesh.transform(leaf, -0.32, 0.26, 0.48, 0.2, -0.2, 1.15, 0.9, 0.9, 0.9, [0.24, 0.60, 0.18])
      ]);

      var headBase = Mesh.transform(Mesh.sphere(0.45, 16, 12, 1.07, 0.95, 0.96), 0, 0, 0, 0, 0, 0, 1, 1, 1, white);
      var headFace = buildFaceParts({
        headR: 0.45, furCol: white, earCol: black, innerEarCol: [0.24, 0.22, 0.22],
        snoutCol: null, noseScale: 0.16, noseCol: [0.14, 0.12, 0.12],
        eyePatchCol: black
      });

      var armGeo = Mesh.transform(Mesh.capsule(0.145, 0.36, 10, 4), 0, -0.20, 0, 0, 0, 0, 1, 1, 1, black);
      var legGeo = Mesh.merge([
        Mesh.transform(Mesh.capsule(0.165, 0.22, 10, 4), 0, -0.14, 0, 0, 0, 0, 1, 1, 1, black),
        Mesh.transform(Mesh.sphere(0.17, 10, 7, 1.05, 0.58, 1.32), 0, -0.28, 0.08, 0, 0, 0, 1, 1, 1, black)
      ]);

      models.bao = uploadRig({
        id: 'bao',
        bodyY: 0.80, headOff: [0, 0.62, 0.02],
        armLOff: [-0.44, 0.22, 0.10], armROff: [0.44, 0.22, 0.10],
        legLOff: [-0.23, -0.44, 0], legROff: [0.23, -0.44, 0],
        stance: 'carrot',
        bodyParts: [
          { geo: bodyGeo, mat: part(null, { plush: 0.68 }) },
          { geo: Mesh.merge([carrotBody, carrotTopTip]), mat: part(null, { tex: 'carrot', plush: 0.2, spec: 0.3 }) },
          { geo: carrotLeaves, mat: part(null, { tex: 'white', plush: 0.3 }) }
        ],
        headParts: [{ geo: Mesh.merge([headBase, headFace]), mat: part(null, { plush: 0.68 }) }],
        eyesGeo: buildEyesGeo(0.45, 1.02),
        armLParts: [{ geo: armGeo, mat: part(null, { plush: 0.88 }) }],
        armRParts: [{ geo: armGeo, mat: part(null, { plush: 0.88 }) }],
        legLParts: [{ geo: legGeo, mat: part(null, { plush: 0.88 }) }],
        legRParts: [{ geo: legGeo, mat: part(null, { plush: 0.88 }) }]
      });
    })();

    return models;
  }

  /* ----------------------- Hierarchical Bear Renderer --------------------- */
  function renderBear(engine, rig, state) {
    var cfg = rig.cfg;
    var t = state.time || 0;
    var spd = state.speed || 0;
    var anim = state.anim || 'idle';
    var abT = state.abilityTime || 0;
    var squash = state.squash || 1;
    var invSq = 1 / Math.sqrt(Math.max(0.5, squash));

    var rootM = M.mat4();
    M.m4TRS(rootM, state.x, state.y, state.z, 0, state.yaw || 0, 0, invSq, squash, invSq);

    // Special Mochi Cloud-Roll ball rendering!
    if (rig.id === 'mochi' && anim === 'ability' && rig.ball) {
      var ballM = M.mat4();
      M.m4Copy(ballM, rootM);
      M.m4Translate(ballM, ballM, 0, 0.48, 0);
      M.m4RotX(ballM, ballM, t * 18);
      engine.draw(rig.ball.gpu, ballM, rig.ball.mat);
      return;
    }

    // Compute procedural limb & torso angles per animation state
    var bobY = Math.sin(t * 2.8) * 0.025;
    var tiltX = 0, tiltZ = 0, spinY = 0;
    var armLX = 0.06, armLZ = -0.24, armRX = 0.06, armRZ = 0.24;
    var legLX = 0, legRX = 0, legLZ = 0, legRZ = 0;
    var headX = Math.sin(t * 1.9) * 0.04, headY = Math.sin(t * 1.1) * 0.05;

    if (cfg.stance === 'martial') {
      // Ink's signature wide martial-arts stance (arms out-ready!)
      legLZ = -0.22; legRZ = 0.22;
      armLX = -0.45; armLZ = -0.78;
      armRX = -0.65; armRZ = 0.68;
    } else if (cfg.stance === 'carrot') {
      // Bao holds his orange carrot across his belly
      armLX = -0.76; armLZ = 0.32;
      armRX = -0.76; armRZ = -0.32;
    } else if (rig.id === 'dot') {
      // Dot holds her pink bubble wand forward
      armRX = -0.68; armRZ = 0.18;
    }

    if (anim === 'run') {
      var stride = t * 12.5;
      var amp = Math.min(1, spd / 6.5);
      bobY = Math.abs(Math.sin(stride)) * 0.13 * amp;
      tiltX = 0.14 * amp;
      tiltZ = Math.sin(stride) * 0.07 * amp;
      legLX = Math.sin(stride) * 0.85 * amp;
      legRX = -Math.sin(stride) * 0.85 * amp;
      if (cfg.stance !== 'carrot') {
        armLX = -Math.sin(stride) * 0.72 * amp;
        if (rig.id !== 'dot') armRX = Math.sin(stride) * 0.72 * amp;
      }
    } else if (anim === 'jump') {
      tiltX = -0.08;
      armLX = -1.6; armLZ = 0.45;
      armRX = -1.6; armRZ = -0.45;
      legLX = 0.45; legRX = -0.32;
    } else if (anim === 'fall') {
      tiltX = 0.1;
      armLX = -2.0 + Math.sin(t * 16) * 0.25; armLZ = 0.6;
      armRX = -2.0 - Math.sin(t * 16) * 0.25; armRZ = -0.6;
      legLX = -0.25; legRX = 0.35;
    } else if (anim === 'ability') {
      if (rig.id === 'pop') {
        // Heavy slam / shoulder push
        tiltX = 0.36;
        bobY = -0.12;
        armLX = -1.35; armRX = -1.35;
      } else if (rig.id === 'ink') {
        // 360 spinning martial-arts tornado kick!
        spinY = abT * 24;
        tiltZ = 0.38;
        legRX = -1.45; legRZ = -0.5;
        armLX = -1.1; armLZ = 0.9;
        armRX = -1.1; armRZ = -0.9;
      } else if (rig.id === 'dot') {
        // Lean back slightly & puff pink bubble wand forward
        tiltX = -0.14;
        headX = -0.12;
        armRX = -1.35; armRZ = 0.12;
      } else if (rig.id === 'bao') {
        // Carrot Turbo Dash charge!
        tiltX = 0.42;
        bobY = Math.sin(t * 24) * 0.08;
        legLX = Math.sin(t * 22) * 1.1;
        legRX = -Math.sin(t * 22) * 1.1;
      }
    } else if (anim === 'hurt') {
      tiltX = -0.35;
      tiltZ = Math.sin(t * 28) * 0.28;
      armLX = -1.8; armRX = -1.8;
    } else if (anim === 'victory') {
      bobY = Math.abs(Math.sin(t * 7.5)) * 0.38;
      armLX = -2.4 + Math.sin(t * 10) * 0.3;
      armRX = -2.4 - Math.sin(t * 10) * 0.3;
      headY = Math.sin(t * 5) * 0.18;
    }

    // Hurt blink flash tint
    var flash = (state.hurtTimer > 0 && Math.floor(t * 18) % 2 === 0);
    var emFlash = flash ? [0.55, 0.18, 0.18] : null;

    var bodyM = M.mat4();
    M.m4Copy(bodyM, rootM);
    M.m4Translate(bodyM, bodyM, 0, cfg.bodyY + bobY, 0);
    if (spinY) M.m4RotY(bodyM, bodyM, spinY);
    if (tiltX) M.m4RotX(bodyM, bodyM, tiltX);
    if (tiltZ) M.m4RotZ(bodyM, bodyM, tiltZ);

    function drawParts(list, mat4) {
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        var opts = it.mat;
        if (emFlash) {
          opts = {
            tex: it.mat.tex, tint: it.mat.tint, plush: it.mat.plush, spec: it.mat.spec,
            shininess: it.mat.shininess, emissive: emFlash, bubble: it.mat.bubble, transparent: it.mat.transparent
          };
        }
        engine.draw(it.gpu, mat4, opts);
      }
    }

    drawParts(rig.body, bodyM);

    // Head + Blinking eyes
    var headM = M.mat4();
    M.m4Copy(headM, bodyM);
    M.m4Translate(headM, headM, cfg.headOff[0], cfg.headOff[1], cfg.headOff[2]);
    M.m4RotY(headM, headM, headY);
    M.m4RotX(headM, headM, headX);
    drawParts(rig.head, headM);

    var blinkCycle = (t + (rig.id.charCodeAt(0) * 0.7)) % 4.3;
    var eyeScaleY = (blinkCycle > 4.14) ? 0.14 : 1.0;
    var eyeM = M.mat4();
    M.m4Copy(eyeM, headM);
    if (eyeScaleY < 1) M.m4Scale(eyeM, eyeM, 1, eyeScaleY, 1);
    engine.draw(rig.eyes.gpu, eyeM, rig.eyes.mat);

    // Left & Right Arms
    var armLM = M.mat4();
    M.m4Copy(armLM, bodyM);
    M.m4Translate(armLM, armLM, cfg.armLOff[0], cfg.armLOff[1], cfg.armLOff[2]);
    M.m4RotX(armLM, armLM, armLX);
    M.m4RotZ(armLM, armLM, armLZ);
    drawParts(rig.armL, armLM);

    var armRM = M.mat4();
    M.m4Copy(armRM, bodyM);
    M.m4Translate(armRM, armRM, cfg.armROff[0], cfg.armROff[1], cfg.armROff[2]);
    M.m4RotX(armRM, armRM, armRX);
    M.m4RotZ(armRM, armRM, armRZ);
    drawParts(rig.armR, armRM);

    // Left & Right Legs
    var legLM = M.mat4();
    M.m4Copy(legLM, bodyM);
    M.m4Translate(legLM, legLM, cfg.legLOff[0], cfg.legLOff[1], cfg.legLOff[2]);
    M.m4RotX(legLM, legLM, legLX);
    M.m4RotZ(legLM, legLM, legLZ);
    drawParts(rig.legL, legLM);

    var legRM = M.mat4();
    M.m4Copy(legRM, bodyM);
    M.m4Translate(legRM, legRM, cfg.legROff[0], cfg.legROff[1], cfg.legROff[2]);
    M.m4RotX(legRM, legRM, legRX);
    M.m4RotZ(legRM, legRM, legRZ);
    drawParts(rig.legR, legRM);
  }

  /* ------------------- Crisp 2D Canvas Bear Portraits --------------------- */
  function drawBearPortrait(canvas, bearId) {
    var x = canvas.getContext('2d');
    var w = canvas.width, h = canvas.height;
    x.clearRect(0, 0, w, h);
    x.save();
    var s = w / 100;
    x.scale(s, s);

    if (bearId === 'pop') {
      // Pop: golden dad bear with cream snout & heavy tired eyelids
      x.fillStyle = '#e0a240';
      x.beginPath(); x.arc(24, 24, 13, 0, 6.28); x.arc(76, 24, 13, 0, 6.28); x.fill();
      x.fillStyle = '#8c5a2b';
      x.beginPath(); x.arc(24, 24, 6.5, 0, 6.28); x.arc(76, 24, 6.5, 0, 6.28); x.fill();
      x.fillStyle = '#e4a644';
      x.beginPath(); x.ellipse(50, 56, 36, 34, 0, 0, 6.28); x.fill();
      x.fillStyle = '#f4deb2';
      x.beginPath(); x.ellipse(50, 66, 17, 14, 0, 0, 6.28); x.fill();
      x.fillStyle = '#3b2618';
      x.beginPath(); x.ellipse(50, 60, 8, 5.5, 0, 0, 6.28); x.fill();
      x.strokeStyle = '#3b2618'; x.lineWidth = 2.4; x.beginPath(); x.arc(50, 68, 7, 0.25, 2.9); x.stroke();
      // Tired heavy-lidded eyes
      x.fillStyle = '#261810';
      x.beginPath(); x.arc(36, 48, 5, 0, 6.28); x.arc(64, 48, 5, 0, 6.28); x.fill();
      x.fillStyle = '#d49030';
      x.fillRect(28, 40, 16, 7); x.fillRect(56, 40, 16, 7);
      x.strokeStyle = '#b47420'; x.lineWidth = 3;
      x.beginPath(); x.moveTo(28, 41); x.lineTo(44, 38); x.moveTo(72, 41); x.lineTo(56, 38); x.stroke();
    } else if (bearId === 'dot') {
      // Dot: golden cub + rosy cheeks + red polka-dot bow tie + pink wand
      x.fillStyle = '#e5a844';
      x.beginPath(); x.arc(24, 25, 12, 0, 6.28); x.arc(76, 25, 12, 0, 6.28); x.fill();
      x.fillStyle = '#a06632';
      x.beginPath(); x.arc(24, 25, 6, 0, 6.28); x.arc(76, 25, 6, 0, 6.28); x.fill();
      x.fillStyle = '#e8ac48';
      x.beginPath(); x.arc(50, 50, 31, 0, 6.28); x.fill();
      x.fillStyle = '#f5e0b8';
      x.beginPath(); x.ellipse(50, 58, 13, 10, 0, 0, 6.28); x.fill();
      x.fillStyle = '#f08688';
      x.beginPath(); x.arc(29, 56, 7, 0, 6.28); x.arc(71, 56, 7, 0, 6.28); x.fill();
      x.fillStyle = '#2c1c12';
      x.beginPath(); x.arc(37, 46, 5.2, 0, 6.28); x.arc(63, 46, 5.2, 0, 6.28); x.fill();
      x.fillStyle = '#fff';
      x.beginPath(); x.arc(39, 44, 2, 0, 6.28); x.arc(65, 44, 2, 0, 6.28); x.fill();
      x.fillStyle = '#3b2618';
      x.beginPath(); x.ellipse(50, 54, 5.5, 3.8, 0, 0, 6.28); x.fill();
      // Red polka-dot bow tie
      x.fillStyle = '#cc262b';
      x.beginPath(); x.moveTo(50, 84); x.lineTo(28, 74); x.lineTo(28, 94); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(50, 84); x.lineTo(72, 74); x.lineTo(72, 94); x.closePath(); x.fill();
      x.beginPath(); x.arc(50, 84, 5.5, 0, 6.28); x.fill();
      x.fillStyle = '#fff';
      x.beginPath(); x.arc(35, 81, 2.2, 0, 6.28); x.arc(36, 89, 2.2, 0, 6.28);
      x.arc(65, 81, 2.2, 0, 6.28); x.arc(64, 89, 2.2, 0, 6.28); x.fill();
      // Pink bubble wand loop
      x.strokeStyle = '#f46ca2'; x.lineWidth = 3.5;
      x.beginPath(); x.arc(84, 68, 7.5, 0, 6.28); x.stroke();
    } else if (bearId === 'mochi') {
      // Mochi: fluffy white cub + pink inner ears & cheeks
      x.fillStyle = '#f7f3ed'; x.strokeStyle = '#d5cec5'; x.lineWidth = 2.5;
      x.beginPath(); x.arc(25, 27, 12, 0, 6.28); x.fill(); x.stroke();
      x.beginPath(); x.arc(75, 27, 12, 0, 6.28); x.fill(); x.stroke();
      x.fillStyle = '#f0b8c0';
      x.beginPath(); x.arc(25, 27, 6, 0, 6.28); x.arc(75, 27, 6, 0, 6.28); x.fill();
      x.fillStyle = '#faf6f1';
      x.beginPath(); x.arc(50, 56, 33, 0, 6.28); x.fill(); x.stroke();
      x.fillStyle = '#f7a5b2';
      x.beginPath(); x.arc(30, 61, 7.5, 0, 6.28); x.arc(70, 61, 7.5, 0, 6.28); x.fill();
      x.fillStyle = '#241a16';
      x.beginPath(); x.arc(38, 52, 5, 0, 6.28); x.arc(62, 52, 5, 0, 6.28); x.fill();
      x.fillStyle = '#fff';
      x.beginPath(); x.arc(40, 50, 2, 0, 6.28); x.arc(64, 50, 2, 0, 6.28); x.fill();
      x.fillStyle = '#36241d';
      x.beginPath(); x.ellipse(50, 59, 4.8, 3.2, 0, 0, 6.28); x.fill();
      x.strokeStyle = '#36241d'; x.lineWidth = 2.2; x.beginPath(); x.arc(50, 64, 5, 0.2, 2.95); x.stroke();
    } else if (bearId === 'ink') {
      // Ink: charcoal black cub + tan/cream muzzle ONLY
      x.fillStyle = '#262426';
      x.beginPath(); x.arc(25, 27, 12, 0, 6.28); x.arc(75, 27, 12, 0, 6.28); x.fill();
      x.beginPath(); x.arc(50, 56, 33, 0, 6.28); x.fill();
      x.fillStyle = '#e4c598';
      x.beginPath(); x.ellipse(50, 65, 16, 12, 0, 0, 6.28); x.fill();
      x.fillStyle = '#141214';
      x.beginPath(); x.ellipse(50, 60, 6, 4.2, 0, 0, 6.28); x.fill();
      x.strokeStyle = '#141214'; x.lineWidth = 2.2; x.beginPath(); x.arc(50, 66, 6, 0.2, 2.95); x.stroke();
      x.fillStyle = '#ffffff';
      x.beginPath(); x.arc(36, 49, 5.2, 0, 6.28); x.arc(64, 49, 5.2, 0, 6.28); x.fill();
      x.fillStyle = '#141214';
      x.beginPath(); x.arc(37, 49, 3.2, 0, 6.28); x.arc(63, 49, 3.2, 0, 6.28); x.fill();
      x.fillStyle = '#fff';
      x.beginPath(); x.arc(38, 47.5, 1.3, 0, 6.28); x.arc(64, 47.5, 1.3, 0, 6.28); x.fill();
    } else if (bearId === 'bao') {
      // Bao: panda + black ears & eye patches + orange carrot
      x.fillStyle = '#222022';
      x.beginPath(); x.arc(24, 24, 13, 0, 6.28); x.arc(76, 24, 13, 0, 6.28); x.fill();
      x.fillStyle = '#f6f4f0'; x.strokeStyle = '#d0ccc4'; x.lineWidth = 2;
      x.beginPath(); x.arc(50, 52, 33, 0, 6.28); x.fill(); x.stroke();
      x.fillStyle = '#222022';
      x.beginPath(); x.ellipse(35, 50, 10.5, 8.5, -0.25, 0, 6.28); x.fill();
      x.beginPath(); x.ellipse(65, 50, 10.5, 8.5, 0.25, 0, 6.28); x.fill();
      x.fillStyle = '#ffffff';
      x.beginPath(); x.arc(36, 49, 3.3, 0, 6.28); x.arc(64, 49, 3.3, 0, 6.28); x.fill();
      x.fillStyle = '#222022';
      x.beginPath(); x.ellipse(50, 60, 6.5, 4.5, 0, 0, 6.28); x.fill();
      // Orange carrot at bottom right
      x.fillStyle = '#ef721f';
      x.beginPath(); x.moveTo(58, 76); x.lineTo(90, 86); x.lineTo(66, 94); x.closePath(); x.fill();
      x.fillStyle = '#4ea038';
      x.beginPath(); x.arc(56, 79, 6, 0, 6.28); x.fill();
    }
    x.restore();
  }

  SQ.Bears = {
    ORDER: BEAR_ORDER,
    SPECS: BEAR_SPECS,
    createModels: createBearModels,
    renderBear: renderBear,
    drawPortrait: drawBearPortrait
  };
})();
