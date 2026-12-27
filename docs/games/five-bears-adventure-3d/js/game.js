/* Five Bears Adventure 3D - game.js
 * Loop, physics, camera, abilities, progression, input, HUD, YouTube Playables adapter and the window.__game hook.
 */
(function () {
'use strict';
const FB = window.FB, M = FB.M, SPR = FB.SPR, IDS = FB.BEAR_IDS, DEF = FB.BEAR_DEFS, A = FB.Audio, Meta = FB.Meta, Pad = FB.Pad, $ = id => document.getElementById(id);
const GRAV = 26, STEP = 1 / 60, /* forgiving jump windows, in seconds; jump height itself is untouched */ COYOTE = .15, BUFFER = .17, SAVE_KEY = 'fiveBears3d.v1';

/* ------------------------------------------------- YouTube Playables adapter */
const PlayablesAdapter = (() => {
  const yt = () => { try { return window.ytgame || null; } catch (e) { return null; } }, call = fn => { try { return fn(); } catch (e) { return undefined; } };
  let first = false, ready = false, loaded = false, queued = null, late = null;
  /* nothing is written until the cloud copy has been read, so a slow network can never wipe older progress */
  const write = t => { let ok = false; call(() => { if (yt() && yt().game.saveData) { ok = true; const p = yt().game.saveData(t); if (p && p.catch) p.catch(() => {}); } }); if (!ok) call(() => localStorage.setItem(SAVE_KEY, t)); };
  const settle = () => { if (loaded) return; loaded = true; if (queued) { const q = queued; queued = null; write(q); } }, parse = t => { try { const o = t ? JSON.parse(t) : null; return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch (e) { return null; } };
  return {
    get detected() { return !!yt(); },
    firstFrame() { if (first) return; first = true; call(() => yt() && yt().game.firstFrameReady()); }, ready() { if (ready) return; ready = true; call(() => yt() && yt().game.gameReady()); },
    audioEnabled() { const v = call(() => yt() && yt().system && yt().system.isAudioEnabled ? yt().system.isAudioEnabled() : true); return v !== false; },
    bind(onAudio, onPause, onResume) { const s = call(() => yt() && yt().system); if (!s) return; call(() => s.onAudioEnabledChange && s.onAudioEnabledChange(onAudio)); call(() => s.onPause && s.onPause(onPause)); call(() => s.onResume && s.onResume(onResume)); },
    save(o) { const t = JSON.stringify(o); if (loaded) write(t); else queued = t; }, onLate(fn) { late = fn; },
    async load() {
      if (!(yt() && yt().game && yt().game.loadData)) { loaded = true; return parse(call(() => localStorage.getItem(SAVE_KEY))); }
      let timedOut = false; const p = Promise.resolve(call(() => yt().game.loadData())).then(t => { const o = parse(t); if (timedOut && o && late) late(o, !queued); settle(); return o; }, () => { settle(); return null; });
      setTimeout(settle, 15000); return Promise.race([p, new Promise(r => setTimeout(() => { timedOut = true; r(null); }, 2500))]);
    },
    score(v) { const p = call(() => yt() && yt().engagement && yt().engagement.sendScore ? yt().engagement.sendScore({ value: Math.max(0, Math.floor(v)) }) : null); if (p && p.catch) p.catch(() => {}); }
  };
})();

/* --------------------------------------------------------------------- state */
const G = {
  eng: null, W: null, world: 0, mode: 'title', bears: {}, stars: 0, hearts: 4, maxHearts: 4, checkpoint: 0, cpEnt: null, abilitiesUsed: { pop: 0, dot: 0, mochi: 0, ink: 0, bao: 0 }, switchesUsed: {}, frames: 0, fps: 60, lowFx: 1, time: 0,
  bubbles: [], deb: [], shakeT: 0, shakeA: 0, cine: null, hint: null, hintT: 0, clearT: 0, fade: 0, manual: false, hard: false, haz: 1, ng: false, gravK: 1, spdK: 1, bncK: 1, runT: 0, dmg: 0, camSens: 1, stopT: 0,
  save: Meta.normalize({ v: 1, unlocked: 1, best: [0, 0, 0, 0, 0], muted: false, bear: 'dot' }),
  player: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: .33, h: 1.1, id: 'dot', heading: Math.PI, grounded: false, coyote: 0, buf: 0, dj: false, flipT: 0, act: null, actT: 0, cool: 0, coolMax: 1, ball: false, roll: 0, inv: 0, hurtT: 0, airKick: true, airBlow: true, stand: null, stepOff: 0, inWind: 0, push: 0, fired: false, dead: 0, jumpHeld: false, stepT: 0, safeT: 0 },
  cam: { yaw: 0, pitch: .3, dist: 6, cur: 6, tx: 0, ty: 1, tz: 0, manualT: 0, px: 0, py: 3, pz: 8 },
  sfx: (n, k) => A.sfx(n, k), shake(a) { this.shakeT = .35; this.shakeA = Math.max(this.shakeA, a); }, lookAt(x, y, z, t) { this.cine = { x, y, z, t: 0, d: t }; }, /* touching a locked acorn outranks the path hints around it */ hintBear(id, top) { if (top) this.hintTop = this.time + .6; else if (this.time < (this.hintTop || 0)) return; this.hint = id; this.hintT = top ? .7 : .25; }
};
window.FBG = G;
const P = G.player, C = G.cam, inp = { x: 0, z: 0, test: null, jump: false, keys: {}, joy: null };

FB.FX.install(G); const TONE = FB.FX.TONE;
/* ------------------------------------------------------------------- effects */
G.puff = (x, y, z, n, c) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = 1 + Math.random() * 2.2, e = Math.random() * 1.6; G.eng.spawn({ x, y, z, vx: Math.cos(a) * s, vy: e, vz: Math.sin(a) * s, drag: 3.2, life: .5 + Math.random() * .35, s0: .22, s1: .62, ease: 1, rot: a, vr: (Math.random() - .5) * 3, c: c || [1, .98, .94], a: .6, spr: SPR.puff }); } };
G.dust = (x, y, z, n, k) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = (.5 + Math.random()) * (k || 1); G.eng.spawn({ x: x + Math.cos(a) * .15, y: y + .06, z: z + Math.sin(a) * .15, vx: Math.cos(a) * s, vy: .35 + Math.random() * .5, vz: Math.sin(a) * s, drag: 3, life: .45 + Math.random() * .3, s0: .1, s1: .32 * (k ? Math.min(1.8, k) : 1), rot: a, c: [.93, .87, .74], a: .55, spr: SPR.puff }); } };
G.ring = (x, y, z, r, c) => { G.eng.spawn({ x, y, z, life: .5, s0: .2, s1: r, ease: 1, c, a: .95, add: .7, spr: SPR.ring, flat: 1 }); };
G.sparks = (x, y, z, n, cs, sp) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, e = Math.random() * 2 - .4, s = (sp || 3) * (.5 + Math.random() * .7); G.eng.spawn({ x, y, z, vx: Math.cos(a) * s * Math.cos(e), vy: Math.sin(e) * s + 1.2, vz: Math.sin(a) * s * Math.cos(e), g: 5, drag: 1.4, life: .5 + Math.random() * .45, s0: .16, s1: .02, c: cs[i % cs.length], add: 1, spr: i & 1 ? SPR.spark : SPR.star, vr: 5 }); } };
G.debris = (x, y, z, n, cols, kind, sp, w) => {
  const W = G.W, mesh = W.mesh('chunk_' + kind, g => { if (kind === 'stone') { g.mat('stone', '#ffffff', { uvs: 1 }); g.rock(.2, .16, .18, 4, .5, 8); } else if (kind === 'bamboo') { g.mat('bamboo', '#ffffff', { gloss: .2 }); g.cyl(.07, .07, .62, 8); } else { g.mat('wood', '#ffffff', { uvs: 1.4 }); g.box(.5, .1, .2, .02); } });
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = sp * (.4 + Math.random() * .7), c = FB.lin(cols[i % cols.length]), o = W.obj(mesh, { tint: [c[0], c[1], c[2], 0] }); G.deb.push({ o, x: x + (Math.random() - .5) * (w || 1), y: y + (Math.random() - .5) * 1.1, z: z + (Math.random() - .5) * .6, vx: Math.cos(a) * s + P.vx * .35, vy: 2.5 + Math.random() * sp * .75, vz: Math.sin(a) * s + P.vz * .35, rx: a, ry: a * 2, vr: (Math.random() - .5) * 16, t: 0, l: 1.3 + Math.random() * .8, s: .6 + Math.random() * .7 }); } G.puff(x, y, z, 9, [.95, .9, .8]);
};
function updateDebris(dt) { let w = 0; for (const d of G.deb) { d.t += dt; if (d.t > d.l) { const a = G.W.scene.objs, i = a.indexOf(d.o); if (i >= 0) a.splice(i, 1); continue; } d.vy -= 20 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.vy < 0) { const g = G.groundAt(d.x, d.y + .5, d.z) + .1; if (d.y < g && g > -50) { d.y = g; d.vy *= -.38; d.vx *= .6; d.vz *= .6; d.vr *= .5; } } d.rx += d.vr * dt; d.ry += d.vr * .7 * dt; const s = d.s * Math.min(1, (d.l - d.t) * 3); M.trs(d.o.m, d.x, d.y, d.z, d.rx, d.ry, 0, s, s, s); G.deb[w++] = d; } G.deb.length = w; }

/* ------------------------------------------------------------------- physics */
/* signed push-out of a circle from a collider in plan view: returns [nx,nz,depth] or null */
const hitR = [0, 0, 0];
function plan(c, x, z, r) {
  const dx = x - c.x, dz = z - c.z; if (dx > c.br + r || dx < -c.br - r || dz > c.br + r || dz < -c.br - r) return null;
  if (c.k === 'c') { const d = Math.hypot(dx, dz), k = c.r + r - d; if (k <= 0) return null; hitR[0] = d > 1e-4 ? dx / d : 1; hitR[1] = d > 1e-4 ? dz / d : 0; hitR[2] = k; return hitR; }
  const lx = c.c * dx - c.s * dz, lz = c.s * dx + c.c * dz, qx = M.clamp(lx, -c.hx, c.hx), qz = M.clamp(lz, -c.hz, c.hz); let nx = lx - qx, nz = lz - qz, d = Math.hypot(nx, nz), k;
  if (d > 1e-6) { if (d >= r) return null; k = r - d; nx /= d; nz /= d; } else { const ex = c.hx - Math.abs(lx), ez = c.hz - Math.abs(lz); if (ex < ez) { nx = lx < 0 ? -1 : 1; nz = 0; k = ex + r; } else { nx = 0; nz = lz < 0 ? -1 : 1; k = ez + r; } }
  hitR[0] = c.c * nx + c.s * nz; hitR[1] = -c.s * nx + c.c * nz; hitR[2] = k; return hitR;
}
const topAt = (c, x, z) => c.top ? c.top(M.clamp(x, c.x - c.hx, c.x + c.hx), M.clamp(z, c.z - c.hz, c.z + c.hz)) : c.y1;
G.groundAt = (x, y, z) => { let b = -99; for (const c of G.W.cols) { if (c.off || c.y0 > y) continue; if (!plan(c, x, z, .01)) continue; const t = topAt(c, x, z); if (t <= y && t > b) b = t; } return b; };
G.blocked = (x, y, z, r, h, self) => { for (const c of G.W.cols) { if (c.off || c === self || c.y0 > y + h) continue; if (!c.ground && c.y1 > y + .45 && plan(c, x, z, r)) return true; } return false; };
function fits(id) { const d = DEF[id], h = d.height; for (const c of G.W.cols) if (!c.off && c.y0 > P.y + .3 && c.y0 < P.y + h && plan(c, P.x, P.z, d.radius * .7)) return false; return true; }

