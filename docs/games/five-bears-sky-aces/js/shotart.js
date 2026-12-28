/* shotart.js - player projectiles, enemy bullets, pickups. All drawn once into the sprite cache.
   Player shots: soft warm/pastel, light rims. Enemy bullets: hot pink/red/violet, dark rim, white core. */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, TAU = FB.TAU, S = (FB.SHOTART = {}), BA = (FB.BULART = {});
  const F = (c, f, s, w) => { c.lineJoin = c.lineCap = 'round'; D.fs(c, f, s, w); };
  const hexp = (c, r, rot) => { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.cos((i / 6) * TAU + (rot || 0)) * r, Math.sin((i / 6) * TAU + (rot || 0)) * r); c.closePath(); };
  const gl = (c, x, y, r, a) => { D.ell(c, x, y, r, r * 0.66, -0.6); c.fillStyle = `rgba(255,255,255,${a || 0.9})`; c.fill(); };
  /* player shots at nominal r = 10, nose up */
  S.honey = (c) => { c.beginPath(); c.moveTo(0, -16); c.quadraticCurveTo(9, -2, 8, 4); c.quadraticCurveTo(7, 12, 0, 12); c.quadraticCurveTo(-7, 12, -8, 4); c.quadraticCurveTo(-9, -2, 0, -16); F(c, D.lin(c, 0, -14, 0, 12, '#fff3b0', '#ffc02e', '#f09a12'), '#b86a08', 1.6); gl(c, -3, 2, 2.4); };
  S.acorn = (c) => { c.beginPath(); c.moveTo(-8, -2); c.quadraticCurveTo(-8, 10, 0, 14); c.quadraticCurveTo(8, 10, 8, -2); c.closePath(); F(c, D.lin(c, -8, 0, 8, 0, '#ffd08a', '#c98238'), '#7a4418', 1.7); c.beginPath(); c.moveTo(-10, -1); c.quadraticCurveTo(-10, -11, 0, -11); c.quadraticCurveTo(10, -11, 10, -1); c.quadraticCurveTo(0, 3, -10, -1); F(c, '#a8703c', '#6a3a14', 1.7); D.line(c, [0, -11, 2, -15], '#6a3a14', 2.4); gl(c, -3, 4, 2); };
  S.nut = (c) => { D.poly(c, [0, -9, 6, 4, -6, 5]); F(c, '#ffd08a', '#a8652a', 1.6); };
  S.bee = (c) => { for (const s of [-1, 1]) { D.ell(c, s * 9, -1, 7, 4, s * 0.5); D.fs(c, 'rgba(235,250,255,.92)', '#8fb8d0', 1.2); } D.ell(c, 0, 1, 7, 9); F(c, '#ffd23e', '#6a3f10', 1.6); c.save(); D.ell(c, 0, 1, 6.4, 8.4); c.clip(); c.fillStyle = '#6a3f10'; c.fillRect(-8, 1, 16, 2.6); c.fillRect(-8, 6, 16, 2.4); c.restore(); for (const s of [-1, 1]) { D.ell(c, s * 2.8, -3.6, 1.3, 1.7); D.fs(c, '#2a1408'); } };
  S.comb = (c) => { hexp(c, 11, 0.52); F(c, D.lin(c, 0, -10, 0, 10, '#ffe98a', '#ffb52e'), '#b86a08', 2); hexp(c, 5.6, 0.52); F(c, '#ff9d1e', '#d07a08', 1.2); gl(c, -4, -5, 2.4); };
  S.bubble = (c) => { D.ell(c, 0, 0, 10, 10); D.fs(c, D.rad(c, 0, 0, 10, 'rgba(255,255,255,.35)', 'rgba(150,236,255,.6)', 'rgba(120,220,255,.95)'), '#e8fcff', 1.6); gl(c, -3.4, -4, 2.8, 1); D.ell(c, 4, 4, 1.4, 1.4); D.fs(c, '#fff'); };
  S.ribbon = (c) => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.beginPath(); c.moveTo(1, -2); c.bezierCurveTo(5, -8, 11, -9, 12, -5); c.quadraticCurveTo(13, 1, 12, 6); c.bezierCurveTo(10, 9, 5, 7, 1, 2); c.closePath(); F(c, '#ff5560', '#fff', 1.6); c.fillStyle = '#fff'; for (const [x, y] of [[5, -2], [9, -3.6], [8.6, 2]]) { D.ell(c, x, y, 1.2, 1.2); c.fill(); } c.restore(); } D.rr(c, -3, -3.6, 6, 7.2, 2.4); F(c, '#ff8a92', '#fff', 1.4); };
  S.bigbub = (c) => { S.bubble(c); D.star(c, 0, 1, 4.4, 0.5); D.fs(c, 'rgba(255,240,150,.95)'); c.beginPath(); c.arc(0, 0, 8, 0.4, 1.6); D.fs(c, null, 'rgba(255,170,220,.9)', 1.4); };
  S.rainbow = (c) => { ['#ff7a8a', '#ffb15e', '#ffe36a', '#8fe08a', '#7accff', '#b99aff'].forEach((k, i) => { c.beginPath(); c.arc(0, 6, 13 - i * 1.5, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = k; c.lineWidth = 1.8; c.lineCap = 'round'; c.stroke(); }); };
  S.mallow = (c) => { D.rr(c, -8, -8, 16, 16, 5.5); F(c, D.lin(c, 0, -8, 0, 8, '#ffffff', '#d3edff'), '#5fa8e0', 1.5); D.ell(c, -2.6, 0, 1, 1.5); D.fs(c, '#3a5f90'); D.ell(c, 2.6, 0, 1, 1.5); D.fs(c, '#3a5f90'); gl(c, -3.4, -5, 2.2); };
  S.drop = (c) => { c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(7, -1, 6, 4); c.quadraticCurveTo(4, 9, 0, 9); c.quadraticCurveTo(-4, 9, -6, 4); c.quadraticCurveTo(-7, -1, 0, -13); F(c, D.lin(c, 0, -12, 0, 9, '#ffffff', '#9fd2ff'), '#eaf6ff', 1.4); };
  S.pillow = (c) => { c.beginPath(); c.moveTo(-9, -8); c.quadraticCurveTo(0, -5, 9, -8); c.quadraticCurveTo(7, 0, 9, 8); c.quadraticCurveTo(0, 6, -9, 8); c.quadraticCurveTo(-7, 0, -9, -8); F(c, D.lin(c, 0, -8, 0, 8, '#fff', '#ffb3c8'), '#d0708e', 1.4); FB.ICONS.heartShape(c, 0, 0, 3, '#ff8fab'); };
  S.moon = (c) => { c.beginPath(); c.arc(0, 0, 10, 0.7, 5.2); c.arc(4, -2.4, 7.6, 4.8, 1.05, true); c.closePath(); F(c, D.lin(c, -8, -8, 6, 10, '#fffbe0', '#ffdf7a'), '#fff', 1.5); D.star(c, 4.6, -1, 3.2, 0.45); D.fs(c, '#ffd23e'); };
  S.flake = (c) => { for (let i = 0; i < 3; i++) { c.save(); c.rotate((i / 3) * Math.PI); D.line(c, [0, -10, 0, 10], '#6fc8f0', 4); D.line(c, [0, -10, 0, 10], '#fff', 2); for (const s of [-1, 1]) D.line(c, [-3, s * 8, 0, s * 5, 3, s * 8], '#fff', 1.6); c.restore(); } };
  S.shuriken = (c) => { D.star(c, 0, 0, 11, 0.36, 4); F(c, D.rad(c, 0, 0, 11, '#ffffff', '#c8f08a', '#7fcf5a'), '#2f5a20', 1.6); D.ell(c, 0, 0, 2.2, 2.2); D.fs(c, '#2f5a20'); };
  S.kunai = (c) => { D.poly(c, [0, -15, 5, 2, 0, 6, -5, 2]); F(c, D.lin(c, -5, 0, 5, 0, '#d8ccff', '#8a7ad8'), '#fff', 1.3); D.line(c, [0, 6, 0, 12], '#8a7ad8', 2.4); };
  S.lance = (c) => { D.poly(c, [0, -30, 6, -14, -6, -14]); F(c, '#f4ffd8', '#3f7a28', 1.6); D.rr(c, -4, -15, 8, 46, 3); F(c, D.lin(c, -4, 0, 4, 0, '#d8f59a', '#8fd35c', '#5fa838'), '#3f7a28', 1.6); for (const y of [-2, 13]) D.line(c, [-4, y, 4, y], '#3f7a28', 1.8); D.leaf(c, 7, 10, 6, 0.5, '#b8ea7a', '#3f7a28', 1); };
  S.brush = (c) => { c.beginPath(); c.arc(0, 9, 14, Math.PI * 1.12, Math.PI * 1.88); c.quadraticCurveTo(0, -4.5, -13, 4); c.closePath(); F(c, D.lin(c, 0, -6, 0, 4, '#2a2838', '#6a6590'), '#d8f59a', 1.1); };
  S.inkdrop = (c) => { D.ell(c, 0, 0, 9, 10); F(c, D.rad(c, -2, -3, 11, '#8a84b8', '#3a3658', '#201e30'), '#d8d0ff', 1.6); gl(c, -3, -4, 2.4); };
  const carrot = (c, face) => { for (const [a, l] of [[-0.5, 8], [0.5, 8], [0, 10]]) { c.save(); c.translate(0, 7); c.rotate(Math.PI + a); D.ell(c, 0, -l * 0.55, 2.4, l * 0.6); F(c, '#7fd05a', '#2f7020', 1.1); c.restore(); } c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(7, -4, 7, 5); c.quadraticCurveTo(0, 11, -7, 5); c.quadraticCurveTo(-7, -4, 0, -17); F(c, D.lin(c, -7, 0, 7, 0, '#ffc078', '#ff8b2c', '#e86c10'), '#a04608', 1.7); D.line(c, [-5, -2, -1, -2], '#d8641a', 1.3); D.line(c, [2, 3, 5.6, 3], '#d8641a', 1.3); if (face) { for (const s of [-1, 1]) { D.ell(c, s * 2.6, -3, 1.2, 1.7); D.fs(c, '#4a1a08'); D.ell(c, s * 4.4, 0.4, 1.4, 0.9); D.fs(c, '#ff6a6a'); } c.beginPath(); c.arc(0, -1, 1.6, 0.3, 2.84); D.fs(c, null, '#4a1a08', 0.9); } gl(c, -3, -7, 1.8); };
  S.carrot = (c) => carrot(c, false); S.mini = (c) => carrot(c, false); S.bigcarrot = (c) => carrot(c, true);
  S.drill = (c) => { D.poly(c, [0, -16, 9, 8, -9, 8]); F(c, D.lin(c, -9, 0, 9, 0, '#fff0d8', '#ffb060', '#e07a20'), '#8a4a10', 1.7); for (const y of [-7, -1, 5]) D.line(c, [-(y + 17) * 0.36, y + 2, (y + 17) * 0.36, y - 1], '#8a4a10', 1.5); D.rr(c, -7, 8, 14, 5, 2); F(c, '#7fd05a', '#2f7020', 1.4); };
  S.shoot = (c) => { D.poly(c, [0, -17, 4.4, -4, 4.4, 11, -4.4, 11, -4.4, -4]); F(c, D.lin(c, 0, -16, 0, 11, '#fbffd8', '#c8ee7a', '#8fc84a'), '#4f7a20', 1.4); D.line(c, [-4, 3, 4, 3], '#4f7a20', 1.2); };
  S.roll = (c) => { D.ell(c, 0, 0, 11, 11); F(c, D.rad(c, -3, -4, 13, '#ffffff', '#fbf6f0', '#d5cdd2'), '#4d4959', 1.6); for (const s of [-1, 1]) { D.ell(c, s * 7.5, -8, 3.6, 3.4); F(c, '#35323f', '#17151d', 0.8); D.ell(c, s * 4, -1.4, 2.8, 3.4, s * 0.5); D.fs(c, '#35323f'); D.ell(c, s * 3.8, -1.6, 1.1, 1.3); D.fs(c, '#fff'); D.ell(c, s * 8, 8, 3, 2.6); D.fs(c, '#35323f'); D.ell(c, s * 6.8, 3, 1.8, 1.1); D.fs(c, '#ffabb4'); } D.ell(c, 0, 2.4, 1.6, 1.1); D.fs(c, '#2c2024'); c.beginPath(); c.arc(0, 3, 2.4, 0.4, 2.74); D.fs(c, null, '#2c2024', 0.9); };
  S.sparkle = (c) => { D.star(c, 0, 0, 12, 0.3, 4); F(c, '#fff27a', '#ff9ccb', 1.6); D.star(c, 0, 0, 6, 0.4, 4, 0); D.fs(c, '#fff'); };
  S.syrup = (c) => { D.rr(c, -5, -18, 10, 36, 4); F(c, D.lin(c, -5, 0, 5, 0, '#ffb52e', '#fff3b0', '#ffb52e'), '#c87a10', 1.5); };
  const T_ICON = { cloudlet: (c) => { for (const [x, y, r] of [[-6, 0, 6], [6, 0, 6], [0, -4, 7], [0, 3, 6]]) { D.ell(c, x, y, r, r); F(c, '#fff', '#8fb0e0', 2.6); } for (const [x, y, r] of [[-6, 0, 5.4], [6, 0, 5.4], [0, -4, 6.4], [0, 3, 5.4]]) { D.ell(c, x, y, r, r); D.fs(c, '#fff'); } for (const s of [-1, 1]) { D.ell(c, s * 3, -1, 1.1, 1.6); D.fs(c, '#4a5a80'); D.ell(c, s * 6, 1.6, 1.6, 1); D.fs(c, '#ffb3c8'); } for (const x of [-5, 1, 7]) D.line(c, [x, 11, x - 1, 14], '#6fb0f0', 2.2); } };
  FB.drawShot = (c, kind, r) => { c.save(); c.scale(r / 10, r / 10); (S[kind] || T_ICON[kind] || S.honey)(c); c.restore(); };
  FB.cloudletArt = T_ICON.cloudlet;
  /** Small composition used on cannon tiles. */
  FB.cannonArt = (c, id, r) => {
    const k = r / 24, put = (kind, x, y, s, rot) => { c.save(); c.scale(k, k); c.translate(x, y); c.rotate(rot || 0); FB.drawShot(c, kind, s * 10); c.restore(); };
    ({ honey: () => { put('honey', -9, 5, 0.8, -0.25); put('honey', 9, 5, 0.8, 0.25); put('honey', 0, -5, 0.95); }, acorn: () => { put('acorn', 0, 0, 1.25, 0.25); }, bees: () => { put('bee', -7, 6, 0.95, -0.4); put('bee', 7, -5, 1.05, 0.35); }, comb: () => { put('comb', 0, 0, 1.4); }, syrup: () => { put('syrup', 0, 0, 1.15); },
      bubble: () => { put('bubble', -6, 7, 0.8); put('bubble', 7, 1, 0.65); put('bubble', -2, -9, 0.55); }, ribbon: () => put('ribbon', 0, 0, 1.35, 0.3), sparkle: () => { put('sparkle', -4, 4, 1.1); put('sparkle', 9, -9, 0.6); }, bigbub: () => put('bigbub', 0, 0, 1.6), rainbow: () => put('rainbow', 0, 4, 1.35),
      mallow: () => { put('mallow', -8, 6, 0.8, -0.3); put('mallow', 9, 5, 0.8, 0.3); put('mallow', 0, -7, 0.95); }, cloudlet: () => put('cloudlet', 0, -1, 1.25), pillow: () => put('pillow', 0, 0, 1.6, 0.25), moon: () => put('moon', 0, 0, 1.4), snow: () => put('flake', 0, 0, 1.45, 0.2),
      shuriken: () => { put('shuriken', 0, 0, 1.35, 0.35); }, lance: () => put('lance', -1, 1, 0.8, 0.6), brush: () => put('brush', 0, 5, 1.35, 0.2), shadow: () => { put('kunai', -8, 3, 0.95, -0.15); put('kunai', 8, 3, 0.95, 0.15); put('kunai', 0, -5, 1.05); }, inkwell: () => { c.save(); c.scale(k, k); c.fillStyle = '#3a3658'; for (const [x, y, q] of [[0, 3, 11], [-11, 6, 5], [11, 1, 5], [5, -11, 4], [-6, -9, 3]]) { D.ell(c, x, y, q, q); c.fill(); } c.restore(); put('inkdrop', 0, 1, 0.7); },
      carrot: () => put('carrot', 0, 2, 1.35, 0.5), swarm: () => { put('mini', -9, 3, 0.75, -0.5); put('mini', 9, 3, 0.75, 0.5); put('mini', 0, -4, 0.85); }, drill: () => put('drill', 0, 2, 1.25, 0.35), gatling: () => { put('shoot', -9, 4, 0.8); put('shoot', 0, -3, 0.95); put('shoot', 9, 4, 0.8); }, roll: () => put('roll', 0, 1, 1.55) })[id]();
  };

  /* ---------- enemy bullets, nominal r = 10, nose to +x ---------- */
  const RIM = '#3d0630', HOT = { pink: ['#ff9ad0', '#ff2e8f'], red: ['#ffb09a', '#ff3b3b'], violet: ['#d8b0ff', '#8a35f5'], orange: ['#ffd08a', '#ff5a1e'] };
  const rim = (c, fill, w) => { c.lineJoin = 'round'; c.strokeStyle = 'rgba(38,4,44,.42)'; c.lineWidth = 10.4; c.stroke(); /* dark halo: readable on cloud white and rainbow */ c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 6.6; c.stroke(); c.strokeStyle = RIM; c.lineWidth = w || 4; c.stroke(); c.fillStyle = fill; c.fill(); };
  const core = (c, x, y, a, b, rot) => { D.ell(c, x, y, a, b == null ? a : b, rot || 0); c.fillStyle = '#fff'; c.fill(); };
  const G = (c, h, r) => D.rad(c, 0, 0, r || 10, '#ffffff', HOT[h][0], HOT[h][1]);
  BA.orb = (c) => { D.ell(c, 0, 0, 9, 9); rim(c, G(c, 'pink')); core(c, 0, 0, 4); };
  BA.needle = (c) => { D.ell(c, 0, 0, 15, 6); rim(c, G(c, 'red', 14)); core(c, 1, 0, 8, 2.4); };
  BA.seed = (c) => { c.beginPath(); c.moveTo(12, 0); c.quadraticCurveTo(4, 9, -7, 7); c.quadraticCurveTo(-11, 0, -7, -7); c.quadraticCurveTo(4, -9, 12, 0); rim(c, G(c, 'orange', 12)); core(c, 0, 0, 3.6); };
  BA.fluff = (c) => { D.star(c, 0, 0, 12, 0.62, 8, 0); rim(c, G(c, 'violet', 12), 3.4); core(c, 0, 0, 3.8); };
  BA.petal = (c) => { c.scale(1.22, 1.22); c.beginPath(); c.moveTo(13, 0); c.quadraticCurveTo(2, 11, -9, 0); c.quadraticCurveTo(2, -11, 13, 0); rim(c, G(c, 'pink', 12)); core(c, 0, 0, 5, 2.4); };
  BA.dart = (c) => { D.poly(c, [16, 0, -9, 9, -4, 0, -9, -9]); rim(c, D.lin(c, 0, -9, 0, 9, '#ffb09a', '#ff3b3b'), 4); D.poly(c, [10, 0, -4, 3.4, -2, 0, -4, -3.4]); c.fillStyle = '#fff'; c.fill(); };
  BA.hex = (c) => { hexp(c, 10, 0.52); rim(c, G(c, 'orange', 11)); core(c, 0, 0, 4); };
  BA.honey = (c) => { c.beginPath(); c.moveTo(-15, 0); c.quadraticCurveTo(0, -10, 6, -8); c.quadraticCurveTo(13, -4, 12, 0); c.quadraticCurveTo(13, 4, 6, 8); c.quadraticCurveTo(0, 10, -15, 0); rim(c, G(c, 'red', 13)); core(c, 4, 0, 4); };
  BA.drop = (c) => { c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(-1, -9, 4, -8); c.quadraticCurveTo(11, -5, 11, 0); c.quadraticCurveTo(11, 5, 4, 8); c.quadraticCurveTo(-1, 9, -13, 0); rim(c, G(c, 'violet', 12)); core(c, 3, 0, 4); };
  BA.bubble = (c) => { D.ell(c, 0, 0, 9.4, 9.4); rim(c, D.rad(c, 0, 0, 10, 'rgba(255,190,226,.75)', 'rgba(255,110,180,.85)', '#ff2e8f'), 3); core(c, -3, -3.4, 2.8, 2); };
  BA.puff = (c) => { D.star(c, 0, 0, 10.6, 0.82, 9, 0); rim(c, G(c, 'violet', 11), 2.8); core(c, 0, 0, 4); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; core(c, Math.cos(a) * 6, Math.sin(a) * 6, 1.2); } };
  BA.puffy = (c) => { D.ell(c, 0, 0, 9.4, 9.4); rim(c, G(c, 'violet')); core(c, 0, 0, 4); };
  BA.cube = (c) => { D.rr(c, -9, -9, 18, 18, 4); rim(c, D.lin(c, 0, -9, 0, 9, '#fff', '#ff9ad0', '#ff2e8f'), 3); core(c, -3, -3, 3); };
  BA.spark = (c) => { D.poly(c, [17, 0, 0, 7.5, -12, 0, 0, -7.5]); rim(c, G(c, 'red', 13)); D.poly(c, [10, 0, 0, 3.4, -7, 0, 0, -3.4]); c.fillStyle = '#fffbc0'; c.fill(); };
  BA.star = (c) => { D.star(c, 0, 0, 13, 0.52, 5, 0); rim(c, G(c, 'pink', 12)); core(c, 0, 0, 4); };
  BA.comet = (c) => { c.beginPath(); c.moveTo(-24, 0); c.quadraticCurveTo(-4, -10, 4, -9); c.arc(3, 0, 9, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(-4, 10, -24, 0); rim(c, D.lin(c, -22, 0, 12, 0, 'rgba(255,154,208,.3)', '#ff2e8f'), 3.4); core(c, 3, 0, 4.4); };
  BA.prism = (c, h) => { D.poly(c, [12, 0, 0, 9, -12, 0, 0, -9]); rim(c, G(c, ['pink', 'red', 'violet', 'orange'][(h | 0) % 4], 11)); core(c, 0, 0, 3.6); };
  FB.drawBul = (c, kind, r, h) => { c.save(); c.scale(r / 10, r / 10); (BA[kind] || BA.orb)(c, h); c.restore(); };

  /* ---------- pickups ---------- */
  FB.PICKART = {
    star: (c) => { D.star(c, 0, 0, 13, 0.52); F(c, '#fff', '#fff', 6); D.star(c, 0, 0, 13, 0.52); F(c, D.lin(c, 0, -12, 0, 12, '#fff6b0', '#ffc02e'), '#c87a08', 2); for (const s of [-1, 1]) { D.ell(c, s * 3, 0, 1, 1.7); D.fs(c, '#8a4e06'); } },
    coin: (c) => { D.ell(c, 0, 0, 10, 10); F(c, D.lin(c, -8, -8, 8, 8, '#fff2a0', '#ffc93c', '#e8951a'), '#8a5010', 2); FB.pawMark(c, 0, 1, 5, '#b8741a'); },
    heart: (c) => { FB.ICONS.heartShape(c, 0, 0, 14, '#fff', '#fff', 6); FB.ICONS.heartShape(c, 0, 0, 14, D.lin(c, 0, -13, 0, 13, '#ff9aa8', '#ee3f58'), '#7e1828', 2.4); gl(c, -6, -5, 3); },
  };
})();
