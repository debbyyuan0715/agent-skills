/* shrine-art.js - drawings for the hidden Bamboo Shrine and its golden acorn spirit (world sprites and icons). */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, sin = Math.sin, TAU = FB.TAU;
  /** Golden acorn spirit, about 100 units tall, centred. o: {blink, happy, t} */
  function spirit(c, o) {
    o = o || {}; const L = '#7a4208';
    for (const s of [-1, 1]) { c.save(); c.translate(s * 27, 8); c.rotate(s * (0.5 + sin((o.t || 0) * 16) * 0.22)); D.leaf(c, s * 13, 0, 15, s > 0 ? -0.3 : Math.PI + 0.3, '#c8f08a', '#4f8a2a', 2.6); c.restore(); }
    c.beginPath(); c.moveTo(-29, -8); c.bezierCurveTo(-32, 26, -12, 40, 0, 46); c.bezierCurveTo(12, 40, 32, 26, 29, -8); c.closePath(); c.lineJoin = 'round'; D.fs(c, D.rad(c, -9, 2, 52, '#fffbd0', '#ffdf5a', '#f5a81e'), L, 4);
    c.beginPath(); c.moveTo(-36, -5); c.bezierCurveTo(-38, -36, -16, -42, 0, -42); c.bezierCurveTo(16, -42, 38, -36, 36, -5); c.quadraticCurveTo(0, 6, -36, -5); c.closePath(); D.fs(c, D.lin(c, 0, -42, 0, 0, '#ffc85a', '#e08a24'), L, 4);
    c.strokeStyle = 'rgba(122,66,8,.35)'; c.lineWidth = 2.6; for (const x of [-18, 0, 18]) { c.beginPath(); c.moveTo(x, -35); c.quadraticCurveTo(x * 1.35, -18, x * 1.3, -3); c.stroke(); } D.ell(c, -16, -28, 9, 4, -0.5); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
    D.line(c, [0, -42, 2, -50], '#6a8a2a', 5); D.leaf(c, 12, -53, 11, -0.35, '#a8e27a', '#3f7a24', 2.6); D.leaf(c, -8, -52, 8, Math.PI + 0.4, '#a8e27a', '#3f7a24', 2.4);
    for (const s of [-1, 1]) {
      if (o.happy || o.blink) { c.beginPath(); if (o.happy) c.arc(s * 11, 15, 6, Math.PI * 1.1, Math.PI * 1.9); else c.arc(s * 11, 10, 6, 0.3, Math.PI - 0.3); c.lineCap = 'round'; D.fs(c, null, '#4a2208', 3.4); }
      else { D.ell(c, s * 11, 12, 5.6, 7.4); c.fillStyle = '#4a2208'; c.fill(); D.ell(c, s * 11 - 1.8, 9, 2.3, 2.7); c.fillStyle = '#fff'; c.fill(); D.ell(c, s * 11 + 1.8, 15, 1.2, 1.3); c.fill(); }
      D.ell(c, s * 20, 20, 5, 3.2); c.fillStyle = 'rgba(255,110,110,.6)'; c.fill();
    }
    c.beginPath(); c.moveTo(-5, 19); c.quadraticCurveTo(0, 28, 5, 19); c.closePath(); D.fs(c, '#a83a30', '#4a2208', 2);
  }
  FB.ICONS.spirit = (c) => { c.save(); c.translate(0, 3); c.scale(0.88, 0.88); spirit(c); c.restore(); };
  const SK = { 1: ['#8fd05e', '#5fa83e', '#2f6a28', '#b8b4a4', '#5a5a50'], 2: ['#ffb04a', '#ee7a34', '#7e2e12', '#cbb592', '#6a5238'], 3: ['#8cc4b4', '#5a988e', '#244e4c', '#c4d2d0', '#4c6064'], 4: ['#a99bf0', '#7466c4', '#2a2462', '#a4a0dc', '#322c6a'] };
  /** The shrine, origin at its feet, roughly 104 x 116. lit = the spirit is home. */
  function shrine(c, id, lit) {
    const [a, b, l, st, sl] = SK[id];
    D.rr(c, -38, -13, 76, 15, 5); D.fs(c, st, sl, 3); D.rr(c, -31, -23, 62, 12, 4); D.fs(c, FB.mix(st, '#ffffff', 0.25), sl, 3);
    D.rr(c, -21, -62, 42, 41, 5); D.fs(c, lit ? D.rad(c, 0, -42, 32, '#fffbd8', '#ffd45a', '#c87a1a') : D.lin(c, 0, -62, 0, -21, '#4a2c1c', '#7a4c2c'), '#3e2214', 3);
    if (!lit) { c.globalAlpha = 0.5; FB.drawIcon(c, 'mAcorn', 0, -41, 13); c.globalAlpha = 1; }
    for (const s of [-1, 1]) { D.line(c, [s * 25, -23, s * 25, -66], '#2f5a22', 11); D.line(c, [s * 25, -23, s * 25, -66], '#8fd05e', 6.5); D.line(c, [s * 25 - 4, -44, s * 25 + 4, -44], '#2f5a22', 2.4); }
    c.beginPath(); c.moveTo(-47, -60); c.quadraticCurveTo(-22, -70, 0, -98); c.quadraticCurveTo(22, -70, 47, -60); c.quadraticCurveTo(0, -51, -47, -60); c.closePath(); c.lineJoin = 'round'; D.fs(c, D.lin(c, 0, -98, 0, -54, a, b), l, 3.4); for (const x of [-20, 0, 20]) D.line(c, [x * 0.35, -84, x, -60], FB.rgba(l, 0.4), 2.4);
    D.ell(c, 0, -99, 6.5, 6.5); D.fs(c, '#ffd84a', '#8a5a0a', 2.6); c.beginPath(); c.moveTo(-19, -59); c.quadraticCurveTo(0, -48, 19, -59); D.fs(c, null, '#f4e6c0', 4); for (const x of [-9, 0, 9]) { D.poly(c, [x - 3, -55, x + 3, -55, x + 1, -46, x - 4, -47]); D.fs(c, '#fffdf4', '#8a7a5a', 1.4); }
    for (const [x, y, r, q] of [[-38, -3, 14, -2.5], [-31, 0, 12, -1.9], [36, -2, 14, -0.6], [29, 1, 12, -1.2], [44, 2, 10, -0.1], [-46, 2, 10, 3.2]]) D.leaf(c, x, y, r, q, r > 12 ? a : b, l, 2.4);
  }
  FB.ICONS.shrine = (c) => { c.save(); c.translate(0, 47); c.scale(0.9, 0.9); shrine(c, 1, true); c.restore(); };
  FB.drawShrine = (c, W, t, sc) => {
    const s = W.shrine, lit = s.found, S = D.sprite('shr' + W.stage.id + (lit ? 1 : 0), 120, 130, sc, (q) => { q.translate(0, 56); shrine(q, W.stage.id, lit); }), wob = s.k > 0 && !lit ? sin(t * 40) * s.k * 2.4 : 0; D.shadow(c, s.x, s.y, 48, 13, 0.24);
    const G = lit ? 0.75 : 0.22 + s.k * 0.5 + sin(t * 2.4) * 0.07; c.globalCompositeOperation = 'lighter'; c.globalAlpha = G; c.drawImage(FB.glowSprite('#ffd86a'), s.x - 105, s.y - 150, 210, 210); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (s.k > 0 && !lit) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; D.ell(c, s.x, s.y - 4, 78, 40); c.stroke(); c.strokeStyle = '#ffc82e'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.ellipse(s.x, s.y - 4, 78, 40, 0, -Math.PI / 2, -Math.PI / 2 + s.k * TAU); c.stroke(); }
    c.drawImage(S, s.x - 60 + wob, s.y - 121, 120, 130); if (lit && !W.party) FB.drawSpirit(c, s.x, s.y - 118 + sin(t * 2.6) * 5, 21, t, { happy: sin(t * 0.9) > 0.2 });
  };
  /** Live spirit with glow. r = half height. */
  FB.drawSpirit = (c, x, y, r, t, o) => { o = o || {}; const a = c.globalAlpha; c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * 0.7; c.drawImage(FB.glowSprite('#ffd84a'), x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2); c.globalAlpha = a; c.globalCompositeOperation = 'source-over'; c.save(); c.translate(x, y); c.rotate(sin(t * 5) * 0.1); const q = sin(t * 9) * 0.06; c.scale((r / 50) * (1 + q), (r / 50) * (1 - q)); spirit(c, { t, happy: o.happy, blink: t % 2.7 < 0.13 }); c.restore(); };
})();
