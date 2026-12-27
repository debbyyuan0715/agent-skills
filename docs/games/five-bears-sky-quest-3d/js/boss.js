/* ============================================================================
 * Five Bears Sky Quest 3D — js/boss.js
 * Full Commercial-Grade 3-Phase 3D Boss Fight: "Magma Oni King"
 * Clear, iconic Oni silhouette: crimson volcanic skin, broad spiked pauldrons,
 * expressive horned Oni face (glowing eyes, heavy brow, open mouth with 4
 * sharp ivory fangs, two sweeping golden-ivory horns), muscular arms, sturdy
 * stomping legs, gold-trimmed battle sash, and pulsing chest/back weakpoint.
 * Attacks: sweeping fire breath (sector warning), meteor rain (ring warnings),
 * shockwave stomp (jump over the ring). Phase changes roar, flash and knock back.
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});
  var M = SQ.Math;
  var Mesh = SQ.Mesh;

  function buildOniMeshes(engine) {
    var m = {};
    var oniRed = [0.84, 0.26, 0.22];
    var armorDark = [0.28, 0.24, 0.34];
    var gold = [1.0, 0.78, 0.24];
    var hornCol = [1.0, 0.92, 0.68];

    // Broad muscular torso + golden chest rim + crimson/gold Oni waist sash
    var torso = Mesh.transform(Mesh.plushBody(1.55, 1.35, 2.75, 14, 12), 0, 0.2, 0, 0, 0, 0, 1.08, 1, 0.88, oniRed);
    var shL = Mesh.transform(Mesh.sphere(0.95, 10, 8, 1.25, 0.85, 1.0), -1.88, 1.18, 0, 0, 0, 0.25, 1, 1, 1, armorDark);
    var shR = Mesh.transform(Mesh.sphere(0.95, 10, 8, 1.25, 0.85, 1.0), 1.88, 1.18, 0, 0, 0, -0.25, 1, 1, 1, armorDark);
    var spk = Mesh.cylinder(0.03, 0.22, 0.65, 6);
    var spkL = Mesh.transform(spk, -2.35, 1.68, 0, 0, 0, 0.55, 1, 1, 1, gold);
    var spkR = Mesh.transform(spk, 2.35, 1.68, 0, 0, 0, -0.55, 1, 1, 1, gold);
    var sash = Mesh.transform(Mesh.cylinder(1.48, 1.72, 0.85, 12), 0, -1.05, 0, 0, 0, 0, 1.02, 1, 0.92, armorDark);
    var belt = Mesh.transform(Mesh.torus(1.52, 0.22, 16, 7), 0, -0.78, 0, 0, 0, 0, 1.02, 1, 0.92, gold);
    m.torso = engine.uploadMesh(Mesh.merge([torso, shL, shR, spkL, spkR, sash, belt]));

    // Expressive Horned Oni Head (crimson face, dark fierce brow, wide mouth, 4 white fangs, 2 huge curved horns!)
    var skull = Mesh.transform(Mesh.sphere(1.22, 14, 10, 1.14, 0.98, 1.02), 0, 0.08, 0, 0, 0, 0, 1, 1, 1, oniRed);
    var browL = Mesh.transform(Mesh.box(0.88, 0.26, 0.55), -0.48, 0.44, 0.96, 0.12, 0, -0.32, 1, 1, 1, armorDark);
    var browR = Mesh.transform(Mesh.box(0.88, 0.26, 0.55), 0.48, 0.44, 0.96, 0.12, 0, 0.32, 1, 1, 1, armorDark);
    var nose = Mesh.transform(Mesh.sphere(0.24, 8, 6, 1.2, 0.85, 0.95), 0, 0.02, 1.18, 0, 0, 0, 1, 1, 1, [0.95, 0.36, 0.28]);
    var mouthCav = Mesh.transform(Mesh.box(1.22, 0.42, 0.45), 0, -0.44, 0.98, 0, 0, 0, 1, 1, 1, [0.14, 0.04, 0.06]);
    var chin = Mesh.transform(Mesh.box(1.36, 0.28, 0.72), 0, -0.72, 0.82, 0, 0, 0, 1, 1, 1, oniRed);
    var hornL = Mesh.transform(Mesh.horn(1.95, 0.34, -0.72), -0.68, 0.86, 0.18, 0.24, 0, 0.36, 1, 1, 1, hornCol);
    var hornR = Mesh.transform(Mesh.horn(1.95, 0.34, 0.72), 0.68, 0.86, 0.18, 0.24, 0, -0.36, 1, 1, 1, hornCol);
    // 4 sharp ivory Oni fangs (2 upper downward, 2 lower upward tusks!)
    var fangUp = Mesh.cylinder(0.02, 0.15, 0.44, 6);
    var fangDn = Mesh.cylinder(0.14, 0.02, 0.36, 6);
    var fUL = Mesh.transform(fangUp, -0.44, -0.42, 1.24, 0.1, 0, 0.14, 1, 1, 1, [1, 0.98, 0.90]);
    var fUR = Mesh.transform(fangUp, 0.44, -0.42, 1.24, 0.1, 0, -0.14, 1, 1, 1, [1, 0.98, 0.90]);
    var fDL = Mesh.transform(fangDn, -0.22, -0.36, 1.20, 0, 0, 0, 1, 1, 1, [1, 0.98, 0.90]);
    var fDR = Mesh.transform(fangDn, 0.22, -0.36, 1.20, 0, 0, 0, 1, 1, 1, [1, 0.98, 0.90]);
    m.head = engine.uploadMesh(Mesh.merge([skull, browL, browR, nose, mouthCav, chin, hornL, hornR, fUL, fUR, fDL, fDR]));

    var eye = Mesh.sphere(0.25, 10, 8, 1.28, 0.72, 0.62);
    m.eyes = engine.uploadMesh(Mesh.merge([
      Mesh.transform(eye, -0.48, 0.16, 1.16, 0, -0.18, -0.20, 1, 1, 1, [1, 1, 1]),
      Mesh.transform(eye, 0.48, 0.16, 1.16, 0, 0.18, 0.20, 1, 1, 1, [1, 1, 1])
    ]));

    // Muscular Arm + Gold Bracer + Molten Fist
    var upper = Mesh.transform(Mesh.capsule(0.46, 1.22, 10, 5), 0, -0.78, 0, 0, 0, 0, 1, 1, 1, oniRed);
    var bracer = Mesh.transform(Mesh.cylinder(0.54, 0.56, 0.36, 10), 0, -1.35, 0.05, 0, 0, 0, 1, 1, 1, gold);
    var fist = Mesh.transform(Mesh.sphere(0.76, 10, 8, 1.1, 1.0, 1.15), 0, -1.85, 0.18, 0, 0, 0, 1, 1, 1, [1.0, 0.58, 0.22]);
    m.arm = engine.uploadMesh(Mesh.merge([upper, bracer, fist]));

    // Sturdy Oni Leg + Armored Greave + Stomping Foot
    var thigh = Mesh.transform(Mesh.capsule(0.48, 0.92, 10, 5), 0, -0.58, 0, 0, 0, 0, 1, 1, 1, oniRed);
    var greave = Mesh.transform(Mesh.cylinder(0.52, 0.58, 0.55, 10), 0, -1.18, 0.04, 0, 0, 0, 1, 1, 1, armorDark);
    var foot = Mesh.transform(Mesh.sphere(0.56, 10, 7, 1.1, 0.55, 1.48), 0, -1.52, 0.26, 0, 0, 0, 1, 1, 1, armorDark);
    m.leg = engine.uploadMesh(Mesh.merge([thigh, greave, foot]));

    // Weakpoint Crystal Core + Gold Medallion Frame (chest & back!)
    var coreGem = Mesh.star(0.76, 0.42, 0.38);
    m.weakpoint = engine.uploadMesh(Mesh.merge([
      Mesh.transform(coreGem, 0, 0.22, 1.44, 0, 0, 0, 1, 1, 1, [1, 1, 1]),
      Mesh.transform(coreGem, 0, 0.22, -1.44, 0, Math.PI, 0, 1, 1, 1, [1, 1, 1])
    ]));

    // Cooling Crystal Pillar, Boulder, Sleek Fire Breath Jet, Frost Beam
    m.crystalPillar = engine.uploadMesh(Mesh.crystal());
    m.pedestal = engine.uploadMesh(Mesh.cylinder(1.0, 1.25, 0.7, 8));
    m.boulder = engine.uploadMesh(Mesh.sphere(1.0, 10, 8));
    // Sleek angled flame jet starting forward of his jaw so it NEVER obscures his face/torso!
    m.fireBeam = engine.uploadMesh(Mesh.transform(Mesh.cylinder(0.24, 1.05, 11.5, 10), 0, 0, 6.8, Math.PI * 0.5 + 0.18, 0, 0, 1, 1, 1));
    m.frostBeam = engine.uploadMesh(Mesh.transform(Mesh.cylinder(0.28, 0.28, 1.0, 8), 0, 0, 0.5, Math.PI * 0.5, 0, 0, 1, 1, 1));
    // Encore only: magma crown (gold band, molten spikes, ruby)
    m.crownBand = engine.uploadMesh(Mesh.merge([
      Mesh.transform(Mesh.cylinder(0.98, 0.86, 0.34, 16), 0, 1.20, 0, 0, 0, 0, 1, 1, 1, gold),
      Mesh.transform(Mesh.torus(0.98, 0.09, 20, 8), 0, 1.36, 0, 0, 0, 0, 1, 1, 1, [1, 0.9, 0.5]),
      Mesh.transform(Mesh.sphere(0.20, 10, 8), 0, 1.22, 0.93, 0, 0, 0, 1, 1.2, 0.7, [0.5, 0.95, 1])
    ]));
    var spikes = [];
    for (var ci = 0; ci < 8; ci++) {
      var ca = ci / 8 * Math.PI * 2, tall = ci % 2 ? 0.75 : 1.15;
      spikes.push(Mesh.transform(Mesh.cylinder(0.02, 0.24, tall, 6), Math.sin(ca) * 0.86, 1.36 + tall / 2, Math.cos(ca) * 0.86, 0, 0, 0, 1, 1, 1));
    }
    m.crownSpikes = engine.uploadMesh(Mesh.merge(spikes));
    return m;
  }

  var SWEEP = 1.85;               // radians covered by one fire breath
  var WAVE_SPEED = 9.5, WAVE_MAX = 17;
  var ENCORE_WAVE = 1.35, ENCORE_GAP = 0.95;   // faster ring, and an echo ring this many seconds later

  // Flat fan (sector) for the breath warning: spans yaw 0..SWEEP from the boss
  function sectorGeo(r0, r1, span) {
    var g = { pos: [], norm: [], uv: [], col: [], idx: [] }, n = 28;
    for (var i = 0; i <= n; i++) {
      var a = span * i / n;
      [r0, r1].forEach(function (r, k) {
        g.pos.push(Math.sin(a) * r, 0, Math.cos(a) * r); g.norm.push(0, 1, 0);
        g.uv.push(i / n * 6, k); g.col.push(1, 1, 1);
      });
      if (i < n) { var b = i * 2; g.idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
    }
    return g;
  }

  var Boss = {
    active: false,
    hard: false,
    encore: false,
    wave: null,
    hp: 0,
    maxHp: 9,
    phase: 1,
    pos: [0, 2.75, -5.8],
    yaw: 0,
    state: 'idle',
    stateTimer: 0,
    hurtTimer: 0,
    time: 0,
    defeatDrop: 0,
    sweepStartYaw: 0,
    sweepYaw: 0,
    sweepDir: 1,
    boulders: [],
    crystals: [],
    attackCycle: 0,
    _meshes: null,

    init: function (worldData, engine, hard, encore) {
      this.active = !!(worldData && worldData.id === 4);
      this.hard = !!hard;
      this.encore = !!encore;
      this.maxHp = this.hard ? 12 : 9;
      this.wave = null;

      this.hp = this.active ? this.maxHp : 0;
      this.phase = 1;
      this.pos = [0, 2.75, -5.8];
      this.yaw = 0;
      this.state = 'idle';
      this.stateTimer = 1.6;
      this.hurtTimer = 0;
      this.time = 0;
      this.defeatDrop = 0;
      this.boulders = [];
      this.attackCycle = 0;
      this.wave2 = null;
      this.waveQueue = 0;
      if (SQ.Audio && SQ.Audio.setIntensity) SQ.Audio.setIntensity(0);

      // 3 Cooling Crystal Pedestals arranged around colosseum rim with open center sightline
      this.crystals = [];
      for (var i = 0; i < 3; i++) {
        var ang = (i / 3) * Math.PI * 2 - Math.PI * 0.5;
        this.crystals.push({
          id: 'cool_' + i,
          x: Math.cos(ang) * 10.2,
          z: Math.sin(ang) * 10.2,
          ready: true,
          cooldown: 0,
          beamTimer: 0
        });
      }

      if (engine && !this._meshes) {
        this._meshes = buildOniMeshes(engine);
        this._meshes.sector = engine.uploadMesh(sectorGeo(2.2, 13.5, SWEEP));
        this._meshes.waveRing = engine.uploadMesh(Mesh.torus(1, 0.055, 48, 8));
      }
    },

    reset: function () {
      if (!this.active) return;
      this.hp = this.maxHp;
      this.phase = 1;
      this.state = 'idle';
      this.stateTimer = 1.6;
      this.hurtTimer = 0;
      this.defeatDrop = 0;
      this.boulders = [];
      this.wave = this.wave2 = null;
      this.waveQueue = 0;
      for (var i = 0; i < this.crystals.length; i++) {
        this.crystals[i].ready = true;
        this.crystals[i].cooldown = 0;
        this.crystals[i].beamTimer = 0;
      }
    },

    _updatePhase: function (game) {
      var prev = this.phase;
      this.phase = this.hp <= this.maxHp / 3 ? 3 : this.hp <= this.maxHp * 2 / 3 ? 2 : 1;
      if (this.phase > prev && this.hp > 0) {
        // Transition: brief invulnerable roar with flash, shake, knock-back and a golden star drop
        this.state = 'phaseShift';
        this.stateTimer = 1.7;
        this.boulders.length = 0;
        this.wave = null;
        if (SQ.Audio) { SQ.Audio.play('bossRoar'); SQ.Audio.setIntensity(this.phase - 1); }
        if (game && game.onBossPhase) game.onBossPhase(this.phase, this.pos);
        for (var i = 0; i < this.crystals.length; i++) {
          this.crystals[i].ready = true;
          this.crystals[i].cooldown = 0;
        }
      }
    },

    stun: function (crystal, game) {
      if (!this.active || this.hp <= 0 || this.state === 'phaseShift') return;
      this.state = 'stunned';
      this.stateTimer = this.hard ? 4.6 : 6.2;
      this.boulders.length = 0;
      this.wave = null;
      if (crystal) {
        crystal.ready = false;
        crystal.cooldown = 11.0;
        crystal.beamTimer = 0.85;
      }
      if (SQ.Audio) SQ.Audio.play('bossStun');
      if (game && game.engine) {
        game.engine.camera.shake(0.35, 0.30);
        game.engine.particles.burst(this.pos, 34, { r: 0.45, gr: 0.92, b: 1.0, speed: 6.5, upBias: 0.6, size: 0.44, life: 0.9 });
      }
    },

    damage: function (n, game) {
      if (!this.active || this.hp <= 0) return;
      var amt = Math.max(1, n || 1);
      this.hp = Math.max(0, this.hp - amt);
      this.hurtTimer = 0.55;
      this._updatePhase(game);
      if (game && game.engine) {
        if (game.hitStop) game.hitStop(this.hp <= 0 ? 0.22 : 0.09);
        if (game.popup) game.popup(this.pos[0], this.pos[1] + 3.0, this.pos[2] + 1.6, 'dmg' + Math.min(9, amt));
        game.engine.camera.shake(0.45, 0.32);
        game.engine.particles.burst(this.pos, 32, { r: 1.0, gr: 0.78, b: 0.22, speed: 7.0, upBias: 0.8, size: 0.45, life: 0.85 });
      }
      if (SQ.Audio) SQ.Audio.play('bossHit');
      if (this.hp <= 0) {
        this.state = 'defeat';
        this.stateTimer = 2.0;
        this.boulders.length = 0;
        this.wave = this.wave2 = null;
        if (SQ.Audio) SQ.Audio.play('bossRoar');
        if (game && game.onWorldClear) game.onWorldClear();
      } else if (this.state === 'stunned' && this.stateTimer > 1.2) {
        this.stateTimer = Math.min(this.stateTimer, 1.5);
      }
    },

    update: function (dt, player, game) {
      if (!this.active) return;
      this.time += dt;
      if (this.hurtTimer > 0) this.hurtTimer = Math.max(0, this.hurtTimer - dt);

      if (this.state === 'defeat') {
        // Slumps onto the colosseum floor visibly (stays visible behind celebrating 5 bears!)
        this.defeatDrop = Math.min(1.65, this.defeatDrop + dt * 2.2);
        return;
      }
      if (this.hp <= 0) return;

      var toPX = player ? (player.x - this.pos[0]) : 0;
      var toPZ = player ? (player.z - this.pos[2]) : 1;
      var playerYaw = Math.atan2(toPX, toPZ);

      for (var ci = 0; ci < this.crystals.length; ci++) {
        var cr = this.crystals[ci];
        if (cr.beamTimer > 0) cr.beamTimer = Math.max(0, cr.beamTimer - dt);
        if (!cr.ready) {
          cr.cooldown -= dt;
          if (cr.cooldown <= 0) cr.ready = true;
        } else if (player && this.state !== 'stunned' && this.state !== 'phaseShift') {
          var dc = Math.hypot(player.x - cr.x, player.z - cr.z);
          if (dc < 2.5 && (player.abilityHitActive || player.rolling || player.abilityTimer > 0)) {
            this.stun(cr, game);
          }
        }
      }

      this.stateTimer -= dt;
      var speedMul = (this.phase === 3 ? 1.35 : this.phase === 2 ? 1.15 : 1.0) * (this.hard ? 1.22 : 1);
      this._updateWave(dt, player, game);

      if (this.state === 'idle') {
        this.yaw = M.dampAngle(this.yaw, playerYaw, 3.2, dt);
        this.pos[1] = 2.75 + Math.sin(this.time * 2.6 * speedMul) * 0.14;
        if (this.stateTimer <= 0) {
          this.attackCycle++;
          var tier = this.phase + (this.hard ? 1 : 0), turn = this.attackCycle % 3;
          if ((tier >= 3 && turn === 0) || (this.encore && this.attackCycle % 2 === 1)) {   // Encore: every other move is a shockwave
            this.state = 'stompTelegraph';
            this.stateTimer = 1.15 / speedMul;
            if (SQ.Audio) SQ.Audio.play('warn');
          } else if (tier >= 2 && (this.attackCycle % 2 === 0)) {
            this.state = 'boulderTelegraph';
            this.stateTimer = 1.25 / speedMul;
            this.telegraphTotal = this.stateTimer;
            this._spawnBoulders(player, (this.phase === 3 ? 7 : 5) + (this.hard ? 2 : 0));
            if (SQ.Audio) SQ.Audio.play('bossRumble');
          } else {
            this.state = 'breathTelegraph';
            this.stateTimer = this.telegraphTotal = 1.25 / speedMul;
            this.sweepDir = (this.attackCycle % 2 === 0) ? 1 : -1;
            this.sweepStartYaw = playerYaw - this.sweepDir * 0.85;
            this.sweepYaw = this.sweepStartYaw;
            this.yaw = this.sweepYaw;
            if (SQ.Audio) SQ.Audio.play('bossRumble');
          }
        }
      } else if (this.state === 'breathTelegraph') {
        this.yaw = M.dampAngle(this.yaw, this.sweepStartYaw, 6, dt);
        this.pos[1] = 2.95 + Math.sin(this.time * 16) * 0.08;
        if (this.stateTimer <= 0) {
          this.state = 'breathSweep';
          this.stateTimer = 1.9 / speedMul;
          if (SQ.Audio) SQ.Audio.play('bossFire');
        }
      } else if (this.state === 'breathSweep') {
        var frac = 1 - Math.max(0, this.stateTimer / (1.9 / speedMul));
        this.sweepYaw = this.sweepStartYaw + this.sweepDir * frac * SWEEP;
        this.yaw = this.sweepYaw;
        var fx = Math.sin(this.sweepYaw), fz = Math.cos(this.sweepYaw);
        if (game && game.engine && Math.random() < 0.75) {
          var dist = 3.0 + Math.random() * 10.0;
          game.engine.particles.spawn({
            x: this.pos[0] + fx * dist, y: 0.9 + Math.random() * 0.7, z: this.pos[2] + fz * dist,
            vx: fx * 4, vy: 1.6, vz: fz * 4, g: -1,
            r: 1.0, gr: 0.45 + Math.random() * 0.4, b: 0.08, size: 0.42, life: 0.32
          });
        }
        if (player && player.hurtTimer <= 0 && player.y < 2.2) {
          var dx = player.x - this.pos[0], dz = player.z - this.pos[2];
          var proj = dx * fx + dz * fz;
          var perp = Math.abs(dx * fz - dz * fx);
          if (proj > 2.2 && proj < 13.5 && perp < 1.35) {
            game.damagePlayerFromBoss(this.pos[0], this.pos[2]);
          }
        }
        if (this.stateTimer <= 0) {
          this.state = 'idle';
          this.stateTimer = 2.1 / speedMul;
        }
      } else if (this.state === 'stompTelegraph') {
        // Crouches, leaps, then slams down: the expanding ring must be jumped
        this.pos[1] = this.stateTimer > 0.45 ? 2.45 + Math.sin(this.time * 30) * 0.05 : 2.75 + Math.sin((0.45 - this.stateTimer) / 0.45 * Math.PI) * 3.0;
        if (this.stateTimer <= 0) {
          this.pos[1] = 2.75;
          this.state = 'stomp';
          this.stateTimer = 1.5;
          this.wave = { r: 1.6, hit: false };
          this.waveQueue = this.encore ? ENCORE_GAP : this.phase === 3 && this.hard ? 0.55 : 0;
          if (SQ.Audio) SQ.Audio.play('stomp');
          if (game && game.engine) {
            game.engine.camera.shake(0.55, 0.35);
            game.engine.particles.burst([this.pos[0], 0.4, this.pos[2]], 34, { r: 1, gr: 0.6, b: 0.2, speed: 9, upBias: 0.25, size: 0.5, life: 0.7 });
          }
        }
      } else if (this.state === 'stomp') {
        this.pos[1] = 2.75;
        if (this.stateTimer <= 0) { this.state = 'idle'; this.stateTimer = 2.0 / speedMul; }
      } else if (this.state === 'phaseShift') {
        this.yaw = M.dampAngle(this.yaw, playerYaw, 5, dt);
        this.pos[1] = 3.1 + Math.sin(this.time * 34) * 0.10;
        if (game && game.engine && Math.random() < 0.8) {
          var pa = Math.random() * 6.28;
          game.engine.particles.spawn({ x: this.pos[0] + Math.cos(pa) * 2.4, y: 0.4, z: this.pos[2] + Math.sin(pa) * 2.4, vy: 7, g: 0, shape: 3, r: 1, gr: 0.6, b: 0.2, size: 0.6, life: 0.7 });
        }
        if (this.stateTimer <= 0) { this.state = 'idle'; this.stateTimer = 1.0; }
      } else if (this.state === 'boulderTelegraph') {
        this.pos[1] = 3.1 + Math.sin(this.time * 12) * 0.12;
        if (this.stateTimer <= 0) {
          this.state = 'boulderFall';
          this.stateTimer = 1.65;
          if (game && game.engine) game.engine.camera.shake(0.32, 0.25);
        }
      } else if (this.state === 'boulderFall') {
        this.pos[1] = 2.75;
        for (var bi = this.boulders.length - 1; bi >= 0; bi--) {
          var bl = this.boulders[bi];
          bl.vy -= 28 * dt;
          bl.y += bl.vy * dt;
          if (bl.y <= 0.7 && !bl.exploded) {
            bl.exploded = true;
            if (SQ.Audio) SQ.Audio.play('popSmash');
            if (game && game.engine) {
              game.engine.camera.shake(0.22, 0.16);
              game.engine.particles.burst([bl.x, 0.8, bl.z], 18, { r: 1, gr: 0.48, b: 0.12, speed: 5.5, upBias: 0.7, size: 0.40, life: 0.55 });
            }
            if (player && player.hurtTimer <= 0 && Math.hypot(player.x - bl.x, player.z - bl.z) < bl.r + 0.5 && player.y < 2.6) {
              game.damagePlayerFromBoss(bl.x, bl.z);
            }
            this.boulders.splice(bi, 1);
          }
        }
        if (this.stateTimer <= 0 && this.boulders.length === 0) {
          this.state = 'idle';
          this.stateTimer = 1.9 / speedMul;
        }
      } else if (this.state === 'stunned') {
        this.pos[1] = M.damp(this.pos[1], 1.85, 8, dt);
        if (this.stateTimer <= 0) {
          this.state = 'idle';
          this.stateTimer = 1.5;
          if (SQ.Audio) SQ.Audio.play('bossRumble');
        }
      }

      if (player) {
        var dBoss = Math.hypot(player.x - this.pos[0], player.z - this.pos[2]);
        var weakpointOpen = (this.state === 'stunned') || (this.phase < 3 && this.state === 'idle' && this.stateTimer < 1.1);
        if (player.abilityHitActive && this.hurtTimer <= 0 && dBoss < 4.4) {
          if (weakpointOpen) {
            this.damage(this.state === 'stunned' ? 2 : 1, game);
            if (game && game.syncHUD) game.syncHUD();
          } else if (game && game.engine) {
            game.engine.particles.burst([player.x, player.y + 1.1, player.z], 10, { r: 1, gr: 0.5, b: 0.2, speed: 4, life: 0.35 });
          }
        } else if (dBoss < 2.35 && player.hurtTimer <= 0 && this.state !== 'stunned' && this.state !== 'phaseShift' && player.y < 3.6) {
          game.damagePlayerFromBoss(this.pos[0], this.pos[2]);
        }
      }
    },

    _updateWave: function (dt, player, game) {
      if (this.waveQueue > 0) {
        this.waveQueue -= dt;
        if (this.waveQueue <= 0) this.wave2 = { r: 1.6, hit: false };
      }
      var self = this;
      ['wave', 'wave2'].forEach(function (key) {
        var wv = self[key];
        if (!wv) return;
        wv.r += WAVE_SPEED * (self.hard ? 1.15 : 1) * (self.encore ? ENCORE_WAVE : 1) * dt;
        if (player && !wv.hit && player.hurtTimer <= 0) {
          var d = Math.hypot(player.x - self.pos[0], player.z - self.pos[2]);
          if (Math.abs(d - wv.r) < 0.55 && player.y < 0.75) { wv.hit = true; game.damagePlayerFromBoss(self.pos[0], self.pos[2]); }
        }
        if (wv.r > WAVE_MAX) self[key] = null;
      });
    },

    _spawnBoulders: function (player, count) {
      this.boulders = [];
      for (var i = 0; i < count; i++) {
        var bx, bz;
        if (i === 0 && player) {
          bx = M.clamp(player.x, -12, 12);
          bz = M.clamp(player.z, -12, 12);
        } else {
          var th = (i / count) * Math.PI * 2 + Math.random() * 0.8;
          var rad = 4.5 + Math.random() * 8.2;
          bx = Math.cos(th) * rad;
          bz = Math.sin(th) * rad;
        }
        this.boulders.push({ x: bx, z: bz, y: 17 + i * 2.2, vy: -3, r: 2.0, exploded: false });
      }
    },

    render: function (engine) {
      if (!this.active || !this._meshes) return;
      var m = this._meshes;
      var t = this.time;

      // 1. Render 3 Cooling Crystal Pedestals
      for (var ci = 0; ci < this.crystals.length; ci++) {
        var cr = this.crystals[ci];
        var pm = M.m4TRS(M.mat4(), cr.x, 0.35, cr.z, 0, 0, 0, 1, 1, 1);
        engine.draw(m.pedestal, pm, { tex: 'obsidian', tint: [0.68, 0.66, 0.78, 1] });
        if (cr.ready && this.hp > 0) {
          var cm = M.m4TRS(M.mat4(), cr.x, 0.72, cr.z, 0, t * 1.4 + ci, 0, 1.35, 1.35, 1.35);
          engine.draw(m.crystalPillar, cm, {
            tex: 'white', tint: [0.46, 0.94, 1.0, 1],
            emissive: [0.22, 0.68, 0.92], spec: 0.95, shininess: 72
          });
          engine.addPointLight(cr.x, 2.2, cr.z, 0.35, 0.88, 1.2, 9);
        }
        if (cr.beamTimer > 0) {
          var dx = this.pos[0] - cr.x, dz = this.pos[2] - cr.z;
          var len = Math.hypot(dx, dz);
          var ang = Math.atan2(dx, dz);
          var bm = M.m4TRS(M.mat4(), cr.x, 1.8, cr.z, 0, ang, 0, 1, 1, len);
          engine.draw(m.frostBeam, bm, {
            tex: 'white', tint: [0.65, 0.96, 1.0, 0.85], emissive: [0.45, 0.92, 1.0],
            unlit: true, transparent: true, noDepthWrite: true, castShadow: false
          });
        }
      }

      // 2. Render Boss Ground Telegraphs & Active Attacks
      if (this.hp > 0 && (this.state === 'breathTelegraph' || this.state === 'breathSweep')) {
        var bYaw = this.state === 'breathSweep' ? this.sweepYaw : this.sweepStartYaw;
        var sweeping = this.state === 'breathSweep';
        var blink = 0.5 + 0.5 * Math.sin(t * 18);
        // Whole danger sector glows first (chevrons show the sweep direction), then fills as the breath nears
        var secM = M.m4TRS(M.mat4(), this.pos[0], 0.17, this.pos[2], 0, this.sweepStartYaw, 0, this.sweepDir, 1, 1);
        engine.draw(m.sector, secM, {
          tex: 'warnLane', tint: sweeping ? [1.0, 0.36, 0.10, 0.42] : [1.0, 0.72, 0.16, 0.45 + 0.40 * blink],
          uvOffset: [-t * 1.6, 0], unlit: true, transparent: true, noDepthWrite: true, noCull: true, castShadow: false
        });
        if (this.state === 'breathSweep') {
          var fireM = M.m4TRS(M.mat4(), this.pos[0], 3.3, this.pos[2], 0, bYaw, 0, 1, 1, 1);
          engine.draw(m.fireBeam, fireM, {
            tex: 'lava', tint: [1.0, 0.78, 0.28, 0.64], emissive: [1.0, 0.42, 0.06],
            uvOffset: [0, -t * 3.5], unlit: true, transparent: true, noDepthWrite: true, castShadow: false
          });
        }
      }

      for (var bi = 0; bi < this.boulders.length; bi++) {
        var bl = this.boulders[bi];
        var bk = this.state === 'boulderTelegraph' ? 1 - Math.max(0, this.stateTimer) / (this.telegraphTotal || 1) : 1;
        engine.drawDecal('warnRing', bl.x, 0.18, bl.z, bl.r * 2.2, bl.r * 2.2, t, [1.0, 0.34, 0.12, 0.70 + 0.30 * Math.sin(t * 16)]);
        engine.drawDecal('warnFill', bl.x, 0.17, bl.z, bl.r * 2.2 * bk, bl.r * 2.2 * bk, 0, [1.0, 0.40, 0.10, 0.50]);
        if (this.state === 'boulderFall') {
          var blm = M.m4TRS(M.mat4(), bl.x, bl.y, bl.z, t * 4, t * 3, 0, bl.r * 0.55, bl.r * 0.55, bl.r * 0.55);
          engine.draw(m.boulder, blm, { tex: 'lava', tint: [1, 0.9, 0.7, 1], emissive: [0.95, 0.35, 0.05] });
        }
      }

      // Shockwave stomp: violet warning ring, then the travelling wave itself
      if (this.state === 'stompTelegraph') {
        engine.drawDecal('warnRing', this.pos[0], 0.18, this.pos[2], 9, 9, t * 2, [0.85, 0.40, 1.0, 0.6 + 0.4 * Math.sin(t * 20)]);
        engine.drawDecal('warnRing', this.pos[0], 0.18, this.pos[2], 17, 17, -t, [0.85, 0.40, 1.0, 0.35]);
      }
      [this.wave, this.wave2].forEach(function (wv) {
        if (!wv) return;
        var fade = 1 - M.smoothstep(12, WAVE_MAX, wv.r);
        engine.draw(m.waveRing, M.m4TRS(M.mat4(), Boss.pos[0], 0.42, Boss.pos[2], 0, t, 0, wv.r, 7, wv.r), {
          tex: 'white', tint: [0.95, 0.55, 1.0, 0.80 * fade], emissive: [0.3, 0.1, 0.35], unlit: true, transparent: true, noDepthWrite: true, castShadow: false });
      });

      // 3. Render Characterful Articulated 3D Magma Oni King!
      var fl = (this.hurtTimer > 0 && Math.floor(t * 20) % 2 === 0);
      var isStun = (this.state === 'stunned');
      var isDefeat = (this.state === 'defeat');
      var isEnraged = (this.phase === 3 && !isStun && !isDefeat);
      var bodyTint = fl ? [1, 1, 1, 1] : isStun ? [0.62, 0.84, 1.0, 1] : isDefeat ? [0.55, 0.52, 0.58, 1] : isEnraged ? [1.0, 0.76, 0.64, 1] : [1, 0.96, 0.94, 1];
      var bodyEm = fl ? [0.9, 0.5, 0.2] : isStun ? [0.12, 0.30, 0.48] : isDefeat ? [0.04, 0.03, 0.05] : isEnraged ? [0.46, 0.14, 0.04] : [0.22, 0.08, 0.04];

      var isRoar = (this.state === 'phaseShift');
      if (isRoar) { bodyEm = [0.62 + 0.3 * Math.sin(t * 24), 0.20, 0.06]; }
      var pitchTilt = isDefeat ? 1.15 : isRoar ? -0.28 : isStun ? 0.30 : (this.state === 'breathTelegraph' ? -0.20 : 0.04);
      var rootM = M.m4TRS(M.mat4(), this.pos[0], this.pos[1] - this.defeatDrop, this.pos[2],
        pitchTilt, isDefeat ? 0 : this.yaw, isDefeat ? 0.25 : 0, 1, 1, 1);

      engine.draw(m.torso, rootM, { tex: 'white', tint: bodyTint, emissive: bodyEm, plush: 0.35, spec: 0.28 });

      // Head + Horns + Fangs + Blazing Eyes
      var headM = M.mat4();
      M.m4Copy(headM, rootM);
      M.m4Translate(headM, headM, 0, 2.15, 0.18);
      if (isStun) M.m4RotZ(headM, headM, Math.sin(t * 9) * 0.14);
      engine.draw(m.head, headM, { tex: 'white', tint: bodyTint, emissive: bodyEm, plush: 0.35, spec: 0.32 });
      engine.draw(m.eyes, headM, {
        tex: 'white',
        tint: isDefeat ? [0.3, 0.3, 0.35, 1] : isStun ? [0.55, 0.95, 1.0, 1] : [1.0, 0.92, 0.22, 1],
        emissive: isDefeat ? [0, 0, 0] : isStun ? [0.4, 0.85, 1.0] : [1.0, 0.58, 0.06],
        unlit: true
      });

      if (this.encore) {
        var cy = Math.sin(t * 5) * 0.12;
        engine.draw(m.crownBand, headM, { tex: 'white', emissive: [0.36, 0.20, 0.03], spec: 0.9, shininess: 60 });
        engine.draw(m.crownSpikes, headM, { tex: 'lava', tint: [1, 0.92, 0.72, 1], emissive: [0.80 + cy, 0.34 + cy * 0.5, 0.05], uvOffset: [0, -t * 0.7], castShadow: false });
        if (!isDefeat && Math.random() < 0.35 * engine.particles.density) engine.particles.spawn({
          x: headM[12] + (Math.random() - 0.5) * 1.6, y: headM[13] + 2.0, z: headM[14] + (Math.random() - 0.5) * 1.6,
          vy: 2.4, g: 0, shape: 3, r: 1, gr: 0.62, b: 0.18, size: 0.42, life: 0.8 });
      }

      // Chest & Back Weakpoint Crystal Core
      var wpOpen = !isDefeat && (isStun || (this.phase < 3 && this.state === 'idle' && this.stateTimer < 1.1));
      var wpPulse = wpOpen ? (1.06 + Math.sin(t * 14) * 0.16) : 0.82;
      var wpM = M.mat4();
      M.m4Copy(wpM, rootM);
      M.m4Scale(wpM, wpM, wpPulse, wpPulse, wpPulse);
      engine.draw(m.weakpoint, wpM, {
        tex: 'white',
        tint: isDefeat ? [0.35, 0.35, 0.42, 1] : wpOpen ? [0.52, 0.98, 1.0, 1] : [1.0, 0.72, 0.24, 1],
        emissive: isDefeat ? [0, 0, 0] : wpOpen ? [0.36, 0.95, 1.0] : [0.55, 0.24, 0.04],
        spec: 0.95, shininess: 72
      });

      // Two Sturdy Legs planted on the Colosseum Floor
      var legWalk = isDefeat ? 0 : Math.sin(t * 2.6) * 0.12;
      var legLM = M.mat4();
      M.m4Copy(legLM, rootM);
      M.m4Translate(legLM, legLM, -0.82, -1.12, 0);
      M.m4RotX(legLM, legLM, legWalk);
      engine.draw(m.leg, legLM, { tex: 'white', tint: bodyTint, emissive: bodyEm, plush: 0.30 });

      var legRM = M.mat4();
      M.m4Copy(legRM, rootM);
      M.m4Translate(legRM, legRM, 0.82, -1.12, 0);
      M.m4RotX(legRM, legRM, -legWalk);
      engine.draw(m.leg, legRM, { tex: 'white', tint: bodyTint, emissive: bodyEm, plush: 0.30 });

      // Massive Articulated Arms
      var armRaise = isDefeat ? 0.5 :
                     (isRoar || this.state === 'boulderTelegraph' || this.state === 'breathTelegraph' || this.state === 'stompTelegraph') ? -2.1 :
                     (this.state === 'boulderFall') ? -0.25 :
                     isStun ? 0.35 : (-0.38 + Math.sin(t * 3.5) * 0.26);
      var armLM = M.mat4();
      M.m4Copy(armLM, rootM);
      M.m4Translate(armLM, armLM, -2.08, 0.95, 0.12);
      M.m4RotX(armLM, armLM, armRaise);
      M.m4RotZ(armLM, armLM, -0.34);
      engine.draw(m.arm, armLM, { tex: 'white', tint: bodyTint, emissive: bodyEm, plush: 0.35 });

      var armRM = M.mat4();
      M.m4Copy(armRM, rootM);
      M.m4Translate(armRM, armRM, 2.08, 0.95, 0.12);
      M.m4RotX(armRM, armRM, armRaise + (this.state === 'idle' ? 0.42 : 0));
      M.m4RotZ(armRM, armRM, 0.34);
      engine.draw(m.arm, armRM, { tex: 'white', tint: bodyTint, emissive: bodyEm, plush: 0.35 });

      // Front key light on the Boss so his face, fangs, horns & shoulders pop dramatically!
      engine.addPointLight(this.pos[0], this.pos[1] + 2.4, this.pos[2] + 4.8,
        isStun ? 0.5 : 1.35, isStun ? 0.95 : 0.72, isStun ? 1.25 : 0.42, 16);
      engine.drawBlobShadow(this.pos[0], 0.08, this.pos[2], 3.2, 0.62);
    },

    getState: function () {
      return {
        active: this.active,
        hp: this.hp,
        maxHp: this.active ? this.maxHp : 0,
        phase: this.active ? this.phase : 0,
        bossState: this.state
      };
    },

    getInteractables: function () {
      if (!this.active) return [];
      var list = [{ type: 'boss', pos: [this.pos[0], this.pos[1], this.pos[2]], bear: 'any', done: this.hp <= 0 }];
      for (var i = 0; i < this.crystals.length; i++) {
        var c = this.crystals[i];
        list.push({ type: 'coolingCrystal', pos: [c.x, 1.0, c.z], bear: 'any', done: !c.ready });
      }
      return list;
    }
  };

  SQ.Boss = Boss;
})();
