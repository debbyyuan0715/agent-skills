/* ============================================================================
 * Five Bears Sky Quest 3D — js/game.js
 * Fixed-step 3D physics, platform/moving-raft collision, all 5 bear abilities,
 * state machine (title, playing, paused, clear, gameover), desktop & mobile
 * controls, PlayablesAdapter (window.ytgame), and window.__game QA hook.
 * Progress lives in meta.js, gamepad in input.js, DOM in ui.js, foes and
 * collectibles in extras.js, floating icons in fx.js, hidden toys in secrets.js,
 * atmosphere, celebrations and Encore costumes in flair.js.
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});
  var M = SQ.Math;

  var FIXED_DT = 1 / 60;
  var GRAVITY = -30.0;
  var STEP_UP = 0.42;        // ledges this low are walked up, not bumped into (last planks of rope bridges)
  var BEAR_ORDER = ['pop', 'dot', 'mochi', 'ink', 'bao'];
  var SAVE_KEY = 'fbsq3d_save';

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
            if (!this.sdk.system.isAudioEnabled()) SQ.Audio.setMuted(true);
          }
          if (typeof this.sdk.system.onAudioEnabledChange === 'function') {
            this.sdk.system.onAudioEnabledChange(function (enabled) {
              SQ.Audio.setMuted(!enabled);
              game.syncHUD();
            });
          }
          if (typeof this.sdk.system.onPause === 'function') {
            this.sdk.system.onPause(function () { Playables.held = true; game.pause(); SQ.Audio.setHeld(true); Playables.flush(); });
          }
          if (typeof this.sdk.system.onResume === 'function') {
            this.sdk.system.onResume(function () { Playables.held = false; SQ.Audio.setHeld(false); if (!SQ.UI.modalOpen()) game.resume(); });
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
    /* Local save is immediate; cloud saves are debounced, and held back until the
     * cloud copy has been read and merged, so an empty device can't overwrite it. */
    held: false,
    cloudReady: false,
    cloudTimer: 0,
    save: function () {
      try { window.localStorage.setItem(SAVE_KEY, SQ.Meta.serialize()); } catch (e) {}
      if (!Playables.cloudTimer) Playables.cloudTimer = window.setTimeout(Playables.flush, 500);
    },
    flush: function () {
      window.clearTimeout(Playables.cloudTimer);
      Playables.cloudTimer = 0;
      if (!Playables.cloudReady) return;
      try {
        var g = Playables.sdk && Playables.sdk.game;
        if (g && typeof g.saveData === 'function') {
          var r = g.saveData(SQ.Meta.serialize());
          if (r && typeof r.catch === 'function') r.catch(function () {});
        }
      } catch (e) {}
    },
    loadProgress: function (game) {
      var self = this;
      SQ.Meta.save = this.save;
      try { SQ.Meta.load(window.localStorage.getItem(SAVE_KEY)); } catch (e) {}
      game.applyMeta();
      function cloudDone(str) {
        var before = SQ.Meta.serialize();
        SQ.Meta.load(str);
        self.cloudReady = true;
        if (SQ.Meta.serialize() !== before) game.applyMeta();
        if (SQ.Meta.serialize() !== str) self.save();
      }
      try {
        if (this.sdk && this.sdk.game && typeof this.sdk.game.loadData === 'function') {
          var p = this.sdk.game.loadData();
          if (p && typeof p.then === 'function') {
            p.then(cloudDone).catch(function () { self.cloudReady = true; });
            window.setTimeout(function () { if (!self.cloudReady) { self.cloudReady = true; self.save(); } }, 4000);
          } else cloudDone(p);
          return;
        }
      } catch (e2) {}
      this.cloudReady = true;
    }
  };

  /* --------------------------- Game Controller ---------------------------- */
  function Game() {
    this.canvas = document.getElementById('game-canvas');
    this.engine = new SQ.Engine(this.canvas);
    this.bearModels = SQ.Bears.createModels(this.engine);
    this.popups = new SQ.Popups(this.engine);
    this.rings = [];              // expanding floor rings (flair.js)
    this.trailT = 0;              // seconds of rainbow trail left
    SQ.Flair.init(this.engine);
    SQ.Secrets.init(this.engine);

    this.mode = 'title'; // 'title' | 'playing' | 'paused' | 'clear' | 'gameover'
    this.worldNum = 1;
    this.world = null;
    this.progress = SQ.Meta.data;
    this.hardMode = false;
    this.mut = SQ.Encore.get(1, false);   // rule changes of the running stage (all neutral outside Encore)
    this.autoQuality = true;      // steps detail down if the device can't keep up
    this.freeze = 0;              // hit-stop seconds left
    this.combo = 0;
    this.comboT = 0;
    this.run = { time: 0, damage: 0, abilities: {} };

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
      squashV: 0,
      joy: 0,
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

    this.input = new SQ.Input(this);
    SQ.UI.game = this;
    this._initUI();
    this._initControls();
    this._initTouchMode();
    var self = this;
    this.engine.particles.onLightning = function () {
      if (self.mode === 'playing' && self.worldNum === 2) SQ.Audio.play('thunder');
    };
    this.loadWorld(1, true);
    SQ.UI.init(this);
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
    this.worldNum = M.clamp(Math.floor(n || 1), 1, 5);
    this.world = SQ.Worlds.build(this.engine, this.worldNum);
    this.mut = SQ.Encore.get(this.worldNum, !stayOnTitle && SQ.Meta.encoreOn());
    SQ.Encore.decorate(this.world, this.mut);
    this.engine.env = this.world.env;
    this.engine.particles.clear();
    this.engine.particles.weatherMode = this.world.weather || 'sakura';
    this.engine.particles.boost = this.mut.weatherBoost;
    SQ.Boss.init(this.world, this.engine, this.hardMode, this.mut.boss);
    this.clearPos = null;
    this.popups.list.length = 0;
    this.rings.length = 0;
    this.trailT = 0;
    this._fwT = 0;
    this.freeze = 0;
    this.combo = 0;
    this.accumulator = 0;
    this._recenterT = 0;
    this.run = { time: 0, damage: 0, abilities: {} };
    this._markGhosts();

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
    p.squashV = 0;
    p.land = 0;
    p.float = 0;
    p.joy = 0;
    p.jumpHeld = false;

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
    SQ.Audio.setIntensity(0);
    this.syncHUD();
    this.syncOverlays();
    SQ.UI.encoreBanner(this.mut);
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
    SQ.UI.refresh();
  };

  /* ------------------------ Saved progress & settings --------------------- */
  // Loot already owned shows as a pale ghost instead of a fresh pickup
  Game.prototype._markGhosts = function () {
    var w = this.world, n = this.worldNum;
    w.goldenStars.forEach(function (g) { g.ghost = SQ.Meta.hasGolden(n, g.id); });
    w.relics.forEach(function (r) { r.ghost = !!SQ.Meta.data.relics[n]; });
    if (w.secret) w.secret.found = SQ.Meta.hasSecret(n);
  };

  Game.prototype.applyMeta = function () {
    this.hardMode = !!SQ.Meta.data.hardMode;
    if (SQ.Meta.data.settings.muted) SQ.Audio.setMuted(true);
    this._markGhosts();
    this.applySettings();
    this.syncHUD();
    SQ.UI.refresh();
  };

  Game.prototype.applySettings = function () {
    var S = SQ.Meta.data.settings;
    SQ.Audio.setVolumes(S);
    if (this._quality !== S.quality) {
      this._quality = S.quality;
      this._slowWindows = 0;
      this._autoStep = 0;
      this.engine.setQuality(S.quality);
    }
  };

  // High quality sheds fur layers, then resolution, when frames stay slow
  Game.prototype._watchPerformance = function () {
    if (!this.autoQuality || this._quality !== 'high' || this.mode !== 'playing' || this._autoStep >= 2) return;
    this._slowWindows = this.fps < 32 ? (this._slowWindows || 0) + 1 : 0;
    if (this._slowWindows < 8) return;
    this._slowWindows = 0;
    this._autoStep = (this._autoStep || 0) + 1;
    if (this._autoStep === 1) { this.engine.dprCap = 1; this.engine.furShells = 3; }
    else { this.engine.furShells = 0; this.engine.renderScale = 0.8; this.engine.particles.density = 0.5; }
    this.engine.resize();
  };

  Game.prototype.setHardMode = function (on) {
    this.hardMode = SQ.Meta.data.hardMode = !!on;
    SQ.Meta.touchSettings();
    SQ.UI.refresh();
  };

  // Takes effect from the next stage start. Returns the resulting state (stays off while locked).
  Game.prototype.setNgPlus = function (on) {
    if (SQ.Meta.encoreUnlocked()) {
      SQ.Meta.data.ngPlus = !!on;
      SQ.Meta.touchSettings();
    }
    SQ.UI.refresh();
    return SQ.Meta.encoreOn();
  };

  // Bonus shrine: one of the five bear trials was just completed
  Game.prototype.onSeal = function (bear) {
    var p = this.player;
    this.popup(p.x, p.y + 1.6, p.z, 'check', 0.9, 1.5);
    p.joy = 1.4;
    SQ.Audio.play('checkpoint');
    this.engine.particles.burst([p.x, p.y + 1.6, p.z], 30, { r: 1, gr: 0.88, b: 0.45, speed: 6, upBias: 0.9, size: 0.42, life: 0.9, shape: 3 });
    this.syncHUD();
  };

  /* ------------------------------ Game feel ------------------------------- */
  Game.prototype.hitStop = function (sec) { this.freeze = Math.max(this.freeze, sec); };

  Game.prototype.popup = function (x, y, z, key, size, side) { this.popups.add(x, y, z, key, size, side); };

  var DEBRIS = {
    rock: [0.80, 0.66, 0.52], stone: [0.80, 0.72, 0.60], wood: [0.82, 0.56, 0.32], crystal: [0.55, 0.92, 1.0]
  };
  // One shared recipe for every solid hit: freeze, shake, crunch, debris, icon, rumble
  Game.prototype.impact = function (x, y, z, kind) {
    var c = DEBRIS[kind] || DEBRIS.stone;
    this.hitStop(0.075);
    this.engine.camera.shake(0.34, 0.24);
    SQ.Audio.play('smash');
    this.engine.particles.burst([x, y, z], 26, { r: c[0], gr: c[1], b: c[2], speed: 7, upBias: 0.75, size: 0.42, life: 0.75 });
    this.engine.particles.burst([x, y + 0.3, z], 9, { r: 1, gr: 0.95, b: 0.7, speed: 9, upBias: 0.4, size: 0.34, life: 0.35, shape: 3 });
    this.input.rumble(0.7, 140);
  };

  Game.prototype._collectFx = function (item, key) {
    var p = this.player;
    this.combo = this.comboT > 0 ? Math.min(9, this.combo + 1) : 1;
    this.comboT = 2.5;
    p.joy = key === 'star' ? 0.9 : 1.7;
    // Feedback floats beside the head (loot left, combo right), never across the bear
    var top = p.y + SQ.BEAR_SPECS[p.bear].height * 0.85, off = SQ.BEAR_SPECS[p.bear].radius + 0.85;
    this.popup(p.x, top, p.z, key, key === 'star' ? 0.62 : 0.85, -off);
    if (this.combo > 1) {
      this.popup(p.x, top, p.z, 'combo' + this.combo, 0.8 + this.combo * 0.04, off);
      SQ.Audio.play('combo');
    }
    SQ.Flair.collect(this, key, this.combo);
  };

  Game.prototype.onCollect = function (type, item) {
    var gold = type === 'golden';
    SQ.Audio.play(type);
    this._collectFx(item, type);
    this.hitStop(0.05);
    SQ.UI.flash(gold ? 'rgba(255,200,70,.42)' : 'rgba(150,200,255,.5)');
    if (gold) SQ.Meta.addGolden(this.worldNum, item.id); else SQ.Meta.addRelic(this.worldNum);
    this.input.rumble(0.4, 180);
    this.syncHUD();
  };

  Game.prototype.onFoeDefeated = function (x, y, z, style) {
    var c = style === 'ember' ? [1, 0.55, 0.2] : style === 'storm' ? [0.6, 0.75, 1] : [1, 0.97, 1];
    SQ.Audio.play('pop');
    this.hitStop(0.06);
    this.engine.camera.shake(0.18, 0.15);
    this.engine.particles.burst([x, y, z], 26, { r: c[0], gr: c[1], b: c[2], speed: 5.5, upBias: 0.5, g: -1, size: 0.6, life: 0.7 });
    this.popup(x, y + 0.8, z, 'hit');
    this.player.joy = Math.max(this.player.joy, 0.5);
    this.input.rumble(0.4, 100);
  };

  Game.prototype.onBossPhase = function (phase, pos) {
    var p = this.player, w = this.world;
    this.hitStop(0.16);
    this.engine.camera.shake(0.7, 0.9);
    this.input.rumble(1, 600);
    SQ.UI.flash(phase >= 3 ? 'rgba(255,70,40,.62)' : 'rgba(255,170,60,.55)');
    SQ.UI.phaseBanner(phase);
    this.engine.particles.burst([pos[0], pos[1] + 1.5, pos[2]], 48, { r: 1, gr: 0.5, b: 0.15, speed: 11, upBias: 0.5, size: 0.6, life: 1.0, shape: 3 });
    var dx = p.x - pos[0], dz = p.z - pos[2], dl = Math.hypot(dx, dz) || 1;
    if (dl < 8) { p.vx = dx / dl * 11; p.vz = dz / dl * 11; p.vy = 5; p.grounded = false; }
    // Each phase break shakes loose one honey star, tossed toward the player's side of the arena
    for (var i = 1; i < phase; i++) {
      var g = w.goldenStars[i];
      if (!g || !g.hidden) continue;
      var a = Math.atan2(dx, dz) + (i - 1.5) * 0.7;
      g.hidden = false;
      g.x = pos[0]; g.y = pos[1] + 2.5; g.z = pos[2];
      g.vy = 8;
      g.drop = [Math.sin(a) * 9, Math.cos(a) * 9];
    }
    this.syncHUD();
  };

  Game.prototype.recenterCamera = function () {
    this._recenterTo = this.player.yaw + Math.PI;
    this._recenterT = 0.45;
  };

  Game.prototype.cycleBear = function (dir) {
    var i = BEAR_ORDER.indexOf(this.player.bear);
    for (var k = 1; k < 5; k++) if (this.switchBear(BEAR_ORDER[(i + dir * k + 20) % 5])) return;
  };

  Game.prototype.pause = function () {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.releaseJump();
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
    SQ.Meta.data.settings.muted = SQ.Audio.isMuted();
    SQ.Meta.touchSettings();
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
    this.clearPos = [p.x, p.y, p.z];
    if (this.world.onClear) this.world.onClear();
    SQ.Audio.play('victory');
    this.world.foes = [];        // nobody photobombs the victory line-up
    this.engine.particles.burst([p.x, p.y + 1.8, p.z], 42, {
      r: 1.0, gr: 0.88, b: 0.28, speed: 6.5, upBias: 0.9, life: 1.2
    });
    var sc = this.worldNum === 4 ? 5 : this.countStars();
    // Boss honey stars still bouncing on the floor count as caught
    var self = this;
    if (this.worldNum === 4) this.world.goldenStars.forEach(function (g) {
      if (!g.hidden && !g.collected && +g.id.slice(-1) > 1) { g.collected = true; SQ.Meta.addGolden(4, g.id); }
    });
    var sum = SQ.Meta.recordClear({
      world: this.worldNum, stars: sc, time: this.run.time, hard: this.hardMode, encore: !!this.mut.id,
      damage: this.run.damage, abilities: Object.keys(this.run.abilities).length
    });
    sum.world = this.worldNum;
    sum.time = this.run.time;
    sum.golden = SQ.Meta.goldenCount(this.worldNum);
    sum.relic = SQ.Meta.data.relics[this.worldNum] ? 1 : 0;
    this.lastClear = sum;
    Playables.flush();
    Playables.sendScore(sc * 1000 + p.hearts * 250 + sum.golden * 500 + sum.relic * 750 +
      (SQ.Meta.RANK[sum.medal] || 0) * 400 + (this.hardMode && self.worldNum === 4 ? 3000 : 0));
    SQ.UI.showClear(sum);
    if (sum.unlocked) SQ.UI.toast({ name: 'Encore + Shrine', icon: 'encore' });
    SQ.UI.refresh();
    this.syncHUD();
    this.syncOverlays();
  };

  // Knock back + one heart, away from a foe or hazard
  Game.prototype.hurtFrom = function (srcX, srcZ) {
    var p = this.player;
    if (p.hurtTimer > 0 || this.mode !== 'playing') return;
    var dx = p.x - srcX, dz = p.z - srcZ, dl = Math.hypot(dx, dz) || 1;
    p.vx = (dx / dl) * 7;
    p.vz = (dz / dl) * 7;
    p.vy = 5.5;
    p.grounded = false;
    p.rolling = p.dashing = p.abilityHitActive = false;
    p.abilityTimer = 0;
    this._damagePlayer(false);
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
    var dash = this.mut.dash;
    p.abilityCooldown = spec.abilityCooldown * this.mut.cooldown;
    this.run.abilities[p.bear] = 1;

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
      p.vx = fx * 9.2 * dash;
      p.vz = fz * 9.2 * dash;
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
      p.vx = fx * 11.2 * dash;
      p.vz = fz * 11.2 * dash;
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
      p.vx = fx * 15.8 * dash;
      p.vz = fz * 15.8 * dash;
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
        this.impact(sl.x, sl.y + 0.3, sl.z, 'stone');
        this.popup(sl.x, sl.y + 1.8, sl.z, 'hit');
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
        this.impact((blk.x + p.x) / 2, p.y + 0.9, (blk.z + p.z) / 2, 'stone');
        this.popup(blk.x, blk.y + 1.7, blk.z, 'hit');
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
        this.impact(bar.x, bar.y, bar.z, 'wood');
        this.popup(bar.x, bar.y + 1.2, bar.z, 'hit');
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
          this.hitStop(0.06);
          this.engine.camera.shake(0.22, 0.18);
          this.popup(gn.x, gn.y + 1.6, gn.z, 'check');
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
    if (this.input && Math.hypot(this.input.move[0], this.input.move[1]) > 0.01) {
      ix = this.input.move[0];
      iz = this.input.move[1];
    }
    var len = Math.hypot(ix, iz);
    if (len > 1) { ix /= len; iz /= len; }
    return [ix, iz];
  };

  Game.prototype._stepPhysics = function (dt) {
    this.simTime += dt;
    this.run.time += dt;
    var w = this.world;
    var p = this.player;
    var spec = SQ.BEAR_SPECS[p.bear];

    // Camera Q / R keyboard nudge
    var camSpd = 1.9 * SQ.Meta.data.settings.sens * dt;
    if (this.keys.KeyQ) this.engine.camera.nudge(-camSpd, 0);
    if (this.keys.KeyR) this.engine.camera.nudge(camSpd, 0);
    if (this._recenterT > 0) {
      this._recenterT -= dt;
      this.engine.camera.yaw = M.dampAngle(this.engine.camera.yaw, this._recenterTo, 11, dt);
    }
    if (p.joy > 0) p.joy = Math.max(0, p.joy - dt);
    if (this.comboT > 0) this.comboT -= dt;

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

    var mut = this.mut, maxSpd = spec.speed * mut.speed;
    if (p.rolling) maxSpd = 11.4 * mut.dash;
    if (p.dashing) maxSpd = 15.6 * mut.dash;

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
    p.vy = Math.max(-28, p.vy + GRAVITY * mut.gravity * dt);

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
    p.landVy = p.vy;
    p.grounded = false;
    p.ridingMover = null;
    this._resolveVertical(prevY, colR, colH);

    if (p.grounded && !wasGrounded) {
      // Harder falls squash deeper; the spring below snaps back past 1 for a crisp stretch
      var fall = M.clamp(-p.landVy / 20, 0.15, 1);
      p.squash = M.lerp(0.86, 0.60, fall);
      p.squashV = 0;
      p.land = Math.max(0.35, fall);
      SQ.Audio.play('land');
      if (mut.head > 1.2 && fall > 0.5) {               // Big Heads: springy wobble with a cartoon boing
        SQ.Audio.play('boing');
        p.squashV = -3;
        SQ.Flair.starRing(this, 7, [[1, 0.90, 0.36], [0.6, 0.94, 1]], { speed: 4.2, size: 0.36, shape: 4 });
      }
      if (fall > 0.55) SQ.Flair.ring(this, p.x, p.y, p.z, 2.4 + fall, [1, 1, 1], 0.32);
      if (p.bear === 'pop' && p.abilityHitActive) {      // air smash connects on touchdown
        this.engine.camera.shake(0.42, 0.26);
        this.hitStop(0.05);
        SQ.Audio.play('smash');
        this.input.rumble(0.8, 160);
        this._popSmashImpact();
      }
      for (var du = 0, dn = Math.round(6 + fall * 6); du < dn; du++) {      // dust skirt rolls outward, off the feet
        var da = du / dn * 6.283, ds = 2.2 + fall * 2.6;
        this.engine.particles.spawn({ x: p.x + Math.cos(da) * colR * 0.9, y: p.y + 0.10, z: p.z + Math.sin(da) * colR * 0.9, vx: Math.cos(da) * ds, vy: 0.5, vz: Math.sin(da) * ds,
          g: -0.5, drag: 0.90, size: 0.22 + fall * 0.14, sizeEnd: 0.42, r: 0.95, gr: 0.93, b: 0.90, a: 0.55, life: 0.38 });
      }
    }
    if (p.land > 0) p.land = Math.max(0, p.land - dt * 3.6);

    // Update push-blocks, plates, crystal crates, stars, checkpoints, goal, boss
    if (w.onStep) w.onStep(p, this);
    this._updateInteractables(dt, colR, colH);
    if (this.mode !== 'playing') return;
    SQ.Extras.update(this, dt, colH);
    SQ.Secrets.update(this, dt);
    SQ.Flair.update(this, dt);
    if (this.mode !== 'playing') return;

    // Squash recovery & footsteps
    p.squashV += ((1 - p.squash) * 420 - p.squashV * 18) * dt;   // springy: overshoots once, then settles
    p.squash = M.clamp(p.squash + p.squashV * dt, 0.58, 1.42);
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
      // Ignore if we are clearly above or below (allow small step-up tolerance)
      if (p.y >= bTop - STEP_UP || p.y + colH <= bBot + 0.05) continue;

      var hx = b.w * 0.5 + colR, hz = b.d * 0.5 + colR;
      var dx = p.x - b.x, dz = p.z - b.z;
      if (Math.abs(dx) < hx && Math.abs(dz) < hz) {
        // Bao Carrot Turbo Dash smashes right through Crystal Crates!
        if (b.kind === 'crystal' && p.bear === 'bao' && p.dashing) {
          b.ref.broken = true;
          SQ.Audio.play('crystalBreak');
          this.impact(b.x, b.y, b.z, 'crystal');
          this.popup(b.x, b.y + 1.4, b.z, 'hit');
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
      if (p.vy <= 0 && prevY >= bTop - STEP_UP && p.y <= bTop + 0.08) {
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
        p.vy = bc.power * this.mut.bounce;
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
            this.popup(pt.x, pt.y + 2.4, pt.z, 'check', 1.2);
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
        this._collectFx(st, 'star');
        if (this.mut.starBounce) {           // Star Party: every star is a trampoline
          p.vy = this.mut.starBounce;
          p.grounded = false;
          p.doubleJumpUsed = false;
          p.squash = 1.34;
          SQ.Audio.play('bounce');
        }
        this.syncHUD();
      }
    }

    // Checkpoints
    for (var c = 0; c < w.checkpoints.length; c++) {
      var cp = w.checkpoints[c];
      if (!cp.active && Math.hypot(p.x - cp.x, p.z - cp.z) < 2.4 && Math.abs(p.y - cp.y) < 2.2) {
        cp.active = true;
        this.popup(cp.x, cp.y + 3.2, cp.z, 'check', 1.2);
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
      if (Math.hypot(p.x - gys.x, p.z - gys.z) < gys.r + colR * 0.5 && p.y >= gys.y - 0.5 && p.y <= gys.y + gys.h && p.vy < gys.power * this.mut.bounce * 0.72) {
        p.vy = gys.power * this.mut.bounce;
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
        if (!gl.locked || !gl.locked()) this.onWorldClear();
        else if (!(this._lockT > this.simTime)) {       // some seals are still dark: point at them
          this._lockT = this.simTime + 1.6;
          SQ.Audio.play('locked');
          this.popup(p.x, p.y + 2.3, p.z, 'alert', 0.8);
          document.getElementById('bear-dock').classList.remove('nudge');
          void document.getElementById('bear-dock').offsetWidth;
          document.getElementById('bear-dock').classList.add('nudge');
        }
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
    this.run.damage++;
    p.joy = 0;
    p.squash = 0.72;
    if (!isFall) this.hitStop(0.08);
    this.popup(p.x, p.y + 2.0, p.z, 'hurt');
    SQ.UI.flash('rgba(255,50,70,.26)');
    this.input.rumble(0.9, 220);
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
      this._watchPerformance();
    }

    this.engine.resize();
    this.input.poll(rawDt);

    if (this.mode === 'playing') {
      var live = rawDt;
      if (this.freeze > 0) { live = Math.max(0, rawDt - this.freeze); this.freeze = Math.max(0, this.freeze - rawDt); }
      this.accumulator = Math.min(0.25, this.accumulator + live);
      this.popups.update(rawDt);
      var steps = 0;
      while (this.accumulator >= FIXED_DT && steps < 14 && this.mode === 'playing' && this.freeze <= 0) {
        this._stepPhysics(FIXED_DT);
        this.accumulator -= FIXED_DT;
        steps++;
      }
      var inp = this._getMoveVector();
      this.engine.camera.updateFollow(rawDt, [this.player.x, this.player.y, this.player.z], inp, this.engine.aspect, this.world);
      this.engine.particles.update(rawDt, [this.player.x, this.player.y, this.player.z], this.engine.camera.pos);
      this._syncTimer();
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
      this.popups.update(rawDt);
      SQ.Flair.clearShow(this, rawDt);
      // Frame the 5 celebrating bears clearly from the front (and defeated Boss behind them in World 4!)
      var pClr = this.engine.aspect < 1.0 ? M.clamp((1.0 - this.engine.aspect) / 0.55, 0, 1) : 0;
      var clrAng = Math.sin(this.simTime * 0.35) * 0.22;
      // Aim below the line-up (or beside it on sideways phones) so the result card never covers a bear
      var cp = this.clearPos, side = window.innerHeight <= 480 && this.engine.aspect > 1 ? 1 : 0, boss = this.worldNum === 4;
      var aimY = side ? 0.9 : M.lerp(-0.9, -1.6, pClr);
      this.engine.camera.updateOrbit(rawDt, [cp[0] + side * 2.7, cp[1] + aimY, cp[2]],
        M.lerp(boss ? 11.6 : 10.8, 17.6, pClr), boss ? 4.4 : 3.9, clrAng, this.engine.aspect);
      this.engine.particles.update(rawDt, [this.player.x, this.player.y, this.player.z], this.engine.camera.pos);
    } else {
      this.engine.camera.computeMatrices(0, this.engine.aspect);
    }

    // Queue & Render 3D Scene
    this.engine.beginFrame(rawDt);
    if (this.mode !== 'title') SQ.Flair.lights(this.engine, this.world, this.simTime, [this.player.x, this.player.y, this.player.z]);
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
          x: L.x, y: 0.08, z: L.z, yaw: L.yaw, anim: 'idle', time: this.simTime + i * 0.6, squash: 1,
          joy: (this.simTime / 1.5 + 2) % 7 >= i && (this.simTime / 1.5 + 2) % 7 < i + 1 ? 1 : 0   // take turns cheering
        });
        this.engine.drawBlobShadow(L.x, 0.08, L.z, SQ.BEAR_SPECS[L.id].radius * 1.25, 0.52);
      }
      this.engine.render([0, 1, 2]);
    } else if (this.mode === 'clear') {
      // All 5 bears celebrate together in a joyful victory lineup!
      var p0 = { x: this.clearPos[0], y: this.clearPos[1], z: this.clearPos[2] };
      var celeb = ['ink', 'mochi', 'pop', 'dot', 'bao'];
      for (var ci = 0; ci < celeb.length; ci++) {
        var bx = p0.x + (ci - 2) * 1.65;
        var bz = p0.z + Math.abs(ci - 2) * 0.25;
        SQ.Bears.renderBear(this.engine, this.bearModels[celeb[ci]], {
          x: bx, y: p0.y, z: bz, yaw: 0, anim: 'victory', time: this.simTime, slot: ci, squash: 1,
          costume: this.mut.id, head: 1 + (this.mut.head - 1) * 0.6
        });
        var dn2 = SQ.Bears.dance(celeb[ci], ci, this.simTime), up2 = Math.min(1, dn2.y);
        this.engine.drawBlobShadow(bx + dn2.x, p0.y, bz, SQ.BEAR_SPECS[celeb[ci]].radius * (1.3 - up2 * 0.5), 0.62 - up2 * 0.34);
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
        vy: p.vy,
        joy: p.joy,
        hurtTimer: p.hurtTimer,
        head: this.mut.head,
        land: p.land,
        costume: this.mut.id,
        float: p.float
      });
      SQ.Secrets.renderCheer(this);
      SQ.Flair.rings(this.engine, this);
      // Soft contact / landing indicator shadow directly beneath active bear!
      if (p.groundY > -100) {
        var hAbove = Math.max(0, p.y - p.groundY);
        // Wide soft shadow shrinks and pales with height; a dark contact core glues standing feet to the floor
        var shK = 1 - Math.exp(-hAbove * 0.34), wide = 1 / Math.sqrt(M.clamp(p.squash, 0.6, 1.4)), shB = SQ.BEAR_SPECS[p.bear].radius;
        this.engine.drawBlobShadow(p.x, p.groundY, p.z, shB * wide * M.lerp(1.42, 0.62, shK), M.lerp(0.62, 0.30, shK));
        if (hAbove < 0.9) this.engine.drawBlobShadow(p.x, p.groundY + 0.01, p.z, shB * wide * 0.86, 0.55 * (1 - hAbove / 0.9));
      }
      this.popups.render();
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
      if (e.code === 'F11') { if (SQ.UI.toggleFullscreen()) e.preventDefault(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var arrow = e.code.indexOf('Arrow') === 0 ? e.code.slice(5).toLowerCase() : '';
      if (self.mode !== 'playing' || SQ.UI.modalOpen()) {
        // Menus: arrows move focus, Enter / Space press the focused button, Esc goes back
        if (arrow) { e.preventDefault(); SQ.UI.navigate(arrow); }
        else if (e.code === 'Tab') document.body.classList.add('key-nav');
        else if (e.repeat) return;
        else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); SQ.UI.confirm(); }
        else if (e.code === 'Escape') { e.preventDefault(); SQ.UI.back(); }
        else if (e.code === 'KeyP' && !SQ.UI.modalOpen()) self.resume();
        else if (e.code === 'KeyM') self.toggleMute();
        return;
      }
      if (arrow || e.code === 'Space') e.preventDefault();
      document.body.classList.remove('pad-mode');
      if (!self.keys[e.code]) {
        if (e.code === 'Space') self.triggerJump();
        else if (e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') self.useAbility();
        else if (/^Digit[1-5]$/.test(e.code)) self.switchBear(BEAR_ORDER[+e.code.slice(5) - 1]);
        else if (e.code === 'KeyP' || e.code === 'Escape') self.pause();
        else if (e.code === 'KeyM') self.toggleMute();
        else if (e.code === 'KeyC') self.recenterCamera();
      }
      self.keys[e.code] = true;
    });
    // Losing focus must never leave a key or the stick held down
    function dropInputs() {
      self.keys = {};
      self.mouseRightDown = false;
      if (joyBase) resetJoy();
      self.releaseJump();
    }
    window.addEventListener('blur', dropInputs);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { dropInputs(); self.pause(); Playables.flush(); }
      SQ.Audio.setHeld(document.hidden || Playables.held);
    });
    window.addEventListener('pagehide', function () { Playables.flush(); });
    window.addEventListener('pointerdown', function () { document.body.classList.remove('key-nav', 'pad-mode'); }, true);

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
      if (self.mode !== 'playing') return;
      var sens = SQ.Meta.data.settings.sens;
      self.engine.camera.nudge(-dx * 0.007 * sens, dy * 0.005 * sens);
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

    document.querySelectorAll('canvas[data-portrait]').forEach(function (c) {
      SQ.Bears.drawPortrait(c, c.getAttribute('data-portrait'), c.getAttribute('data-expr') || 'open');
    });

    // 5 Stage Cards on Title Screen
    var stageBtns = document.querySelectorAll('.stage-card');
    for (var s = 0; s < stageBtns.length; s++) {
      (function (btn) {
        var n = parseInt(btn.getAttribute('data-world'), 10);
        btn.addEventListener('click', function () {
          if (SQ.Meta.isUnlocked(n)) { self.startWorld(n); return; }
          SQ.Audio.unlock();
          SQ.Audio.play('locked');
          btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
        });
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
      var nxt = self.worldNum < 5 ? self.worldNum + 1 : 1;
      self.startWorld(nxt);
    });
    bind('btn-replay-clear', function () { self.replay(); });
    bind('btn-home-clear', function () { self.goTitle(); });
    bind('btn-replay-over', function () { self.replay(); });
    bind('btn-home-over', function () { self.goTitle(); });
  };

  // The HUD face mirrors how the active bear feels right now
  Game.prototype._syncPortrait = function () {
    var p = this.player, blink = Math.floor(this.simTime * 6) % 23 === 0;
    var ex = p.hurtTimer > 0.6 ? 'wide' : p.joy > 0 ? 'happy' : p.abilityTimer > 0 ? 'focus' : blink ? 'closed' : 'open';
    var key = p.bear + ex;
    if (key === this._portraitKey) return;
    this._portraitKey = key;
    SQ.Bears.drawPortrait(document.getElementById('hud-bear-portrait'), p.bear, ex,
      ex === 'wide' ? 'oh' : ex === 'happy' ? 'open' : ex === 'focus' ? 'firm' : 'smile');
  };

  Game.prototype._syncTimer = function () {
    this._syncPortrait();
    var t = SQ.UI.fmt(this.run.time);
    if (t !== this._timerText) { this._timerText = t; document.getElementById('hud-time').textContent = t; }
    var on = this.player.abilityCooldown <= 0;
    if (on !== this._skillReady) { this._skillReady = on; document.getElementById('btn-skill').classList.toggle('cooling', !on); }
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
    this._syncPortrait();
    var lootG = document.getElementById('hud-golden-num'), lootR = document.getElementById('hud-relic-num');
    if (lootG) lootG.textContent = SQ.Meta.goldenCount(this.worldNum) + '/3';
    if (lootR) lootR.textContent = (SQ.Meta.data.relics[this.worldNum] ? 1 : 0) + '/1';
    var bell = document.getElementById('hud-secret'), sec = this.world && this.world.secret;
    if (bell && sec) bell.classList.toggle('hidden', !sec.found);
    document.getElementById('hud-root').classList.toggle('low', p.hearts === 1);

    // Bear switcher active highlight
    var bearBtns = document.querySelectorAll('.bear-btn');
    for (var b = 0; b < bearBtns.length; b++) {
      var bid = bearBtns[b].getAttribute('data-bear');
      bearBtns[b].classList.toggle('active', bid === p.bear);
      bearBtns[b].classList.toggle('sealed', !!(this.world && this.world.seals && this.world.seals[bid]));
      bearBtns[b].classList.toggle('unsealed', !!(this.world && this.world.seals && !this.world.seals[bid]));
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
      bossBar.setAttribute('data-phase', bs.phase || 1);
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
    document.body.classList.toggle('clearing', m === 'clear');
    show('screen-gameover', m === 'gameover');

    if (this._shownMode !== m) {
      this._shownMode = m;
      SQ.UI.focusDefault();
    }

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
          fps: self.fps,
          goldenStars: SQ.Meta.goldenCount(self.worldNum),
          relics: SQ.Meta.data.relics[self.worldNum] ? 1 : 0,
          goldenTotal: SQ.Meta.goldenTotal(),
          relicTotal: SQ.Meta.relicTotal(),
          secretsFound: SQ.Meta.secretTotal(),
          secretHere: !!(self.world && self.world.secret && self.world.secret.found),
          secretUsed: !!(self.world && self.world.secret && self.world.secret.used),
          medals: JSON.parse(JSON.stringify(SQ.Meta.data.medals)),
          bestTimes: JSON.parse(JSON.stringify(SQ.Meta.data.bestTimes)),
          achievements: SQ.Meta.achievementList(),
          hardMode: self.hardMode,
          ngPlus: SQ.Meta.encoreOn(),
          ngUnlocked: SQ.Meta.encoreUnlocked(),
          bonusUnlocked: SQ.Meta.isUnlocked(5),
          mutator: self.mut.id,
          seals: self.world && self.world.seals ? Object.assign({}, self.world.seals) : null,
          gamepad: self.input.connected,
          unlockedWorlds: SQ.Meta.unlockedCount(),
          modal: SQ.UI.modal,
          time: Number(self.run.time.toFixed(2))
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
        w.goldenStars.forEach(function (g) { if (!g.hidden) out.push({ type: 'goldenStar', id: g.id, pos: [g.x, g.y, g.z], bear: 'any', done: !!g.collected || !!g.ghost }); });
        w.relics.forEach(function (r) { if (!r.hidden) out.push({ type: 'relic', id: r.id, pos: [r.x, r.y, r.z], bear: 'any', done: !!r.collected || !!r.ghost }); });
        if (w.secret) out.push({ type: 'secret', id: w.secret.id, kind: w.secret.kind, pos: [w.secret.x, w.secret.y, w.secret.z], bear: 'any', done: !!w.secret.found });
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
      getSecrets: function () { return SQ.Secrets.describe(); },
      openSettings: function () { SQ.UI.open('settings'); },
      openAchievements: function () { SQ.UI.open('trophies'); },
      closeModal: function () { SQ.UI.close(); },
      setHardMode: function (on) { self.setHardMode(on); },
      setNgPlus: function (on) { return self.setNgPlus(on); },
      unlockAll: function () { for (var i = 1; i < 5; i++) SQ.Meta.data.cleared[i] = 1; SQ.UI.refresh(); },
      damageBoss: function (n) { SQ.Boss.damage(n, self); self.syncHUD(); }
    };
  };

  window.addEventListener('DOMContentLoaded', function () {
    SQ.game = new Game();
  });
})();
