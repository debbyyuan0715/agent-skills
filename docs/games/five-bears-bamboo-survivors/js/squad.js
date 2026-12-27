/* squad.js - the bear conga line and the Bear-Family Combo Burst. */
(function (G) {
  'use strict';
  const FB = G.FB, { TAU, clamp } = FB;
  FB.addSibling = (W, id) => { const s = W.sibPos || { x: W.p.x - W.p.face * 60, y: W.p.y }; W.squad.push({ id, lv: 1, x: s.x, y: s.y, vx: 0, vy: 0, t: 1.2, face: 1, ax: 1, ay: 0, moving: false, z: 0, ph: W.squad.length * 0.9, arrive: 0.7 }); };
  /** Point on the leader's trail `dist` px behind. */
  function behind(W, dist) { const T = W.trail; let x = W.p.x, y = W.p.y; for (let i = T.length - 1; i >= 0; i--) { const d = Math.hypot(T[i].x - x, T[i].y - y); if (d >= dist) { const k = dist / (d || 1); return [x + (T[i].x - x) * k, y + (T[i].y - y) * k]; } dist -= d; x = T[i].x; y = T[i].y; } return [x - W.p.ax * dist, y - W.p.ay * dist * 0.5]; }
  FB.stepSquad = (W, dt) => {
    const p = W.p, n = W.squad.length; let gap = p.r + 14;
    for (let i = 0; i < n; i++) {
      const m = W.squad[i]; gap += FB.BEARS[m.id].r * 0.9 + 15; m.arrive = Math.max(0, m.arrive - dt); let tx, ty, k = 11;
      if (W.party) { const a = W.party.t * 1.1 + ((i + 1) / (n + 1)) * TAU; tx = p.x + Math.cos(a) * 88; ty = p.y + Math.sin(a) * 60; k = 9; } else if (W.burst) { const a = W.burst.spin + ((i + 1) / (n + 1)) * TAU; tx = p.x + Math.cos(a) * 82; ty = p.y + Math.sin(a) * 62; k = 14; } else [tx, ty] = behind(W, gap);
      gap += FB.BEARS[m.id].r * 0.9; const ox = m.x, oy = m.y; m.x = FB.damp(m.x, tx, k, dt); m.y = FB.damp(m.y, ty, k, dt); m.vx = (m.x - ox) / dt; m.vy = (m.y - oy) / dt; m.moving = Math.hypot(m.vx, m.vy) > 22; if (Math.abs(m.vx) > 26) m.face = m.vx > 0 ? 1 : -1; if (m.moving) { const q = Math.hypot(m.vx, m.vy); m.ax = m.vx / q; m.ay = m.vy / q; }
      m.z = FB.damp(m.z, p.air > 0 ? p.z * 0.9 : W.bear.dash.id === 'bounce' && p.dash > 0 ? p.z * 0.5 : 0, 12 - i * 2, dt); m.dash = p.dash > 0;
    }
  };

  /* Burst: 0-0.55 s gather and leap, then three lantern-ring detonations, rockets, and one signature attack per bear. */
  const DUR = 2.5, HITS = [0.55, 1.05, 1.6];
  FB.startBurst = (W) => { const full = W.syn.some((s) => s.id === 'house'); W.harmony = 0; W.burst = { t: 0, dur: DUR, spin: 0, i: 0, rk: 0, size: W.squad.length + 1, full, dmg: (34 + W.level * 4.6) * W.st.might * (1 + W.squad.length * 0.17) * (full ? 1.5 : 1) }; W.p.dash = 0; W.p.z = 0; W.p.iframes = DUR + 0.7; W.stats.bursts++; for (let i = 0; i < W.shots.n; i++) { const s = W.shots.items[i]; s.dead = true; W.emit('spark', { x: s.x, y: s.y }); } W.emit('burst', { size: W.burst.size }); };
  FB.stepBurst = (W, dt) => {
    const b = W.burst, p = W.p; b.t += dt; b.spin += dt * (3 + 7 * clamp(b.t / 0.6, 0, 1)); p.z = Math.max(0, Math.sin(clamp((b.t - 0.1) / 0.45, 0, 1) * Math.PI)) * 46;
    while (b.i < HITS.length && b.t >= HITS[b.i]) { const R = [270, 370, 480][b.i] * (0.85 + b.size * 0.05); W.blast(p.x, p.y, R, b.dmg * (0.8 + b.i * 0.3), 520); W.emit('burstHit', { x: p.x, y: p.y, r: R, i: b.i, size: b.size }); b.i++; if (b.i === 3) { const ids = [{ id: W.lead, m: p }, ...W.squad.map((m) => ({ id: m.id, m }))]; for (const q of ids) W.fire(FB.BEARS[q.id].weapon, 8, false, q.m, 1.25, true); } }
    if (b.t > 0.6 && b.t < 2.1 && (b.rk -= dt) <= 0) { b.rk = 0.3 / b.size; const a = W.rng() * TAU, d = W.r2(150, 440), ids = [W.lead, ...W.squad.map((m) => m.id)]; FB.mkProj(W, { dmg: b.dmg * 0.5, area: 105, evo: false, dur: 0.42 }, p, 'rocket', p.x, p.y - 20, a, d / 0.42, 8, { col: FB.BEARS[W.pick(ids)].col }); }
    if (b.t >= DUR) { W.burst = null; p.z = 0; W.p.iframes = 0.7; for (let i = 0; i < W.items.n; i++) { const o = W.items.items[i]; if (o.kind !== 'chest' && Math.hypot(o.x - p.x, o.y - p.y) < 620) o.mag = 1; } W.emit('burstEnd'); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