function resolveWalls(dt) {
  const step = P.grounded ? .46 : .16;
  for (let it = 0; it < 2; it++) for (const c of G.W.cols) {
    if (c.off || c.y0 >= P.y + P.h) continue; const h = plan(c, P.x, P.z, P.r); if (!h) continue; if (c.ground && Math.abs(P.x - c.x) <= c.hx && Math.abs(P.z - c.z) <= c.hz) continue; const t = topAt(c, P.x, P.z); if (P.y >= t - step) continue; if (P.vy > 0 && P.y > t - .3) continue;
    const nx = h[0], nz = h[1], k = h[2];
    if (c.breakable && c.breakable === P.act && c.ent.onHit(P.act, G)) { connect(P.act, c.ent); continue; }
    if (c.ent && c.ent.onPush && P.id === 'pop' && P.grounded) { const l = Math.hypot(inp.wx, inp.wz); if (l > .2 && -(inp.wx * nx + inp.wz * nz) / l > .45) { c.ent.onPush(-nx, -nz); P.push = .15; } }
    P.x += nx * k; P.z += nz * k; const v = P.vx * nx + P.vz * nz; if (v < 0) { if (P.act === 'charge' && v < -8) { endAct(); P.vx = nx * 4; P.vz = nz * 4; P.vy = 4; P.grounded = false; G.shake(.2); G.sfx('land', .8); G.dust(P.x, P.y + .3, P.z, 6, 1.5); } else { P.vx -= nx * v; P.vz -= nz * v; } }
  }
  void dt;
}
const surfOf = c => c ? c.surf || (c.ground ? 'grass' : 'stone') : 'stone';
function endAct() { P.act = null; P.actT = 0; }
function land(v, c) {
  const b = G.bears[P.id]; P.grounded = true; P.coyote = COYOTE; P.dj = false; P.airKick = true; P.airBlow = true; P.flipT = 0; P.vy = 0;
  /* every touchdown gives: a light plop for a step down, a proper squash and rebound for a jump */
  if (v < -.9 && v >= -3) { b.squash(-2.2); G.dust(P.x, P.y, P.z, 3, .8); }
  if (v < -3) { b.squash(M.clamp(v * .5 - 1.5, -11.5, 0)); b.flop(); G.dust(P.x, P.y, P.z, 3, 1.5); if (v < -6) G.landFx(P.x, P.y, P.z, -v * (P.id === 'pop' ? 1.35 : 1)); else G.dust(P.x, P.y, P.z, 4, P.id === 'pop' ? 2 : 1); if (P.id === 'pop' || v < -14) G.sfx('land_heavy'); else G.sfx('land', P.id === 'bao' ? .85 : 1.1); const u = surfOf(c); if (u !== 'grass') G.sfx('step_' + u, .8); }
  if (P.act === 'pound') { endAct(); smashHit(1.15); P.cool = P.coolMax = .5; P.hurtT = 0; P.lock = .22; }
}
function smashHit(k) { G.broadcast('smash', P.x + Math.sin(P.heading) * .7, P.y, P.z + Math.cos(P.heading) * .7, 3 * k); G.ring(P.x, P.y + .08, P.z, 3.4 * k, [1, .88, .55]); G.ring(P.x, P.y + .1, P.z, 2.1 * k, [1, 1, .9]); G.dust(P.x, P.y, P.z, 22, 5); G.shake(.42); G.sfx('smash'); G.bears.pop.squash(-6); }
/* a skill met something solid: freeze a beat, flash, nudge the camera */
const connect = (kind, e) => { const big = kind === 'smash' ? 1.25 : 1; G.hitstop(kind === 'smash' ? .075 : .055); G.shake(kind === 'smash' ? .3 : .17); G.impact(M.lerp(P.x, e.x, .6), P.y + P.h * .55, M.lerp(P.z, e.z, .6), TONE[P.id], big); };
G.broadcast = (kind, x, y, z, r) => { let n = 0, l = null; for (const e of G.W.ents.slice()) if (e.onHit && !e.done && Math.hypot(e.x - x, e.z - z) < r + (e.r || .5) && Math.abs(e.y - y - .5) < 2.6 && e.onHit(kind, G, { x, y, z })) { n++; l = e; } if (l && kind !== 'roll') connect(kind, l); return n; };
G.onBoss = () => { const w = G.W.boss.weak; G.hitstop(.11); G.impact(w.x, w.y, w.z, [1, .75, .3], 2); G.bears[P.id].smile(.8); };

G.hurt = (x, z) => { if (P.inv > 0 || P.dead > 0 || G.mode !== 'playing') return; G.hitstop(.06); G.bears[P.id].squash(-7); const d = Math.hypot(P.x - x, P.z - z) || 1; P.vx = (P.x - x) / d * 7; P.vz = (P.z - z) / d * 7; P.vy = 6; P.grounded = false; P.hurtT = .45; P.inv = 1.6; P.ball = false; setSize(); endAct(); G.sfx('hurt'); G.shake(.2); G.sparks(P.x, P.y + P.h * .6, P.z, 7, [[1, .7, .7], [1, 1, .8]]); loseHeart(); };
function loseHeart() { G.hearts--; G.dmg++; hud.hearts(); if (G.hearts <= 0) { P.dead = .9; G.fade = 1; } }
G.heal = e => { G.hearts = Math.min(G.maxHearts, G.hearts + 1); hud.hearts(); G.sfx('heart'); G.sparks(e.x, e.y, e.z, 10, [[1, .5, .6], [1, .85, .85]]); };
G.fall = splash => { if (P.dead > 0) return; P.dead = .75; G.fade = 1; if (splash) { G.sfx('splash'); for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, s = 1 + Math.random() * 2.4; G.eng.spawn({ x: P.x, y: splash, z: P.z, vx: Math.cos(a) * s, vy: 3 + Math.random() * 4.5, vz: Math.sin(a) * s, g: 14, life: .9, s0: .12, s1: .05, c: G.W.stacks ? [1, .62, .2] : [.8, .95, 1], a: .9, spr: SPR.drop }); } G.ring(P.x, splash + .06, P.z, 2.4, G.W.stacks ? [1, .6, .2] : [.85, 1, 1]); } else G.sfx('puff'); G.hearts--; G.dmg++; hud.hearts(); };
G.refreshHearts = () => hud.hearts();
G.collectAcorn = e => { G.acorns |= 1 << e.i; G.sfx('acorn'); G.pickupFx(e.x, e.y, e.z, true); G.hitstop(.05); G.bears[P.id].smile(2); G.bears[P.id].squash(6); Meta.onAcorn(e); };
function respawn() {
  const s = G.cpEnt ? G.cpEnt.sp : G.W.spawn; if (G.hearts <= 0) G.hearts = G.maxHearts; hud.hearts(); P.x = s[0]; P.y = s[1] + .05; P.z = s[2]; P.vx = P.vy = P.vz = 0; P.heading = s[3]; P.ball = false; setSize(); endAct(); P.cool = 0; P.inv = 1.4; P.dead = 0; P.hurtT = 0; P.grounded = false; P.stand = null; G.fade = 0; P.lastY = P.y; if (G.W.boss && G.W.boss.calm && G.frames) G.W.boss.calm(); C.yaw = s[3] - Math.PI; snapCam(); G.puff(P.x, P.y + .5, P.z, 14); G.sfx('puff');
}
G.setCheckpoint = e => { if (e.i < G.checkpoint) return; G.checkpoint = e.i; G.cpEnt = e; G.hearts = Math.min(G.maxHearts, G.hearts + 1); hud.hearts(); G.sfx('checkpoint'); G.sparks(e.x, e.y + .4, e.z, 16, [[1, .8, .35], [1, .95, .7]]); G.ring(P.x, P.y + .06, P.z, 1.8, [1, .8, .4]); };
G.collectStar = s => { G.stars++; G.sfx('star', 1 + G.stars * .02); G.pickupFx(s.x, s.y, s.z); G.bears[P.id].smile(.9); G.ring(P.x, P.y + .08, P.z, 1.5, [1, .85, .4]); hud.star(s.i); };
G.worldClear = () => { if (G.mode !== 'playing') return; G.mode = G.world === 3 ? 'victory' : 'clear'; G.clearT = 0; G.vNext = 0; G.staged = false; G.fade = 1; if (G.world === 3) G.save.won = (G.save.won | 0) + 1; endAct(); P.ball = false; P.vx = P.vz = 0; const b = G.save.best; b[G.world] = Math.max(b[G.world] || 0, G.stars); G.save.clr = (G.save.clr | 0) | 1 << G.world; if (G.world < 4) G.save.unlocked = Math.min(4, Math.max(G.save.unlocked, G.world + 2)); /* beating the boss, or every main stage, opens the encore */ if (!G.save.ngu && (G.world === 3 || (G.save.clr & 7) === 7)) { G.save.ngu = 1; Meta.paintNg(); } PlayablesAdapter.score(Meta.onClear()); persist(); G.sfx(G.world === 3 ? 'victory' : 'clear'); if (G.world === 3) A.playMusic('victory'); hud.refresh(); };
const persist = () => { G.save.bear = P.id; G.save.muted = !A.userEnabled; PlayablesAdapter.save(G.save); };

