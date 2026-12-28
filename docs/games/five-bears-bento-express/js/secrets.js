/* secrets.js - art for the kitchen easter eggs (lucky cat, moon dumpling, bear wave) and the festival signage. Drawing only. */
(function (g) {
  'use strict';
  const BB = g.BB, D = BB.D, { mix, TAU } = BB, I = BB.ICON;

  /* ---------- lucky cat ---------- */
  /** Maneki-neko in a 100 unit box centred on 0,0. o: {wave: 0..1 paw swing, awake: 0..1, t} */
  BB.drawNeko = (c, o) => {
    const ln = '#7a4a34', w = o.awake || 0, paw = -30 - Math.sin((o.wave || 0) * TAU) * 9 * w; c.save(); c.lineJoin = c.lineCap = 'round';
    c.beginPath(); c.moveTo(-26, 44); c.bezierCurveTo(-36, 10, -22, -2, 0, -2); c.bezierCurveTo(22, -2, 36, 10, 26, 44); c.closePath(); D.fs(c, D.lg(c, 0, 0, 0, 44, '#ffffff', '#f4e4d8'), ln, 4.4);
    // raised paw
    D.line(c, [22, 12, 34, -8, 32, paw], ln, 17); D.line(c, [22, 12, 34, -8, 32, paw], '#fffaf4', 11); D.ell(c, 32, paw - 2, 7.4); D.fs(c, '#fffaf4'); D.ell(c, 32, paw - 1, 3.4, 2.8); D.fs(c, '#ff9cb0');
    for (const s of [-1, 1]) { D.poly(c, [s * 28, -22, s * 25, -48, s * 7, -38]); D.fs(c, s > 0 ? '#f6a94c' : '#fffaf4', ln, 4.4); D.poly(c, [s * 24, -28, s * 22, -40, s * 13, -35]); D.fs(c, '#ff9cb0'); }
    D.ell(c, 0, -17, 31, 25); D.fs(c, '#fffaf4', ln, 4.4); c.save(); D.ell(c, 0, -17, 29, 23); c.clip(); D.ell(c, 21, -36, 17, 14); D.fs(c, '#f6a94c'); c.restore();
    for (const s of [-1, 1]) { D.ell(c, s * 20, -9, 6, 4); D.fs(c, 'rgba(255,120,140,.6)'); if (w > 0.5) { D.ell(c, s * 12, -18, 5.4, 6.4); D.fs(c, '#3a1d18'); D.ell(c, s * 12 - 1.8, -20.6, 2.2); D.fs(c, '#fff'); D.ell(c, s * 12 + 1.8, -15.6, 1.1); D.fs(c, '#fff'); } else { c.beginPath(); c.arc(s * 12, -20, 6, 0.3, Math.PI - 0.3); c.strokeStyle = '#3a1d18'; c.lineWidth = 3.6; c.stroke(); } }
    D.poly(c, [-3, -12, 3, -12, 0, -8.6]); D.fs(c, '#ff7f98'); D.q(c, -7, -7, -3, -2.6, 0, -7, '#7a4a34', 2.6); D.q(c, 0, -7, 3, -2.6, 7, -7, '#7a4a34', 2.6);
    D.q(c, -23, 5, 0, 15, 23, 5, '#8c1f22', 10); D.q(c, -23, 5, 0, 15, 23, 5, '#ec4646', 6.4); D.ell(c, 0, 13, 6.4); D.fs(c, '#ffd45a', '#8a5a08', 2.6);
    D.ell(c, -6, 31, 12, 14); D.fs(c, D.lg(c, 0, 17, 0, 45, '#fff0a0', '#ffb92e'), '#8a5a08', 3.4); D.line(c, [-6, 24, -6, 38], '#a8670c', 3.4); D.ell(c, -20, 26, 7.4, 6.4); D.fs(c, '#fffaf4', ln, 3.4); c.restore();
  };

  /* ---------- moon dumpling ---------- */
  /** Shy steamed moon dumpling; (x, y) = bottom centre, s = height. o: {t, happy, shy} */
  BB.drawDumpling = (c, x, y, s, o) => {
    const k = s / 100, t = o.t, b = Math.sin(t * (o.happy ? 12 : 3)) * (o.happy ? 0.07 : 0.025), ln = '#a8742c'; c.save(); c.translate(x, y); c.scale(k * (1 + b), k * (1 - b)); c.lineJoin = c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -84); c.bezierCurveTo(16, -78, 46, -58, 46, -26); c.bezierCurveTo(46, 0, 24, 3, 0, 3); c.bezierCurveTo(-24, 3, -46, 0, -46, -26); c.bezierCurveTo(-46, -58, -16, -78, 0, -84); c.closePath(); D.fs(c, D.rg(c, -12, -52, 6, 66, '#fffef4', '#fff1c0', '#f6cf7c'), ln, 4.4);
    for (const q of [-1, 0, 1]) D.q(c, q * 4, -80, q * 15, -72, q * 19, -58, 'rgba(190,130,50,.5)', 3); D.ell(c, 0, -84, 7.4, 6); D.fs(c, '#fff1c0', ln, 3.4);
    // crescent hair-pin
    c.save(); c.translate(23, -68); c.rotate(0.35 + Math.sin(t * 3) * 0.1); c.beginPath(); c.arc(0, 0, 13, 0.7, 5.5); c.quadraticCurveTo(-5, 0, 13 * Math.cos(0.7), 13 * Math.sin(0.7)); c.closePath(); D.fs(c, '#ffd84d', '#9c6a08', 3); c.restore();
    const lx = o.happy ? 0 : Math.sin(t * 1.7) * 2.4; for (const e of [-1, 1]) { D.ell(c, e * 27 + lx, -22, 8, 5.4); D.fs(c, 'rgba(255,120,140,.62)'); if (o.happy) { c.beginPath(); c.arc(e * 15, -29, 7.4, Math.PI * 1.12, Math.PI * 1.88); c.strokeStyle = '#4a2418'; c.lineWidth = 4.4; c.stroke(); } else { const op = (t * 0.4) % 1 > 0.95 ? 0.12 : 1; D.ell(c, e * 15 + lx, -31, 7, 8.4 * op); D.fs(c, '#3a1d18'); if (op === 1) { D.ell(c, e * 15 + lx - 2.4, -34.6, 3); D.fs(c, '#fff'); D.ell(c, e * 15 + lx + 2.4, -27.6, 1.5); D.fs(c, '#fff'); } } }
    if (o.happy) { c.beginPath(); c.moveTo(-7, -21); c.quadraticCurveTo(0, -18, 7, -21); c.quadraticCurveTo(5, -9, 0, -9); c.quadraticCurveTo(-5, -9, -7, -21); D.fs(c, '#a8323c', '#4a2418', 2.4); } else { D.q(c, lx - 6, -21, lx - 3, -16, lx, -21, '#4a2418', 3); D.q(c, lx, -21, lx + 3, -16, lx + 6, -21, '#4a2418', 3); }
    for (const e of [-1, 1]) { D.ell(c, e * (o.happy ? 42 : 24), o.happy ? -48 : -3, 7.4, 6.4); D.fs(c, '#fff6d8', ln, 3.4); } c.restore();
  };

  /* ---------- icons ---------- */
  I.neko = (c) => BB.drawNeko(c, { wave: 0, awake: 1 });
  I.nekoZ = (c) => BB.drawNeko(c, { wave: 0, awake: 0 });
  I.moonbun = (c) => { D.ell(c, 0, 0, 45); D.fs(c, D.rg(c, -10, -12, 4, 60, '#6a5ac0', '#2a2160'), '#1c1242', 5); BB.drawDumpling(c, 0, 34, 70, { t: 0.4, happy: true }); };
  I.wave = (c) => { for (const [b, x, y] of [['ink', -27, 14], ['bao', 27, 14], ['pop', 0, -2]]) { const col = b === 'pop' ? '#f3b645' : '#3b3744'; for (const s of [-1, 1]) { D.line(c, [x + s * 13, y + 2, x + s * 19, y - 24], '#5a2a10', 12); D.line(c, [x + s * 13, y + 2, x + s * 19, y - 24], col, 7.4); } BB.drawFace(c, b, x, y + 4, b === 'pop' ? 24 : 20, 'joy'); } };
  I.crown = (c) => { c.lineJoin = 'round'; D.poly(c, [-34, 30, -42, -20, -18, 2, 0, -36, 18, 2, 42, -20, 34, 30]); D.fs(c, D.lg(c, 0, -36, 0, 30, '#fff3a8', '#ffb41f'), '#7a4a06', 6); D.rr(c, -34, 20, 68, 13, 5); D.fs(c, '#ffe07a', '#7a4a06', 5); for (const [x, y, r] of [[-42, -23, 6], [0, -39, 7], [42, -23, 6]]) { D.ell(c, x, y, r); D.fs(c, '#ff5f7c', '#7a1430', 3.6); } D.ell(c, 0, 8, 6.4, 8); D.fs(c, '#5ec1f0', '#1f5a8c', 3); };

  /* ---------- Moonlit Festival ---------- */
  /** Behind the guests: slow fireworks and bunting. rush = VIP rush running. */
  BB.drawFestival = (c, L, t, rush) => {
    const top = L.sign.y, bot = L.counterY; for (let i = 0; i < 4; i++) { const sp = rush ? 0.62 : 0.34, q = t * sp + i * 0.27, n = Math.floor(q), f = q - n, x = L.W * (0.08 + 0.84 * ((n * 0.618 + i * 0.31) % 1)), y = top + (bot - top) * (0.24 + 0.3 * ((n * 0.37 + i * 0.53) % 1)), col = ['#ff8fb4', '#ffe36a', '#8fe0ff', '#c9a4ff'][(n + i) % 4]; if (f > 0.8) continue; const e = BB.ease.out(f / 0.8), r = e * (L.P ? 40 : 58); c.save(); c.globalAlpha = (1 - f / 0.8) * 0.85; c.translate(x, y); for (let j = 0; j < 12; j++) { c.rotate(TAU / 12); D.line(c, [r * 0.55, 0, r, 0], col, 2.6); D.ell(c, r + 4, 0, 2); D.fs(c, '#fff'); } c.restore(); }
  };
  /** Hanging festival sign between the HUD and the order bubbles. o: {text, hot, pips: [icon, state 0..2][]} */
  BB.drawSign = (c, L, t, o) => {
    const S = L.sign, W = L.P ? L.W : L.W - 118, x0 = S.x - S.w / 2, n = L.P ? 0 : Math.max(0, Math.floor((x0 - 14) / 44)), py = S.y - S.h / 2;
    for (const s of [-1, 1]) { D.line(c, [S.x + s * S.w * 0.36, py - 24, S.x + s * S.w * 0.36, py], '#ffcf5a', 4); if (n) D.q(c, S.x + s * S.w / 2, S.y - 8, S.x + s * (S.w / 2 + n * 22), S.y + 10, s < 0 ? 0 : W, S.y - 12, '#ffcf5a', 2.4); for (let i = 0; i < n; i++) { const x = S.x + s * (S.w / 2 + 26 + i * 44), im = BB.sprite('fest' + (i % 2) + (o.hot ? 'h' : ''), 34, (z) => BB.lantern(z, 0, -4, 34, o.hot ? '#ff4a3a' : i % 2 ? '#ff7fa8' : '#ffb03c')); c.save(); c.translate(x, S.y - 6); c.rotate(Math.sin(t * (o.hot ? 7 : 1.6) + i) * 0.12); glow(c); c.drawImage(im, -19, -10, 38, 38); c.restore(); } }
    D.rr(c, x0, py + 4, S.w, S.h, 13); D.fs(c, 'rgba(10,5,30,.5)'); D.rr(c, x0, py, S.w, S.h, 13); D.fs(c, o.hot ? D.lg(c, 0, py, 0, py + S.h, '#ff6a4d', '#c22a4a') : D.lg(c, 0, py, 0, py + S.h, '#8d6cf0', '#4a2a96'), '#ffd45a', 3.6);
    const pw = o.pips.length * 27 + 10, tw = S.w - pw - 44; BB.icon(c, o.icon, x0 + 22, S.y, S.h * 0.86); D.text(c, o.text, x0 + 42 + tw / 2, S.y, L.P ? 21 : 23, o.hot ? '#fff' : '#ffe9a0', { o: o.hot ? '#7a1430' : '#2a1560', w: 5, max: tw - 8 });
    D.rr(c, x0 + S.w - pw - 3, py + 4, pw, S.h - 8, 10); D.fs(c, 'rgba(20,8,50,.45)'); o.pips.forEach(([ic, st], i) => { const x = x0 + S.w - pw + 16 + i * 27, z = st === 1 ? 1.12 + Math.sin(t * 8) * 0.1 : 0.92; BB.icon(c, ic, x, S.y, 23 * z, st ? 1 : 0.4); if (st === 2) BB.icon(c, 'check', x + 7, S.y + 7, 14); });
  };
  const glow = (c) => { c.fillStyle = D.rg(c, 0, 8, 2, 28, 'rgba(255,200,110,.5)', 'rgba(255,180,80,0)'); c.fillRect(-28, -20, 56, 56); };
})(typeof window !== 'undefined' ? window : globalThis);
