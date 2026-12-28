/* game.js - boot, main loop, scene switching, achievements / secrets, YouTube Playables hooks. */
(function (g) {
  'use strict';
  const BB = g.BB, D = BB.D, U = BB.UI, FX = BB.FX;
  /* ---- platform hooks: every call is guarded so a missing SDK is fine ---- */
  const SDK = (BB.SDK = { calls: [], call(path, arg) { SDK.calls.push(arg === undefined ? path : path + ':' + JSON.stringify(arg)); try { const y = g.ytgame; if (!y) return; const [a, b] = path.split('.'); if (y[a] && typeof y[a][b] === 'function') { const r = arg === undefined ? y[a][b]() : y[a][b](arg); if (r && r.catch) r.catch(() => {}); } } catch (e) { /* never let the host break the game */ } } });
  const Ach = (BB.Ach = { q: [], cur: null, give(id) { const s = BB.Save.data; if (s.ach[id]) return false; const a = BB.ACH.find((x) => x.id === id); if (!a) return false; s.ach[id] = 1; BB.Save.store(); Ach.q.push(a); return true; } });
  const G = (BB.Game = {
    scale: 1, wipe: 0, frames: 0, perf: { ms: 0, fps: 0, max: 0 }, stack: [],
    go(s) { if (G.pending) return; G.pending = s; G.wipe = 0.0001; BB.Audio.play('slide'); },
    swap() { const s = G.pending; G.pending = null; G.stack = []; BB.scene = G.base = s; U.cur = null; U.drag = null; U.begin(); U.prev = []; FX.clear(); },
    modal(m) { G.stack.push(m); BB.scene = m; U.cur = null; }, closeModal() { G.stack.pop(); BB.scene = G.stack[G.stack.length - 1] || G.base; U.cur = null; },
    pause() { if (G.base.name !== 'play' || G.stack.length || G.base.k.over) return; G.base.paused = true; BB.Audio.play('tap'); G.modal(new BB.PauseMenu(G.base)); }, resume() { G.closeModal(); G.base.paused = false; },
    secret(id) { const s = BB.Save.data; s.secrets[id] = (s.secrets[id] || 0) + 1; BB.Save.store(); Ach.give(id); },
    /** Shift finished: save, unlock, report the score, show results. */
    finish(p) {
      const o = p.k.over, n = p.n, s = BB.Save, d = s.data, info = { best: false }; const had = { enc: s.encore(), end: s.endlessOpen(), bonus: s.unlocked(13) };
      if (n === 'endless') { info.best = o.score > d.endless; d.endless = Math.max(d.endless, o.score); d.coins += o.coins; d.earned += o.coins; if (o.score >= 6000) Ach.give('endless'); s.store(); }
      else if (o.win) { Object.assign(info, s.finish(n, p.enc, o.stars, o.score, o.coins)); for (let w = 0; w < 4; w++) if ([1, 2, 3].every((i) => s.cleared(w * 3 + i))) Ach.give('world' + (w + 1)); if (n === 13) Ach.give('critic'); if (p.enc) Ach.give('encore'); if (o.stars === 3 && !o.stats.burnt) Ach.give('noburn'); if (s.stars() >= 36) Ach.give('stars36'); if (!had.enc && s.encore()) info.unlock = { icon: 'encore', text: 'ENCORE!', col: '#ffa02e' }; if (!had.bonus && s.unlocked(13)) info.unlock = { icon: 'w4', text: 'BONUS + ENCORE', col: '#7a5fd0' }; else if (!had.end && s.endlessOpen()) info.unlock = { icon: 'inf', text: 'ENDLESS!', col: '#a07be8' }; }
      else { d.coins += Math.round(o.coins * 0.5); o.coins = Math.round(o.coins * 0.5); s.store(); }
      SDK.call('engagement.sendScore', { value: Math.max(0, Math.round(o.score)) }); G.last = { n, enc: p.enc, over: o, info }; G.go(new BB.Results(p, info));
    },
    fullscreen() { try { const d = g.document; if (d.fullscreenElement) d.exitFullscreen(); else { const r = d.documentElement.requestFullscreen(); if (r && r.catch) r.catch(() => {}); } } catch (e) { /* not allowed here */ } },
    resize() { const w = Math.max(200, g.innerWidth), h = Math.max(200, g.innerHeight), dpr = Math.min(2, g.devicePixelRatio || 1), v = BB.viewBox(w, h); v.dpr = dpr; v.px = Math.min(v.s * dpr, 2600 / Math.max(v.W, v.H)); const c = BB.canvas; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px'; BB.v = v; BB.pxr = Math.min(3, v.s * dpr); BB.clearSprites(); BB.clearLayers(); U.prev = U.regs = []; },
    step(dt) { BB.Input.poll(dt); U.update(dt); if (G.wipe > 0) { if (G.pending) { G.wipe = Math.min(1, G.wipe + dt * 4.4); if (G.wipe >= 1) G.swap(); } else G.wipe = Math.max(0, G.wipe - dt * 4); } if (G.stack.length) G.stack[G.stack.length - 1].update(dt); else G.base.update(dt); if (!G.base.paused) FX.update(dt); if (!Ach.cur && Ach.q.length) { Ach.cur = Ach.q.shift(); Ach.t = 0; BB.Audio.play('ach'); } if (Ach.cur && (Ach.t += dt) > 3) Ach.cur = null; },
    render() {
      const c = BB.ctx, v = BB.v; c.setTransform(1, 0, 0, 1, 0, 0); if (v.ox > 1 || v.oy > 1) { c.fillStyle = '#3a1c14'; c.fillRect(0, 0, BB.canvas.width, BB.canvas.height); } c.setTransform(v.s * v.dpr, 0, 0, v.s * v.dpr, v.ox * v.dpr, v.oy * v.dpr); c.save(); c.beginPath(); c.rect(0, 0, v.W, v.H); c.clip(); const sh = FX.shake; if (sh > 0) c.translate(BB.rand(-sh, sh), BB.rand(-sh, sh));
      U.begin(); G.base.draw(c); if (G.base.name !== 'play') FX.draw(c); if (FX.flash > 0) { c.globalAlpha = FX.flash * 0.6; c.fillStyle = FX.flashCol; c.fillRect(-20, -20, v.W + 40, v.H + 40); c.globalAlpha = 1; } G.stack.forEach((m) => { U.block(); m.draw(c); }); U.drawCursor(c, (G.t = (G.t || 0) + 0.016));
      if (Ach.cur) G.toast(c);
      if (G.wipe > 0) { const r = Math.hypot(v.W, v.H) * 0.55 * (1 - G.wipe); c.beginPath(); c.rect(-20, -20, v.W + 40, v.H + 40); c.ellipse(v.W / 2, v.H / 2, r, r, 0, 0, BB.TAU, true); c.fillStyle = '#c8493c'; c.fill(); if (r > 2) { D.ell(c, v.W / 2, v.H / 2, r); D.fs(c, null, '#ffe0a8', 10); } if (G.wipe > 0.6) BB.icon(c, 'bento', v.W / 2, v.H / 2, 150 * (G.wipe - 0.6) * 2.5); } c.restore();
    },
    /** Where the achievement toast sits. In a shift it has a lane of its own, away from HUD, order bubbles and buttons. */
    toastBox() { const v = BB.v, b = G.base; if (b.name === 'play') return Object.assign({ lane: true }, b.layout().toast); const w = 330, h = 74; return { x: b.name !== 'map' && !v.P ? 14 : v.W / 2 - w / 2, y: b.name === 'map' ? (v.P ? 166 : 142) : 10, w, h }; },
    toast(c) {
      const a = Ach.cur, t = Ach.t, B = G.toastBox(), q = t < 0.35 ? BB.ease.back(t / 0.35) : t > 2.7 ? (3 - t) / 0.3 : 1, v = BB.v, wood = () => { D.rr(c, B.x, B.y + 4, B.w, B.h, 18); D.fs(c, 'rgba(50,20,10,.4)'); D.rr(c, B.x, B.y, B.w, B.h, 18); D.fs(c, D.lg(c, 0, B.y, 0, B.y + B.h, '#fff3c0', '#ffd062'), '#8a5408', 4); }; c.save();
      const lines = (max, size, x, y, al) => { const ws = a.name.split(' '); let cut = 1, bd = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.max(D.width(c, ws.slice(0, i).join(' '), size), D.width(c, ws.slice(i).join(' '), size)); if (d < bd) { bd = d; cut = i; } } const L = ws.length > 1 ? [ws.slice(0, cut).join(' '), ws.slice(cut).join(' ')] : ws; L.forEach((s, i) => D.text(c, s, x, y + (i - (L.length - 1) / 2) * size * 1.02, size, '#7a3a0c', { a: al, max })); };
      if (!B.lane) { c.translate(0, (q - 1) * (B.y + B.h + 20)); wood(); BB.icon(c, a.icon, B.x + 46, B.y + 37, 56); BB.icon(c, 'trophy', B.x + B.w - 34, B.y + 37, 38); D.text(c, a.name, B.x + 84, B.y + 37, 23, '#7a3a0c', { a: 'left', max: B.w - 146 }); }
      else if (!v.P) { c.translate((1 - q) * (B.w + 20), 0); wood(); BB.icon(c, a.icon, B.x + B.w / 2 - 12, B.y + 31, 48); BB.icon(c, 'trophy', B.x + B.w - 23, B.y + 21, 25); lines(B.w - 12, 17, B.x + B.w / 2, B.y + 73, 'center'); }
      else { c.translate(0, (1 - q) * (B.h + 24)); wood(); const z = Math.min(54, B.h - 16); BB.icon(c, a.icon, B.x + 8 + z / 2, B.y + B.h / 2, z); lines(B.w - z - 22, 21, B.x + z + 14, B.y + B.h / 2, 'left'); BB.icon(c, 'trophy', B.x + B.w - 16, B.y + 6, 28); }
      c.restore();
    },
    boot() {
      const c = (BB.canvas = document.getElementById('game')); BB.ctx = c.getContext('2d', { alpha: false }); BB.Save.load(); G.resize(); BB.scene = G.base = new BB.Title(); BB.Input.attach(c); g.addEventListener('resize', G.resize); g.addEventListener('orientationchange', G.resize);
      document.addEventListener('visibilitychange', () => { BB.Audio.pause(document.hidden); if (document.hidden && !BB.noAutoPause) G.pause(); });
      try { const y = g.ytgame; if (y && y.system) { if (y.system.onPause) y.system.onPause(() => { G.pause(); BB.Audio.pause(true); }); if (y.system.onResume) y.system.onResume(() => BB.Audio.pause(false)); } } catch (e) { /* optional */ }
      let last = performance.now(), acc = 0; const P = G.perf; const loop = (now) => { if (!G.halt) { const raw = Math.min(0.1, (now - last) / 1000); last = now; const t0 = performance.now(); acc += raw * G.scale; let n = 0; while (acc >= 1 / 60 && n < 240) { G.step(1 / 60); acc -= 1 / 60; n++; } if (acc > 0.5) acc = 0; G.render(); BB.Music.tick(); const ms = performance.now() - t0; P.ms = P.ms * 0.95 + ms * 0.05; P.max = Math.max(P.max * 0.995, ms); P.fps = P.fps * 0.95 + (raw ? 1 / raw : 60) * 0.05; if (++G.frames === 1) SDK.call('game.firstFrameReady'); if (G.frames === 3) SDK.call('game.gameReady'); } g.requestAnimationFrame(loop); }; g.requestAnimationFrame(loop);
    },
  });
  /* font lives in js/font.js as base64, decoded locally */
  const start = () => { let f = null; try { const b = atob(g.BB_FONT || ''), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); if (u.length) { f = new FontFace('Fredoka', u.buffer, { weight: '650' }); document.fonts.add(f); } } catch (e) { f = null; } const go = () => G.boot(); if (f) Promise.race([f.load(), new Promise((r) => setTimeout(r, 800))]).then(go, go); else go(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window);