G.persist = persist;
function setSize() { const d = DEF[P.id]; P.r = P.ball ? .36 : d.radius; P.h = P.ball ? .72 : d.height; }
G.switchBear = q => {
  const id = typeof q === 'number' ? IDS[q] : q; if (!DEF[id] || id === P.id || P.dead > 0 || !(G.mode === 'playing' || G.mode === 'paused')) return false;
  if (P.ball && !fits(id) || !fits(id)) { G.sfx('deny'); hud.shake(id); return false; }
  G.bears[P.id].skin.vis = false; P.abBuf = 0; P.id = id; P.ball = false; endAct(); P.cool = .15; P.coolMax = .5; setSize(); const b = G.bears[id]; b.skin.vis = true; b.sq = .6; b.sqv = 6; b.px = P.x; b.py = P.y; b.pz = P.z; b.build({ x: P.x, y: P.y, z: P.z, heading: P.heading });
  const col = { pop: [1, .85, .5], dot: [1, .72, .75], mochi: [1, 1, 1], ink: [.55, .5, .62], bao: [1, .78, .5] }[id]; G.puff(P.x, P.y + P.h * .3, P.z, id === 'pop' ? 14 : 9, col); G.sparks(P.x, P.y + P.h * .5, P.z, 10, [col, [1, 1, .85]], 3); G.sfx('puff'); hud.bear(); b.smile(.9); b.flop(); FB.Secrets.emote(id); return true;
};
function jump() {
  if (G.mode !== 'playing' || P.dead > 0) return; P.buf = BUFFER;
}
function doJump() {
  const d = DEF[P.id], b = G.bears[P.id];
  if (P.grounded || P.coyote > 0) { P.vy = P.ball ? 7.6 : d.jump; if (P.stand && P.stand.dyn) { const w = P.stand.w || 0; P.vx += (P.stand.vx + w * (P.z - P.stand.z)) * .5; P.vz += (P.stand.vz - w * (P.x - P.stand.x)) * .5; P.vy += Math.max(0, P.stand.vy); } P.grounded = false; P.coyote = 0; P.buf = 0; P.jumpCut = true; P.stand = null; b.squash(7); G.dust(P.x, P.y, P.z, 4); G.sfx('jump', { pop: .72, bao: .85, dot: 1.15, mochi: 1.05, ink: 1.1 }[P.id]); if (P.act === 'smash') endAct(); return true; }
  if (P.id === 'ink' && !P.dj && !P.act) { P.dj = true; P.vy = 9.6; P.buf = 0; P.flipT = .42; P.jumpCut = true; G.abilitiesUsed.ink++; b.squash(6); Meta.onSkill(); G.ring(P.x, P.y + .05, P.z, 1.1, [.8, .75, 1]); G.puff(P.x, P.y, P.z, 5, [.8, .78, .9]); G.sfx('jump2'); return true; }
  return false;
}
function ability() {
  if (G.mode !== 'playing' || P.dead > 0 || P.hurtT > 0 || G.cineLock) return false;
  if (P.id === 'mochi' && P.ball) { if (!fitsStand()) { G.sfx('deny'); return false; } P.ball = false; setSize(); P.cool = .2; P.coolMax = .2; G.bears.mochi.squash(8); G.dust(P.x, P.y, P.z, 6, 1.4); G.sfx('puff'); hud.skill(); return true; }
  if (P.cool > 0 || P.act) { P.abBuf = .3; return false; } P.abBuf = 0; const f = [Math.sin(P.heading), Math.cos(P.heading)]; if (Math.hypot(inp.wx, inp.wz) > .3 && P.id !== 'pop') P.heading = Math.atan2(inp.wx, inp.wz);
  switch (P.id) {
    case 'pop': G.bears.pop.squash(5); P.act = P.grounded ? 'smash' : 'pound'; P.actT = 0; P.fired = false; G.sfx('windup'); if (P.act === 'pound') { P.vy = 5; P.vx *= .3; P.vz *= .3; } break;
    case 'ink': if (!P.grounded && !P.airKick) return false; P.act = 'kick'; P.actT = 0; P.airKick = P.grounded; P.vy = P.grounded ? 1.6 : 1.2; P.grounded = false; G.bears.ink.squash(6); G.sfx('kick'); G.puff(P.x - f[0] * .3, P.y + .3, P.z - f[1] * .3, 6, [.75, .72, .85]); break;
    case 'dot': if (!P.grounded && !P.airBlow) return false; P.airBlow = P.grounded; P.act = 'blow'; P.actT = 0; P.fired = false; G.bears.dot.squash(-4); G.sfx('blow'); break;
    case 'mochi': P.ball = true; setSize(); P.cool = P.coolMax = .25; { const s = Math.max(5, Math.hypot(P.vx, P.vz)); if (Math.hypot(inp.wx, inp.wz) > .2) { P.vx = Math.sin(P.heading) * s; P.vz = Math.cos(P.heading) * s; } } G.bears.mochi.squash(-5); G.dust(P.x, P.y, P.z, 7, 1.6); G.sfx('roll'); hud.skill(); break;
    case 'bao': P.act = 'charge'; P.actT = 0; G.bears.bao.squash(-6); G.sfx('crunch'); G.sfx('charge'); G.ring(P.x, P.y + .1, P.z, 1.5, [1, .7, .3]); break;
  }
  G.abilitiesUsed[P.id]++; P.idleT = 0; Meta.onSkill(); return true;
}
const fitsStand = () => { const b = P.ball; P.ball = false; const ok = fits('mochi'); P.ball = b; return ok; };
function spawnBubble() { while (G.bubbles.length > 1) popBubble(G.bubbles[0]); const d = P.r + 1.15, x = P.x + Math.sin(P.heading) * d, z = P.z + Math.cos(P.heading) * d; let g = G.groundAt(x, P.y + 1.2, z); if (g < P.y - 3) g = P.y - .3; const m = G.bears.dot.mouth(P); const f = { mesh: G.eng.sphere, m: M.ident(), kind: 0, tint: [.75, .9, 1, 1], vis: true }; G.W.scene.fx.push(f); G.bubbles.push({ f, x: m[0], y: m[1], z: m[2], tx: x, ty: g + .86, tz: z, r: .12, R: .92, t: 0, life: 9, sq: 1, sv: 0, n: 0, ph: Math.random() * 6 }); G.sfx('bubble'); for (let i = 0; i < 9; i++) G.eng.spawn({ x: m[0], y: m[1], z: m[2], vx: Math.sin(P.heading) * 2 + (Math.random() - .5) * 2, vy: Math.random() * 1.6, vz: Math.cos(P.heading) * 2 + (Math.random() - .5) * 2, g: -.5, drag: 1.5, life: 1 + Math.random(), s0: .05 + Math.random() * .08, s1: .14, c: [.9, .95, 1], a: .9, spr: SPR.bub }); }
function popBubble(b) { const i = G.bubbles.indexOf(b); if (i < 0) return; G.bubbles.splice(i, 1); const a = G.W.scene.fx, k = a.indexOf(b.f); if (k >= 0) a.splice(k, 1); G.sfx('pop'); for (let j = 0; j < 14; j++) { const t = Math.random() * 6.28, e = Math.random() * 3 - 1.5; G.eng.spawn({ x: b.x + Math.cos(t) * Math.cos(e) * b.r, y: b.y + Math.sin(e) * b.r, z: b.z + Math.sin(t) * Math.cos(e) * b.r, vx: Math.cos(t) * 1.5, vy: Math.sin(e) * 1.5, vz: Math.sin(t) * 1.5, g: 3, life: .5, s0: .09, s1: .02, c: [.8, .95, 1], add: .6, spr: j & 1 ? SPR.drop : SPR.dot }); } }
function updateBubbles(dt) {
  for (const b of G.bubbles.slice()) {
    b.t += dt; if (b.t > b.life || b.n > 5) { popBubble(b); continue; } const k = M.smooth(0, .4, b.t); b.r = M.lerp(.12, b.R, k); b.x = M.damp(b.x, b.tx, 9, dt); b.z = M.damp(b.z, b.tz, 9, dt); b.y = M.damp(b.y, b.ty + Math.sin(b.t * 1.8 + b.ph) * .06 + b.t * .02, 9, dt); b.sv += ((1 - b.sq) * 220 - b.sv * 9) * dt; b.sq += b.sv * dt; const xz = b.r * (2 - b.sq) * .5 + b.r * .5; M.trs(b.f.m, b.x, b.y, b.z, 0, b.t * .5, 0, xz, b.r * b.sq, xz); b.f.tint[3] = b.t > b.life - 1.5 ? .55 + .45 * Math.sin(b.t * 18) : 1;
    if (G.mode === 'playing' && P.dead <= 0 && P.vy <= .5 && b.t > .22) { const d = Math.hypot(P.x - b.x, P.z - b.z), top = b.y + b.r; if (d < b.r + P.r * .35 && P.y < top + .06 && P.y > b.y + b.r * .1) { P.y = Math.max(P.y, top - .05); P.vy = (P.jumpHeld ? 14.4 : 13.2) * G.bncK; P.grounded = false; P.coyote = 0; P.jumpCut = false; P.dj = false; P.airKick = true; if (P.act === 'pound') endAct(); b.sv = -9; b.n++; G.bears[P.id].squash(8); G.sfx('bubble'); G.ring(b.x, top, b.z, 1.4, [.8, .95, 1]); } }
  }
}
function updatePlayer(dt) {
  const d = DEF[P.id], b = G.bears[P.id]; for (const k of ['cool', 'inv', 'hurtT', 'push', 'inWind', 'buf', 'lock', 'abBuf']) if (P[k] > 0) P[k] -= dt; if (P.abBuf > 0 && P.cool <= 0 && !P.act) ability();
  if (P.dead > 0) { P.dead -= dt; P.vy -= 8 * dt; P.y += P.vy * dt * .3; if (P.dead <= 0) respawn(); pose(dt); return; }
  /* carried by moving ground */
  if (P.grounded && P.stand && P.stand.dyn && !P.stand.off) { P.x += P.stand.vx * dt; P.z += P.stand.vz * dt; P.y = P.stand.y1; if (P.stand.w) { const a = P.stand.w * dt, c = Math.cos(a), n = Math.sin(a), rx = P.x - P.stand.x, rz = P.z - P.stand.z; P.x = P.stand.x + c * rx + n * rz; P.z = P.stand.z - n * rx + c * rz; P.heading += a; } }
  if (P.grounded && P.stand && P.stand.belt) { P.x += P.stand.belt[0] * dt; P.z += P.stand.belt[1] * dt; }
  /* wish direction in world space */
  let ix = inp.x, iz = inp.z; const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; } const cy = Math.cos(C.yaw), sy = Math.sin(C.yaw); inp.wx = cy * ix + sy * iz; inp.wz = -sy * ix + cy * iz; if (G.cine && G.cine.t < G.cine.d * .8) inp.wx = inp.wz = 0; const mag = Math.hypot(inp.wx, inp.wz);
  let sp = d.speed, ac = d.accel; if (P.ball) { sp = 9; ac = 15; } if (P.push > 0) { sp = 2.3; } if (P.lock > 0) { sp *= .15; } if (!P.ball && P.inWind <= 0) sp *= G.spdK;
  if (P.act) {
    P.actT += dt; const f = [Math.sin(P.heading), Math.cos(P.heading)];
    if (P.act === 'smash') { sp *= .12; if (!P.fired && P.actT > .3) { P.fired = true; smashHit(1); } if (P.actT > .62) { endAct(); P.cool = P.coolMax = .35; } }
    else if (P.act === 'pound') { sp *= .25; if (P.actT > .2) P.vy = -25; if (P.actT > 3) endAct(); }
    else if (P.act === 'kick') { P.vx = f[0] * 15; P.vz = f[1] * 15; P.vy = Math.max(P.vy, -.4); G.broadcast('kick', P.x + f[0] * .7, P.y, P.z + f[1] * .7, 1.05); if (Math.random() < .8) G.eng.spawn({ x: P.x - f[0] * .3, y: P.y + .3 + Math.random() * .6, z: P.z - f[1] * .3, life: .25, s0: .26, s1: .05, c: [.7, .62, 1], a: .4, add: .8, spr: SPR.dot }); if (P.actT > .3 || P.inWind > 0) { endAct(); P.vx *= .5; P.vz *= .5; P.cool = P.coolMax = .45; } }
    else if (P.act === 'blow') { sp *= .3; if (!P.fired && P.actT > .22) { P.fired = true; spawnBubble(); } if (P.actT > .5) { endAct(); P.cool = P.coolMax = .7; } }
    else if (P.act === 'charge') { if (mag > .2) P.heading = M.dampAng(P.heading, Math.atan2(inp.wx, inp.wz), 3.2, dt); const g = [Math.sin(P.heading), Math.cos(P.heading)], s = 13.5 * M.smooth(0, .12, P.actT); if (P.inWind <= 0) { P.vx = g[0] * s; P.vz = g[1] * s; } G.broadcast('charge', P.x + g[0] * .7, P.y, P.z + g[1] * .7, .95); if (Math.random() < .9) G.eng.spawn({ x: P.x - g[0] * .4 + (Math.random() - .5) * .5, y: P.y + .2 + Math.random() * .8, z: P.z - g[1] * .4 + (Math.random() - .5) * .5, vy: .6, life: .4, s0: .2, s1: .03, c: Math.random() < .5 ? [1, .6, .2] : [1, .9, .4], add: .9, spr: SPR.spark, vr: 6 }); if (P.actT > .95) { endAct(); P.cool = P.coolMax = .55; } }
  }
  if (P.act !== 'kick' && P.act !== 'charge' && P.hurtT <= 0) {
    const k = P.grounded ? 1 : .6, tx = inp.wx * sp, tz = inp.wz * sp; const a = (mag > .05 ? ac : P.ball ? 5 : ac * 1.05) * k * dt, ex = tx - P.vx, ez = tz - P.vz, e = Math.hypot(ex, ez); if (P.grounded || mag > .05 || P.ball === false) { const air = !P.grounded && mag < .05 ? .3 : 1, s = Math.min(1, a * air / Math.max(e, 1e-5)); P.vx += ex * s; P.vz += ez * s; }
    if (mag > .1) { P.heading = M.dampAng(P.heading, Math.atan2(inp.wx, inp.wz), P.grounded ? 14 : 8, dt); }
  }
  /* jump buffering, coyote time, variable height */
  if (P.coyote > 0) P.coyote -= dt; if (P.buf > 0 && P.act !== 'charge' && P.act !== 'kick' && P.act !== 'pound') doJump(); else if (P.buf > 0 && P.act === 'charge') { if (P.grounded || P.coyote > 0) { doJump(); } }
  if (P.jumpCut && !P.jumpHeld && P.vy > 0) { P.vy *= Math.pow(.0008, dt); }
  P.vy -= GRAV * G.gravK * (P.vy < 0 ? 1.22 : 1) * dt * (P.act === 'kick' ? .12 : 1); if (P.vy < -26) P.vy = -26;
  const v = Math.hypot(P.vx, P.vz), n = Math.max(1, Math.ceil(v * dt / .16)); for (let i = 0; i < n; i++) { P.x += P.vx * dt / n; P.z += P.vz * dt / n; resolveWalls(dt); }
  /* vertical */
  const was = P.grounded, y0 = P.y, vy = P.vy; let ny = P.y + P.vy * dt; const up = was ? .46 : .16;
  if (P.vy > 0) { P.grounded = false; for (const c of G.W.cols) if (!c.off && c.y0 >= y0 + P.h - .12 && ny + P.h > c.y0 && plan(c, P.x, P.z, P.r * .7)) { ny = c.y0 - P.h; P.vy = 0; } P.y = ny; if (P.stand && P.stand.dyn) P.stand = null; for (const c of G.W.cols) if (c.ground && plan(c, P.x, P.z, 0.001)) { const t = topAt(c, P.x, P.z); if (P.y < t && P.y > t - 1.2) P.y = t; } }
  else {
    let best = -99, bc = null; for (const c of G.W.cols) { if (c.off || c.y0 > y0 + .5) continue; if (!plan(c, P.x, P.z, c.ground ? .02 : P.r * .55)) continue; const t = topAt(c, P.x, P.z); if (t <= y0 + (c.ground ? 1.2 : up) && t > best) { best = t; bc = c; } }
    const snap = was ? .3 : .02; if (bc && ny <= best + (vy <= 0 ? snap : 0)) { const jumpY = best - P.y; P.y = best; if (was && Math.abs(jumpY) > .05) P.stepOff -= jumpY; P.stand = bc; if (bc.bounce) { P.vy = bc.bounce * G.bncK; P.grounded = false; P.coyote = 0; P.jumpCut = false; P.dj = false; P.airKick = true; b.squash(9); bc.ent.onBounce(G); if (P.act === 'pound') endAct(); } else if (!was) land(vy); else { P.vy = 0; P.coyote = COYOTE; } }
    else { P.y = ny; P.grounded = false; P.stand = null; }
  }
  P.stepOff = M.damp(P.stepOff, 0, 16, dt); if (P.flipT > 0) P.flipT -= dt;
  /* water and pits */
  for (const w of G.W.waters) if (P.y < w.y - .3 && P.x > w.x0 && P.x < w.x1 && P.z > w.z0 && P.z < w.z1 && !P.grounded | (P.y < w.y - .45)) { G.fall(w.y); break; } if (P.grounded) P.lastY = P.y; if (P.y < G.W.killY || (P.vy < -15 && P.y < (P.lastY || 0) - 7 && G.groundAt(P.x, P.y, P.z) < -50)) G.fall(0);
  if (P.ball) { P.roll += Math.hypot(P.vx, P.vz) * dt / .46; if (Math.hypot(P.vx, P.vz) > 1 && mag < .1) P.heading = M.dampAng(P.heading, Math.atan2(P.vx, P.vz), 10, dt); if (P.grounded && v > 5 && Math.random() < dt * 12) G.dust(P.x - P.vx * .05, P.y, P.z - P.vz * .05, 1, .8); }
  else if (P.grounded && v > 2) { P.stepT -= v * dt; if (P.stepT < 0) { P.stepT = P.id === 'pop' ? 1.9 : 1.35; { const u = surfOf(P.stand); G.sfx(u === 'grass' ? 'step' : 'step_' + u, P.id === 'pop' ? .6 : P.id === 'bao' ? .8 : 1); } if (v > 4) G.dust(P.x, P.y, P.z, 1); } }
  pose(dt);
}
function pose(dt) {
  const b = G.bears[P.id], v = Math.hypot(P.vx, P.vz); let st = 'idle', k = 0, flip = 0; if (P.hurtT > 0 || P.dead > 0) st = 'hurt'; else if (P.act === 'smash') { st = 'smash'; k = P.actT / .62; } else if (P.act === 'pound') st = 'pound'; else if (P.act === 'kick') st = 'kick'; else if (P.act === 'blow') { st = 'blow'; k = P.actT / .5; } else if (P.act === 'charge') st = 'charge'; else if (P.flipT > 0) { st = 'flip'; flip = 1 - P.flipT / .42; } else if (!P.grounded && P.coyote <= COYOTE - .08) st = P.vy > 1 ? 'jump' : 'fall'; else if (P.push > 0) st = 'push'; else if (v > .5) st = 'walk';
  /* left alone for a moment the bear turns round and waves at the player (visual only) */
  const calm = st === 'idle' && P.grounded && !P.ball && !P.act && !(G.W.boss && !G.W.boss.done) && Math.hypot(inp.x, inp.z) < .1; P.idleT = calm ? (P.idleT || 0) + dt : 0; const hi = P.idleT > 2 && P.idleT % 14 < 9; P.turn = M.damp(P.turn || 0, hi ? 1 : 0, hi ? 5 : 11, dt); if (hi) st = 'greet'; const face = P.heading + M.angDiff(P.heading, C.yaw + .22) * P.turn;
  /* on the move the bear keeps peeking over a shoulder at the camera, so its face never disappears for long */
  const cd = M.angDiff(P.heading, C.yaw), gw = Math.sin(G.time * .85 + b.off), ge = M.smooth(-.35, .25, Math.abs(gw) - .1); if (ge < .02) P.gs = gw > 0 ? 1 : -1; const arena = G.W.boss && !G.W.boss.done, glance = (Math.abs(cd) > (arena ? 2.9 : 2.5) ? P.gs || 1 : Math.sign(cd)) * Math.min(Math.abs(cd), 1.2) * (Math.abs(cd) > (arena ? 2.9 : 2.5) ? ge : 1) * (1 - P.turn); P.gl = M.damp(P.gl || 0, glance, 6, dt);
  const f = P.inv > 0 && P.dead <= 0 ? .16 + .16 * Math.sin(G.time * 28) : 0; b.skin.tint[3] = f; b.scale = P.dead > 0 ? Math.max(.05, Math.min(1, P.dead * 2.5)) : 1; b.update(dt, { x: P.x, y: P.y + P.stepOff, z: P.z, heading: face + (P.gl || 0) * .4, state: st, speed: v, vy: P.vy, k, flip, ball: P.ball, roll: P.roll, glance: P.gl });
}

