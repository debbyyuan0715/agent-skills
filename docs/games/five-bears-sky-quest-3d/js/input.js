/* ============================================================================
 * Five Bears Sky Quest 3D — js/input.js
 * Gamepad support (standard mapping) + controller / keyboard menu navigation.
 *   Left stick / D-pad  move          Right stick   orbit camera
 *   A jump              X or B ability                Y recentre camera
 *   LB / RB switch bear               Start pause
 * In menus: stick / D-pad / arrows move focus, A / Enter confirms, B / Esc back.
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});

  var DEAD = 0.18;
  function axis(v) { var a = Math.abs(v || 0); return a < DEAD ? 0 : (v > 0 ? 1 : -1) * Math.min(1, (a - DEAD) / (0.95 - DEAD)); }

  function Input(game) {
    this.game = game;
    this.move = [0, 0];
    this.connected = false;
    this.name = '';
    this.prev = [];
    this.repeat = 0;
    this.navDir = '';
    var self = this;
    window.addEventListener('gamepadconnected', function (e) { self._setPad(e.gamepad); });
    window.addEventListener('gamepaddisconnected', function () { self._setPad(null); });
  }

  Input.prototype._setPad = function (gp) {
    this.connected = !!gp;
    this.name = gp ? String(gp.id || 'gamepad') : '';
    this.move[0] = this.move[1] = 0;
    this.prev = [];
    document.body.classList.toggle('pad-mode', this.connected);
    if (!gp && this.game.mode === 'playing') this.game.pause();   // controller unplugged / battery died
  };

  Input.prototype._pad = function () {
    var pads;
    try { pads = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { return null; }
    var any = null;
    for (var i = 0; pads && i < pads.length; i++) {
      var p = pads[i];
      if (!p || p.connected === false) continue;
      if (p.mapping === 'standard') return p;
      any = any || p;
    }
    return any;
  };

  Input.prototype.poll = function (dt) {
    var gp = this._pad(), g = this.game;
    if (!gp) { if (this.connected) this._setPad(null); return; }
    if (!this.connected) this._setPad(gp);

    var self = this, now = [];
    for (var i = 0; i < 17; i++) { var b = gp.buttons[i]; now[i] = !!b && (b.pressed || b.value > 0.5); }
    function down(k) { return now[k] && !self.prev[k]; }
    function up(k) { return !now[k] && self.prev[k]; }
    var any = now.some(Boolean);
    if (any && !this.prev.some(Boolean)) SQ.Audio.unlock();

    var lx = axis(gp.axes[0]), ly = axis(gp.axes[1]);
    var dx = (now[15] ? 1 : 0) - (now[14] ? 1 : 0), dy = (now[13] ? 1 : 0) - (now[12] ? 1 : 0);
    if (dx || dy) { lx = dx; ly = dy; }

    if (g.mode === 'playing' && !SQ.UI.modalOpen()) {
      this.move[0] = lx; this.move[1] = -ly;
      var sens = SQ.Meta.data.settings.sens, rx = axis(gp.axes[2]), ry = axis(gp.axes[3]);
      if (rx || ry) g.engine.camera.nudge(-rx * Math.abs(rx) * 2.9 * sens * dt, ry * Math.abs(ry) * 1.7 * sens * dt);
      if (down(0)) g.triggerJump();
      if (up(0)) g.releaseJump();
      if (down(1) || down(2)) g.useAbility();
      if (down(3)) g.recenterCamera();
      if (down(4)) g.cycleBear(-1);
      if (down(5)) g.cycleBear(1);
      if (down(9)) g.pause();
      if (now[0] || now[1] || lx || ly) document.body.classList.add('pad-mode');
    } else {
      this.move[0] = this.move[1] = 0;
      if (up(0)) g.releaseJump();
      var dir = Math.abs(lx) > 0.55 || Math.abs(ly) > 0.55 ? (Math.abs(lx) > Math.abs(ly) ? (lx > 0 ? 'right' : 'left') : (ly > 0 ? 'down' : 'up')) : '';
      this.repeat -= dt;
      if (dir && (dir !== this.navDir || this.repeat <= 0)) { this.repeat = dir !== this.navDir ? 0.38 : 0.13; SQ.UI.navigate(dir); }
      this.navDir = dir;
      if (down(0)) SQ.UI.confirm();
      if (down(1)) SQ.UI.back();
      if (down(9)) { if (g.mode === 'paused' && !SQ.UI.modalOpen()) g.resume(); else SQ.UI.confirm(); }
    }
    this.prev = now;
  };

  Input.prototype.rumble = function (strength, ms) {
    var gp = this.connected && this._pad();
    try {
      if (gp && gp.vibrationActuator && gp.vibrationActuator.playEffect) {
        var r = gp.vibrationActuator.playEffect('dual-rumble', { duration: ms || 120, strongMagnitude: Math.min(1, strength), weakMagnitude: Math.min(1, strength * 0.6) });
        if (r && r.catch) r.catch(function () {});
      }
    } catch (e) {}
  };

  SQ.Input = Input;
})();
