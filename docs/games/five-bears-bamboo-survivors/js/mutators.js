/* mutators.js - Encore (NG+) Easter eggs: one rule-changing mutator per stage. */
(function (G) {
  'use strict';
  const FB = G.FB, { TAU, clamp } = FB;
  const M = {
    /* Golden acorns fall in showers. Most are treasure; grumpy red ones go bang (and hurt enemies too). */
    acorn: {
      init: (W) => { W.mutState = { next: 6, rain: 0, fall: [], caught: 0, boom: 0 }; },
      step(W, dt) {
        const s = W.mutState, p = W.p; if ((s.next -= dt) <= 0) { s.next = 15; s.rain = 4.5; s.acc = 0; W.emit('mutator', { id: 'acorn' }); }
        if (s.rain > 0) { s.rain -= dt; s.acc += dt * 5.5; while (s.acc >= 1) { s.acc--; const bad = W.rng() < 0.24; s.fall.push({ x: clamp(p.x + W.r2(-380, 380), 60, W.w - 60), y: clamp(p.y + W.r2(-250, 250), 80, W.h - 50), t: 0, dur: 1.25, bad }); } }
        for (let i = s.fall.length - 1; i >= 0; i--) { const a = s.fall[i]; if ((a.t += dt) < a.dur) continue; s.fall.splice(i, 1); if (a.bad) { s.boom++; W.blast(a.x, a.y, 92, 40 * W.st.might * (1 + W.level * 0.06), 380); if (Math.hypot(p.x - a.x, p.y - a.y) < 84) W.hurt(12); W.emit('boom', { x: a.x, y: a.y, r: 92, red: 1 }); } else { const o = W.item('gacorn', a.x, a.y, 1); if (o) o.vz = 210; W.emit('acornLand', { x: a.x, y: a.y }); } }
      },
      info: (W) => ({ raining: W.mutState.rain > 0, falling: W.mutState.fall.length, booms: W.mutState.boom }),
    },
    /* Bouncy pads fling the whole squad skyward; the landing is a shockwave. */
    pads: {
      init: (W) => { W.mutState = { pads: [], bounces: 0 }; for (let i = 0; i < 5; i++) M.pads.place(W, i); },
      place(W, i) { const p = W.p, a = (i / 5) * TAU + W.r2(-0.4, 0.4), d = W.r2(210, 380), o = { x: clamp(p.x + Math.cos(a) * d, 130, W.w - 130), y: clamp(p.y + Math.sin(a) * d * 0.8, 150, W.h - 120), z: 0, r: 58, sq: 0, t: 0, cd: 1 }; W.collide(o, 60); W.mutState.pads[i] = o; },
      step(W, dt) {
        const s = W.mutState, p = W.p; s.pads.forEach((q, i) => {
          q.t += dt; q.cd -= dt; q.sq = Math.max(0, q.sq - dt * 2.2); if (q.cd <= 0 && (q.used || Math.hypot(q.x - p.x, q.y - p.y) > 900)) { M.pads.place(W, i); return; }
          if (q.cd > 0 || q.used) return; if (p.air <= 0 && !W.burst && p.z < 5 && !p.down && Math.hypot(q.x - p.x, (q.y - p.y) * 1.3) < q.r) { q.sq = 1; q.used = 1; q.cd = 2.2; s.bounces++; W.launch(1, () => { const R = 215 * W.st.area; W.blast(p.x, p.y, R, 62 * W.st.might * (1 + W.level * 0.07), 620); W.addHarmony(2.5); W.emit('land', { x: p.x, y: p.y, r: R, big: 1 }); }); W.emit('mutator', { id: 'pads', quiet: s.bounces > 1 }); }
          const l = W.hash.query(q.x, q.y, 40); for (const e of l) if (!e.boss && !e.host && !e.def.air && !e.def.prop && e.z < 5 && W.rng() < 0.08) { const a = W.rng() * TAU; e.kx += Math.cos(a) * 620; e.ky += Math.sin(a) * 620; e.squash = 1; q.sq = Math.max(q.sq, 0.5); }
        });
      },
      info: (W) => ({ pads: W.mutState.pads.length, bounces: W.mutState.bounces }),
    },
    /* World.fire() queues echoes; here we only keep the ink-clone positions for drawing. */
    echo: {
      init: (W) => { W.mutState = { hist: [], clones: [] }; },
      step(W, dt) { const s = W.mutState, now = W.clock; s.hist.push({ t: now, x: W.p.x, y: W.p.y, z: W.p.z, f: W.p.face, m: W.squad.map((m) => [m.id, m.x, m.y, m.face, m.moving]), mv: W.p.moving }); while (s.hist.length && s.hist[0].t < now - 0.85) s.hist.shift(); },
      info: (W) => ({ queued: W.echoes.length, clones: W.squad.length + 1 }),
    },
    /* Every few seconds the shrine tilts: everything loose drifts one way. */
    gravity: {
      init: (W) => { W.mutState = { next: 7, warn: 0, on: 0, dx: 0, dy: -1, shifts: 0 }; },
      step(W, dt) {
        const s = W.mutState; if (s.on > 0) {
          s.on -= dt; const k = Math.min(1, s.on * 2, (6.5 - s.on) * 2), gx = s.dx * 95 * k, gy = s.dy * 95 * k, it = W.items.items, en = W.enemies.items, pr = W.proj.items, sh = W.shots.items;
          for (let i = 0; i < W.items.n; i++) if (it[i].kind !== 'chest') { it[i].x = clamp(it[i].x + gx * 1.1 * dt, 40, W.w - 40); it[i].y = clamp(it[i].y + gy * 1.1 * dt, 60, W.h - 30); it[i].z = Math.max(it[i].z, 10 + Math.sin(it[i].t * 3) * 4); }
          for (let i = 0; i < W.enemies.n; i++) { const e = en[i]; if (e.boss || e.host || e.def.prop) continue; const h = e.def.heavy == null ? 1 : 0.4; e.x += gx * h * dt; e.y += gy * h * dt; }
          for (let i = 0; i < W.proj.n; i++) if (pr[i].kind === 'bubble' || pr[i].kind === 'dbub' || pr[i].kind === 'puddle') { pr[i].x += gx * dt; pr[i].y += gy * dt; }
          for (let i = 0; i < W.shots.n; i++) { sh[i].vx += gx * 0.55 * dt; sh[i].vy += gy * 0.55 * dt; } if (!W.p.down) { W.p.x = clamp(W.p.x + gx * 0.42 * dt, 40, W.w - 40); W.p.y = clamp(W.p.y + gy * 0.42 * dt, 60, W.h - 30); } W.addHarmony(dt * 0.7);
        } else if (s.warn > 0) { if ((s.warn -= dt) <= 0) { s.on = 6.5; s.shifts++; s.next = 9; W.emit('gravity', { dx: s.dx, dy: s.dy }); } }
        else if ((s.next -= dt) <= 0) { const o = [[0, -1], [1, 0], [0, 1], [-1, 0]][(s.shifts + ((W.rng() * 2) | 0)) % 4]; s.dx = o[0]; s.dy = o[1]; s.warn = 1.6; W.emit('mutator', { id: 'gravity' }); }
      },
      info: (W) => ({ active: W.mutState.on > 0, warning: W.mutState.warn > 0, dir: [W.mutState.dx, W.mutState.dy], shifts: W.mutState.shifts }),
    },
  };
  FB.initMutator = (W) => { const id = FB.MUTATORS[W.stage.id].id; W.mut = Object.assign({ id }, M[id]); W.mut.init(W); };
})(typeof window !== 'undefined' ? window : globalThis);