/* -------------------------------------------------------------------- camera */
const portrait = () => (G.eng.aspect || 1.7) < .85;
function camBlocked(x, y, z, m) { const R = .22; for (const c of G.W.cols) { if (c.off || c.nocam || c.y0 > y + R) continue; if (c.ground) { if (plan(c, x, z, .001) && topAt(c, x, z) > y - R) return true; if (c.rough && y < c.y1 - 1 && plan(c, x, z, m)) return true; continue; } if (c.rough && y < c.y1 - .6 && plan(c, x, z, m)) return true; const tall = (c.camTop || c.y1) - P.y > 1.6; /* wall caps and eaves reach past their colliders */ if ((c.camTop || c.y1) < y - R - (tall ? .3 : 0)) continue; if (plan(c, x, z, tall ? M.clamp(m, R, .5) : R)) return true; } return false; }
function snapCam() { C.tx = P.x; C.ty = P.y + P.h * .62 + .3; C.tz = P.z; C.cur = C.dist; C.manualT = 0; C.vx = C.vz = 0; C.rate = 8; C.bk = 0; C.side = C.off = .62; C.offT = 0; C.pitch = portrait() ? .27 : .21; }
/* arena view: how much of the bear and the golem a mast or gong frame would hide from a camera swung o radians to the side */
function hidden(bs, base, o) {
  const cx = P.x + Math.sin(base + o) * C.dist, cz = P.z + Math.cos(base + o) * C.dist; let n = 0; for (const s of G.W.sight || []) for (const [t, k] of [[P, 1.5], [bs, 1]]) { const dx = t.x - cx, dz = t.z - cz, L = dx * dx + dz * dz || 1, u = ((s[0] - cx) * dx + (s[1] - cz) * dz) / L; if (u < .02 || u > .96) continue; const d = Math.hypot(cx + dx * u - s[0], cz + dz * u - s[1]); n += k * (1 - M.smooth(s[2] * .8, s[2] + .9, d)); } return n;
}
const SWING = [.62, -.62, .9, -.9, .36, -.36];
function updateCamera(dt) {
  if (C.manualT > 0) C.manualT -= dt; const pr = portrait(), v = Math.hypot(P.vx, P.vz), turn = (inp.keys.q ? 1 : 0) - (inp.keys.r ? 1 : 0); if (turn) { C.yaw += turn * 2.3 * G.camSens * dt; C.manualT = 1.4; } if (Pad.rx || Pad.ry) { C.yaw -= Pad.rx * 2.7 * G.camSens * dt; C.pitch += Pad.ry * 1.7 * G.camSens * dt; C.manualT = 1.8; }
  if (G.mode === 'playing' && C.manualT <= 0 && v > 1.5 && P.hurtT <= 0 && !(G.W.boss && !G.W.boss.done)) { const df = M.angDiff(C.yaw, P.heading + Math.PI), a = Math.abs(df); if (a < 2.5) C.yaw += Math.sin(df) * dt * (P.act === 'charge' ? 1.3 : .8) * Math.min(1, v / 5); C.pitch = M.damp(C.pitch, pr ? .27 : .21, .8, dt); }
  const bs = G.W.boss && !G.W.boss.done ? G.W.boss : null; if (bs && G.mode === 'playing' && C.manualT <= 0) { const bx = P.x - bs.x, bz = P.z - bs.z, bd = Math.hypot(bx, bz), base = Math.atan2(bx, bz); C.offT = (C.offT || 0) - dt; if (C.offT <= 0) { C.offT = .35; const k = pr ? .32 : 1, now = hidden(bs, base, C.side * k); if (now > .25) { let b = now - .2; for (const o of SWING) { const h = hidden(bs, base, o * k) + Math.abs(o - C.side) * .06; if (h < b) { b = h; C.side = o; } } } } C.off = M.damp(C.off, C.side, 2.4, dt); if (bd > 1.6) C.yaw = M.dampAng(C.yaw, base + C.off * (pr ? .32 : 1), 2.6 * Math.min(1, bd / 5), dt); C.pitch = M.damp(C.pitch, pr ? .24 : .13, 1.5, dt); }
  /* arena framing: a three-quarter view from beside the bear; the aim slides part of the way towards the golem */
  C.bk = M.damp(C.bk || 0, bs ? 1 : 0, 2.5, dt);
  C.pitch = M.clamp(C.pitch, -.12, 1.25); C.dist = (pr ? 9 : 7.1) + (P.id === 'pop' ? 1.1 : P.id === 'bao' ? .5 : 0) + (P.act === 'charge' ? .6 : 0) + (bs ? (pr ? .9 : -.5) : 0);
  const gy = P.y + P.h * .62 + (pr ? .55 : .42) + (bs ? (pr ? 1.1 : .75) : 0);
  /* follow: the look-ahead has its own easing, and the vertical speed blends instead of switching, so take-off and landing never jerk */
  C.vx = M.damp(C.vx || 0, P.vx, 7, dt); C.vz = M.damp(C.vz || 0, P.vz, 7, dt); C.tx = M.damp(C.tx, P.x + C.vx * .12, 14, dt); C.tz = M.damp(C.tz, P.z + C.vz * .12, 14, dt); const dy = gy - C.ty; C.rate = M.damp(C.rate || 8, P.grounded ? 7.5 : dy < 0 ? M.lerp(3, 10, M.smooth(.1, 1.1, -dy)) : M.lerp(2.2, 7.5, M.smooth(.9, 2.3, dy)), 14, dt); C.ty = M.damp(C.ty, gy, C.rate, dt);
  let tx = C.tx, ty = C.ty, tz = C.tz; G.cineLock = false; if (G.cine) { const q = G.cine; q.t += dt; const w = M.smooth(0, .45, q.t) * (1 - M.smooth(q.d - .5, q.d, q.t)); tx = M.lerp(tx, q.x, w * .75); ty = M.lerp(ty, q.y, w * .75); tz = M.lerp(tz, q.z, w * .75); G.cineLock = q.t < q.d * .8; if (q.t > q.d) G.cine = null; }
  /* free distance along a pitch; when a wall is right behind the bear, look over it instead of squeezing in */
  const free = q => { const c = Math.cos(q), a = Math.sin(C.yaw) * c, b = Math.sin(q), d = Math.cos(C.yaw) * c; for (let s = .5; s <= C.dist + .15; s += .22) if (camBlocked(tx + a * s, ty + b * s, tz + d * s, Math.min(1, s * .3))) return Math.max(.9, s - .3); return C.dist; }; const az = (G.W.archZone || []).some(a => Math.hypot(P.x - a.x, P.z - a.z) < a.r);
  let want = C.dist, po = 0; if (!az) { want = free(C.pitch); if (want < C.dist * .5) { let bs = want; for (const o of [.2, .4, .6, .8, 1]) { const f = free(Math.min(1.3, C.pitch + o)); if (f > bs + .6) { bs = f; po = o; } if (f >= C.dist * .8) break; }
    /* boxed into a corner: swing round towards the roomier side */
    if (bs < 2.3) { const y0 = C.yaw; let by = 0, bf = bs + .4; for (const o of [.6, -.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6]) { C.yaw = y0 + o; const f = Math.max(free(C.pitch), free(Math.min(1.3, C.pitch + .5))); if (f > bf + Math.abs(o) * .25) { bf = f; by = o; } } C.yaw = y0 + M.clamp(by, -1, 1) * Math.min(1, 6 * dt); } } }
  C.po = M.damp(C.po || 0, po, po > (C.po || 0) ? 5 : 1.6, dt); const pt = Math.min(1.3, C.pitch + C.po); if (!az && C.po > .02) want = free(pt); const cp = Math.cos(pt), dx = Math.sin(C.yaw) * cp, dY = Math.sin(pt), dz = Math.cos(C.yaw) * cp;
  C.cur = want < C.cur ? M.damp(C.cur, want, C.cur - want > 1.5 ? 60 : 34, dt) : M.damp(C.cur, want, 3.2, dt); let sx = 0, sY = 0; if (G.shakeT > 0) { G.shakeT -= dt; const a = G.shakeA * (G.shakeT / .35); sx = Math.sin(G.time * 71) * a * .28; sY = Math.cos(G.time * 83) * a * .28; if (G.shakeT <= 0) G.shakeA = 0; }
  C.px = tx + dx * C.cur + cp * sx; C.py = ty + dY * C.cur + sY; C.pz = tz + dz * C.cur; { const o = bs ? M.clamp(Math.hypot(P.x - bs.x, P.z - bs.z) * .2, 0, 2.1) * C.bk * (pr ? .7 : 1) : 0, d = bs ? Math.hypot(P.x - bs.x, P.z - bs.z) || 1 : 1; C.lx = tx + (bs ? (bs.x - P.x) / d * o : 0); C.ly = ty; C.lz = tz + (bs ? (bs.z - P.z) / d * o : 0); } C.fov = pr ? 1.02 : .92; if (P.act === 'charge') C.fovK = M.damp(C.fovK || 0, .09, 8, dt); else C.fovK = M.damp(C.fovK || 0, 0, 5, dt); C.fov += C.fovK;
}
/* title / celebration framings */
/* worlds that define a title diorama also celebrate there: the portal leads back home */
const atHome = () => G.mode === 'title' || ((G.mode === 'clear' || G.mode === 'victory') && G.staged && !!G.W.def.title);
function stageCamera() {
  const e = G.eng, W = G.W, t = G.time; if (atHome()) { const T = W.def.title, pr = portrait(), fov = pr ? .9 : .72, half = pr ? 2.55 : 4.25, need = half / (Math.tan(fov / 2) * Math.min(e.aspect, 1.55)), z0 = -8.7, d = Math.max(6.4, need); const sway = Math.sin(t * .23) * .5; e.focus = [0, .5, -8.6]; e.setCamera([T.cam[0] + sway, 1.35 + d * .055, z0 - d], [T.look[0] + sway * .2, (pr ? .98 : .5) - (G.mode === 'title' ? 0 : (pr ? 1.75 : .62) * M.smooth(1.6, 2.6, G.clearT)), -6], fov); return; }
  const V = G.mode === 'victory', in0 = V ? 2.9 : 1.6, c = G.stage, d = (portrait() ? 8.6 : 6.6) + (V ? 1.1 : 0), a = c.yaw + Math.sin(t * .35) * .28 * (c.sway || 1); e.focus = [c.x, c.y, c.z]; e.setCamera([c.x + Math.sin(a) * d, c.y + 2 + (portrait() ? .7 : 0), c.z + Math.cos(a) * d], [c.x, c.y + (portrait() ? .9 : .3) - (portrait() ? 1.5 : V ? .95 : 1.15) * M.smooth(in0, in0 + 1, G.clearT), c.z], portrait() ? 1.0 : .85);
}
function stageBears(dt) {
  if (atHome()) { const T = G.W.def.title, pr = portrait(), party = G.mode !== 'title', alt = { pop: [-.55, -7.7], bao: [1.25, -8.1], dot: [.62, -9.7], mochi: [-.55, -9.9], ink: [-1.6, -9.3] }; IDS.forEach(id => { const p = pr ? alt[id] : T.bears[id], b = G.bears[id]; if (party && G.clearT < .7 + b.off * .1) { b.skin.vis = false; return; } if (party && !b.skin.vis) { b.sq = .55; G.puff(p[0], .6, p[1], 10); G.sfx('puff'); } b.skin.vis = true; b.skin.tint[3] = 0; b.scale = 1; const y = G.groundAt(p[0], 2, p[1]); b.update(dt, { x: p[0], y, z: p[1], heading: T.yaw + p[0] * (pr ? .06 : .05), state: party ? 'cheer' : 'idle', speed: 0 }); }); return; }
  if (G.mode === 'victory' && G.clearT > (G.vNext || 0)) { const q = G.stage, k = G.vN = (G.vN | 0) + 1, sd = (k % 3 - 1) * 4.2, c = Math.cos(q.yaw), n = Math.sin(q.yaw); G.vNext = G.clearT + 1.1; FB.Secrets.burst(G, q.x + sd * c - 8 * n, q.y + 4.6 + (k & 1), q.z - sd * n - 8 * c, q.yaw, ['bear', 'heart', 'star'][k % 3], FB.Secrets.rainbow(k * .31, 1.1), .85); G.sfx('firework', .8 + Math.random() * .4); }
  const s = G.stage, L = portrait() ? { pop: [0, -.75], dot: [.62, .6], mochi: [-.62, .6], ink: [-1.36, .1], bao: [1.42, -.1] } : { pop: [0, -.75], dot: [.95, .35], mochi: [-.95, .35], ink: [-2.05, -.15], bao: [2.15, -.2] }; IDS.forEach(id => { const b = G.bears[id], q = L[id], c = Math.cos(s.yaw), n = Math.sin(s.yaw), x = s.x + q[0] * c + q[1] * n, z = s.z - q[0] * n + q[1] * c, dl = id === P.id ? 0 : .25 + b.off * .09; if (G.clearT < dl) { b.skin.vis = false; return; } if (!b.skin.vis) { b.skin.vis = true; b.sq = .55; G.puff(x, s.y + .5, z, 10); G.sfx('puff'); } b.skin.tint[3] = 0; b.scale = 1; const y = G.groundAt(x, s.y + 1.2, z); const V = G.mode === 'victory', beat = Math.floor(G.time * 2.07 / 4), tw = V && beat % 4 === 3 ? M.smooth(0, .55, (G.time * 2.07 / 4) % 1) * Math.PI * 2 : 0; if (V && Math.random() < dt * .9) { const c = FB.Secrets.rainbow(Math.random()); if (Math.random() < .6) FB.Secrets.note(G, x + (Math.random() - .5) * .6, y + b.def.height + .6, z, c); else G.eng.spawn({ x, y: y + b.def.height + .3, z, vy: .9, sway: .6, life: 1.6, s0: .2, s1: .3, c: [1, .5, .62], spr: SPR.heart }); } b.update(dt, { x, y, z, heading: s.yaw + tw, state: V ? 'dance' : 'cheer', speed: 0, clock: G.time }); });
}

