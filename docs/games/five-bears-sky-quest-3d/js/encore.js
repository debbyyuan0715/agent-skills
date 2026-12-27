/* ============================================================================
 * Five Bears Sky Quest 3D — js/encore.js
 * New Game+ ("Encore"): one playful rule change per stage. This file only holds
 * the numbers and the extra props; game.js, boss.js and bears.js read them from
 * `game.mut`, so with Encore off every multiplier is exactly 1.
 * ========================================================================== */
(function () {
  'use strict';
  var SQ = (window.SQ = window.SQ || {});

  var BASE = {
    id: null, icon: null, name: '', color: null,
    gravity: 1,       // world gravity
    speed: 1,         // running speed
    dash: 1,          // Bao dash, Mochi roll and Ink kick speed
    cooldown: 1,      // ability recharge time
    bounce: 1,        // bounce pads and geysers
    head: 1,          // bear head size
    starBounce: 0,    // upward kick when a star is caught
    boss: false,      // crown + shockwave twist
    weather: null, weatherBoost: 1
  };

  var LIST = {
    1: { id: 'float', icon: 'petal', name: 'Blossom Float', color: ['#ff9cc6', '#c2417e'], gravity: 0.5, weatherBoost: 2 },
    2: { id: 'dash', icon: 'dash', name: 'Super Dash', color: ['#ffc93a', '#c26a08'], speed: 1.3, dash: 1.35, cooldown: 0.55, weather: 'goldrain' },
    3: { id: 'bighead', icon: 'bighead', name: 'Big Heads', color: ['#5fd0ff', '#2465c4'], head: 1.5, bounce: 1.3 },
    4: { id: 'crown', icon: 'crown', name: 'Magma Crown', color: ['#ff7a3c', '#a81f14'], boss: true, weatherBoost: 1.8 },
    5: { id: 'party', icon: 'party', name: 'Star Party', color: ['#c07bff', '#5a2cc8'], starBounce: 13.5, bounce: 1.2, weather: 'starparty', weatherBoost: 2 }
  };

  // Extra bounce pads that exist only in Encore, always beside the route and never on it
  var PADS = {
    3: { style: 'crystal', power: 14.5, at: [[-2.8, 0.2, -6.0], [15.0, 3.0, -21.6], [-0.6, 4.8, -53.2], [-4.0, 5.4, -85.8]] },
    5: { style: 'star', power: 14.0, at: [[4.6, 0.2, 2.6], [5.2, 0.8, -25.4], [5.4, 2.0, -57.6], [-5.6, 7.6, -92.0]] }
  };

  SQ.Encore = {
    LIST: LIST,
    get: function (n, on) {
      var m = {}, src = (on && LIST[n]) || {};
      Object.keys(BASE).forEach(function (k) { m[k] = src[k] === undefined ? BASE[k] : src[k]; });
      return m;
    },
    decorate: function (w, mut) {
      if (!mut.id) return;
      if (mut.weather) w.weather = mut.weather;
      if (mut.id === 'party') w.party = true;
      var P = PADS[w.id];
      if (P) P.at.forEach(function (p, i) {
        w.bouncers.push({ id: 'encore_' + i, style: P.style, x: p[0], y: p[1], z: p[2], r: 1.25, power: P.power, anim: 0 });
      });
    }
  };
})();
