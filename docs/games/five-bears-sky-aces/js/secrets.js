/* secrets.js - hidden things: Golden Sky-Bell, Encore golden star, triple graze, rainbow trail code, title formation flyby. */
(function (G) {
  'use strict';
  const FB = G.FB, FW = FB.FW, S = (FB.Secrets = {});
  S.KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'];
  /** Every stage hides one bell: it glows softly at the side of the sky until the player shoots or touches it. */
  S.bellX = (w) => { const m = w.walls ? 54 : 36; return w.bell.side < 0 ? m : FW - m; };
  S.initStage = (w) => { const r = FB.makeRng(w.stage * 7919 + 17); w.bell = { at: 16 + r() * 34, side: r() < 0.5 ? -1 : 1, y: 150 + r() * 260, hp: 6, live: false, done: false, t: 0, ring: 0, x: 0, out: 0 };
    if (w.encore) w.gstar = { at: 22 + r() * 30, x0: 90 + r() * (FW - 180), ph: r() * 6, x: 0, y: 0, t: 0, live: false, done: false }; };
  S.spawnBell = (w) => { const b = w.bell; b.live = true; b.done = false; b.t = 0; b.hp = 6; b.x = S.bellX(w); };
  /** Encore only: one shy rainbow-gold star drifts through each flight. */
  S.spawnStar = (w) => { const g = w.gstar; if (!g) return false; g.live = true; g.done = false; g.t = 0; g.x = g.x0; g.y = -24; return true; };
  S.takeStar = (w) => { const g = w.gstar; if (!g || g.done) return; g.done = true; g.live = false; w.stats.goldStars = (w.stats.goldStars || 0) + 1; w.score += 5000; w.addCoins(30); w.gain(20); w.ev('goldstar', g.x, g.y); };
  S.ringBell = (w) => { const b = w.bell; if (b.done) return; b.done = true; b.live = false; b.ring = 1; b.out = 1.5; w.stats.bells++; w.heal(1); w.gain(25); w.score += 3000; w.ev('bell', b.x || FW / 2, b.y); for (let i = 0; i < 12; i++) w.pick('star', b.x || FW / 2, b.y, { vx: (i - 6) * 14, vy: -120 + (i % 3) * 30, mag: i % 2 === 0 }); };
  S.step = (w, dt) => {
    const b = w.bell, p = w.p, g = w.gstar; if (b && b.out > 0) { b.out -= dt; b.t += dt; }
    if (g && !g.done && !g.gone) { if (!g.live && w.clock > g.at && w.state === 'play') S.spawnStar(w); if (g.live) { g.t += dt; g.y += 74 * dt; g.x = g.x0 + Math.sin(g.t * 1.1 + g.ph) * 62; if ((p.x - g.x) ** 2 + (p.y - g.y) ** 2 < 42 * 42 && w.state !== 'dead') S.takeStar(w); else if (g.y > FB.FH + 30) { g.live = false; g.gone = true; } } }
    if (b && !b.done) {
      if (!b.live && w.clock > b.at && w.state === 'play' && !b.gone) S.spawnBell(w);
      if (b.live) { b.t += dt; b.ring = Math.max(0, b.ring - dt * 3); b.x = S.bellX(w) + Math.sin(b.t * 1.4) * 4; if (b.t > 15) { b.live = false; b.gone = true; }
        for (let i = 0; i < w.S.n; i++) { const s = w.S.items[i]; if (!s.dead && (s.x - b.x) ** 2 + (s.y - b.y) ** 2 < (s.r + 24) ** 2 && s.bellT !== w.tick) { b.hp--; b.ring = 1; w.ev('ding', b.x, b.y, b.hp); if (!s.pierce) s.dead = true; else s.bellT = w.tick; if (b.hp <= 0) { S.ringBell(w); break; } } }
        if (b.live) for (const q of w.beams) if (Math.abs(q.x - b.x) < q.w + 16 && b.y < q.y && w.tick % 5 === 0) { b.hp--; b.ring = 1; if (b.hp <= 0) { S.ringBell(w); break; } }
        if (b.live && (p.x - b.x) ** 2 + (p.y - b.y) ** 2 < 40 * 40) S.ringBell(w);
      }
    }
    w.rainbowT = Math.max(0, w.rainbowT - dt);
  };
  /** Three grazes inside a quarter second light a rainbow trail and a bonus. */
  S.graze = (w) => { const T = w.tripT; T.push(w.t); if (T.length > 3) T.shift(); if (T.length === 3 && T[2] - T[0] < 0.25 && w.rainbowT <= 0) { w.rainbowT = 6; w.stats.triple = (w.stats.triple || 0) + 1; w.score += 500; w.gain(5); w.ev('triple', w.p.x, w.p.y); T.length = 0; } };
})(typeof window !== 'undefined' ? window : globalThis);