/* ------------------------------------------------------------------ stepping */
function ambient(dt) {
  const f = atHome() ? { x: 0, y: 0, z: -9 } : G.mode === 'playing' || !G.stage ? P : G.stage; G.air(dt, f); if (G.W.ambientFn) { G.W.ambientFn(dt, G, f); return; } if (Math.random() < dt * (G.lowFx ? 9 : 5)) G.eng.spawn({ x: f.x + (Math.random() - .5) * 20, y: f.y + 3.5 + Math.random() * 4, z: f.z + (Math.random() - .7) * 20, vx: .7, vy: -.75 - Math.random() * .4, vz: .25, sway: .8, life: 7, s0: .085, s1: .085, flip: 2 + Math.random() * 2, rot: Math.random() * 6, vr: 1.2, c: Math.random() < .75 ? [1, .74, .82] : [.78, .86, .45], a: 1, spr: Math.random() < .75 ? SPR.petal : SPR.leaf, minY: f.y - 4 });
  if (Math.random() < dt * 5) G.eng.spawn({ x: f.x + (Math.random() - .5) * 12, y: f.y + .4 + Math.random() * 3, z: f.z + (Math.random() - .6) * 12, vx: .12, vy: .1, sway: .2, life: 4, s0: .028, s1: .028, c: [1, .95, .7], a: .75, add: 1, spr: SPR.dot });
}
G.step = dt => {
  G.time += dt; G.eng.time = G.time; const live = G.mode === 'playing'; if (G.stopT > 0 && live) { G.stopT -= dt; if (!inp.test) readKeys(); G.eng.updateParts(dt * .4); updateCamera(dt); A.update(dt); return; } if (live) G.runT += dt; if (inp.test) { inp.x = inp.test[0]; inp.z = inp.test[1]; } else readKeys();
  if (live) updatePlayer(dt); if (G.mode !== 'paused') { FB.Encore.step(dt, G); for (const e of G.W.ents.slice()) if (e.update) e.update(dt, G); updateBubbles(dt); updateDebris(dt); ambient(dt); G.eng.updateParts(dt); }
  if (live || G.mode === 'paused') updateCamera(live ? dt : 0); else if (G.mode !== 'title' && G.clearT < .55) { G.clearT += dt; updateCamera(dt); G.bears[P.id].update(dt, { x: P.x, y: P.y, z: P.z, heading: P.heading, state: 'cheer', speed: 0 }); if (G.clearT >= .55) { G.staged = true; G.fade = 0; if (G.W.def.title) G.stage = { x: 0, y: 0, z: -9, yaw: Math.PI }; } }
  else { G.clearT += dt; stageBears(dt); if (G.mode !== 'title' && Math.random() < dt * 16) G.eng.spawn({ x: G.stage.x + (Math.random() - .5) * 8, y: G.stage.y + 5, z: G.stage.z + (Math.random() - .5) * 5, vy: -1.4, sway: 1, life: 4, s0: .1, s1: .1, asp: .6, flip: 5, vr: 3, rot: Math.random() * 6, c: [[1, .75, .3], [1, .55, .6], [.55, .85, .6], [.6, .75, 1]][(Math.random() * 4) | 0], spr: SPR.confetti }); if (G.mode !== 'title' && G.clearT > (G.mode === 'victory' ? 3.6 : 2.3)) hud.showClear(); }
  if (live && G.W.boss && G.W.boss.defeated && G.W.boss.done) { G.stage = G.W.stage || { x: P.x, y: P.y, z: P.z, yaw: C.yaw }; G.worldClear(); }
  if (G.hintT > 0) { G.hintT -= dt; if (G.hintT <= 0) G.hint = null; } if (live && G.hint !== hud.hintShown) hud.hint(); A.update(dt);
};
function renderFrame() {
  const e = G.eng; e.resize(); if (!G.W) return; G.W.scene.env = atHome() ? G.W.titleEnv : G.W.playEnv;
  if (G.mode === 'title' || ((G.mode === 'clear' || G.mode === 'victory') && G.staged && G.stage)) stageCamera(); else { e.focus = [P.x, P.y, P.z]; e.setCamera([C.px, C.py, C.pz], [C.lx, C.ly, C.lz], C.fov || .92); const b = G.bears[P.id]; b.skin.vis = Math.hypot(C.px - P.x, C.py - P.y - P.h * .5, C.pz - P.z) > P.r + .45; }
  G.W.scene.hero = G.mode === 'playing' && P.dead <= 0 ? G.bears[P.id].skin : null; G.W.scene.heroC = G.W.heroC || [1, .85, .45];
  for (const id of IDS) { const b = G.bears[id]; if (b.skin.vis) G.shadowAt(e, b.px, b.py, b.pz, b.def.radius * 1.25); } for (const en of G.W.ents) if (en.render) en.render(e, G);
  if (G.mode === 'playing' && P.inv <= 0 && P.act === 'kick') e.sprite(P.x + Math.sin(P.heading) * .75, P.y + .45, P.z + Math.cos(P.heading) * .75, .5, .5, G.time * 9, .85, .8, 1, .7, 1, SPR.spark);
  e.render(G.W.scene); G.frames++;
}

G.renderFrame = renderFrame;
/* --------------------------------------------------------------- world flow */
function loadWorld(i) {
  i = M.clamp(i | 0, 0, 4); FB.Encore.reset(G); FB.Secrets.reset(); if (G.W) { G.bubbles = []; G.deb = []; G.eng.freeScene(G.W.scene); } G.eng.parts.length = 0; G.world = i; G.W = FB.Worlds.build(i, G.eng, G); IDS.forEach(id => G.W.scene.skins.push(G.bears[id].skin));
  G.stars = 0; G.acorns = 0; G.haz = G.hard ? 1.3 : 1; G.stopT = 0; for (const e of G.W.ents) if (e.type === 'acorn') e.old = !!(G.save.ac[i] >> e.i & 1); G.maxHearts = G.hard ? 3 : 4; G.hearts = G.maxHearts; G.checkpoint = 0; G.cpEnt = null; G.switchesUsed = {}; for (const e of G.W.ents) if (e.type === 'switch') G.switchesUsed[G.W.switchId(e)] = false; G.cine = null; G.stage = null; G.staged = false; G.fade = 0; G.hint = null; const gl = G.W.ents.find(e => e.type === 'goal'); if (gl) G.stage = { x: gl.x, y: gl.y - 1, z: gl.z + 2.7, yaw: 0 }; if (G.W.stage) G.stage = G.W.stage; P.lastY = 0; hud.buildStars(); hud.boss(true);
}
function start(i) {
  i = M.clamp((i === undefined ? 0 : i) | 0, 0, 4); if (G.world !== i || !G.W || !!G.W.ng !== !!G.ng || G.fresh !== true) loadWorld(i); G.fresh = false; G.mode = 'playing'; G.runT = 0; G.dmg = 0; G.result = null; G.haz = G.hard ? 1.3 : 1; G.maxHearts = G.hearts = G.hard ? 3 : 4; Meta.hudAcorns(); P.idleT = P.turn = 0; G.abilitiesUsed = { pop: 0, dot: 0, mochi: 0, ink: 0, bao: 0 }; if (!DEF[P.id]) P.id = 'dot'; IDS.forEach(id => { G.bears[id].skin.vis = id === P.id; G.bears[id].scale = 1; }); respawn(); P.inv = 0; hud.refresh(); hud.bear(); A.unlock(); G.sfx('start'); A.setPlace(G.W.def.id); A.playMusic(G.W.def.id); G.step(STEP);
}
function toTitle() { A.setPlace('courtyard'); A.playMusic('title'); endAct(); P.ball = false; setSize(); P.dead = 0; loadWorld(0); G.fresh = true; G.mode = 'title'; hud.refresh(); G.step(STEP); }
function pause() { if (G.mode !== 'playing') return; G.mode = 'paused'; hud.refresh(); } function resume() { if (G.mode !== 'paused') return; G.mode = 'playing'; last = 0; hud.refresh(); }
const go = i => { if (G.going) return; G.going = true; document.body.classList.add('wait'); setTimeout(() => { try { start(i); } finally { G.going = false; last = 0; setTimeout(() => document.body.classList.remove('wait'), 90); } }, 70); };
function restart() { G.fresh = false; start(G.world); }
function toggleAudio() { A.setEnabled(!A.userEnabled); if (A.userEnabled) { A.unlock(); G.sfx('ui'); } persist(); hud.refresh(); return A.enabled; }

