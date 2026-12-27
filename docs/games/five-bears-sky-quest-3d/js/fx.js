/* ============================================================================
 * Five Bears Sky Quest 3D — js/fx.js
 * Game-feel helpers: floating icon popups (stars, combo multipliers, damage),
 * painted once into textures and drawn as always-on-top billboards.
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});
  var M = SQ.Math;

  function starPath(x, cx, cy, r, inner) {
    x.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * (inner || 0.48) : r;
      x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q);
    }
    x.closePath();
  }
  function outlined(x, fill) {
    x.lineJoin = 'round';
    x.strokeStyle = 'rgba(40,20,10,0.92)'; x.lineWidth = 11; x.stroke();
    x.fillStyle = fill; x.fill();
  }
  function label(x, str, cx, cy, size, fill) {
    x.font = '900 ' + size + 'px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineJoin = 'round'; x.strokeStyle = 'rgba(40,20,10,0.95)'; x.lineWidth = size * 0.22;
    x.strokeText(str, cx, cy); x.fillStyle = fill; x.fillText(str, cx, cy);
  }

  var PAINT = {
    star: function (x) { starPath(x, 64, 66, 46); outlined(x, '#ffe14a'); },
    golden: function (x) {
      starPath(x, 64, 66, 54); outlined(x, '#ffb21c');
      x.fillStyle = '#fff3c4'; x.beginPath(); x.moveTo(64, 40); x.quadraticCurveTo(86, 70, 76, 84); x.quadraticCurveTo(64, 96, 52, 84); x.quadraticCurveTo(42, 70, 64, 40); x.fill();
    },
    relic: function (x) {
      x.beginPath(); x.moveTo(64, 12); x.lineTo(100, 58); x.lineTo(64, 116); x.lineTo(28, 58); x.closePath(); outlined(x, '#6fe3ff');
      x.fillStyle = '#b78bff'; x.beginPath(); x.moveTo(28, 58); x.lineTo(100, 58); x.lineTo(64, 116); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.75)'; x.beginPath(); x.moveTo(64, 20); x.lineTo(48, 58); x.lineTo(64, 58); x.fill();
    },
    hit: function (x) {
      x.beginPath();
      for (var i = 0; i < 18; i++) { var a = i * Math.PI / 9, r = i % 2 ? 26 : 54; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); }
      x.closePath(); outlined(x, '#ff8b2e');
      starPath(x, 64, 66, 24); x.fillStyle = '#fff6cf'; x.fill();
    },
    alert: function (x) { label(x, '!', 64, 66, 108, '#ff5a3c'); },
    hurt: function (x) {
      x.beginPath(); x.moveTo(64, 108); x.bezierCurveTo(-8, 62, 26, 8, 64, 40); x.bezierCurveTo(102, 8, 136, 62, 64, 108); x.closePath(); outlined(x, '#ff4d6d');
      x.strokeStyle = '#fff'; x.lineWidth = 8; x.beginPath(); x.moveTo(66, 36); x.lineTo(54, 58); x.lineTo(74, 68); x.lineTo(60, 94); x.stroke();
    },
    heart: function (x) { x.beginPath(); x.moveTo(64, 108); x.bezierCurveTo(-8, 62, 26, 8, 64, 40); x.bezierCurveTo(102, 8, 136, 62, 64, 108); x.closePath(); outlined(x, '#ff5f86'); x.fillStyle = 'rgba(255,255,255,0.8)'; x.beginPath(); x.ellipse(40, 46, 10, 7, -0.7, 0, 7); x.fill(); },
    check: function (x) { x.strokeStyle = 'rgba(20,50,20,0.9)'; x.lineCap = x.lineJoin = 'round'; x.lineWidth = 34; x.beginPath(); x.moveTo(28, 68); x.lineTo(54, 94); x.lineTo(102, 36); x.stroke(); x.strokeStyle = '#7dff8a'; x.lineWidth = 18; x.stroke(); }
  };

  function ensure(engine, key) {
    var name = 'fx_' + key;
    if (engine.textures[name]) return name;
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d');
    if (PAINT[key]) PAINT[key](x);
    else if (key.indexOf('combo') === 0) {
      var n = key.slice(5);
      starPath(x, 64, 64, 60, 0.62); x.fillStyle = 'rgba(255,90,140,0.95)'; x.fill();
      label(x, '\u00d7' + n, 64, 68, 54, '#fff');
    } else if (key.indexOf('dmg') === 0) { PAINT.hit(x); label(x, '-' + key.slice(3), 64, 68, 60, '#fff'); }
    engine.addTexture(name, c);
    return name;
  }

  function Popups(engine) {
    this.engine = engine;
    this.list = [];
    Object.keys(PAINT).forEach(function (k) { ensure(engine, k); });
  }
  Popups.prototype.add = function (x, y, z, key, size, side) {
    if (this.list.length > 14) this.list.shift();
    this.list.push({ x: x, y: y, z: z, tex: ensure(this.engine, key), t: 0, size: size || 1.0, dx: (Math.random() - 0.5) * 0.5, side: side || 0 });
  };
  Popups.prototype.update = function (dt) {
    for (var i = this.list.length - 1; i >= 0; i--) { this.list[i].t += dt; if (this.list[i].t > 1.05) this.list.splice(i, 1); }
  };
  Popups.prototype.render = function () {
    var cam = this.engine.camera;
    for (var i = 0; i < this.list.length; i++) {
      var p = this.list[i], k = p.t / 1.05;
      // overshoot pop-in, float, fade; constant apparent size at any camera distance
      var grow = p.t < 0.12 ? M.lerp(0.2, 1.35, p.t / 0.12) : p.t < 0.22 ? M.lerp(1.35, 1, (p.t - 0.12) / 0.10) : 1;
      var d = Math.hypot(p.x - cam.pos[0], p.y - cam.pos[1], p.z - cam.pos[2]);
      // `side` slides the icon left / right of the bear on screen so it never covers the face
      this.engine.drawBillboard(p.x + p.dx * k + cam.right[0] * p.side, p.y + (1 - (1 - k) * (1 - k)) * 1.6, p.z + cam.right[2] * p.side, p.size * grow * M.clamp(d * 0.078, 0.35, 2.2), p.tex, 1 - M.smoothstep(0.65, 1, k), true);
    }
  };

  SQ.Popups = Popups;
})();
