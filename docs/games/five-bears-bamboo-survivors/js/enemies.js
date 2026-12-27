/* enemies.js - crowd behaviours. */
(function (G) {
  'use strict';
  const FB = G.FB, { TAU, clamp } = FB;
  FB.stepEnemies = (W, dt) => {
    const it = W.enemies.items, p = W.p, n = W.enemies.n, calm = p.down > 0, far = Math.hypot(W.viewW, W.viewH) * 0.5 + 260;
    for (let i = 0; i < n; i++) {
      const e = it[i]; if (e.dead) continue; const D = e.def; e.t += dt; e.born += dt; e.flash = Math.max(0, e.flash - dt); e.slowT = Math.max(0, e.slowT - dt); e.squash = Math.max(0, e.squash - dt * 4);
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, sp = e.spd * (e.slowT > 0 ? 0.55 : 1) * (calm ? 0 : 1);
      if (D.ai === 'boss') { FB.stepBoss(W, e, dt, ux, uy, d); }
      else if (D.ai === 'seg') continue;
      else if (D.ai !== 'still') {
        if (d > far && !D.mini) { const [x, y] = W.spawnPoint(); e.x = x; e.y = y; continue; }
        AI[D.ai](W, e, dt, ux, uy, d, sp);
        // soft separation: look at a few neighbours only
        const l = W.hash.query(e.x, e.y, e.r * 0.6); let c = 0;
        for (let j = 0; j < l.length && c < 4; j++) { const o = l[j]; if (o === e || o.def.prop || !!o.def.air !== !!D.air) continue; const ox = e.x - o.x, oy = e.y - o.y, q = Math.hypot(ox, oy) || 1, m = (e.r + o.r) * 0.82; if (q < m) { const f = ((m - q) / q) * (e.mini ? 0.05 : 0.22); e.x += ox * f; e.y += oy * f; c++; } }
      }
      e.x += (e.vx + e.kx) * dt; e.y += (e.vy + e.ky) * dt; const kk = Math.exp(-7 * dt); e.kx *= kk; e.ky *= kk; if (Math.abs(e.vx) > 8) e.face = e.vx > 0 ? 1 : -1;
      if (!D.air && !D.prop && !e.boss) W.collide(e, e.r * 0.7);
      if (e.dmg && !e.ghost && e.born > 0.3 && e.z < 24) { const R = e.r * 0.78 + p.r * 0.8; if (d < R) W.hurt(e.dmg); }
    }
  };
  const chase = (e, ux, uy, sp, k, dt) => { e.vx = FB.damp(e.vx, ux * sp, k, dt); e.vy = FB.damp(e.vy, uy * sp, k, dt); };
  const AI = {
    chase(W, e, dt, ux, uy, d, sp) { chase(e, ux, uy, sp, 5, dt); },
    fly(W, e, dt, ux, uy, d, sp) { const s = Math.sin(e.t * 2.6 + e.ph) * 0.95; chase(e, ux - uy * s, uy + ux * s, sp, 3, dt); },
    /* waddle in, telegraph a lane, sprint through it */
    dash(W, e, dt, ux, uy, d, sp) {
      const M = e.mini; if (e.st === 0) { chase(e, ux, uy, sp, 5, dt); if ((e.stT -= dt) <= 0 && d < (M ? 460 : 270) && d > 60) { e.st = 1; e.stT = M ? 0.85 : 0.6; e.da = Math.atan2(uy, ux); if (M || W.tele.length < 14) W.telegraph({ shape: 'line', x: e.x, y: e.y, ang: e.da, len: M ? 560 : 260, wid: e.r * 1.7, dur: e.stT, dmg: 0, look: 'dash' }); } }
      else if (e.st === 1) { chase(e, 0, 0, 0, 12, dt); e.squash = 1; if ((e.stT -= dt) <= 0) { e.st = 2; e.stT = M ? 0.75 : 0.5; W.emit('edash', { x: e.x, y: e.y }); } }
      else { const v = M ? 740 : 500; e.vx = Math.cos(e.da) * v; e.vy = Math.sin(e.da) * v; if ((e.stT -= dt) <= 0) { e.st = 0; e.n = (e.n || 0) + 1; e.stT = M && e.n % 3 ? 0.35 : W.r2(1.8, 3.2); if (M) for (let i = 0; i < 8; i++) W.shot(e.x, e.y, (i / 8) * TAU, 150, 'leaf', 9); } }
    },
    shoot(W, e, dt, ux, uy, d, sp) {
      const M = e.mini, want = M ? 230 : 250, k = d > want + 30 ? 1 : d < want - 50 ? -0.8 : 0, s = Math.sin(e.ph) > 0 ? 0.6 : -0.6; chase(e, ux * k - uy * s, uy * k + ux * s, sp, 3, dt);
      if ((e.stT -= dt) <= 0 && d < 420) { if (!e.st) { e.st = 1; e.stT = 0.55; e.squash = 1; } else { e.st = 0; e.stT = M ? 1.5 : W.r2(2.6, 4); const a = Math.atan2(uy, ux); if (M) { e.n = (e.n || 0) + 1; const n = e.def.volley; for (let i = 0; i < n; i++) W.shot(e.x, e.y - 20, a + (i / n) * TAU, 150 + (i % 2) * 50, e.def.shot, 10).turn = e.n % 2 ? 0.35 : -0.35; if (e.n % 3 === 0) for (let i = 0; i < 4; i++) W.telegraph({ shape: 'circle', x: W.p.x + W.r2(-170, 170), y: W.p.y + W.r2(-130, 130), r: 62, dur: 1.1, dmg: 13, look: 'star' }); } else W.shot(e.x, e.y - 16, a, 165, e.def.shot, e.dmg); W.emit('eshot', { x: e.x, y: e.y }); } }
    },
    hop(W, e, dt, ux, uy, d, sp) {
      const T = e.mini ? 0.95 : 0.55; e.stT -= dt; if (e.st === 0) { e.vx *= 1 - 10 * dt; e.vy *= 1 - 10 * dt; e.z = 0; if (e.stT <= 0) { e.st = 1; e.stT = T; const v = e.mini ? Math.min(430, (d / T) * 0.95) : sp * 1.55; e.vx = ux * v; e.vy = uy * v; if (e.mini) W.telegraph({ shape: 'circle', x: e.x + e.vx * T, y: e.y + e.vy * T, r: 92, dur: T, dmg: 15, look: 'stomp' }); } }
      else { e.z = Math.sin(clamp(1 - e.stT / T, 0, 1) * Math.PI) * (e.mini ? 130 : 26); if (e.stT <= 0) { e.st = 0; e.z = 0; e.squash = 1; e.stT = e.mini ? 0.7 : 0.28 + (e.ph % 1) * 0.3; if (e.mini) { e.n = (e.n || 0) + 1; W.emit('stomp', { x: e.x, y: e.y }); if (e.n % 2 === 0) for (let i = 0; i < 10; i++) W.shot(e.x, e.y, (i / 10) * TAU, 160, 'leaf', 10); } } }
    },
    roll(W, e, dt, ux, uy, d, sp) {
      const M = e.mini; if (e.st === 0) { chase(e, ux, uy, sp * 0.3, 4, dt); if ((e.stT -= dt) <= 0 && d < 420) { e.st = 1; e.stT = M ? 0.75 : 0.6; e.da = Math.atan2(uy, ux); if (M) W.telegraph({ shape: 'line', x: e.x, y: e.y, ang: e.da, len: 620, wid: 86, dur: 0.75, dmg: 0, look: 'dash' }); } }
      else if (e.st === 1) { chase(e, 0, 0, 0, 10, dt); e.squash = 0.8; if ((e.stT -= dt) <= 0) { e.st = 2; e.stT = M ? 1.5 : 1.3; if (M) W.emit('edash', { x: e.x, y: e.y }); } }
      else { const want = Math.atan2(uy, ux); e.da += clamp(FB.angDiff(e.da, want), -1, 1) * (M ? 1.1 : 0.8) * dt; e.vx = Math.cos(e.da) * sp * (M ? 2.5 : 1.7); e.vy = Math.sin(e.da) * sp * (M ? 2.5 : 1.7); if ((e.stT -= dt) <= 0) { e.st = 0; e.stT = W.r2(1, 1.8); if (M) W.ring(e.x, e.y, 330, 260, 13, '#ff6a4d'); } }
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