/* ----------------------------------------------------------------------- HUD */
const PATHS = { /* 24x24 icon outlines shared by the DOM and the in-world hint bubbles */
  pop: 'M8.6 2.5h6.8v7.2h4.1L12 17.2 4.5 9.7h4.1zM2.6 19.2h18.8v2.6H2.6zM1.6 13.2l3.6 2.2-1 1.7L.8 14.8zM22.4 13.2l-3.6 2.2 1 1.7 3.4-2.3z', dot: 'M10 5.2a6.8 6.8 0 1 0 0 13.6 6.8 6.8 0 0 0 0-13.6zm0 2.1a4.7 4.7 0 1 1 0 9.4 4.7 4.7 0 0 1 0-9.4zM7.2 9.6c.7-1.1 1.6-1.6 2.8-1.7v1.4c-.8.1-1.3.5-1.7 1.1zM19.4 2.6a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8zm0 1.6a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6zM19.7 15.4a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2z',
  mochi: 'M12 5.4a6.6 6.6 0 1 0 0 13.2 6.6 6.6 0 0 0 0-13.2zM9.6 10a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2zm4.8 0a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2zM12 1.2c4 0 7.6 2.3 9.3 5.8l1.9-.8-.7 5.1-4.5-2.6 1.6-.7A8.6 8.6 0 0 0 12 3.2zM12 22.8c-4 0-7.6-2.3-9.3-5.8l-1.9.8.7-5.1L6 15.3l-1.6.7a8.6 8.6 0 0 0 7.6 4.8z', ink: 'M9.2 2.2a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM5.5 8.3l5.2-.9 3.2 3.4 7.7-2.6.9 2.5-9.2 3.6-2-1.6-1 3 2.6 5.5-2.5 1.2-3.2-6.4.7-4.6-2 1.1-1.5 3.2-1.9-.8 1.8-4.3zM16.6 15.6h6v1.6h-6zM15 19h5.4v1.6H15z',
  bao: 'M14.8 8.1c1.9 1.9 2 4.3.2 6L4.4 21.8c-1.5 1-3.2-.7-2.2-2.2L9.9 9c1.7-1.8 4-1.7 4.9-.9zM15.4 7.4c-1-2.4-.4-4.5 1.3-5.8.9 1.2 1.2 2.4 1 3.6 1.4-1.4 3-1.9 4.9-1.4-.1 1.9-.9 3.2-2.4 4 1.2 0 2.2.4 3.1 1.3-1.6 1.6-3.7 2-6 .9z', jump: 'M12 2.8l8.2 8.4-2.5 2.5L12 7.9l-5.7 5.8-2.5-2.5zM12 10.6l8.2 8.4-2.5 2.5-5.7-5.8-5.7 5.8L3.8 19z',
  star: 'M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z', heart: 'M12 21.2C4.6 15.6 1.8 11.9 1.8 8.1 1.8 5 4.2 2.8 7 2.8c2 0 3.8 1 5 2.8 1.2-1.8 3-2.8 5-2.8 2.8 0 5.2 2.2 5.2 5.3 0 3.8-2.8 7.5-10.2 13.1z', pause: 'M5.5 3.5h4.6v17H5.5zM13.9 3.5h4.6v17h-4.6z', play: 'M6 2.9l14.6 9.1L6 21.1z', home: 'M12 2.6l10.2 9h-2.9v9.2h-5.1v-6h-4.4v6H4.7v-9.2H1.8z', replay: 'M12.4 3.4a8.6 8.6 0 1 1-8.3 11h2.9a5.9 5.9 0 1 0 1-5.3l2.6 2.6H3.2V4.3l2.9 2.9a8.6 8.6 0 0 1 6.3-3.8z', next: 'M3.5 3.6L13 12l-9.5 8.4zM12.4 3.6L22 12l-9.6 8.4z',
  sound: 'M2.5 8.6h4.3L12.6 3v18l-5.8-5.6H2.5zM15 7.7c2.6 1.7 2.6 6.9 0 8.6zM17.2 3.9c6 2.9 6 13.3 0 16.2v-2.6c3.4-2.6 3.4-8.4 0-11z', mute: 'M2.5 8.6h4.3L12.6 3v18l-5.8-5.6H2.5zM15.1 8.5l1.7-1.7 2.4 2.4 2.4-2.4 1.7 1.7-2.4 2.5 2.4 2.4-1.7 1.7-2.4-2.4-2.4 2.4-1.7-1.7 2.4-2.4z', lock: 'M7 10V7.6a5 5 0 0 1 10 0V10h1.8v11.4H5.2V10zm2.4 0h5.2V7.6a2.6 2.6 0 0 0-5.2 0z',
  w0: 'M12 2.4L22.4 9l-1.2 1.6H20v9.9h-6.2v-6h-3.6v6H4v-9.9H2.8L1.6 9zM6.2 12v3h2.4v-3zm9.2 0v3h2.4v-3z', w1: 'M5.2 1.8h3.4v6.100H5.200zM5.200 9.100h3.400v6H5.200zM5.200 16.300h3.400v6H5.200zM10.800 4.800h2.800v7.400h-2.800zM10.800 13.400h2.800v8.900h-2.800zM14.700 9.200c1.200-3.600 4.200-5.500 8-5.600-.6 3.700-3.400 6.200-8 5.600zM14.700 14.900c1.700-2.300 4.200-3 7.500-2.100-1.600 2.800-4.200 3.700-7.500 2.100z', w2: 'M10.800 1h2.400v2.200h2.600v2.100H8.200V3.200h2.600zM7.400 6.300h9.200c2.500 2.500 2.500 8 0 10.500H7.400c-2.500-2.500-2.500-8 0-10.500zM9.100 8.200c-1.200 2-1.200 4.700 0 6.700h1c-.8-2-.8-4.700 0-6.700zm4.800 0c.8 2 .8 4.700 0 6.700h1c1.200-2 1.200-4.700 0-6.700zM8.200 17.800h7.600v2.100h-2.700V23h-2.200v-3.100H8.200z', gear: 'M10.300 1.500h3.400l.6 2.900 1.900.8 2.500-1.600 2.400 2.400-1.600 2.500.8 1.900 2.900.6v3.400l-2.900.6-.8 1.900 1.600 2.500-2.400 2.400-2.500-1.600-1.900.8-.6 2.900h-3.400l-.6-2.900-1.900-.8-2.500 1.600L2.900 19l1.600-2.500-.8-1.900-2.900-.6v-3.400l2.900-.6.8-1.900L2.900 5.600l2.400-2.400 2.500 1.600 1.900-.8zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', crown: 'M2.500 6.500l5 4L12 3l4.500 7.500 5-4L19.600 18H4.400zM4.600 19.400h14.800v2.200H4.600z', w3: 'M10.2 1.5h3.6l.5 2.7 2 .8 2.3-1.5 2.5 2.5-1.5 2.3.8 2 2.7.5v3.6l-2.7.5-.8 2 1.5 2.3-2.5 2.5-2.3-1.5-2 .8-.5 2.7h-3.6l-.5-2.7-2-.8-2.3 1.5-2.5-2.5 1.5-2.3-.8-2-2.7-.5v-3.6l2.7-.5.8-2L2.9 6l2.5-2.5L7.700 5l2-.8zM8.600 9.300a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zm6.800 0a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM8 14.700h8v1.900H8z',
  w4: 'M10.700.800h2.600v1.700c3.900.500 6.700 2.900 6.700 6.300 0 3.300-1.600 6-3.700 7.700H7.700C5.600 14.800 4 12.100 4 8.800c0-3.400 2.800-5.800 6.700-6.300zM9.200 5.200c-1.500 2.600-1.300 6.200.3 9h1.500c-1.300-2.900-1.400-6.400-.2-9zm5.600 0h-1.600c1.200 2.600 1.100 6.100-.2 9h1.500c1.600-2.800 1.800-6.400.3-9zM8 17.900h8v1.900H8zM11 20.700h2v2.800h-2zM7.600 20.700h1.700v2H7.600zM14.700 20.700h1.700v2h-1.700z',
  ng: 'M12 1.600a10.400 10.400 0 0 1 8.700 4.700l1.900-1.500.4 7-6.700-1.800 2-1.600A7.700 7.700 0 0 0 4.600 10l-2.600-.8A10.400 10.400 0 0 1 12 1.600zM12 22.400a10.400 10.400 0 0 1-8.700-4.700l-1.900 1.500-.4-7 6.700 1.800-2 1.600A7.700 7.700 0 0 0 19.400 14l2.600.8A10.400 10.400 0 0 1 12 22.400zM12 6.600l1.600 3.400 3.700.5-2.700 2.600.7 3.700L12 15l-3.300 1.800.7-3.700-2.700-2.600 3.700-.5z',
  ng0: 'M14.600 2.200A10.300 10.300 0 1 0 21.800 15.800 8.800 8.800 0 0 1 14.600 2.200zM19 3l1.100 2.800 2.800 1.100-2.800 1.100L19 10.800 17.900 8l-2.800-1.100 2.800-1.100z', ng1: 'M4.600 1.200a3.900 3.900 0 0 1 3.700 2.300 10.800 10.800 0 0 1 7.400 0 3.900 3.900 0 1 1 5.300 5.200c.7 1.200 1 2.400 1 3.700 0 4-4.200 6.300-10 6.300S2 16.400 2 12.400c0-1.300.3-2.500 1-3.700a3.900 3.900 0 0 1 1.600-7.500zM8 9.300a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200zm8 0a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200zM12 12.700c-1.600 0-2.600.7-2.600 1.600 0 1 1.200 2.100 2.600 2.100s2.600-1.100 2.600-2.100c0-.9-1-1.600-2.600-1.600zM9 19.700h6l1.200 3.300H7.800z',
  ng2: 'M10.300 1.500h3.400l.6 2.900 1.900.8 2.500-1.600 2.400 2.400-1.600 2.500.8 1.900 2.900.6v3.400l-2.900.6-.8 1.900 1.600 2.500-2.400 2.400-2.500-1.600-1.900.8-.6 2.900h-3.400l-.6-2.900-1.900-.8-2.500 1.600L2.900 19l1.600-2.500-.8-1.900-2.900-.6v-3.400l2.900-.6.8-1.900L2.900 5.600l2.400-2.400 2.500 1.600 1.900-.8zM13.600 6L7.600 13.200h3.500l-.8 5 6.100-7.300h-3.600z', ng3: 'M2.500 6.500l5 4L12 3l4.500 7.500 5-4L19.600 18H4.400zM4.600 19.400h14.800v2.200H4.600z', ng4: 'M1.200 18.500a10.800 10.800 0 0 1 21.600 0h-2.900a7.900 7.900 0 0 0-15.800 0zM5.500 18.500a6.500 6.500 0 0 1 13 0h-2.700a3.800 3.800 0 0 0-7.600 0z',
  gift: 'M2.600 7.800h18.800v4.400H2.600zM4 13.500h6.900V22H4zM13.100 13.500H20V22h-6.900zM12 7C9.300 7.200 5.800 6.700 5.800 4.300c0-2.900 4.700-3.200 6.200.6 1.500-3.800 6.200-3.500 6.200-.6C18.200 6.700 14.700 7.200 12 7z', magic: 'M9.500 5l2 5.500 5.500 2-5.500 2-2 5.500-2-5.500-5.500-2 5.500-2zM18.300 1.500l1.100 2.900 2.900 1.100-2.900 1.100-1.100 2.900-1.100-2.900-2.900-1.100 2.900-1.100zM19 15.500l.9 2.300 2.300.9-2.300.9L19 21.900l-.9-2.300-2.300-.9 2.300-.9z',
  au: 'M12 5l6 8H6z', drag: 'M9.500 10.500V4.200a1.700 1.700 0 0 1 3.400 0v5l5.600 1.200c1 .2 1.600 1 1.500 2l-.8 6.100c-.2 1.500-1.300 2.500-2.800 2.500h-4.800c-1 0-1.900-.4-2.500-1.200L4.200 13.900c-.9-1.300.9-2.900 2.200-1.900z'
};
const svg = (n, c) => '<svg viewBox="0 0 24 24" class="' + (c || '') + '" aria-hidden="true"><path fill-rule="evenodd" d="' + PATHS[n] + '"/></svg>';
const LABEL = { pop: 'Pop', dot: 'Dot', mochi: 'Mochi', ink: 'Ink', bao: 'Bao' };
const hud = {
  hintShown: null, cleared: false,
  init() {
    const tap = (el, fn) => { el._act = fn; el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); A.unlock(); fn(e); }); el.addEventListener('contextmenu', e => e.preventDefault()); }; this.tap = tap;
    IDS.forEach((id, i) => { const b = document.createElement('button'); b.className = 'port'; b.id = 'p-' + id; b.setAttribute('aria-label', LABEL[id]); b.appendChild(G.portraits[id]); const g = document.createElement('i'); g.innerHTML = svg(id); b.appendChild(g); $('bears').appendChild(b); tap(b, () => G.switchBear(i)); });
    $('b-jump').innerHTML = svg('jump'); $('b-pause').innerHTML = svg('pause'); tap($('b-pause'), () => { G.sfx('ui'); pause(); }); tap($('b-mute'), toggleAudio); tap($('t-mute'), toggleAudio); $('b-jump').addEventListener('contextmenu', e => e.preventDefault());
    $('b-jump').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); A.unlock(); inp.jump = true; P.jumpHeld = true; jump(); try { $('b-jump').setPointerCapture(e.pointerId); } catch (q) { /* synthetic pointer */ } }); for (const n of ['pointerup', 'pointercancel']) $('b-jump').addEventListener(n, () => { inp.jump = false; }); tap($('b-skill'), ability);
    $('m-play').innerHTML = svg('play'); $('m-replay').innerHTML = svg('replay'); $('m-home').innerHTML = svg('home'); tap($('m-play'), () => { G.sfx('ui'); resume(); }); tap($('m-replay'), () => restart()); tap($('m-home'), () => toTitle());
    $('c-replay').innerHTML = svg('replay'); $('c-home').innerHTML = svg('home'); $('c-next').innerHTML = svg('next'); $('c-crown').innerHTML = svg('crown'); tap($('c-replay'), () => restart()); tap($('c-home'), () => toTitle()); tap($('c-next'), () => { const n = G.world + 1; if (FB.Worlds.available(n)) go(n); else toTitle(); });
    $('t-play').innerHTML = svg('play'); tap($('t-play'), () => go(this.sel || 0)); for (let i = 0; i < 5; i++) { const b = document.createElement('button'); b.className = 'pill w' + i; b.id = 'pill' + i; b.innerHTML = svg('w' + i, 'wi') + '<span class="lock">' + svg('lock') + '</span><span class="bar"><b></b></span><span class="pm" id="pm' + i + '"></span><span class="pa" id="pa' + i + '"></span>'; $(i < 2 ? 'pillsL' : i < 4 ? 'pillsR' : 'pillsB').appendChild(b); tap(b, () => { if (!this.open(i)) { G.sfx('deny'); b.classList.remove('shk'); void b.offsetWidth; b.classList.add('shk'); return; } this.sel = i; this.refresh(); go(i); }); }
    $('keys').innerHTML = '<span class="kc"></span><span class="kc on">' + svg('au') + '</span><span class="kc"></span>' + [270, 180, 90].map(r => '<span class="kc on" style="--r:' + r + 'deg">' + svg('au') + '</span>').join('') + '<span class="sp">' + svg('jump') + '</span>'; tap($('p-mute'), toggleAudio); Meta.init(G, { A, PATHS, tap, persist, resume, toTitle }); this.refresh(); this.bear();
  },
  /* every place can be picked straight from the title; the bar under each icon shows progress */
  open: i => FB.Worlds.available(i),
  refresh() {
    const m = G.mode, b = document.body; b.dataset.mode = m; const a = svg(A.enabled ? 'sound' : 'mute'); $('b-mute').innerHTML = a; $('t-mute').innerHTML = a; $('p-mute').innerHTML = a; $('clear').classList.remove('show'); this.cleared = false;
    for (let i = 0; i < 5; i++) { const p = $('pill' + i); if (p) { p.classList.toggle('locked', !this.open(i)); p.classList.toggle('sel', i === (this.sel || 0)); p.querySelector('b').style.width = Math.min(100, (G.save.best[i] || 0) / (i === 3 ? 3 : 12) * 100) + '%'; p.classList.toggle('won', !!((G.save.clr | 0) >> i & 1)); } } Meta.refresh(); document.body.classList.toggle('calm', !!(G.W && !G.W.boss));
  },
  buildStars() { const s = $('stars'); s.innerHTML = ''; for (let i = 0; i < G.W.starCount; i++) s.insertAdjacentHTML('beforeend', svg('star', 'st')); this.hearts(); },
  /* boss health: one gear pip per hit, grouped by phase */
  boss(build) { const e = $('boss'), b = G.W.boss; e.classList.toggle('show', !!b); document.body.classList.toggle('bossy', !!b); if (!b) return; if (build || e.children.length !== b.maxHp + 1) { e.innerHTML = '<span class="bf">' + svg('w3') + '</span>'; for (let i = 0; i < b.maxHp; i++) e.insertAdjacentHTML('beforeend', '<span class="pip' + (i && i % 3 === 0 ? ' gap' : '') + '">' + svg('gear') + '</span>'); } for (let i = 0; i < b.maxHp; i++) e.children[i + 1].classList.toggle('on', i < b.hp); e.dataset.phase = b.phase; e.classList.toggle('stun', !!b.stunned); this._b = b.hp + '|' + b.stunned; },
  star(i) { const n = $('stars').children[G.stars - 1]; void i; if (n) n.classList.add('on'); },
  hearts() { const h = $('hearts'); while (h.children.length > G.maxHearts) h.lastElementChild.remove(); while (h.children.length < G.maxHearts) h.insertAdjacentHTML('beforeend', svg('heart', 'ht')); for (let i = 0; i < h.children.length; i++) h.children[i].classList.toggle('on', i < G.hearts); },
  bear() { IDS.forEach(id => { const e = $('p-' + id); if (e) e.classList.toggle('sel', id === P.id); }); this.skill(); }, skill() { $('b-skill').innerHTML = svg(P.id); $('b-skill').dataset.bear = P.id; $('b-skill').classList.toggle('active', P.ball); },
  hint() { this.hintShown = G.hint; IDS.forEach(id => $('p-' + id).classList.toggle('hint', id === G.hint && id !== P.id)); },
  shake(id) { const e = $('p-' + id); e.classList.remove('shk'); void e.offsetWidth; e.classList.add('shk'); },
  showClear() { if (this.cleared) return; this.cleared = true; const s = $('c-stars'); s.innerHTML = ''; /* only what was really collected, big and golden; the slim track under it shows how much is left to find */ const n = G.stars, tot = G.W.starCount; let h = ''; for (let i = 0; i < Math.max(1, n); i++) h += svg('star', 'st' + (n ? ' on' : '')); s.innerHTML = '<div class="row">' + h + '</div><div class="trk">' + Array.from({ length: tot }, (_, i) => '<i class="' + (i < n ? 'on' : '') + '"></i>').join('') + '</div>'; s.style.setProperty('--n', Math.max(1, n)); [...s.firstChild.children].forEach((e, i) => { e.style.animationDelay = i * 28 + 'ms'; }); $('c-crown').style.display = G.world === 3 ? '' : 'none'; Meta.clearCard(); Meta.wake(Meta.navOn); $('c-next').style.display = FB.Worlds.available(G.world + 1) ? '' : 'none'; $('clear').classList.add('show'); },
  frame() { if (G.mode === 'playing') Meta.dial(); const bo = G.W.boss; if (bo && this._b !== bo.hp + '|' + bo.stunned) { if (this._hp > bo.hp) { const e = $('boss'); e.classList.remove('shk'); void e.offsetWidth; e.classList.add('shk'); } this._hp = bo.hp; this.boss(); } const k = P.act ? 1 : P.cool > 0 ? M.clamp(P.cool / P.coolMax, 0, 1) : 0; if (k !== this._k) { this._k = k; $('b-skill').style.setProperty('--cd', (k * 360).toFixed(0) + 'deg'); } if (this._h !== G.hint + P.id) { this._h = G.hint + P.id; this.hint(); } const f = G.fade > 0 ? 1 : 0; if (f !== this._f) { this._f = f; $('fade').classList.toggle('on', !!f); } if (!this.moved && G.mode === 'playing' && Math.hypot(inp.x, inp.z) > .3) { this.moved = true; document.body.classList.add('moved'); } if (!this.moved && G.mode === 'playing' && G.runT > 4.5) { this.moved = true; document.body.classList.add('moved'); } }
};

