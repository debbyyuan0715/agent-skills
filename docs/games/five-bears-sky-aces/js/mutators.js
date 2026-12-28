/* mutators.js - Encore (NG+) mutators, one Easter egg per world. */
(function (G) {
  'use strict';
  const FB = G.FB, FW = FB.FW;
  FB.MUTATORS = {
    starrain:    { name: 'Golden Star Rain', icon: 'm_starrain', col: '#ffc93c', step(w, dt) { w.rainT = (w.rainT || 0) - dt; if (w.rainT <= 0) { w.rainT = 0.42; w.pick('star', w.rr(30, FW - 30), -14, { vy: w.rr(120, 190) }); } } },
    gianthead:   { name: 'Giant-Head Bosses', icon: 'm_gianthead', col: '#ff7f50', init(w) { w.bigHead = 1.38; } },
    overdrive:   { name: 'Rainbow Graze Overdrive', icon: 'm_overdrive', col: '#ff6fb0', init(w) { w.overdriveOn = true; w.p.graze *= 1.7; }, step(w, dt) { w.over = Math.max(0, w.over - dt * 0.16); } },
    cloudwalls:  { name: 'Bouncing Cloud-Walls', icon: 'm_cloudwalls', col: '#b8c8ff', init(w) { w.walls = true; w.fi *= 1.4; w.bs *= 0.9; } },
    turborescue: { name: 'Turbo Rescue Party', icon: 'm_turborescue', col: '#6ff0d0', init(w) { w.gaugeMul *= 1.1; w.rescueDuo = true; w.hpS *= 1.06; }, step(w, dt) { /* the party needs a breather: no charging while a rescue plays and just after */ w.lullT = w.rescue || w.duo ? 7 : Math.max(0, (w.lullT || 0) - dt); } },
    parade:      { name: 'Grand Parade Mix', icon: 'm_parade', col: '#ffd86a', init(w) { w.bigHead = 1.25; w.gaugeMul *= 1.2; w.rescueDuo = true; }, step(w, dt) { FB.MUTATORS.starrain.step(w, dt * 0.7); } },
  };
})(typeof window !== 'undefined' ? window : globalThis);
