/* ============================================================================
 * Five Bears Sky Quest 3D — js/game.js
 * Fixed-step 3D physics, platform/moving-raft collision, all 5 bear abilities,
 * state machine (title, playing, paused, clear, gameover), desktop & mobile
 * controls, PlayablesAdapter (window.ytgame), and window.__game QA hook.
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});
  var M = SQ.Math;

  var FIXED_DT = 1 / 60;
  var GRAVITY = -30.0;

  /* ---------------------- YouTube Playables Adapter ----------------------- */
  var Playables = {
    sdk: null,
    readySent: false,
    firstFrameSent: false,
    init: function (game) {
      this.sdk = (typeof window.ytgame !== 'undefined' && window.ytgame) ? window.ytgame : null;
      if (this.sdk && this.sdk.system) {
        try {
          if (typeof this.sdk.system.isAudioEnabled === 'function') {
            SQ.Audio.setMuted(!this.sdk.system.isAudioEnabled());
          }
          if (typeof this.sdk.system.onAudioEnabledChange === 'function') {
            this.sdk.system.onAudioEnabledChange(function (enabled) {
              SQ.Audio.setMuted(!enabled);
              game.syncHUD();
            });
          }
          if (typeof this.sdk.system.onPause === 'function') {
            this.sdk.system.onPause(function () { game.pause(); });
          }
          if (typeof this.sdk.system.onResume === 'function') {
            this.sdk.system.onResume(function () { game.resume(); });
          }
        } catch (e) {}
      }
      this.loadProgress(game);
    },
    firstFrameReady: function () {
      if (this.firstFrameSent) return;
      this.firstFrameSent = true;
      try {
        if (this.sdk && this.sdk.game && typeof this.sdk.game.firstFrameReady === 'function') {
          this.sdk.game.firstFrameReady();
        }
      } catch (e) {}
    },
    gameReady: function () {
      if (this.readySent) return;
      this.readySent = true;
      try {
        if (this.sdk && this.sdk.game && typeof this.sdk.game.gameReady === 'function') {
          this.sdk.game.gameReady();
        }
      } catch (e) {}
    },
    sendScore: function (score) {
      try {
        if (this.sdk && this.sdk.engagement && typeof this.sdk.engagement.sendScore === 'function') {
          this.sdk.engagement.sendScore({ value: Math.floor(score) });
        }
      } catch (e) {}
    },
    saveProgress: function (data) {
      var str = JSON.stringify(data);
      try {
        if (this.sdk && this.sdk.game && typeof this.sdk.game.saveData === 'function') {
          this.sdk.game.saveData(str);
        }
      } catch (e) {}
      try { window.localStorage.setItem('fbsq3d_save', str); } catch (e2) {}
    },
    loadProgress: function (game) {
      function apply(str) {
        if (!str) return;
        try {
          var d = JSON.parse(str);
          if (d && d.bestStars) game.progress.bestStars = d.bestStars;
        } catch (e) {}
      }
      try { apply(window.localStorage.getItem('fbsq3d_save')); } catch (e) {}
      try {
        if (this.sdk && this.sdk.game && typeof this.sdk.game.loadData === 'function') {
          var p = this.sdk.game.loadData();
          if (p && typeof p.then === 'function') p.then(apply).catch(function () {});
        }
      } catch (e2) {}
    }
  };

  /* --------------------------- Game Controller ---------------------------- */
  function Game() {
    this.canvas = document.getElementById('game-canvas');
    this.engine = new SQ.Engine(this.canvas);
    this.bearModels = SQ.Bears.createModels(this.engine);

    this.mode = 'title'; // 'title' | 'playing' | 'paused' | 'clear' | 'gameover'
    this.worldNum = 1;
    this.world = null;
    this.progress = { bestStars: {} };

    this.player = {
      bear: 'pop',
      x: 0, y: 0, z: 5.5,
      vx: 0, vy: 0, vz: 0,
      yaw: Math.PI,
      grounded: true,
      coyote: 0,
      jumpBuf: 0,
      jumpHeld: false,
      doubleJumpUsed: false,
      hearts: 3,
      maxHearts: 3,
      hurtTimer: 0,
      anim: 'idle',
      animTime: 0,
      squash: 1.0,
      stepAcc: 0,
      abilityTimer: 0,
      abilityCooldown: 0,
      abilityHitActive: false,
      rolling: false,
      dashing: false,
      dashDir: [0, -1],
      ridingMover: null,
      groundY: 0
    };

    this.keys = {};
    this.virtualMove = [0, 0];
    this.joyMove = [0, 0];
    this.mouseRightDown = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;

    this.simTime = 0;
    this.titleOrbitAngle = 0.25;
    this.accumulator = 0;
    this.lastFrameTs = 0;
    this.fps = 60;
    this._fpsFrames = 0;
    this._fpsTimer = 0;

    this._initUI();
    this._initControls();
    this._initTouchMode();
    var self = this;
    this.engine.particles.onLightning = function () {
      if (self.mode === 'playing' && self.worldNum === 2) SQ.Audio.play('thunder');
    };
    this.loadWorld(1, true);
    Playables.init(this);
    this._exposeQA();

    requestAnimationFrame(function (ts) { self._loop(ts); });
  }

  Game.prototype._initTouchMode = function () {
    var hasTouched = false;
    function syncTouch() {
      var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      var narrow = window.innerWidth <= 768;
      document.body.classList.toggle('touch-mode', hasTouched || coarse || narrow);
    }
    syncTouch();
    window.addEventListener('resize', syncTouch);
    window.addEventListener('touchstart', function () {
      hasTouched = true;
      syncTouch();
    }, { passive: true, once: true });
  };

  Game.prototype.loadWorld = function (n, stayOnTitle) {
    this.worldNum = M.clamp(Math.floor(n || 1), 1, 4);
    this.world = SQ.Worlds.build(this.engine, this.worldNum);
    this.engine.env = this.world.env;
    this.engine.particles.clear();
    this.engine.particles.weatherMode = this.world.weather || 'sakura';
    SQ.Boss.init(this.world, this.engine);

    var p = this.player;
    p.x = this.world.spawn[0];
    p.y = this.world.spawn[1];
    p.z = this.world.spawn[2];
    p.vx = p.vy = p.vz = 0;
    p.yaw = Math.PI;
    p.grounded = true;
    p.coyote = 0.13;
    p.jumpBuf = 0;
    p.doubleJumpUsed = false;
    p.hearts = p.maxHearts;
    p.hurtTimer = 0;
    p.abilityTimer = 0;
    p.abilityCooldown = 0;
    p.abilityHitActive = false;
    p.rolling = false;
    p.dashing = false;
    p.ridingMover = null;
    p.squash = 1.0;

    // Snap camera nicely behind spawn (portrait-aware!)
    var pT = this.engine.aspect < 1.0 ? M.clamp((1.0 - this.engine.aspect) / 0.55, 0, 1) : 0;
    var initDist = M.lerp(this.engine.camera.dist, 14.2, pT);
    var initPitch = M.lerp(0.34, 0.44, pT);
    this.engine.camera.yaw = 0;
    this.engine.camera.pitch = 0.34;
    this.engine.camera.curDist = initDist;
    this.engine.camera.target = [p.x, p.y + 1.45, p.z];
    this.engine.camera.pos = [
      p.x,
      p.y + 1.45 + Math.sin(initPitch) * initDist,
      p.z + Math.cos(initPitch) * initDist
    ];

    this.mode = stayOnTitle ? 'title' : 'playing';
    SQ.Audio.setTheme(stayOnTitle ? 1 : this.worldNum);
    this.syncHUD();
    this.syncOverlays();
  };

  Game.prototype.startWorld = function (n) {
    SQ.Audio.unlock();
    this.loadWorld(n, false);
  };

  Game.prototype.replay = function () {
    SQ.Audio.unlock();
    this.loadWorld(this.worldNum, false);
  };

  Game.prototype.goTitle = function () {
    this.loadWorld(1, true);
  };

  Game.prototype.pause = function () {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.syncOverlays();
    }
  };

  Game.prototype.resume = function () {
    if (this.mode === 'paused') {
      this.mode = 'playing';
      this.syncOverlays();
    }
  };

  Game.prototype.toggleMute = function () {
    SQ.Audio.unlock();
    SQ.Audio.toggleMute();
    this.syncHUD();
  };

  Game.prototype.onWorldClear = function () {
    if (this.mode === 'clear') return;
    this.mode = 'clear';
    var p = this.player;
    p.anim = 'victory';
    p.vx = p.vy = p.vz = 0;
    p.hurtTimer = 0;
    p.rolling = false;
    p.dashing = false;
    // Place celebration cleanly on solid arena/goal floor so Victory camera NEVER shows an underside!
    if (this.worldNum === 4) {
      p.x = 0; p.y = 0.12; p.z = 2.6;
      p.yaw = 0;
    } else if (this.world && this.world.goal) {
      p.x = this.world.goal.x;
      p.y = this.world.goal.y + 0.08;
      p.z = this.world.goal.z + 2.4;
      p.yaw = 0;
    } else if (this.world && this.world.checkpoint) {
      p.x = this.world.checkpoint[0];
      p.y = this.world.checkpoint[1] + 0.08;
      p.z = this.world.checkpoint[2];
    }
    SQ.Audio.play('victory');
    this.engine.particles.burst([p.x, p.y + 1.8, p.z], 42, {
      r: 1.0, gr: 0.88, b: 0.28, speed: 6.5, upBias: 0.9, life: 1.2
    });
    var sc = this.worldNum === 4 ? 5 : this.countStars();
    var prevBest = this.progress.bestStars[this.worldNum] || 0;
    if (sc > prevBest) {
      this.progress.bestStars[this.worldNum] = sc;
      Playables.saveProgress(this.progress);
    }
    Playables.sendScore(sc * 1000 + p.hearts * 250);
    this.syncHUD();
    this.syncOverlays();
  };

  Game.prototype.damagePlayerFromBoss = function (srcX, srcZ) {
    var p = this.player;
    if (p.hurtTimer > 0) return;
    var dx = p.x - srcX, dz = p.z - srcZ;
    var dl = Math.hypot(dx, dz) || 1;
    p.vx = (dx / dl) * 8.5;
    p.vz = (dz / dl) * 8.5;
    p.vy = 5.5;
    this._damagePlayer(false);
    p.hurtTimer = 2.2;
    if (this.mode === 'playing') {
      var rad = Math.hypot(p.x, p.z);
      if (rad > 14.5) {
        p.x = (p.x / rad) * 13.2;
        p.z = (p.z / rad) * 13.2;
      }
    }
  };

  Game.prototype.countStars = function () {
    if (!this.world) return 0;
    var c = 0;
    for (var i = 0; i < this.world.stars.length; i++) if (this.world.stars[i].collected) c++;
    return c;
  };

  /* --------------------------- Bear Switching ----------------------------- */
  Game.prototype.switchBear = function (name) {
    if (!SQ.BEAR_SPECS[name]) return false;
    var p = this.player;
    if (p.bear === name) return true;
    // Prevent switching to a taller bear while wedged beneath a low arch ceiling
    var newH = SQ.BEAR_SPECS[name].height;
    if (this._ceilingBlocked(p.x, p.y, p.z, newH)) {
      return false;
    }
    p.bear = name;
    p.rolling = false;
    p.dashing = false;
    p.abilityTimer = 0;
    p.abilityHitActive = false;
    p.squash = 1.28;
    SQ.Audio.play('switchBear');
    this.engine.particles.burst([p.x, p.y + 0.9, p.z], 18, {
      r: 1.0, gr: 0.94, b: 0.65, speed: 4.5, upBias: 0.6, size: 0.36, life: 0.55
    });
    this.syncHUD();
    return true;
  };

  Game.prototype._ceilingBlocked = function (x, y, z, neededH) {
    if (!this.world) return false;
    var rad = 0.38;
    for (var i = 0; i < this.world.solids.length; i++) {
      var s = this.world.solids[i];
      if (!s.solid || s.kind === 'island') continue;
      if (Math.abs(x - s.x) < s.w * 0.5 + rad && Math.abs(z - s.z) < s.d * 0.5 + rad) {
        var bot = s.y - s.h * 0.5;
        if (bot > y + 0.3 && bot < y + neededH - 0.05) return true;
      }
    }
    return false;
  };

  /* --------------------------- Bear Abilities ----------------------------- */
  Game.prototype.triggerJump = function () {
    SQ.Audio.unlock();
    if (this.mode !== 'playing') return;
    var p = this.player;
    p.jumpBuf = 0.14;
    p.jumpHeld = true;
    // Ink's Martial-Arts Double-Jump while airborne!
    if (!p.grounded && p.coyote <= 0 && p.bear === 'ink' && !p.doubleJumpUsed) {
      p.doubleJumpUsed = true;
      p.vy = SQ.BEAR_SPECS.ink.jumpVel * 0.96;
      p.squash = 1.32;
      p.jumpBuf = 0;
      SQ.Audio.play('doubleJump');
      this.engine.particles.burst([p.x, p.y + 0.2, p.z], 14, {
        r: 1.0, gr: 0.85, b: 0.65, speed: 4.2, upBias: -0.2, g: -2, life: 0.45
      });
    }
  };

  Game.prototype.releaseJump = function () {
    var p = this.player;
    p.jumpHeld = false;
    if (p.vy > 4.5) p.vy *= 0.58; // Variable jump height!
  };

  Game.prototype.useAbility = function () {
    SQ.Audio.unlock();
    if (this.mode !== 'playing') return;
    var p = this.player;
    if (p.abilityCooldown > 0) return;
    var spec = SQ.BEAR_SPECS[p.bear];
    p.abilityCooldown = spec.abilityCooldown;

    var fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);

    if (p.bear === 'pop') {
      // POP: Heavy Ground-Smash / Stone Push
      p.abilityTimer = 0.38;
      p.abilityHitActive = true;
      p.squash = 0.68;
      if (!p.grounded && p.vy > -14) p.vy = -16;
      this.engine.camera.shake(0.32, 0.24);
      SQ.Audio.play('popSmash');
      this.engine.particles.burst([p.x, p.y + 0.2, p.z], 24, {
        r: 0.96, gr: 0.80, b: 0.46, speed: 6.2, upBias: 0.35, size: 0.44, life: 0.55
      });
      this._popSmashImpact();
    } else if (p.bear === 'ink') {
      // INK: Martial-Arts Spinning Kick
      p.abilityTimer = 0.36;
      p.abilityHitActive = true;
      p.vx = fx * 9.2;
      p.vz = fz * 9.2;
      if (p.grounded) p.vy = 3.2;
      SQ.Audio.play('inkKick');
      this.engine.particles.burst([p.x + fx * 0.6, p.y + 0.7, p.z + fz * 0.6], 16, {
        r: 1.0, gr: 0.58, b: 0.32, speed: 5.5, upBias: 0.2, g: -2, life: 0.4
      });
      this._inkKickImpact();
    } else if (p.bear === 'dot') {
      // DOT: Blow Giant Iridescent Soap Bubble Platform!
      p.abilityTimer = 0.34;
      p.squash = 1.15;
      SQ.Audio.play('dotBubble');
      var bx = p.x + fx * 3.1;
      var by = p.y + 0.25;
      var bz = p.z + fz * 3.1;
      var bubs = this.world.bubbles;
      if (bubs.length >= 3) bubs.shift();
      bubs.push({
        x: bx, y: by, z: bz, baseY: by,
        vx: fx * 2.2, vz: fz * 2.2,
        r: 1.72, curR: 0.5, age: 0, maxAge: 14.0,
        phase: this.simTime, bounceAnim: 0
      });
      this.engine.particles.burst([p.x + fx * 1.1, p.y + 1.0, p.z + fz * 1.1], 12, {
        r: 0.72, gr: 0.95, b: 1.0, speed: 3.2, upBias: 0.4, g: 0.5, size: 0.32, life: 0.6
      });
    } else if (p.bear === 'mochi') {
      // MOCHI: Fluffy Cloud-Roll (low height under arches, immune to wind!)
      p.rolling = true;
      p.abilityTimer = 1.35;
      p.vx = fx * 11.2;
      p.vz = fz * 11.2;
      SQ.Audio.play('mochiRoll');
      this.engine.particles.burst([p.x, p.y + 0.4, p.z], 14, {
        r: 1.0, gr: 0.98, b: 0.96, speed: 3.6, upBias: 0.3, g: -1, size: 0.42, life: 0.5
      });
    } else if (p.bear === 'bao') {
      // BAO: Carrot Turbo Dash + Star Magnet + Crystal Smash!
      p.dashing = true;
      p.abilityTimer = 0.65;
      p.abilityHitActive = true;
      p.dashDir = [fx, fz];
      p.vx = fx * 15.8;
      p.vz = fz * 15.8;
      this.engine.camera.shake(0.18, 0.16);
      SQ.Audio.play('baoDash');
      this.engine.particles.burst([p.x, p.y + 0.7, p.z], 20, {
        r: 1.0, gr: 0.62, b: 0.18, speed: 5.5, upBias: 0.3, g: -2, size: 0.38, life: 0.48
      });
    }
  };

  Game.prototype._popSmashImpact = function () {
    var p = this.player, w = this.world;
    // Shatter cracked stone slabs
    for (var i = 0; i < w.crackedSlabs.length; i++) {
      var sl = w.crackedSlabs[i];
      if (sl.broken) continue;
      if (Math.hypot(p.x - sl.x, p.z - sl.z) < 3.4 && Math.abs(p.y - sl.y) < 2.2) {
        sl.broken = true;
        this.engine.particles.burst([sl.x, sl.y + 0.3, sl.z], 28, {
          r: 0.78, gr: 0.70, b: 0.58, speed: 6.5, upBias: 0.85, size: 0.45, life: 0.8
        });
        if (sl.revealBounce) {
          w.bouncers.push({ id: 'secret_bounce', x: sl.x, y: sl.y + 0.1, z: sl.z, r: 1.4, power: 16.5, anim: 0.8 });
          SQ.Audio.play('switch');
        }
      }
    }
    // Strongly shove nearby push-blocks along facing direction!
    var fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    for (var b = 0; b < w.pushBlocks.length; b++) {
      var blk = w.pushBlocks[b];
      if (blk.onPlate) continue;
      var dist = Math.hypot(blk.x - p.x, blk.z - p.z);
      if (dist < 3.8) {
        var dx = blk.x - p.x, dz = blk.z - p.z;
        var dl = Math.hypot(dx, dz) || 1;
        blk.vx = ((dx / dl) * 0.65 + fx * 0.35) * 8.5;
        blk.vz = ((dz / dl) * 0.65 + fz * 0.35) * 8.5;
      }
    }
  };

  Game.prototype._inkKickImpact = function () {
    var p = this.player, w = this.world;
    var fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    var hx = p.x + fx * 1.1, hz = p.z + fz * 1.1;

    // Shatter wooden barriers
    for (var i = 0; i < w.woodBarriers.length; i++) {
      var bar = w.woodBarriers[i];
      if (bar.broken) continue;
      if (Math.abs(hx - bar.x) < bar.w * 0.5 + 1.5 && Math.abs(hz - bar.z) < bar.d * 0.5 + 1.8 && Math.abs(p.y - (bar.y - bar.h * 0.5)) < 2.2) {
        bar.broken = true;
        SQ.Audio.play('woodBreak');
        this.engine.camera.shake(0.28, 0.2);
        this.engine.particles.burst([bar.x, bar.y, bar.z], 30, {
          r: 0.82, gr: 0.56, b: 0.32, speed: 7.2, upBias: 0.7, size: 0.42, life: 0.75
        });
      }
    }
    // Strike kick gongs
    for (var k = 0; k < w.kickGongs.length; k++) {
      var gn = w.kickGongs[k];
      if (Math.hypot(hx - gn.x, hz - gn.z) < 2.8 && Math.abs(p.y - (gn.y - 1.2)) < 2.4) {
        gn.anim = 1.0;
        if (!gn.hit) {
          gn.hit = true;
          SQ.Audio.play('switch');
          this.engine.particles.burst([gn.x, gn.y + 0.3, gn.z], 24, {
            r: 1.0, gr: 0.86, b: 0.30, speed: 6, upBias: 0.8, life: 0.8
          });
        }
      }
    }
  };

  /* --------------------------- Fixed-Step Physics ------------------------- */
  Game.prototype._getMoveVector = function () {
    var ix = 0, iz = 0;
    if (this.keys.KeyA || this.keys.ArrowLeft) ix -= 1;
    if (this.keys.KeyD || this.keys.ArrowRight) ix += 1;
    if (this.keys.KeyW || this.keys.ArrowUp) iz += 1;
    if (this.keys.KeyS || this.keys.ArrowDown) iz -= 1;

    if (Math.hypot(this.joyMove[0], this.joyMove[1]) > 0.08) {
      ix = this.joyMove[0];
      iz = this.joyMove[1];
    }
    if (Math.hypot(this.virtualMove[0], this.virtualMove[1]) > 0.01) {
      ix = this.virtualMove[0];
      iz = this.virtualMove[1];
    }
    var len = Math.hypot(ix, iz);
    if (len > 1) { ix /= len; iz /= len; }
    return [ix, iz];
  };

  Game.prototype._stepPhysics = function (dt) {
    this.simTime += dt;
    var w = this.world;
    var p = this.player;
    var spec = SQ.BEAR_SPECS[p.bear];

    // Camera Q / R keyboard nudge
    if (this.keys.KeyQ) this.engine.camera.nudge(-1.9 * dt, 0);
    if (this.keys.KeyR) this.engine.camera.nudge(1.9 * dt, 0);

    SQ.Worlds.update(w, dt, this.simTime);

    // Carry player smoothly if standing on a moving sky raft!
    if (p.grounded && p.ridingMover) {
      p.x += p.ridingMover.dx;
      p.y += p.ridingMover.dy;
      p.z += p.ridingMover.dz;
    }

    // Cooldowns & timers
    if (p.abilityCooldown > 0) p.abilityCooldown = Math.max(0, p.abilityCooldown - dt);
    if (p.hurtTimer > 0) p.hurtTimer = Math.max(0, p.hurtTimer - dt);
    if (p.abilityTimer > 0) {
      p.abilityTimer = Math.max(0, p.abilityTimer - dt);
      if (p.abilityTimer <= 0) {
        if (p.rolling && this._ceilingBlocked(p.x, p.y, p.z, spec.height)) {
          // Stay safely curled until clear of low arch!
          p.abilityTimer = 0.15;
        } else {
          p.rolling = false;
          p.dashing = false;
          p.abilityHitActive = false;
        }
      }
    }

    // Camera-relative horizontal movement
    var inp = this._getMoveVector();
    var cam = this.engine.camera;
    var fwdX = -Math.sin(cam.yaw), fwdZ = -Math.cos(cam.yaw);
    var rgtX = Math.cos(cam.yaw), rgtZ = -Math.sin(cam.yaw);
    var wishX = rgtX * inp[0] + fwdX * inp[1];
    var wishZ = rgtZ * inp[0] + fwdZ * inp[1];
    var wishLen = Math.hypot(wishX, wishZ);

    var maxSpd = spec.speed;
    if (p.rolling) maxSpd = 11.4;
    if (p.dashing) maxSpd = 15.6;

    if (p.dashing) {
      // Bao Carrot Turbo Dash maintains forward charge + slight steering
      if (wishLen > 0.1) {
        p.dashDir[0] = M.damp(p.dashDir[0], wishX / wishLen, 4, dt);
        p.dashDir[1] = M.damp(p.dashDir[1], wishZ / wishLen, 4, dt);
        var dl = Math.hypot(p.dashDir[0], p.dashDir[1]) || 1;
        p.dashDir[0] /= dl; p.dashDir[1] /= dl;
      }
      p.vx = p.dashDir[0] * maxSpd;
      p.vz = p.dashDir[1] * maxSpd;
      p.yaw = Math.atan2(p.vx, p.vz);
      if (Math.random() < 0.7) {
        this.engine.particles.spawn({
          x: p.x + (Math.random() - 0.5) * 0.5, y: p.y + 0.5, z: p.z + (Math.random() - 0.5) * 0.5,
          vx: -p.vx * 0.2, vy: 0.8, vz: -p.vz * 0.2, g: -1,
          r: 1.0, gr: 0.65, b: 0.2, size: 0.36, life: 0.35
        });
      }
    } else if (p.rolling) {
      var rDirX = wishLen > 0.1 ? wishX / wishLen : Math.sin(p.yaw);
      var rDirZ = wishLen > 0.1 ? wishZ / wishLen : Math.cos(p.yaw);
      p.vx = M.damp(p.vx, rDirX * maxSpd, 10, dt);
      p.vz = M.damp(p.vz, rDirZ * maxSpd, 10, dt);
      if (Math.hypot(p.vx, p.vz) > 0.5) p.yaw = M.dampAngle(p.yaw, Math.atan2(p.vx, p.vz), 14, dt);
      if (Math.random() < 0.55) {
        this.engine.particles.spawn({
          x: p.x, y: p.y + 0.25, z: p.z, vx: (Math.random() - 0.5), vy: 0.6, vz: (Math.random() - 0.5),
          g: 0, r: 1, gr: 0.98, b: 0.96, size: 0.32, life: 0.35
        });
      }
    } else {
      var accel = p.grounded ? 22 : 11;
      var decel = p.grounded ? 16 : 3.5;
      var rate = wishLen > 0.05 ? accel : decel;
      p.vx = M.damp(p.vx, wishX * maxSpd, rate, dt);
      p.vz = M.damp(p.vz, wishZ * maxSpd, rate, dt);
      if (wishLen > 0.08) {
        p.yaw = M.dampAngle(p.yaw, Math.atan2(wishX, wishZ), 16, dt);
      }
    }

    // Wind zones (nudge bears unless Mochi is Cloud-Rolling!)
    for (var wi = 0; wi < w.windZones.length; wi++) {
      var wz = w.windZones[wi];
      if (Math.abs(p.x - wz.x) < wz.w * 0.5 && Math.abs(p.z - wz.z) < wz.d * 0.5 && Math.abs(p.y - wz.y) < wz.h) {
        if (Math.random() < 0.32) {
          this.engine.particles.spawn({
            x: wz.x - wz.w * 0.45, y: wz.y + (Math.random() - 0.3) * 2.2, z: wz.z + (Math.random() - 0.5) * wz.d,
            vx: wz.fx * 2.6, vy: 0, vz: 0, g: 0, r: 0.92, gr: 0.97, b: 1.0, a: 0.55, size: 0.24, life: 0.75
          });
        }
        if (!(p.bear === 'mochi' && p.rolling)) {
          p.vx += wz.fx * dt * 2.4;
        }
      }
    }

    // Coyote time & jump buffer
    if (p.grounded) {
      p.coyote = 0.13;
      p.doubleJumpUsed = false;
    } else {
      p.coyote = Math.max(0, p.coyote - dt);
    }
    if (p.jumpBuf > 0) p.jumpBuf = Math.max(0, p.jumpBuf - dt);

    if (p.jumpBuf > 0 && p.coyote > 0) {
      p.vy = spec.jumpVel;
      p.grounded = false;
      p.coyote = 0;
      p.jumpBuf = 0;
      p.ridingMover = null;
      p.squash = 1.28;
      SQ.Audio.play('jump');
      this.engine.particles.burst([p.x, p.y + 0.1, p.z], 8, {
        r: 0.95, gr: 0.94, b: 0.90, speed: 2.5, upBias: 0.2, g: -2, size: 0.28, life: 0.35
      });
    }

    // Gravity
    p.vy = Math.max(-28, p.vy + GRAVITY * dt);

    // Active collider height & radius
    var colH = p.rolling ? 0.76 : spec.height;
    var colR = spec.radius;

    // Move horizontally & resolve solid side collisions
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    this._resolveHorizontal(colR, colH, dt);

    // Move vertically & resolve floors / ceilings / bounce pads / bubbles
    var prevY = p.y;
    var wasGrounded = p.grounded;
    p.y += p.vy * dt;
    p.grounded = false;
    p.ridingMover = null;
    this._resolveVertical(prevY, colR, colH);

    if (p.grounded && !wasGrounded) {
      p.squash = 0.74;
      SQ.Audio.play('land');
      this.engine.particles.burst([p.x, p.y + 0.08, p.z], 7, {
        r: 0.92, gr: 0.90, b: 0.84, speed: 2.4, upBias: 0.15, g: -2, size: 0.26, life: 0.35
      });
    }

    // Update push-blocks, plates, crystal crates, stars, checkpoints, goal, boss
    this._updateInteractables(dt, colR, colH);

    // Squash recovery & footsteps
    p.squash = M.damp(p.squash, 1.0, 12, dt);
    var hSpd = Math.hypot(p.vx, p.vz);
    if (p.grounded && hSpd > 1.2 && !p.rolling && !p.dashing) {
      p.stepAcc += hSpd * dt;
      if (p.stepAcc > 2.3) {
        p.stepAcc = 0;
        SQ.Audio.play('step');
        this.engine.particles.spawn({
          x: p.x, y: p.y + 0.06, z: p.z, vx: (Math.random() - 0.5) * 0.8, vy: 0.5, vz: (Math.random() - 0.5) * 0.8,
          g: -1, r: 0.92, gr: 0.90, b: 0.84, a: 0.55, size: 0.24, life: 0.35
        });
      }
    }

    // Animation state selection
    p.animTime += dt;
    if (p.hurtTimer > 0.35) p.anim = 'hurt';
    else if (p.abilityTimer > 0) p.anim = 'ability';
    else if (!p.grounded) p.anim = p.vy > 0 ? 'jump' : 'fall';
    else if (hSpd > 0.65) p.anim = 'run';
    else p.anim = 'idle';

    // Fall out of sky -> lose heart & respawn at last checkpoint
    if (p.y < w.fallY) {
      this._damagePlayer(true);
    }

    // Update Boss (active in World 4)
    SQ.Boss.update(dt, p, this);
  };

  Game.prototype._getActiveBoxes = function () {
    var w = this.world;
    var list = [];
    for (var i = 0; i < w.solids.length; i++) if (w.solids[i].solid) list.push(w.solids[i]);
    for (var m = 0; m < w.movers.length; m++) {
      var mv = w.movers[m];
      list.push({ kind: 'mover', ref: mv, x: mv.x, y: mv.y, z: mv.z, w: mv.w, h: mv.h, d: mv.d, topY: mv.y + mv.h * 0.5 });
    }
    for (var g = 0; g < w.gates.length; g++) {
      var gt = w.gates[g];
      if (!gt.open || gt.curY > gt.openY + 0.4) {
        list.push({ kind: 'gate', x: gt.x, y: gt.y, z: gt.z, w: gt.w, h: gt.h, d: gt.d, topY: gt.y + gt.h * 0.5 });
      }
    }
    for (var cs = 0; cs < w.crackedSlabs.length; cs++) {
      var sl = w.crackedSlabs[cs];
      if (!sl.broken) list.push({ kind: 'slab', x: sl.x, y: sl.y, z: sl.z, w: sl.w, h: sl.h, d: sl.d, topY: sl.y + sl.h * 0.5 });
    }
    for (var wb = 0; wb < w.woodBarriers.length; wb++) {
      var bar = w.woodBarriers[wb];
      if (!bar.broken) list.push({ kind: 'barrier', x: bar.x, y: bar.y, z: bar.z, w: bar.w, h: bar.h, d: bar.d, topY: bar.y + bar.h * 0.5 });
    }
    for (var cc = 0; cc < w.crystalCrates.length; cc++) {
      var cr = w.crystalCrates[cc];
      if (!cr.broken) list.push({ kind: 'crystal', ref: cr, x: cr.x, y: cr.y, z: cr.z, w: cr.w, h: cr.h, d: cr.d, topY: cr.y + cr.h * 0.5 });
    }
    for (var pb = 0; pb < w.pushBlocks.length; pb++) {
      var blk = w.pushBlocks[pb];
      list.push({ kind: 'push', ref: blk, x: blk.x, y: blk.y, z: blk.z, w: blk.w, h: blk.h, d: blk.d, topY: blk.y + blk.h * 0.5 });
    }
    return list;
  };

  Game.prototype._resolveHorizontal = function (colR, colH, dt) {
    var p = this.player;
    var boxes = this._getActiveBoxes();
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      if (b.kind === 'island') continue; // Islands are walked on top of, no side trap
      var bTop = b.y + b.h * 0.5, bBot = b.y - b.h * 0.5;
      // Ignore if we are clearly above or below (allow small step-up tolerance 0.32)
      if (p.y >= bTop - 0.32 || p.y + colH <= bBot + 0.05) continue;

      var hx = b.w * 0.5 + colR, hz = b.d * 0.5 + colR;
      var dx = p.x - b.x, dz = p.z - b.z;
      if (Math.abs(dx) < hx && Math.abs(dz) < hz) {
        // Bao Carrot Turbo Dash smashes right through Crystal Crates!
        if (b.kind === 'crystal' && p.bear === 'bao' && p.dashing) {
          b.ref.broken = true;
          SQ.Audio.play('crystalBreak');
          this.engine.camera.shake(0.24, 0.18);
          this.engine.particles.burst([b.x, b.y, b.z], 24, {
            r: 0.55, gr: 0.92, b: 1.0, speed: 6.5, upBias: 0.75, size: 0.38, life: 0.7
          });
          continue;
        }
        // Ink Spinning Kick shatters Wooden Barriers on contact too!
        if (b.kind === 'barrier' && p.bear === 'ink' && p.abilityHitActive) {
          this._inkKickImpact();
          continue;
        }
        var ox = hx - Math.abs(dx), oz = hz - Math.abs(dz);
        if (ox < oz) {
          var sx = dx >= 0 ? 1 : -1;
          // Pop smoothly pushes Stone Push-Blocks!
          if (b.kind === 'push' && p.bear === 'pop' && !b.ref.onPlate) {
            b.ref.x -= sx * Math.min(ox, 4.6 * dt);
          }
          p.x += sx * ox;
        } else {
          var sz = dz >= 0 ? 1 : -1;
          if (b.kind === 'push' && p.bear === 'pop' && !b.ref.onPlate) {
            b.ref.z -= sz * Math.min(oz, 4.6 * dt);
          }
          p.z += sz * oz;
        }
      }
    }
  };

  Game.prototype._resolveVertical = function (prevY, colR, colH) {
    var p = this.player;
    var boxes = this._getActiveBoxes();
    var highestShadowY = -999;

    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      var insideXZ = false;
      if (b.kind === 'island') {
        var nx = (p.x - b.x) / (b.rx + colR * 0.45);
        var nz = (p.z - b.z) / (b.rz + colR * 0.45);
        insideXZ = (nx * nx + nz * nz) <= 1.0;
      } else {
        insideXZ = Math.abs(p.x - b.x) < b.w * 0.5 + colR * 0.75 &&
                   Math.abs(p.z - b.z) < b.d * 0.5 + colR * 0.75;
      }
      if (!insideXZ) continue;

      var bTop = b.y + b.h * 0.5;
      var bBot = b.y - b.h * 0.5;

      if (bTop <= p.y + 0.45 && bTop > highestShadowY) highestShadowY = bTop;

      // Landing on top (with generous step-up tolerance)
      if (p.vy <= 0 && prevY >= bTop - 0.42 && p.y <= bTop + 0.08) {
        p.y = bTop;
        p.vy = 0;
        p.grounded = true;
        if (b.kind === 'mover') p.ridingMover = b.ref;
      }
      // Head bonk ceiling
      else if (p.vy > 0 && prevY + colH <= bBot + 0.25 && p.y + colH > bBot) {
        p.y = bBot - colH;
        p.vy = -1.0;
      }
    }

    // Bounce Clouds
    var w = this.world;
    for (var bi = 0; bi < w.bouncers.length; bi++) {
      var bc = w.bouncers[bi];
      if (Math.hypot(p.x - bc.x, p.z - bc.z) < bc.r + colR * 0.6 && p.y <= bc.y + 1.0 && p.y >= bc.y - 0.6 && p.vy <= 2) {
        p.y = bc.y + 0.7;
        p.vy = bc.power;
        p.grounded = false;
        p.squash = 1.38;
        bc.anim = 1.0;
        SQ.Audio.play('bounce');
        this.engine.particles.burst([bc.x, bc.y + 0.5, bc.z], 16, {
          r: 1.0, gr: 0.94, b: 0.62, speed: 4.5, upBias: 0.7, size: 0.35, life: 0.55
        });
      }
    }

    // Dot's Floating Iridescent Soap Bubbles (bouncy traversable platforms!)
    for (var bu = 0; bu < w.bubbles.length; bu++) {
      var bub = w.bubbles[bu];
      var bTop2 = bub.y + bub.curR * 0.78;
      if (Math.hypot(p.x - bub.x, p.z - bub.z) < bub.curR + colR * 0.5) {
        if (bTop2 <= p.y + 0.6 && bTop2 > highestShadowY) highestShadowY = bTop2;
        if (p.vy <= 0 && prevY >= bTop2 - 0.75 && p.y <= bTop2 + 0.22) {
          p.y = bTop2;
          // Gentle joyful bounce when jumping onto bubble, or cozy stand!
          p.vy = 10.6;
          p.grounded = false;
          p.coyote = 0.12;
          p.doubleJumpUsed = false;
          p.squash = 1.25;
          bub.bounceAnim = 1.0;
          SQ.Audio.play('dotBubble');
        }
      }
    }

    p.groundY = highestShadowY;
  };

  Game.prototype._updateInteractables = function (dt, colR, colH) {
    var p = this.player, w = this.world;

    // Update Push-Blocks velocity + clamp to island + check Pressure Plates
    for (var b = 0; b < w.pushBlocks.length; b++) {
      var blk = w.pushBlocks[b];
      if (!blk.onPlate) {
        blk.x += blk.vx * dt;
        blk.z += blk.vz * dt;
        blk.vx *= Math.pow(0.82, dt * 60);
        blk.vz *= Math.pow(0.82, dt * 60);
        // Keep block safely on its terrace deck
        var bnd = blk.bounds || { minX: -7.8, maxX: 7.8, minZ: -31.0, maxZ: -18.5 };
        blk.x = M.clamp(blk.x, bnd.minX, bnd.maxX);
        blk.z = M.clamp(blk.z, bnd.minZ, bnd.maxZ);
      }
      for (var pl = 0; pl < w.plates.length; pl++) {
        var pt = w.plates[pl];
        if (Math.hypot(blk.x - pt.x, blk.z - pt.z) < pt.r + 0.45) {
          blk.x = M.damp(blk.x, pt.x, 12, dt);
          blk.z = M.damp(blk.z, pt.z, 12, dt);
          if (!pt.pressed) {
            pt.pressed = true;
            blk.onPlate = true;
            blk.vx = blk.vz = 0;
            SQ.Audio.play('switch');
            this.engine.camera.shake(0.24, 0.25);
            this.engine.particles.burst([pt.x, pt.y + 0.5, pt.z], 26, {
              r: 0.45, gr: 1.0, b: 0.58, speed: 5.5, upBias: 0.9, life: 0.85
            });
            for (var g = 0; g < w.gates.length; g++) {
              if (w.gates[g].id === pt.gateId) w.gates[g].open = true;
            }
          }
        }
      }
    }

    // Golden Stars (+ Bao's Star Magnet during Carrot Turbo Dash!)
    var magnetActive = (p.bear === 'bao' && p.dashing);
    for (var s = 0; s < w.stars.length; s++) {
      var st = w.stars[s];
      if (st.collected) continue;
      var dx = p.x - st.x, dy = (p.y + colH * 0.55) - st.y, dz = p.z - st.z;
      var dist = Math.hypot(dx, dy, dz);
      if (magnetActive && dist < 9.5 && dist > 0.2) {
        st.x += (dx / dist) * 14 * dt;
        st.y += (dy / dist) * 14 * dt;
        st.z += (dz / dist) * 14 * dt;
      }
      if (dist < 1.55) {
        st.collected = true;
        SQ.Audio.play('star');
        this.engine.particles.burst([st.x, st.y, st.z], 24, {
          r: 1.0, gr: 0.88, b: 0.22, speed: 5.5, upBias: 0.7, size: 0.42, life: 0.75
        });
        this.syncHUD();
      }
    }

    // Checkpoints
    for (var c = 0; c < w.checkpoints.length; c++) {
      var cp = w.checkpoints[c];
      if (!cp.active && Math.hypot(p.x - cp.x, p.z - cp.z) < 2.4 && Math.abs(p.y - cp.y) < 2.2) {
        cp.active = true;
        w.checkpoint = [cp.x, cp.y + 0.2, cp.z];
        SQ.Audio.play('checkpoint');
        this.engine.particles.burst([cp.x, cp.y + 2.2, cp.z], 26, {
          r: 1.0, gr: 0.90, b: 0.42, speed: 5.2, upBias: 0.9, life: 0.9
        });
      }
    }

    // Thermal Geysers (World 3 updraft launchers!)
    for (var gy = 0; gy < w.geysers.length; gy++) {
      var gys = w.geysers[gy];
      if (Math.hypot(p.x - gys.x, p.z - gys.z) < gys.r + colR * 0.5 && p.y >= gys.y - 0.5 && p.y <= gys.y + gys.h && p.vy < gys.power * 0.72) {
        p.vy = gys.power;
        p.grounded = false;
        p.squash = 1.32;
        SQ.Audio.play('geyser');
        this.engine.particles.burst([gys.x, p.y + 0.2, gys.z], 14, {
          r: 1.0, gr: 0.70, b: 0.22, speed: 5.0, upBias: 1.0, size: 0.36, life: 0.5
        });
      }
    }

    // Surface Lava Pool Hazards (World 3 -> hurts & respawns cleanly at checkpoint!)
    for (var hz = 0; hz < w.hazards.length; hz++) {
      var h = w.hazards[hz];
      if (Math.abs(p.x - h.x) < h.w * 0.5 + colR * 0.4 && Math.abs(p.z - h.z) < h.d * 0.5 + colR * 0.4 && Math.abs(p.y - h.y) < 0.85) {
        this._damagePlayer(true);
        break;
      }
    }

    // Goal Portal
    if (w.goal) {
      var gl = w.goal;
      if (Math.hypot(p.x - gl.x, p.z - gl.z) < gl.r + colR && Math.abs(p.y - gl.y) < 3.0) {
        this.onWorldClear();
      }
    }
  };

  Game.prototype._damagePlayer = function (isFall) {
    var p = this.player;
    if (!isFall && p.hurtTimer > 0) return;

    // On a fall (including Boss Arena edge fall), ALWAYS respawn cleanly on safe checkpoint floor & reset camera!
    if (isFall) {
      var cp = this.world.checkpoint || this.world.spawn;
      p.x = cp[0];
      p.y = cp[1] + 0.6;
      p.z = cp[2];
      p.vx = p.vy = p.vz = 0;
      p.yaw = Math.PI;
      p.grounded = false;
      p.rolling = false;
      p.dashing = false;
      // Snap camera safely above the arena/checkpoint so it never lingers below platforms!
      var cam = this.engine.camera;
      cam.yaw = 0;
      cam.target = [p.x, p.y + 1.45, p.z];
      cam.pos = [p.x, p.y + 5.6, p.z + 10.6];
      this.engine.particles.burst([p.x, p.y + 0.6, p.z], 18, {
        r: 1.0, gr: 0.95, b: 0.80, speed: 4.0, upBias: 0.6, life: 0.6
      });
      // Do not stack heart loss if already invulnerable from a boss knockback!
      if (p.hurtTimer > 0) {
        this.syncHUD();
        return;
      }
    }

    p.hearts = Math.max(0, p.hearts - 1);
    p.hurtTimer = 2.0;
    SQ.Audio.play('hurt');
    this.engine.camera.shake(0.32, 0.25);
    this.syncHUD();
    if (p.hearts <= 0) {
      this.mode = 'gameover';
      this.syncOverlays();
    }
  };

  /* --------------------------- Main Loop & Render ------------------------- */
  Game.prototype._loop = function (ts) {
    var self = this;
    requestAnimationFrame(function (t2) { self._loop(t2); });

    if (!this.lastFrameTs) this.lastFrameTs = ts;
    var rawDt = Math.min(0.25, (ts - this.lastFrameTs) / 1000);
    this.lastFrameTs = ts;

    // FPS counter
    this._fpsFrames++;
    this._fpsTimer += rawDt;
    if (this._fpsTimer >= 0.5) {
      this.fps = Math.round(this._fpsFrames / this._fpsTimer);
      this._fpsFrames = 0;
      this._fpsTimer = 0;
    }

    this.engine.resize();

    if (this.mode === 'playing') {
      this.accumulator = Math.min(0.25, this.accumulator + rawDt);
      var steps = 0;
      while (this.accumulator >= FIXED_DT && steps < 14) {
        this._stepPhysics(FIXED_DT);
        this.accumulator -= FIXED_DT;
        steps++;
      }
      var inp = this._getMoveVector();
      this.engine.camera.updateFollow(rawDt, [this.player.x, this.player.y, this.player.z], inp, this.engine.aspect, this.world);
      this.engine.particles.update(rawDt, [this.player.x, this.player.y, this.player.z], this.engine.camera.pos);
    } else if (this.mode === 'title') {
      this.simTime += rawDt;
      var pTitle = this.engine.aspect < 1.0 ? M.clamp((1.0 - this.engine.aspect) / 0.55, 0, 1) : 0;
      this.titleOrbitAngle = Math.sin(this.simTime * 0.22) * M.lerp(0.38, 0.14, pTitle);
      SQ.Worlds.update(this.world, rawDt, this.simTime);
      var tRad = M.lerp(8.6, 13.8, pTitle);
      var tH = M.lerp(2.35, 3.3, pTitle);
      this.engine.camera.updateOrbit(rawDt, [0, 1.35, 1.8], tRad, tH, this.titleOrbitAngle, this.engine.aspect);
      this.engine.particles.update(rawDt, [0, 2, 1.8], this.engine.camera.pos);
    } else if (this.mode === 'clear') {
      this.simTime += rawDt;
      this.player.animTime += rawDt;
      SQ.Worlds.update(this.world, rawDt, this.simTime);
      SQ.Boss.update(rawDt, null, this);
      // Frame the 5 celebrating bears clearly from the front (and defeated Boss behind them in World 4!)
      var pClr = this.engine.aspect < 1.0 ? M.clamp((1.0 - this.engine.aspect) / 0.55, 0, 1) : 0;
      var clrAng = Math.sin(this.simTime * 0.35) * 0.22;
      if (this.worldNum === 4) {
        this.engine.camera.updateOrbit(rawDt, [0, 1.8, 1.6], M.lerp(13.2, 16.5, pClr), 4.2, clrAng, this.engine.aspect);
      } else {
        this.engine.camera.updateOrbit(rawDt, [this.player.x, this.player.y + 1.4, this.player.z], M.lerp(9.2, 13.5, pClr), 3.0, clrAng, this.engine.aspect);
      }
      this.engine.particles.update(rawDt, [this.player.x, this.player.y, this.player.z], this.engine.camera.pos);
    } else {
      this.engine.camera.computeMatrices(0, this.engine.aspect);
    }

    // Queue & Render 3D Scene
    this.engine.beginFrame(rawDt);
    SQ.Worlds.render(this.engine, this.world, this.simTime, [this.player.x, this.player.y, this.player.z]);
    SQ.Boss.render(this.engine);

    if (this.mode === 'title') {
      // Render all 5 bears lined up canon-style — compact spacing on portrait so Ink & Bao stay 100% inside frame!
      var spMul = this.engine.aspect < 1.0 ? 0.80 : 1.0;
      var lineup = [
        { id: 'ink',   x: -3.2 * spMul, z: 2.1, yaw: 0.25 },
        { id: 'mochi', x: -1.65 * spMul, z: 2.4, yaw: 0.12 },
        { id: 'pop',   x: 0.0,           z: 1.8, yaw: 0.0 },
        { id: 'dot',   x: 1.65 * spMul,  z: 2.3, yaw: -0.14 },
        { id: 'bao',   x: 3.3 * spMul,   z: 2.0, yaw: -0.25 }
      ];
      for (var i = 0; i < lineup.length; i++) {
        var L = lineup[i];
        SQ.Bears.renderBear(this.engine, this.bearModels[L.id], {
          x: L.x, y: 0.08, z: L.z, yaw: L.yaw, anim: 'idle', time: this.simTime + i * 0.6, squash: 1
        });
        this.engine.drawBlobShadow(L.x, 0.08, L.z, SQ.BEAR_SPECS[L.id].radius * 1.25, 0.52);
      }
      this.engine.render([0, 1, 2]);
    } else if (this.mode === 'clear') {
      // All 5 bears celebrate together in a joyful victory lineup!
      var p0 = this.player;
      var celeb = ['ink', 'mochi', 'pop', 'dot', 'bao'];
      for (var ci = 0; ci < celeb.length; ci++) {
        var bx = p0.x + (ci - 2) * 1.65;
        var bz = p0.z + Math.abs(ci - 2) * 0.25;
        SQ.Bears.renderBear(this.engine, this.bearModels[celeb[ci]], {
          x: bx, y: p0.y, z: bz, yaw: 0, anim: 'victory', time: this.simTime + ci * 0.35, squash: 1
        });
        this.engine.drawBlobShadow(bx, p0.y, bz, SQ.BEAR_SPECS[celeb[ci]].radius * 1.2, 0.5);
      }
      this.engine.render([p0.x, p0.y, p0.z]);
    } else {
      var p = this.player;
      SQ.Bears.renderBear(this.engine, this.bearModels[p.bear], {
        x: p.x, y: p.y, z: p.z, yaw: p.yaw,
        anim: p.anim, time: p.animTime,
        speed: Math.hypot(p.vx, p.vz),
        abilityTime: p.abilityTimer,
        squash: p.squash,
        hurtTimer: p.hurtTimer
      });
      // Soft contact / landing indicator shadow directly beneath active bear!
      if (p.groundY > -100) {
        var hAbove = Math.max(0, p.y - p.groundY);
        var shR = SQ.BEAR_SPECS[p.bear].radius * (1.28 - Math.min(0.45, hAbove * 0.06));
        var shA = Math.max(0.18, 0.68 - hAbove * 0.07);
        this.engine.drawBlobShadow(p.x, p.groundY, p.z, shR, shA);
      }
      this.engine.render([p.x, p.y, p.z]);
    }

    Playables.firstFrameReady();
    Playables.gameReady();
  };

  /* --------------------------- Controls & UI ------------------------------ */
  Game.prototype._initControls = function () {
    var self = this;

    window.addEventListener('keydown', function (e) {
      SQ.Audio.unlock();
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.code) !== -1) {
        e.preventDefault();
      }
      if (!self.keys[e.code]) {
        if (e.code === 'Space') self.triggerJump();
        else if (e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') self.useAbility();
        else if (e.code === 'Digit1') self.switchBear('pop');
        else if (e.code === 'Digit2') self.switchBear('dot');
        else if (e.code === 'Digit3') self.switchBear('mochi');
        else if (e.code === 'Digit4') self.switchBear('ink');
        else if (e.code === 'Digit5') self.switchBear('bao');
        else if (e.code === 'KeyP' || e.code === 'Escape') {
          if (self.mode === 'playing') self.pause();
          else if (self.mode === 'paused') self.resume();
        } else if (e.code === 'KeyM') self.toggleMute();
      }
      self.keys[e.code] = true;
    });

    window.addEventListener('keyup', function (e) {
      self.keys[e.code] = false;
      if (e.code === 'Space') self.releaseJump();
    });

    // Mouse: Left-click on canvas uses ability; Right-drag nudges camera
    this.canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    this.canvas.addEventListener('mousedown', function (e) {
      SQ.Audio.unlock();
      if (e.button === 2) {
        self.mouseRightDown = true;
        self.lastMouseX = e.clientX;
        self.lastMouseY = e.clientY;
      } else if (e.button === 0 && self.mode === 'playing') {
        self.useAbility();
      }
    });
    window.addEventListener('mousemove', function (e) {
      if (!self.mouseRightDown) return;
      var dx = e.clientX - self.lastMouseX;
      var dy = e.clientY - self.lastMouseY;
      self.lastMouseX = e.clientX;
      self.lastMouseY = e.clientY;
      self.engine.camera.nudge(-dx * 0.007, dy * 0.005);
    });
    window.addEventListener('mouseup', function (e) {
      if (e.button === 2) self.mouseRightDown = false;
    });

    // Mobile Virtual Analog Joystick (bottom-left)
    var joyBase = document.getElementById('joy-base');
    var joyKnob = document.getElementById('joy-knob');
    var joyId = null;
    function updateJoy(cx, cy) {
      var rect = joyBase.getBoundingClientRect();
      var ox = cx - (rect.left + rect.width * 0.5);
      var oy = cy - (rect.top + rect.height * 0.5);
      var maxR = rect.width * 0.38;
      var dist = Math.hypot(ox, oy);
      if (dist > maxR) { ox = ox / dist * maxR; oy = oy / dist * maxR; }
      joyKnob.style.transform = 'translate(' + ox + 'px,' + oy + 'px)';
      self.joyMove[0] = ox / maxR;
      self.joyMove[1] = -oy / maxR;
    }
    function resetJoy() {
      joyId = null;
      joyKnob.style.transform = 'translate(0px,0px)';
      self.joyMove[0] = 0; self.joyMove[1] = 0;
    }
    if (joyBase) {
      joyBase.addEventListener('pointerdown', function (e) {
        e.preventDefault(); SQ.Audio.unlock();
        joyId = e.pointerId;
        joyBase.setPointerCapture(e.pointerId);
        updateJoy(e.clientX, e.clientY);
      });
      joyBase.addEventListener('pointermove', function (e) {
        if (e.pointerId === joyId) updateJoy(e.clientX, e.clientY);
      });
      joyBase.addEventListener('pointerup', function (e) { if (e.pointerId === joyId) resetJoy(); });
      joyBase.addEventListener('pointercancel', resetJoy);
    }

    // Touch Action Buttons (Jump + Skill)
    var btnJump = document.getElementById('btn-jump');
    if (btnJump) {
      btnJump.addEventListener('pointerdown', function (e) { e.preventDefault(); self.triggerJump(); });
      btnJump.addEventListener('pointerup', function () { self.releaseJump(); });
      btnJump.addEventListener('pointercancel', function () { self.releaseJump(); });
    }
    var btnSkill = document.getElementById('btn-skill');
    if (btnSkill) {
      btnSkill.addEventListener('pointerdown', function (e) { e.preventDefault(); self.useAbility(); });
    }
  };

  Game.prototype._initUI = function () {
    var self = this;

    // Paint the 5 canon bear portraits onto the switcher cards + HUD badge!
    var bearBtns = document.querySelectorAll('.bear-btn');
    for (var i = 0; i < bearBtns.length; i++) {
      (function (btn) {
        var id = btn.getAttribute('data-bear');
        var cv = btn.querySelector('canvas');
        if (cv) SQ.Bears.drawPortrait(cv, id);
        btn.addEventListener('click', function () {
          SQ.Audio.unlock();
          self.switchBear(id);
        });
      })(bearBtns[i]);
    }

    // 4 Stage Cards on Title Screen
    var stageBtns = document.querySelectorAll('.stage-card');
    for (var s = 0; s < stageBtns.length; s++) {
      (function (btn) {
        var n = parseInt(btn.getAttribute('data-world'), 10);
        btn.addEventListener('click', function () { self.startWorld(n); });
      })(stageBtns[s]);
    }

    // Top-right HUD & Overlay Icon Buttons
    function bind(id, fn) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    }
    bind('btn-mute', function () { self.toggleMute(); });
    bind('btn-pause', function () {
      if (self.mode === 'playing') self.pause();
      else if (self.mode === 'paused') self.resume();
    });
    bind('btn-resume', function () { self.resume(); });
    bind('btn-restart-pause', function () { self.replay(); });
    bind('btn-home-pause', function () { self.goTitle(); });
    bind('btn-next-world', function () {
      var nxt = self.worldNum < 4 ? self.worldNum + 1 : 1;
      self.startWorld(nxt);
    });
    bind('btn-replay-clear', function () { self.replay(); });
    bind('btn-home-clear', function () { self.goTitle(); });
    bind('btn-replay-over', function () { self.replay(); });
    bind('btn-home-over', function () { self.goTitle(); });
  };

  Game.prototype.syncHUD = function () {
    var p = this.player;
    // Hearts
    var heartsEl = document.getElementById('hud-hearts');
    if (heartsEl) {
      var hs = heartsEl.children;
      for (var i = 0; i < hs.length; i++) {
        hs[i].classList.toggle('empty', i >= p.hearts);
      }
    }
    // Star count (hidden on Boss arena which shows Crown Boss HP bar)
    var starNum = document.getElementById('hud-star-num');
    if (starNum && this.world) {
      starNum.parentElement.style.display = this.world.stars.length > 0 ? 'flex' : 'none';
      starNum.textContent = this.countStars() + '/' + this.world.stars.length;
    }
    // Active bear HUD portrait
    var hudBearCanvas = document.getElementById('hud-bear-portrait');
    if (hudBearCanvas) SQ.Bears.drawPortrait(hudBearCanvas, p.bear);

    // Bear switcher active highlight
    var bearBtns = document.querySelectorAll('.bear-btn');
    for (var b = 0; b < bearBtns.length; b++) {
      bearBtns[b].classList.toggle('active', bearBtns[b].getAttribute('data-bear') === p.bear);
    }

    // Skill button accent color & icon state
    var btnSkill = document.getElementById('btn-skill');
    if (btnSkill) {
      btnSkill.style.borderColor = SQ.BEAR_SPECS[p.bear].accent;
      var icons = btnSkill.querySelectorAll('.skill-ico');
      for (var k = 0; k < icons.length; k++) {
        icons[k].style.display = icons[k].getAttribute('data-for') === p.bear ? 'block' : 'none';
      }
    }

    // Mute button icon toggle
    var muteBtn = document.getElementById('btn-mute');
    if (muteBtn) muteBtn.classList.toggle('muted', SQ.Audio.isMuted());

    // Boss HP bar visibility (World 4)
    var bossBar = document.getElementById('hud-boss-bar');
    if (bossBar) {
      var bs = SQ.Boss.getState();
      bossBar.style.display = (this.mode === 'playing' && bs.active && bs.maxHp > 0) ? 'flex' : 'none';
      var fill = document.getElementById('hud-boss-fill');
      if (fill && bs.maxHp > 0) fill.style.width = (100 * bs.hp / bs.maxHp) + '%';
    }
  };

  Game.prototype.syncOverlays = function () {
    var m = this.mode;
    function show(id, vis) {
      var el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', !vis);
    }
    show('screen-title', m === 'title');
    show('hud-root', m === 'playing' || m === 'paused');
    show('screen-pause', m === 'paused');
    show('screen-clear', m === 'clear');
    show('screen-gameover', m === 'gameover');

    if (m === 'clear') {
      var clearStars = document.getElementById('clear-stars');
      if (clearStars && this.world) {
        var got = this.worldNum === 4 ? 5 : this.countStars();
        var tot = this.worldNum === 4 ? 5 : Math.max(1, this.world.stars.length);
        var items = clearStars.children;
        for (var i = 0; i < items.length; i++) {
          items[i].style.display = i < tot ? 'inline-block' : 'none';
          items[i].classList.toggle('earned', i < got);
        }
      }
    }
  };

  /* ------------------------- window.__game QA API ------------------------- */
  Game.prototype._exposeQA = function () {
    var self = this;
    window.__game = {
      getState: function () {
        var p = self.player;
        var cam = self.engine.camera;
        var bs = SQ.Boss.getState();
        return {
          mode: self.mode,
          world: self.worldNum,
          bear: p.bear,
          pos: [Number(p.x.toFixed(3)), Number(p.y.toFixed(3)), Number(p.z.toFixed(3))],
          grounded: p.grounded,
          stars: self.countStars(),
          totalStars: self.world ? self.world.stars.length : 0,
          hearts: p.hearts,
          bossHp: bs.hp,
          bossMaxHp: bs.maxHp,
          bossPhase: bs.phase,
          muted: SQ.Audio.isMuted(),
          camera: [Number(cam.pos[0].toFixed(3)), Number(cam.pos[1].toFixed(3)), Number(cam.pos[2].toFixed(3))],
          fps: self.fps
        };
      },
      startWorld: function (n) { self.startWorld(n); },
      switchBear: function (name) { return self.switchBear(name); },
      useAbility: function () { self.useAbility(); },
      jump: function () { self.triggerJump(); },
      setMove: function (x, z) {
        self.virtualMove[0] = M.clamp(Number(x) || 0, -1, 1);
        self.virtualMove[1] = M.clamp(Number(z) || 0, -1, 1);
      },
      teleport: function (x, y, z) {
        var p = self.player;
        p.x = Number(x) || 0; p.y = Number(y) || 0; p.z = Number(z) || 0;
        p.vx = p.vy = p.vz = 0;
        var cam = self.engine.camera;
        cam.target = [p.x, p.y + 1.35, p.z];
        var cy = Math.cos(cam.pitch), sy = Math.sin(cam.pitch);
        cam.pos = [
          cam.target[0] + Math.sin(cam.yaw) * cy * cam.dist,
          cam.target[1] + sy * cam.dist,
          cam.target[2] + Math.cos(cam.yaw) * cy * cam.dist
        ];
      },
      pause: function () { self.pause(); },
      resume: function () { self.resume(); },
      toggleMute: function () { self.toggleMute(); },
      replay: function () { self.replay(); },
      listInteractables: function () {
        var out = [];
        var w = self.world;
        if (!w) return out;
        w.stars.forEach(function (s) { out.push({ type: 'star', pos: [s.x, s.y, s.z], bear: 'any', done: !!s.collected }); });
        w.pushBlocks.forEach(function (b) { out.push({ type: 'pushBlock', pos: [b.x, b.y, b.z], bear: 'pop', done: !!b.onPlate }); });
        w.plates.forEach(function (pt) { out.push({ type: 'pressurePlate', pos: [pt.x, pt.y, pt.z], bear: 'pop', done: !!pt.pressed }); });
        w.crackedSlabs.forEach(function (sl) { out.push({ type: 'crackedSlab', pos: [sl.x, sl.y, sl.z], bear: 'pop', done: !!sl.broken }); });
        w.woodBarriers.forEach(function (wb) { out.push({ type: 'woodBarrier', pos: [wb.x, wb.y, wb.z], bear: 'ink', done: !!wb.broken }); });
        w.kickGongs.forEach(function (kg) { out.push({ type: 'kickGong', pos: [kg.x, kg.y, kg.z], bear: 'ink', done: !!kg.hit }); });
        w.crystalCrates.forEach(function (cc) { out.push({ type: 'crystalCrate', pos: [cc.x, cc.y, cc.z], bear: 'bao', done: !!cc.broken }); });
        w.checkpoints.forEach(function (cp) { out.push({ type: 'checkpoint', pos: [cp.x, cp.y, cp.z], bear: 'any', done: !!cp.active }); });
        if (w.goal) out.push({ type: 'goal', pos: [w.goal.x, w.goal.y, w.goal.z], bear: 'any', done: self.mode === 'clear' });
        if (SQ.Boss.getInteractables) {
          var bi = SQ.Boss.getInteractables();
          for (var j = 0; j < bi.length; j++) out.push(bi[j]);
        }
        return out;
      },
      damageBoss: function (n) { SQ.Boss.damage(n, self); self.syncHUD(); }
    };
  };

  window.addEventListener('DOMContentLoaded', function () {
    SQ.game = new Game();
  });
})();