/* --------------------------------------------------------------------- input */
const KEY = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'g', ArrowRight: 'g', KeyQ: 'q', KeyR: 'r' };
function readKeys() { const k = inp.keys; let x = (k.g ? 1 : 0) - (k.l ? 1 : 0), z = (k.d ? 1 : 0) - (k.u ? 1 : 0); if (inp.joy) { x += inp.joy.x; z += inp.joy.z; } x += Pad.x; z += Pad.z; inp.x = x; inp.z = z; P.jumpHeld = inp.jump || !!k.space || Pad.jump || inp.testJump > G.time; }
function bindInput(cv) {
  window.addEventListener('keydown', e => { const c = e.code; if (KEY[c] || /^(Space|Digit[1-5]|Shift|KeyE|KeyP|KeyM|Escape|Enter|Tab)/.test(c)) e.preventDefault(); A.unlock(); if (e.repeat && !KEY[c]) { if (G.mode !== 'playing') e.preventDefault(); return; } if (Meta.key(c)) { e.preventDefault(); return; } if (KEY[c]) { inp.keys[KEY[c]] = true; return; } if (e.repeat) return; if (G.mode === 'title' && (c === 'Space' || c === 'Enter')) { go(hud.sel || 0); return; } if (G.mode === 'title' && /^Digit[1-5]$/.test(c)) { hud.sel = +c[5] - 1; hud.refresh(); go(hud.sel); return; } if (c === 'Space') { inp.keys.space = true; P.jumpHeld = true; jump(); } else if (c === 'KeyE' || c === 'ShiftLeft' || c === 'ShiftRight') ability(); else if (/^Digit[1-5]$/.test(c)) G.switchBear(+c[5] - 1); else if (c === 'KeyP' || c === 'Escape') G.mode === 'paused' ? resume() : pause(); else if (c === 'KeyM') toggleAudio(); });
  window.addEventListener('keyup', e => { if (KEY[e.code]) inp.keys[KEY[e.code]] = false; if (e.code === 'Space') inp.keys.space = false; }); const clear = () => { inp.keys = {}; inp.joy = null; inp.jump = false; joyEnd(); }; window.addEventListener('blur', clear);
  const ptr = {}, base = $('joy'), knob = $('knob'), joyEnd = () => { inp.joy = null; base.classList.remove('act'); base.style.left = base.style.top = ''; knob.style.transform = ''; };
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => { e.preventDefault(); A.unlock(); if (G.mode !== 'playing') return; try { cv.setPointerCapture(e.pointerId); } catch (q) { /* synthetic pointer */ } const touch = e.pointerType !== 'mouse'; if (touch) document.body.classList.add('touch'); if (!touch && e.button === 0) { ability(); return; }
    if (touch && e.clientX < innerWidth * .5 && e.clientY > innerHeight * .28) { ptr[e.pointerId] = { k: 'joy', x: e.clientX, y: e.clientY }; base.style.left = e.clientX + 'px'; base.style.top = e.clientY + 'px'; base.classList.add('act'); inp.joy = { x: 0, z: 0 }; } else ptr[e.pointerId] = { k: 'cam', x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointermove', e => { const p = ptr[e.pointerId]; if (!p) return; if (p.k === 'joy') { const R = 52; let dx = e.clientX - p.x, dy = e.clientY - p.y; const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; } knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; const q = Math.min(1, l / R), z = q < .14 ? 0 : (q - .14) / .86; inp.joy = { x: dx / (Math.min(l, R) || 1) * z, z: dy / (Math.min(l, R) || 1) * z }; } else { C.yaw -= (e.clientX - p.x) * .0062 * G.camSens; C.pitch = M.clamp(C.pitch + (e.clientY - p.y) * .0045 * G.camSens, -.1, 1.2); C.manualT = 2.2; p.x = e.clientX; p.y = e.clientY; } });
  const up = e => { const p = ptr[e.pointerId]; if (!p) return; delete ptr[e.pointerId]; if (p.k === 'joy') joyEnd(); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hostPause(); } else hostResume(); });
}
function hostPause() { if (G.mode === 'playing') { G.hostPaused = true; pause(); } A.setPaused(true); persist(); }
function hostResume() { A.setPaused(false); if (G.hostPaused) { G.hostPaused = false; resume(); } }

