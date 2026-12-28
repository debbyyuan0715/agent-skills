/* particles.js - pooled particles, floating texts and confetti. */
(function (g) {
  'use strict';
  const BB = g.BB, D = BB.D, N = 420;
  const pool = Array.from({ length: N }, () => ({ on: false })), txt = Array.from({ length: 26 }, () => ({ on: false })); let hd = 0, th = 0;
  const FX = (BB.FX = { shake: 0, flash: 0, flashCol: '#fff', live: 0, N });
  /** Emit one particle: type spark|puff|smoke|dot|conf|note|heart|coin|bubble|leaf|ring */
  FX.add = (ty, x, y, o) => { const p = pool[(hd = (hd + 1) % N)]; p.on = true; p.ty = ty; p.x = x; p.y = y; p.vx = p.vy = 0; p.g = 0; p.life = p.max = 0.7; p.s = 6; p.col = '#fff'; p.r = Math.random() * 6.28; p.vr = 0; p.d = 1; Object.assign(p, o); p.max = p.life; return p; };
  FX.burst = (ty, x, y, n, sp, o) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (0.35 + Math.random() * 0.65); FX.add(ty, x, y, Object.assign({ vx: Math.cos(a) * v, vy: Math.sin(a) * v, vr: BB.rand(-5, 5), life: BB.rand(0.45, 0.95) }, typeof o === 'function' ? o(i) : o)); } };
  const CC = ['#ff6b6b', '#ffd84d', '#6bd06b', '#5ec1f0', '#b98af0', '#ff9cc4', '#fff'];
  FX.confetti = (W, n, y) => { for (let i = 0; i < n; i++) FX.add('conf', Math.random() * W, (y == null ? -20 : y) - Math.random() * 120, { vx: BB.rand(-40, 40), vy: BB.rand(60, 190), g: 60, vr: BB.rand(-9, 9), life: BB.rand(2.2, 3.8), s: BB.rand(5, 9), col: CC[i % CC.length] }); };
  FX.text = (s, x, y, o) => { const p = txt[(th = (th + 1) % txt.length)]; Object.assign(p, { on: true, s: String(s), x, y, t: 0, life: 1.1, size: 26, col: '#fff', o: '#7a3a14', icon: null, vy: -46 }, o); };
  FX.punch = (v) => { if (BB.Save.data.set.shake) FX.shake = Math.max(FX.shake, v); };
  FX.clear = () => { for (const p of pool) p.on = false; for (const p of txt) p.on = false; FX.shake = FX.flash = 0; };
  FX.update = (dt) => { FX.live = 0; for (const p of pool) { if (!p.on) continue; if ((p.life -= dt) <= 0) { p.on = false; continue; } FX.live++; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; if (p.d !== 1) { const k = Math.pow(p.d, dt * 60); p.vx *= k; p.vy *= k; } } for (const p of txt) if (p.on && (p.t += dt) > p.life) p.on = false; FX.shake = Math.max(0, FX.shake - dt * 22); FX.flash = Math.max(0, FX.flash - dt * 2.4); };
  const glow = (col) => BB.sprite('glow' + col, 40, (c) => { c.fillStyle = D.rg(c, 0, 0, 2, 50, BB.rgba(col, 0.95), BB.rgba(col, 0)); c.fillRect(-50, -50, 100, 100); });
  FX.glow = (c, col, x, y, r, a) => { c.save(); c.globalAlpha *= a == null ? 1 : a; c.drawImage(glow(col), x - r, y - r, r * 2, r * 2); c.restore(); };
  FX.draw = (c) => {
    for (const p of pool) { if (!p.on) continue; const k = p.life / p.max; c.save(); c.translate(p.x, p.y);
      switch (p.ty) {
        case 'spark': D.sparkle(c, 0, 0, p.s * Math.sin(Math.min(1, k * 1.4) * 1.57), p.col, p.r); break;
        case 'puff': case 'smoke': c.globalAlpha = k * (p.ty === 'smoke' ? 0.6 : 0.7); D.ell(c, 0, 0, p.s * (1.7 - k)); c.fillStyle = p.col; c.fill(); break;
        case 'dot': c.globalAlpha = Math.min(1, k * 2); D.ell(c, 0, 0, p.s * (0.4 + k * 0.6)); c.fillStyle = p.col; c.fill(); break;
        case 'conf': c.globalAlpha = Math.min(1, k * 3); c.rotate(p.r); c.scale(1, Math.cos(p.r * 1.7)); c.fillStyle = p.col; c.fillRect(-p.s / 2, -p.s * 0.32, p.s, p.s * 0.64); break;
        case 'heart': c.globalAlpha = Math.min(1, k * 2); D.heart(c, 0, 0, p.s); D.fs(c, '#ff6f8e', '#a81f45', 1.4); break;
        case 'note': c.globalAlpha = Math.min(1, k * 2); c.rotate(Math.sin(p.r) * 0.3); D.ell(c, 0, 0, p.s * 0.6, p.s * 0.45, -0.3); c.fillStyle = p.col; c.fill(); D.line(c, [p.s * 0.5, -1, p.s * 0.5, -p.s * 1.9, p.s * 1.2, -p.s * 1.5], p.col, 2.4); break;
        case 'coin': BB.icon(c, 'coin', 0, 0, p.s * 2); break;
        case 'food': c.rotate(p.r * 0.3); c.globalAlpha = Math.min(1, k * 2); BB.icon(c, p.item, 0, 0, p.s * 2); break;
        case 'bubble': c.globalAlpha = Math.min(1, k * 2.4); D.ell(c, 0, 0, p.s); D.fs(c, 'rgba(255,200,230,.3)', 'rgba(255,120,185,.9)', 1.4); D.ell(c, -p.s * 0.35, -p.s * 0.4, p.s * 0.25, p.s * 0.16, -0.6); D.fs(c, '#fff'); break;
        case 'ring': c.globalAlpha = k; D.ell(c, 0, 0, p.s * (2.4 - 1.4 * k)); D.fs(c, null, p.col, 5 * k + 1); break;
      } c.restore(); }
    for (const p of txt) { if (!p.on) continue; const k = p.t / p.life, s = k < 0.15 ? BB.ease.back(k / 0.15) : 1; c.save(); c.translate(p.x, p.y + p.vy * BB.ease.out(k)); c.scale(s, s); c.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; if (p.icon) { const w = p.s ? D.width(c, p.s, p.size) : 0, q = p.size * 1.15; BB.icon(c, p.icon, -w / 2 - (w ? 2 : 0), 0, q); if (p.s) D.text(c, p.s, q / 2 + 1, 0, p.size, p.col, { o: p.o }); } else D.text(c, p.s, 0, 0, p.size, p.col, { o: p.o }); c.restore(); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
