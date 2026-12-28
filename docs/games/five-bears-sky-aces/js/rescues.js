/* rescues.js - the five family rescue calls. Each runs as a small timed script inside the simulation. */
(function (G) {
  'use strict';
  const FB = G.FB, FW = FB.FW, FH = FB.FH;
  FB.RESCUES = {
    /** Honeycomb dome: bullets vanish, shockwave, shield that soaks hits. */
    pop: { name: 'Honey Aegis', icon: 'r_pop', dur: 5.2, start(w, r) { r.hitAt = 0.5; }, step(w, r, dt) {
      const p = w.p;
      if (!r.done && r.t >= r.hitAt) { r.done = 1; w.cancelAll(0); w.nova(p.x, p.y, 460, 150 * w.rescuePow, 0, 60); p.shield = Math.max(p.shield, 3); p.inv = Math.max(p.inv, 0.6); w.ev('dome', p.x, p.y); w.shake(9); }
      if (r.done) { r.dome = Math.min(1, (r.dur - r.t) * 2, (r.t - r.hitAt) * 5); w.cancelIn(p.x, p.y, 92, 0); w.area(p.x, p.y, 92, 160 * w.rescuePow * dt); }
    } },
    /** Rainbow net sweeps bottom to top; every bullet becomes a star or coin. */
    dot: { name: 'Rainbow Bubble Net', icon: 'r_dot', dur: 2.6, start(w, r) { r.line = FH + 40; }, step(w, r, dt) {
      if (r.t < 0.45) return; r.line = FH + 40 - ((r.t - 0.45) / 1.7) * (FH + 100);
      const B = w.B; for (let i = 0; i < B.n; i++) { const b = B.items[i]; if (!b.dead && b.y > r.line) { w.cancel(b, 1); r.conv = (r.conv || 0) + 1; } }
      w.eachFoe((e) => { if (e.y > r.line - 20 && e.netId !== r.uid) { e.netId = r.uid; w.hurt(e, 110 * w.rescuePow, 0); } }); w.lasers.length = 0;
    } },
    /** Big sleepy pillow: slow motion for foes, a heart, soft knockback. */
    mochi: { name: 'Time-Pillow', icon: 'r_mochi', dur: 6.2, start(w, r) { r.hitAt = 0.55; }, step(w, r) {
      if (!r.done && r.t >= r.hitAt) { r.done = 1; w.slowT = 5.6; w.heal(1); w.eachFoe((e) => { w.knock(e, 0, -70); w.hurt(e, 60 * w.rescuePow, 0); }); w.cancelIn(w.p.x, w.p.y, 150, 0); w.ev('pillow', w.p.x, w.p.y); w.shake(5); }
    } },
    /** Eight brush cuts across the sky, then a finishing cross. */
    ink: { name: 'Shadow-Bamboo Slash', icon: 'r_ink', dur: 2.5, start(w, r) { r.n = 0; r.cuts = []; }, step(w, r) {
      while (r.n < 9 && r.t >= 0.45 + r.n * 0.16) {
        const last = r.n === 8, a = last ? 0.72 : (r.n % 2 ? 1 : -1) * (0.35 + w.rr(0, 0.5)), cy = last ? 330 : 90 + ((r.n * 157) % 520), cx = FW / 2 + (last ? 0 : w.rr(-70, 70));
        r.cuts.push({ x: cx, y: cy, a, t: r.t, last }); if (last) r.cuts.push({ x: cx, y: cy, a: -a, t: r.t, last });
        w.eachFoe((e) => w.hurt(e, (last ? 90 : 34) * w.rescuePow, 1)); const B = w.B, s = Math.sin(a), c = Math.cos(a);
        for (let i = 0; i < B.n; i++) { const b = B.items[i]; if (!b.dead && (last || Math.abs((b.x - cx) * s - (b.y - cy) * c) < 90)) w.cancel(b, 0); }
        w.ev('slash', cx, cy, a, last ? 1 : 0); w.shake(last ? 10 : 4); if (last) w.hitstop(0.09); r.n++;
      }
    } },
    /** Sixteen giant homing carrots with confetti. */
    bao: { name: 'Carrot Salvo', icon: 'r_bao', dur: 3.0, start(w, r) { r.n = 0; }, step(w, r) {
      while (r.n < 16 && r.t >= 0.4 + r.n * 0.1) { const s = r.n % 2 ? 1 : -1, x = FW / 2 + s * (30 + ((r.n * 53) % 210)); w.shot('bigcarrot', x, FH + 30, s * -6, 420, 40 * w.rescuePow, { r: 20, beh: 'homing', turn: 5, acc: 700, splash: 78, splashK: 0.8, cancelR: 78, life: 3.2, confetti: 1 }); r.n++; }
    } },
  };
})(typeof window !== 'undefined' ? window : globalThis);