/* ---------------------------------------------------------- portraits + cues */
function makePortraits() {
  const e = G.eng, cv = e.canvas, sc = e.newScene(), bg = { pop: '#ffd98f', dot: '#ffb9b4', mochi: '#a9d8ee', ink: '#cdbbe6', bao: '#b9dd9c' }; sc.env = e.env({ sun: [-.4, .6, .75], sunColor: '#fff2dc', sunPower: 2.1, skyTop: '#a8cbe8', skyHorizon: '#e8f0f2', ground: '#c2b79c', groundPower: .8, fogDensity: 0, fogStart: 99, exposure: .92 }); G.portraits = {}; const q0 = e.quality; e.quality = 1; const N = 192; cv.width = cv.height = N;
  IDS.forEach((id, i) => { const b = G.bears[id], d = b.def; sc.skins = [b.skin]; for (let k = 0; k < 40; k++) b.update(1 / 60, { x: 0, y: 0, z: 0, heading: .22, state: 'idle', speed: 0 }); Object.assign(b.p, { eye: 1, es: 1, ha: 0, mo: { pop: 0, dot: .75, mochi: .7, ink: 0, bao: .7 }[id], mx: 1, bw: .2, ba: id === 'ink' ? .2 : 0, lx: -.1, ly: .1, hy: .06, hx: 0, hz: id === 'ink' ? 0 : .06 }); b.build({ x: 0, y: 0, z: 0, heading: .22 }); const hy = d.head.y + d.head.r[1] * .12, R = d.head.r[0]; e.focus = [0, 0, 0]; e.setCamera([0, hy + .1, R * 7.4], [0, hy, 0], .4, 1); e.render(sc, { viewport: [0, 0, N, N], clear: FB.rgb(bg[id]), shells: 9 }); const c = document.createElement('canvas'); c.width = c.height = N; c.getContext('2d').drawImage(cv, 0, 0, N, N); G.portraits[id] = c;
    e.atlas.cell(SPR.cue + i, x => { x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(0, -4, 55, 0, 7); x.fill(); x.save(); x.beginPath(); x.arc(0, -4, 47, 0, 7); x.clip(); x.drawImage(c, -50, -54, 100, 100); x.restore(); x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(34, 36, 27, 0, 7); x.fill(); x.fillStyle = '#e8762c'; x.beginPath(); x.arc(34, 36, 23, 0, 7); x.fill(); x.translate(34 - 16, 36 - 16); x.scale(1.34, 1.34); x.fillStyle = '#fff'; x.fill(new Path2D(PATHS[id]), 'evenodd'); }); });
  /* padlock chip for acorns that need another bear */
  e.atlas.cell(SPR.cue + 5, x => { x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(0, 0, 54, 0, 7); x.fill(); x.fillStyle = '#7a4a8c'; x.beginPath(); x.arc(0, 0, 46, 0, 7); x.fill(); x.translate(-32, -33); x.scale(2.67, 2.67); x.fillStyle = '#fff'; x.fill(new Path2D(PATHS.lock), 'evenodd'); });
  FB.Secrets.cells(e.atlas, PATHS); e.quality = q0; e.updateAtlas(); e.shCenter = null; IDS.forEach(id => { G.bears[id].skin.vis = false; });
}

/* ----------------------------------------------------------------- main loop */
/* controller events: play controls while a stage runs, highlight navigation in the menus */
const padUI = { playing: () => G.mode === 'playing', wake() { A.unlock(); Meta.wake(true); }, jump() { P.jumpHeld = true; jump(); }, skill: () => ability(), cycle(d) { const i = IDS.indexOf(P.id); for (let k = 1; k < 5; k++) if (G.switchBear((i + d * k + 10) % 5)) break; }, nav: (x, y) => Meta.nav(x, y), ok: () => Meta.ok(), back: () => Meta.back(), start() { if (Meta.open) Meta.hide(); else if (G.mode === 'playing') { G.sfx('ui'); pause(); } else if (G.mode === 'paused') resume(); else if (G.mode === 'title') go(hud.sel || 0); else Meta.ok(); } };
let last = 0, acc = 0, fN = 0, fT = 0, slow = 0, fast = 0, ups = 0;
function governor(ms) {
  /* adaptive resolution + effects so weak GPUs stay playable */
  const e = G.eng; if (G.lockQ) return; fN++; fT += ms; if (fN < 24) return; const a = fT / fN; fN = 0; fT = 0; if (a > 27) { slow++; fast = 0; if (slow >= 1) { if (e.quality > 1) e.quality--; else if (e.scale > .8) e.scale = Math.max(.8, e.scale - .1); else if (e.quality > 0 && a > 45) { e.quality--; G.lowFx = 0; } else if (e.scale > .62) e.scale = Math.max(.62, e.scale - .09); } } else { slow = 0; if (G.save.set.q && a < 13 && ++fast > 12 && ups < 2) { fast = 0; ups++; if (e.scale < 1) e.scale = Math.min(1, e.scale + .1); else if (e.quality < 2) e.quality++; } }
}
function loop(t) {
  requestAnimationFrame(loop); Pad.poll(padUI); if (!last) { last = t; return; } const ms = t - last; last = t; G.fps = M.lerp(G.fps, 1000 / Math.max(1, ms), .1); if (ms < 400 && G.mode !== 'paused') governor(ms);
  Meta.tick(Math.min(.1, ms / 1000)); if (!G.manual) { acc = Math.min(acc + ms / 1000, STEP * 7); while (acc >= STEP) { G.step(STEP); acc -= STEP; } } hud.frame(); renderFrame(); if (G.frames === 1) { PlayablesAdapter.firstFrame(); document.body.classList.add('ready'); PlayablesAdapter.ready(); }
}
async function boot() {
  const cv = $('gl'); G.eng = new FB.Engine(cv); if (!G.eng.ok) { document.body.classList.add('nogl'); return; }
  if (G.eng.soft) { G.eng.quality = 0; G.eng.maxDpr = 1; G.eng.scale = .8; G.lowFx = 0; }
  if (Math.min(screen.width, screen.height) < 820 && G.eng.quality > 1) G.eng.maxDpr = 1.75; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); pause(); }); cv.addEventListener('webglcontextrestored', () => { persist(); location.reload(); });
  const s = await PlayablesAdapter.load(); if (s) G.save = Meta.normalize(Object.assign(G.save, s)); G.hard = G.save.hard; G.ng = !!(G.save.ng && G.save.ngu); PlayablesAdapter.onLate((o, prefs) => { G.save = Meta.merge(G.save, o, prefs); if (prefs) A.setEnabled(!G.save.muted); PlayablesAdapter.save(G.save); Meta._q = null; if (G.mode === 'title') { G.hard = G.save.hard; G.ng = !!(G.save.ng && G.save.ngu); Meta.paintHard(); Meta.paintNg(); } Meta.apply(); hud.refresh(); }); if (DEF[G.save.bear]) P.id = G.save.bear; A.setEnabled(!G.save.muted); A.setHostEnabled(PlayablesAdapter.audioEnabled());
  IDS.forEach(id => { G.bears[id] = new FB.Bear(G.eng, id); }); makePortraits(); setSize(); loadWorld(0); G.fresh = true; hud.init(); bindInput(cv); PlayablesAdapter.bind(v => { A.setHostEnabled(v !== false); hud.refresh(); }, hostPause, hostResume); G.step(STEP); expose(); requestAnimationFrame(loop);
}

/* ----------------------------------------------------------------- test hook */
const r3 = v => Math.round(v * 1000) / 1000;
function expose() {
  window.__game = {
    getState: () => ({ mode: G.mode, world: G.world, bear: P.id, pos: { x: r3(P.x), y: r3(P.y), z: r3(P.z) }, vel: { x: r3(P.vx), y: r3(P.vy), z: r3(P.vz) }, grounded: P.grounded, yaw: r3(C.yaw), heading: r3(P.heading), stars: G.stars, starsTotal: G.W.starCount, hearts: G.hearts, checkpoint: G.checkpoint, boss: FB.Boss.state(G.W), abilitiesUsed: Object.assign({}, G.abilitiesUsed), switchesUsed: Object.assign({}, G.switchesUsed), audioEnabled: A.enabled, ytgameDetected: PlayablesAdapter.detected, webgl2: G.eng.ok, frames: G.frames, fps: Math.round(G.fps * 10) / 10, action: P.ball ? 'ball' : P.act, placeholder: !!G.W.placeholder, bubbles: G.bubbles.length, quality: G.eng.quality, scale: G.eng.scale, acorns: Meta.bits(G.acorns), acornMask: G.acorns, acornsTotal: G.world === 3 ? 0 : 3, acornsSaved: G.save.ac.slice(), acornsAll: Meta.acornCount(), time: r3(G.runT), medal: Meta.medalFor(G.world, G.runT), result: G.result ? Object.assign({}, G.result) : null, bestTimes: G.save.bt.slice(), medals: G.save.md.slice(), hard: G.hard, ngplus: G.ng, ngUnlocked: !!G.save.ngu, ngActive: !!G.W.ng, egg: FB.Encore.active(G), gravity: G.gravK, headScale: r3(G.bears[P.id].headK), goldenTrophy: !!G.save.gt, secrets: FB.Secrets.KIND.map((k, i) => (k ? !!(G.save.sec >> i & 1) : null)), secretsFound: Meta.bits(G.save.sec & FB.Secrets.ALL), secretsTotal: 4, secretAchievement: Meta.has(8), allSecretsAchievement: Meta.has(9), secret: (e => (e ? { kind: e.kind, x: r3(e.x), y: r3(e.y), z: r3(e.z), triggered: e.done, showing: e.on, time: r3(e.st) } : null))(FB.Secrets.entity(G)), emote: FB.Secrets.showing, ngBadge: $('ngb').style.display === 'none' ? null : $('ngb').dataset.rule, hazardRate: G.haz, maxHearts: G.maxHearts, damage: G.dmg, achievements: Meta.ACH.filter((n, i) => Meta.has(i)), settings: Object.assign({}, G.save.set), modal: Meta.open, gamepad: Pad.connected, draws: G.eng.stats.draws, tris: G.eng.stats.tris }),
    start: i => start(i === undefined ? 0 : i), loadWorld: i => start(i), switchBear: n => G.switchBear(typeof n === 'string' && /^\d$/.test(n) ? +n : n),
    /* camera space: +x right, -z away from the camera (forward) */
    setMove(x, z) { inp.test = x === null || x === undefined ? null : [+x || 0, +z || 0]; if (!inp.test) { inp.x = inp.z = 0; } },
    jump() { P.jumpHeld = true; inp.testJump = G.time + .5; jump(); }, ability: () => ability(),
    teleport(x, y, z) { P.x = x; P.y = y; P.z = z; P.vx = P.vy = P.vz = 0; P.grounded = false; P.stand = null; P.dead = 0; G.fade = 0; endAct(); snapCam(); },
    getInteractables: () => { const T = { star: 1, switch: 1, boulder: 1, barrier: 1, crate: 1, arch: 1, checkpoint: 1, goal: 1, gate: 1, bounce: 1, enemy: 1, platform: 1, steam: 1, lift: 1, belt: 1, press: 1, roller: 1, acorn: 1, cage: 1, hazard: 1, harmony: 1, trophy: 1, secret: 1 }, a = G.W.ents.filter(e => T[e.type]).map(e => ({ type: e.type, x: r3(e.x), y: r3(e.y), z: r3(e.z), done: !!e.done, need: e.need })); if (G.W.boss && G.W.boss.interactables) a.push(...G.W.boss.interactables()); return a; },
    /* sets off this stage's hidden shrine directly; false when the stage has none or it is already running */
    triggerSecret: () => { const e = FB.Secrets.entity(G); return !!(e && e.fire(G)); },
    openSettings: () => Meta.show('settings'), openAchievements: () => Meta.show('trophies'), closeModal: () => Meta.hide(), setHard(v) { Meta.setHard(v); return G.hard; }, setNgPlus(v) { Meta.setNg(v); return G.ng; }, setNg(v) { Meta.setNg(v); return G.ng; }, setSetting: (k, v) => { Meta.setSetting(k, v); return Object.assign({}, G.save.set); }, toggleFullscreen: () => Meta.fullscreen(), getSave: () => JSON.parse(JSON.stringify(G.save)),
    damageBoss: n => { const b = G.W.boss; if (b && b.damage) b.damage(n === undefined ? 1 : n, G); return FB.Boss.state(G.W); }, pause, resume, restart, toggleAudio, toTitle, setCamera(yaw, pitch) { C.yaw = yaw; if (pitch !== undefined) C.pitch = pitch; C.manualT = 3; updateCamera(0); C.cur = C.dist; updateCamera(1); },
    stepForTest(s) { Pad.poll(padUI); const n = Math.max(1, Math.round(s / STEP)); for (let i = 0; i < n; i++) G.step(STEP); hud.frame(); }, setManual(v) { G.manual = !!v; acc = 0; }, setQuality(q, s) { G.lockQ = q !== null; if (q !== null) { G.eng.quality = q; if (s) G.eng.scale = s; } }
  };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
