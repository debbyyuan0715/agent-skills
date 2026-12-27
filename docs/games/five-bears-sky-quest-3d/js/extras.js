/* ============================================================================
 * Five Bears Sky Quest 3D — js/extras.js
 * Exploration layer on top of the base worlds:
 *   - Golden Honey Stars (3 per world) and one Secret Sky Relic per world,
 *     each guarded by a bear-ability puzzle or a hidden route
 *   - Foes & hazards: patrolling cloud sprites, rolling boulders, periodic wind
 *     gusts, falling rocks / lightning strikes, spinning bars. All telegraphed.
 * Everything is plain data on the world object (w.goldenStars, w.relics, w.foes).
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});
  var M = SQ.Math;
  var Mesh = SQ.Mesh;
  var H = SQ.WorldHelpers;

  /* ------------------------------ Assets ---------------------------------- */
  function assets(engine) {
    if (engine._extraAssets) return engine._extraAssets;
    var a = {};
    var AMBER = [1.0, 0.56, 0.06], WHITE = [1, 1, 1];
    // Honey drop = sphere + cone tip
    a.drop = engine.uploadMesh(Mesh.merge([
      Mesh.transform(Mesh.sphere(0.24, 14, 10), 0, -0.08, 0, 0, 0, 0, 1, 1, 0.8, AMBER),
      Mesh.transform(Mesh.cylinder(0.01, 0.215, 0.34, 14, false, false), 0, 0.18, 0, 0, 0, 0, 1, 1, 0.8, AMBER),
      Mesh.transform(Mesh.sphere(0.06, 8, 6), -0.09, 0.02, 0.17, 0, 0, 0, 1, 1.4, 1, WHITE)
    ]));
    a.star = engine.uploadMesh(Mesh.star(0.80, 0.42, 0.20));
    a.gem = engine.uploadMesh(Mesh.merge([
      Mesh.transform(Mesh.cylinder(0.02, 0.44, 0.62, 6, false, false), 0, 0.31, 0, 0, 0, 0, 1, 1, 1, [0.72, 0.98, 1.0]),
      Mesh.transform(Mesh.cylinder(0.44, 0.02, 0.62, 6, false, false), 0, -0.31, 0, 0, 0, 0, 1, 1, 1, [0.66, 0.54, 1.0])
    ]));
    a.ring = engine.uploadMesh(Mesh.torus(1, 0.05, 36, 8));
    a.beam = engine.uploadMesh(Mesh.cylinder(0.5, 0.5, 1, 14, false, false));
    a.rock = engine.uploadMesh((function () {
      var g = Mesh.sphere(1, 14, 10);
      for (var i = 0; i < g.pos.length; i += 3) {
        var k = 1 + 0.10 * Math.sin(g.pos[i] * 5 + g.pos[i + 1] * 3) * Math.cos(g.pos[i + 2] * 4);
        g.pos[i] *= k; g.pos[i + 1] *= k; g.pos[i + 2] *= k;
      }
      return g;
    })());

    // Mischievous little faces for the sprites (drawn with the bears' eye painter)
    [['cloud', '#5b6d92', 'rgba(255,130,170,0.55)'], ['storm', '#1d2640', 'rgba(120,200,255,0.5)'], ['ember', '#4a1508', 'rgba(255,220,90,0.6)']].forEach(function (f) {
      var c = document.createElement('canvas'); c.width = c.height = 128;
      var x = c.getContext('2d');
      [-1, 1].forEach(function (s) {
        x.save(); x.translate(64 + s * 25 - 22, 34); x.scale(0.44, 0.44);
        SQ.Bears.paintEye(x, { iris: f[1], arc: f[1], lid: 0 }, 'focus', s);
        x.restore();
        x.fillStyle = f[2]; x.beginPath(); x.ellipse(64 + s * 43, 84, 9, 6, 0, 0, 7); x.fill();
      });
      x.strokeStyle = f[1]; x.lineWidth = 5; x.lineCap = 'round';
      x.beginPath(); x.moveTo(50, 88); x.quadraticCurveTo(64, 102, 78, 86); x.stroke();
      x.fillStyle = '#fff'; x.beginPath(); x.moveTo(68, 94); x.lineTo(76, 90); x.lineTo(74, 101); x.fill();
      engine.addTexture('foe_' + f[0], c);
    });
    engine._extraAssets = a;
    return a;
  }

  /* ------------------------------ Placement ------------------------------- */
  function golden(w, n, x, y, z) {
    w.goldenStars.push({ id: 'g' + w.id + '_' + n, x: x, y: y, z: z, collected: false, bob: n * 1.7 });
  }
  function relic(w, x, y, z) {
    w.relics.push({ id: 'r' + w.id, x: x, y: y, z: z, collected: false });
  }
  function cueFor(w, bear, x, y, z, item) {
    w.cues.push({ bear: bear, x: x, y: y, z: z, doneFn: function () { return item.collected; } });
  }
  var STONE = { 1: ['stone', [0.94, 0.88, 0.84, 1]], 2: ['stone', [0.62, 0.70, 0.82, 1]], 3: ['obsidian', [0.90, 0.74, 0.92, 1]], 4: ['obsidian', [0.90, 0.70, 0.76, 1]], 5: ['stone', [0.80, 0.74, 0.98, 1]] };

  // Sealed stone vault with a crystal door only Bao's Carrot Dash can smash
  function vault(w, n, x, y, z) {
    var st = STONE[w.id];
    function b(o) { o.tex = st[0]; o.tint = st[1]; H.addBoxSolid(w, o); }
    b({ x: x, y: y + 1.3, z: z - 1.45, w: 3.2, h: 2.6, d: 0.4 });
    b({ x: x - 1.4, y: y + 1.3, z: z - 0.1, w: 0.4, h: 2.6, d: 2.7 });
    b({ x: x + 1.4, y: y + 1.3, z: z - 0.1, w: 0.4, h: 2.6, d: 2.7 });
    b({ x: x, y: y + 2.78, z: z - 0.1, w: 3.6, h: 0.36, d: 3.3 });
    w.crystalCrates.push({ id: 'vault' + n, x: x, y: y + 1.3, z: z + 0.95, w: 2.4, h: 2.55, d: 0.7, broken: false, extra: true });
    golden(w, n, x, y + 1.25, z - 0.35);
    cueFor(w, 'bao', x, y + 4.0, z, w.goldenStars[w.goldenStars.length - 1]);
  }

  // Tall slim tower: only Ink's double jump (or a stack of Dot bubbles) gets up there
  function tower(w, n, x, baseY, topY, z) {
    var st = STONE[w.id], h = topY - baseY + 0.4;
    H.addBoxSolid(w, { x: x, y: topY - h / 2, z: z, w: 2.0, h: h, d: 2.0, tex: st[0], tint: st[1] });
    H.addBoxSolid(w, { x: x, y: topY + 0.02, z: z, w: 2.4, h: 0.3, d: 2.4, tex: st[0], tint: st[1] });
    golden(w, n, x, topY + 1.45, z);
    cueFor(w, 'ink', x, topY + 3.4, z, w.goldenStars[w.goldenStars.length - 1]);
  }

  var POPULATE = {
    1: function (engine, w) {
      var g = [0.80, 0.88, 0.64], r = [0.66, 0.54, 0.42];
      vault(w, 1, 0.4, 1.4, -29.6);
      tower(w, 2, -6.4, 2.2, 8.3, -55.0);
      golden(w, 3, 17.0, 7.0, -30.5);                       // sakura perch above Pop's cracked slab
      H.addIsland(engine, w, -23.6, 5.4, -86.0, 2.7, 2.7, 5.0, g, r, 41);
      relic(w, -23.6, 7.0, -86.0);
      w.foes.push(
        sprite('cloud', 4.0, 1.4, -19.6, 11.5, -19.6, 0.55),
        spinner('bamboo', 5.2, 2.2, -46.4, 2.6, 1.25),
        gust(4.5, 1.4, -38.2, 9, 8.5, 3.0, 5.2),
        boulder(-12.4, -0.6, 2.0, -83.4, 0.85, 4.6),
        sprite('cloud', -4.2, 6.0, -120.2, 4.2, -120.2, 0.70)
      );
    },
    2: function (engine, w) {
      var g = [0.42, 0.62, 0.50], r = [0.36, 0.42, 0.50];
      vault(w, 1, -14.0, 1.2, -33.1);
      tower(w, 2, 9.8, 2.0, 8.1, -63.6);
      H.addIsland(engine, w, -19.6, 5.4, -43.8, 3.4, 3.4, 12.0, g, r, 42);
      golden(w, 3, -19.6, 7.0, -43.8);                      // slab bounce launches up here
      H.addIsland(engine, w, 10.6, 4.0, 13.2, 2.7, 2.7, 11.0, g, r, 43);
      relic(w, 10.6, 5.6, 13.2);                            // hidden behind the start pier
      w.foes.push(
        sprite('storm', -10.2, 1.2, -32.4, -3.6, -32.4, 0.62),
        gust(-5.2, 1.6, -52.0, 10, 10, 3.6, 4.8),
        strike('bolt', 5.6, 2.0, -61.6, 3.6, 3.4),
        spinner('mast', 0, 3.6, -100.4, 2.9, 1.45),
        sprite('storm', -3.6, 2.0, -74.6, -0.9, -70.6, 0.60)
      );
    },
    3: function (engine, w) {
      var g = [0.70, 0.66, 0.86], r = [0.44, 0.36, 0.50];
      vault(w, 1, 9.4, 5.2, -86.0);
      tower(w, 2, 2.4, 4.6, 10.7, -60.0);
      // Shallow islet east of the geyser: beside the route, never in front of the view ahead
      H.addIsland(engine, w, 14.2, 8.2, -13.6, 2.9, 2.9, 2.8, g, r, 44, 'obsidian');
      golden(w, 3, 14.2, 9.8, -13.6);                       // glide here from the thermal geyser
      H.addIsland(engine, w, 26.6, 6.8, -33.0, 2.8, 2.8, 3.6, g, r, 45, 'obsidian');
      relic(w, 26.6, 8.4, -33.0);
      w.foes.push(
        sprite('ember', 6.4, 2.8, -22.0, 14.0, -22.0, 0.75),
        spinner('flame', -5.5, 4.6, -52.4, 2.8, 1.55),
        strike('rock', 3.0, 5.2, -83.4, 3.8, 2.9),
        boulder(-7.4, 7.4, 8.2, -113.4, 0.95, 4.0),
        sprite('ember', -9.0, 4.6, -55.4, -9.0, -52.0, 0.8)
      );
    },
    4: function (engine, w) {
      // Two phase-change drops (spawned by the boss) + one aerial perch; relic on the other perch
      var st = STONE[4];
      [[-12.4, -6.5], [12.4, -6.5]].forEach(function (p) {
        H.addBoxSolid(w, { x: p[0], y: 3.9, z: p[1], w: 2.8, h: 0.6, d: 2.8, tex: st[0], tint: st[1], emissive: [0.12, 0.04, 0.02] });
      });
      golden(w, 1, -12.4, 5.6, -6.5);
      cueFor(w, 'ink', -12.4, 7.4, -6.5, w.goldenStars[0]);
      golden(w, 2, 0, -50, 0); golden(w, 3, 0, -50, 0);
      w.goldenStars[1].hidden = w.goldenStars[2].hidden = true;
      relic(w, 12.4, 5.7, -6.5);
    },
    5: function (engine, w) {
      var g = [0.40, 0.68, 0.66], r = [0.44, 0.40, 0.60];
      vault(w, 1, -5.2, 0.6, -30.0);
      tower(w, 2, -7.6, 1.8, 9.9, -68.0);                   // double jump over from Ink's ledge
      golden(w, 3, 10.6, 6.2, -35.0);                       // perch above the cracked slab
      H.addIsland(engine, w, -16.4, 9.0, -96.0, 2.7, 2.7, 4.6, g, r, 56);
      relic(w, -16.4, 10.6, -96.0);                         // islet beside the main hall
      w.foes.push(
        sprite('cloud', -3.6, 0.6, -26.2, 3.6, -26.2, 0.6),
        spinner('bamboo', 0, 1.8, -57.2, 2.3, 1.2),
        gust(0, 6.4, -81.0, 9, 8.0, 2.8, 5.0),
        sprite('storm', -3.8, 7.4, -94.6, 3.8, -94.6, 0.65)
      );
    }
  };

  function sprite(style, ax, y, az, bx, bz, speed) {
    return { type: 'sprite', style: style, ax: ax, y: y, az: az, bx: bx, bz: bz, speed: speed, r: 0.62, alive: true, t: 0, x: ax, z: az, yaw: 0, pop: 0 };
  }
  function boulder(ax, bx, y, z, r, period) {
    return { type: 'boulder', ax: ax, bx: bx, y: y, z: z, r: r, period: period, t: 1.5, warn: 1.1, travel: 1.7, x: ax, active: false, dead: false };
  }
  function gust(x, y, z, w, d, force, period) {
    return { type: 'gust', x: x, y: y, z: z, w: w, d: d, force: force, period: period, warn: 1.1, blow: 1.35, t: 0, dir: 1, state: 'calm' };
  }
  function strike(style, x, y, z, rad, period) {
    return { type: 'strike', style: style, x: x, y: y, z: z, rad: rad, period: period, warn: 1.15, t: 0, tx: x, tz: z, state: 'calm', r: 1.45, fx: 0 };
  }
  function spinner(style, x, y, z, len, speed) {
    return { type: 'spinner', style: style, x: x, y: y, z: z, len: len, speed: speed, ang: 0, stun: 0 };
  }

  /* ------------------------------- Update --------------------------------- */
  function hit(game, x, z) { game.hurtFrom(x, z); }

  function updateFoes(game, dt) {
    var w = game.world, p = game.player, E = game.engine, P = E.particles;
    var hard = game.hardMode, sp = hard ? 1.45 : 1.0;
    var spec = SQ.BEAR_SPECS[p.bear];
    var colR = spec.radius, colH = p.rolling ? 0.76 : spec.height;
    var attacking = p.abilityHitActive || p.rolling || p.dashing;
    P.gustX = 0;

    for (var i = 0; i < w.foes.length; i++) {
      var f = w.foes[i];
      if (f.type === 'sprite') {
        if (!f.alive) { f.pop = Math.max(0, f.pop - dt * 3); continue; }
        f.t += dt * sp;
        var k = 0.5 - 0.5 * Math.cos(f.t * f.speed * 1.6), nx = M.lerp(f.ax, f.bx, k), nz = M.lerp(f.az, f.bz, k);
        var near = Math.hypot(p.x - nx, p.z - nz) < 5.5 && Math.abs(p.y - f.y) < 2.5;
        f.alert = M.damp(f.alert || 0, near ? 1 : 0, 6, dt);
        if (hard && near) {       // Hard Mode sprites lean toward the player
          var dl = Math.hypot(p.x - nx, p.z - nz) || 1;
          f.lx = M.damp(f.lx || 0, (p.x - nx) / dl * 1.6, 2, dt); f.lz = M.damp(f.lz || 0, (p.z - nz) / dl * 1.6, 2, dt);
        }
        f.x = nx + (f.lx || 0); f.z = nz + (f.lz || 0);
        f.yaw = M.dampAngle(f.yaw, near ? Math.atan2(p.x - f.x, p.z - f.z) : Math.atan2(f.bx - f.ax, f.bz - f.az) * (Math.sin(f.t * f.speed * 1.6) >= 0 ? 1 : -1), 6, dt);
        f.cy = f.y + 0.85 + Math.sin(f.t * 3) * 0.12;
        var d = Math.hypot(p.x - f.x, p.z - f.z);
        if (d < f.r + colR * 0.8 && p.y < f.cy + 0.75 && p.y + colH > f.cy - 0.55) {
          if (attacking || (p.vy < -1.5 && p.y > f.cy + 0.05)) {
            f.alive = false; f.pop = 1;
            if (!attacking) { p.vy = 10.5; p.squash = 1.28; p.doubleJumpUsed = false; }
            game.onFoeDefeated(f.x, f.cy, f.z, f.style);
          } else hit(game, f.x, f.z);
        }
      } else if (f.type === 'boulder') {
        f.t += dt;
        var per = f.period / (hard ? 1.35 : 1), cyc = f.t % per, run = (cyc - f.warn) / (f.travel / sp);
        f.warning = cyc < f.warn + 0.25;
        if (cyc < f.warn) { f.dead = false; f.active = false; f.x = f.ax; }
        else if (run <= 1 && !f.dead) {
          if (!f.active && f.soundOk !== false && Math.hypot(p.x - f.ax, p.z - f.z) < 20) SQ.Audio.play('boulder');
          f.active = true; f.x = M.lerp(f.ax, f.bx, run);
          f.h = f.y + f.r + Math.abs(Math.sin(run * 9)) * 0.22;
          if (Math.random() < 0.4 * P.density) P.spawn({ x: f.x, y: f.y + 0.15, z: f.z, vx: -1, vy: 1, vz: (Math.random() - 0.5) * 2, g: -2, r: 0.86, gr: 0.80, b: 0.70, a: 0.6, size: 0.34, life: 0.5 });
          if (Math.hypot(p.x - f.x, p.z - f.z) < f.r + colR * 0.75 && p.y < f.y + f.r * 1.8 && p.y + colH > f.y) {
            if (p.abilityHitActive) {
              f.dead = true; f.active = false;
              game.impact(f.x, f.h, f.z, 'rock');
              game.popup(f.x, f.h + 1.2, f.z, 'hit');
            } else hit(game, f.x, f.z);
          }
        } else f.active = false;
      } else if (f.type === 'gust') {
        f.t += dt;
        var gp = f.period / (hard ? 1.3 : 1), c2 = f.t % gp, calm = gp - f.warn - f.blow;
        if (Math.floor(f.t / gp) % 2 !== (f.dir < 0 ? 1 : 0)) f.dir = -f.dir;
        var prev = f.state;
        f.state = c2 < calm ? 'calm' : c2 < calm + f.warn ? 'warn' : 'blow';
        f.prog = f.state === 'warn' ? (c2 - calm) / f.warn : 0;
        var inside = Math.abs(p.x - f.x) < f.w / 2 && Math.abs(p.z - f.z) < f.d / 2 && Math.abs(p.y - f.y) < 5;
        if (f.state === 'blow') {
          if (prev !== 'blow' && Math.hypot(p.x - f.x, p.z - f.z) < 20) SQ.Audio.play('gust');
          if (Math.random() < 0.8 * P.density) P.spawn({
            x: f.x - f.dir * f.w * 0.55, y: f.y + 0.4 + Math.random() * 2.6, z: f.z + (Math.random() - 0.5) * f.d,
            vx: f.dir * 15, vy: 0, g: 0, drag: 1, shape: 2, rot: Math.PI / 2, ax: 0.16, ay: 3.4, size: 0.5, sizeEnd: 0.5, a: 0.75, r: 0.94, gr: 0.98, b: 1, life: 0.75 });
          if (inside) {
            P.gustX = f.dir * 6;
            // Mochi's cloud roll hugs the ground and ignores the wind entirely
            if (!(p.bear === 'mochi' && p.rolling)) p.x += f.dir * f.force * (hard ? 1.25 : 1) * dt;
          }
        }
      } else if (f.type === 'strike') {
        f.t += dt;
        if (f.fx > 0) f.fx = Math.max(0, f.fx - dt * 3);
        var sper = f.period / (hard ? 1.4 : 1), inZone = Math.hypot(p.x - f.x, p.z - f.z) < f.rad + 3 && Math.abs(p.y - f.y) < 4;
        if (f.state === 'calm' && f.t > sper - f.warn) {
          f.state = 'warn'; f.t = 0;
          var a = Math.random() * 6.28, rr = Math.random() * f.rad;
          f.tx = f.x + Math.cos(a) * rr; f.tz = f.z + Math.sin(a) * rr;
          if (inZone) {           // aims where you stand now, never where you will be
            var ddx = p.x - f.x, ddz = p.z - f.z, dd = Math.hypot(ddx, ddz) || 1, cl = Math.min(dd, f.rad);
            f.tx = f.x + ddx / dd * cl; f.tz = f.z + ddz / dd * cl;
            SQ.Audio.play('warn');
          }
        } else if (f.state === 'warn' && f.t >= f.warn) {
          f.state = 'calm'; f.t = 0; f.fx = 1;
          if (Math.hypot(p.x - f.tx, p.z - f.tz) < 18) {
            SQ.Audio.play(f.style === 'bolt' ? 'bolt' : 'popSmash');
            E.camera.shake(0.20, 0.18);
            P.burst([f.tx, f.y + 0.3, f.tz], 20, f.style === 'bolt'
              ? { r: 0.7, gr: 0.92, b: 1, speed: 6, upBias: 0.8, size: 0.34, life: 0.5, shape: 3 }
              : { r: 1, gr: 0.55, b: 0.18, speed: 5.5, upBias: 0.8, size: 0.38, life: 0.6 });
          }
          if (Math.hypot(p.x - f.tx, p.z - f.tz) < f.r + colR * 0.3 && p.y - f.y < 2.4 && p.y - f.y > -1) hit(game, f.tx, f.tz);
        }
      } else if (f.type === 'spinner') {
        if (f.stun > 0) { f.stun -= dt; continue; }
        f.ang += f.speed * sp * dt;
        var rx = p.x - f.x, rz = p.z - f.z, dist = Math.hypot(rx, rz);
        if (dist > f.len + 3 || p.y < f.y - 1 || p.y > f.y + 3) continue;
        if (p.bear === 'pop' && p.abilityHitActive && dist < 3.6) {   // Pop's smash jams the mechanism
          f.stun = 4.5; SQ.Audio.play('switch'); game.popup(f.x, f.y + 2, f.z, 'hit'); continue;
        }
        var ca = Math.cos(f.ang), sa = -Math.sin(f.ang);
        var along = Math.abs(rx * ca + rz * sa), perp = Math.abs(-rx * sa + rz * ca);
        if (along < f.len + 0.1 && perp < 0.18 + colR * 0.65 && p.y - f.y < 0.62) hit(game, p.x - rx * 0.2 + sa, p.z - rz * 0.2 - ca);
      }
    }
  }

  function updateCollectibles(game, dt, colH) {
    var w = game.world, p = game.player;
    function near(o) {
      return !o.collected && !o.hidden && Math.hypot(p.x - o.x, p.y + colH * 0.5 - o.y, p.z - o.z) < 1.6;
    }
    w.goldenStars.forEach(function (g) {
      if (g.drop) {                 // boss drops arc down and settle in front of the player
        g.vy -= 16 * dt; g.y += g.vy * dt;
        g.x = M.damp(g.x, g.drop[0], 2.4, dt); g.z = M.damp(g.z, g.drop[1], 2.4, dt);
        if (g.y < 1.4) { g.y = 1.4; if (g.vy < -4) g.vy *= -0.4; else g.drop = null; }
      }
      if (near(g)) { g.collected = true; game.onCollect('golden', g); }
    });
    w.relics.forEach(function (r) { if (near(r)) { r.collected = true; game.onCollect('relic', r); } });
  }

  /* ------------------------------- Render --------------------------------- */
  function pulse(t, s) { return 0.5 + 0.5 * Math.sin(t * s); }

  function render(engine, w, t, p) {
    var a = assets(engine), wa = H.ensureAssets(engine);
    function mat(x, y, z, rx, ry, rz, sx, sy, sz) { return M.m4TRS(M.mat4(), x, y, z, rx, ry, rz, sx, sy, sz); }
    function g(tint, tex) { return { tex: tex || 'white', tint: tint, unlit: true, transparent: true, noDepthWrite: true, castShadow: false }; }

    // Golden Honey Stars: amber star with a honey drop heart, halo ring and light pillar.
    // Ones already saved in an earlier run stay as a pale ghost.
    w.goldenStars.forEach(function (s) {
      if (s.collected || s.hidden) return;
      var nk = SQ.Worlds.nearScale(engine, s.x, s.y, s.z); if (nk < 0.05) return;
      var y = s.y + Math.sin(t * 2.4 + s.bob) * 0.16, al = s.ghost ? 0.42 : 1, spin = Math.sin(t * 1.3 + s.bob) * 0.75;
      engine.drawBillboard(s.x, y, s.z, (3.6 + pulse(t, 3) * 0.4) * nk, 'glowSoft', 0.34 * al);
      engine.draw(a.star, mat(s.x, y, s.z, 0, spin, 0, 1.25 * nk, 1.25 * nk, 1.25 * nk), {
        tex: 'white', tint: s.ghost ? [0.85, 0.80, 0.70, 0.45] : [1.0, 0.72, 0.10, 1], emissive: [0.42 * al, 0.22 * al, 0.0], spec: 1.1, shininess: 60, castShadow: !s.ghost });
      [1, -1].forEach(function (sd) {
        engine.draw(a.drop, mat(s.x + Math.sin(spin) * 0.24 * sd, y - 0.04, s.z + Math.cos(spin) * 0.24 * sd, 0, spin + (sd < 0 ? Math.PI : 0), 0, 1.15 * nk, 1.15 * nk, 0.7 * nk), {
          tex: 'white', tint: s.ghost ? [1, 1, 1, 0.5] : [1, 1, 1, 1], emissive: [0.30, 0.10, 0], spec: 1.2, shininess: 80, castShadow: false });
      });
      if (!s.ghost) {
        engine.draw(a.ring, mat(s.x, y, s.z, 1.2, t * 0.9, 0, 1.25 * nk, nk, 1.25 * nk), { tex: 'white', tint: [1, 0.86, 0.36, 1], emissive: [0.5, 0.35, 0.05], castShadow: false });
        engine.draw(a.beam, mat(s.x, y + 5.4, s.z, 0, 0, 0, 0.8, 9, 0.8), g([1.0, 0.80, 0.30, 0.34 + 0.10 * pulse(t, 2)], 'beam'));
      }
      engine.drawBlobShadow(s.x, s.y - 1.42, s.z, 0.7, 0.4);
    });

    // Secret Sky Relic: two-tone crystal inside counter-rotating rings
    w.relics.forEach(function (r) {
      if (r.collected || r.hidden) return;
      var y = r.y + Math.sin(t * 1.8) * 0.18, al = r.ghost ? 0.4 : 1;
      engine.drawBillboard(r.x, y, r.z, 4.2 + pulse(t, 2.2) * 0.6, 'glowSoft', 0.32 * al);
      engine.draw(a.gem, mat(r.x, y, r.z, 0, t * 1.1, 0.16, 1, 1.05, 1), { tex: 'white', tint: [1, 1, 1, r.ghost ? 0.45 : 1], emissive: [0.18 * al, 0.30 * al, 0.46 * al], spec: 1.4, shininess: 90, plush: 0.8 });
      engine.draw(a.ring, mat(r.x, y, r.z, 0.5, t * 1.6, 0.4, 1.0, 1, 1.0), g([0.45, 0.95, 1.0, 0.9 * al]));
      engine.draw(a.ring, mat(r.x, y, r.z, -0.7, -t * 1.2, 0.2, 1.3, 1, 1.3), g([0.80, 0.55, 1.0, 0.85 * al]));
      if (!r.ghost && Math.random() < 0.12) engine.particles.spawn({ x: r.x + (Math.random() - 0.5) * 2, y: y - 0.6, z: r.z + (Math.random() - 0.5) * 2, vy: 0.9, g: 0, shape: 3, size: 0.28, life: 1.2, r: 0.7, gr: 0.9, b: 1 });
      engine.drawBlobShadow(r.x, r.y - 1.55, r.z, 0.7, 0.35);
    });

    for (var i = 0; i < w.foes.length; i++) {
      var f = w.foes[i];
      if (p && Math.abs(f.z !== undefined ? f.z - p[2] : f.az - p[2]) > 75) continue;
      if (f.type === 'sprite') renderSprite(engine, wa, f, t, mat, g);
      else if (f.type === 'boulder') {
        var midX = (f.ax + f.bx) / 2, L = Math.abs(f.bx - f.ax);
        if (f.warning) {
          engine.draw(engine.gpuPlane, mat(midX, f.y + 0.12, f.z, 0, 0, 0, L, 1, f.r * 2), {
            tex: 'warnLane', tint: [1.0, 0.45, 0.15, 0.55 + 0.4 * pulse(t, 14)], uvScale: [Math.round(L / 1.7), 1], uvOffset: [-t * 1.6, 0],
            unlit: true, transparent: true, noDepthWrite: true, castShadow: false });
        }
        if (f.active) {
          engine.draw(a.rock, mat(f.x, f.h, f.z, 0, 0, -f.x / f.r, f.r, f.r, f.r), {
            tex: w.id === 3 ? 'lava' : 'rock', tint: w.id === 3 ? [1, 0.86, 0.8, 1] : [0.95, 0.88, 0.80, 1], emissive: w.id === 3 ? [0.35, 0.10, 0.02] : [0, 0, 0], plush: 0.15, spec: 0.12 });
          engine.drawBlobShadow(f.x, f.y + 0.06, f.z, f.r * 1.25, 0.7);
        }
      } else if (f.type === 'gust') {
        if (f.state !== 'calm') {
          var on = f.state === 'blow';
          engine.draw(engine.gpuPlane, mat(f.x, f.y + (w.id === 2 ? 0.55 : 0.75), f.z, 0, f.dir > 0 ? 0 : Math.PI, 0, f.w * 0.72, 1, f.d * 0.36), {
            tex: 'warnLane', tint: on ? [0.75, 0.95, 1.0, 0.30] : [1.0, 0.95, 0.55, 0.30 + 0.45 * pulse(t, 13)], uvScale: [4, 1], uvOffset: [-t * (on ? 3 : 1), 0],
            unlit: true, transparent: true, noDepthWrite: true, castShadow: false });
        }
      } else if (f.type === 'strike') {
        var c = f.style === 'bolt' ? [0.45, 0.85, 1.0] : [1.0, 0.42, 0.12];
        if (f.state === 'warn') {
          var k = f.t / f.warn;
          engine.drawDecal('warnRing', f.tx, f.y + 0.14, f.tz, f.r * 2, f.r * 2, t, [c[0], c[1], c[2], 0.65 + 0.35 * pulse(t, 18)]);
          engine.drawDecal('warnFill', f.tx, f.y + 0.13, f.tz, f.r * 2 * k, f.r * 2 * k, 0, [c[0], c[1], c[2], 0.55]);
          if (f.style === 'rock' && k > 0.35) {
            var ry = f.y + 16 * (1 - Math.pow((k - 0.35) / 0.65, 2)) + 0.7;
            engine.draw(a.rock, mat(f.tx, ry, f.tz, t * 5, t * 4, 0, 0.8, 0.8, 0.8), { tex: 'lava', tint: [1, 0.9, 0.8, 1], emissive: [0.6, 0.2, 0.03] });
          }
        }
        if (f.style === 'bolt' && f.fx > 0) {
          engine.draw(a.beam, mat(f.tx, f.y + 9, f.tz, 0, 0, 0, 0.55 * f.fx, 18, 0.55 * f.fx), g([1, 1, 1, f.fx]));
          engine.draw(a.beam, mat(f.tx, f.y + 9, f.tz, 0, 0, 0, 1.7 * f.fx, 18, 1.7 * f.fx), g([0.55, 0.85, 1.0, f.fx * 0.5]));
        }
      } else if (f.type === 'spinner') {
        var hot = f.style === 'flame', off = f.stun > 0;
        var col = hot ? [1.0, 0.62, 0.30, 1] : f.style === 'bamboo' ? [0.72, 0.90, 0.46, 1] : [0.86, 0.72, 0.56, 1];
        var by = f.y + 0.42;
        engine.draw(wa.cyl, mat(f.x, f.y + 0.35, f.z, 0, 0, 0, 0.75, 0.9, 0.75), { tex: hot ? 'obsidian' : 'stone', tint: [0.85, 0.80, 0.80, 1] });
        engine.draw(wa.sphere, mat(f.x, f.y + 0.95, f.z, 0, f.ang, 0, 0.55, 0.55, 0.55), { tex: 'white', tint: off ? [0.5, 0.95, 0.6, 1] : [1.0, 0.34, 0.26, 1], emissive: off ? [0.1, 0.4, 0.15] : [0.4 * pulse(t, 8), 0.05, 0.03], spec: 0.8 });
        engine.draw(wa.cyl, mat(f.x, by, f.z, 0, f.ang, Math.PI / 2, 0.32, f.len * 2, 0.32), { tex: hot ? 'lava' : 'wood', tint: col, emissive: hot ? [0.5, 0.16, 0.02] : [0, 0, 0] });
        // Striped danger tips + swept-area ring on the floor
        [1, -1].forEach(function (s) {
          engine.draw(wa.sphere, mat(f.x + Math.cos(f.ang) * f.len * s, by, f.z - Math.sin(f.ang) * f.len * s, 0, 0, 0, 0.62, 0.62, 0.62), { tex: 'white', tint: hot ? [1, 0.80, 0.25, 1] : [1.0, 0.42, 0.34, 1], emissive: [0.25, 0.08, 0.02], spec: 0.6 });
        });
        if (!off) engine.drawDecal('warnRing', f.x, f.y + 0.11, f.z, f.len * 2.35, f.len * 2.35, f.ang * 0.3, [1.0, 0.55, 0.30, 0.34]);
      }
    }
  }

  function renderSprite(engine, wa, f, t, mat, g) {
    if (!f.alive) return;
    var al = f.alert || 0, y = f.cy || f.y + 0.85, wob = 1 + Math.sin(t * 6) * 0.04 + al * 0.05 * Math.sin(t * 22);
    var tint = f.style === 'cloud' ? [1.0, 0.97 - al * 0.12, 1.0 - al * 0.08, 1] : f.style === 'storm' ? [0.46, 0.54, 0.78, 1] : [1.0, 0.52, 0.24, 1];
    var em = f.style === 'storm' ? [0.04, 0.10, 0.22 + 0.2 * al] : f.style === 'ember' ? [0.40, 0.12, 0.02] : [0.06, 0.05, 0.08];
    engine.draw(wa.cloud, mat(f.x, y, f.z, 0, f.yaw, 0, 0.50 * wob, 0.62 / wob, 0.46 * wob), { tex: 'white', tint: tint, emissive: em, plush: 0.8, spec: 0.05 });
    if (f.style === 'ember') engine.draw(wa.sphere, mat(f.x, y + 0.75, f.z, 0, t * 3, 0, 0.5, 0.8 + 0.2 * Math.sin(t * 15), 0.5), g([1, 0.52, 0.14, 0.92]));
    var fx = Math.sin(f.yaw), fz = Math.cos(f.yaw);
    engine.draw(engine.gpuQuad, mat(f.x + fx * 0.62, y + 0.05, f.z + fz * 0.62, 0, f.yaw, 0, 1.12, 1.12, 1), { tex: 'foe_' + f.style, unlit: true, transparent: true, noDepthWrite: true, castShadow: false });
    if (al > 0.4) engine.drawBillboard(f.x, y + 1.25, f.z, 0.75, 'fx_alert', al);
    engine.drawBlobShadow(f.x, f.y + 0.06, f.z, 0.85, 0.6);
  }

  SQ.Extras = {
    // Shared assets must outlive any single world, so they bypass the per-world mesh recorder
    prepare: function (engine) {
      var rec = engine.uploadMesh;
      delete engine.uploadMesh;
      assets(engine);
      engine.uploadMesh = rec;
    },
    populate: function (engine, w) {
      if (POPULATE[w.id]) POPULATE[w.id](engine, w);
    },
    update: function (game, dt, colH) { updateFoes(game, dt); updateCollectibles(game, dt, colH); },
    render: render
  };
})();
