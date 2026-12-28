/* icons.js - every icon in the game, drawn in a -50..50 box. FB.icon(c, name, x, y, r) is cached. */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, TAU = FB.TAU, I = (FB.ICONS = {}), O = '#4a2a17', LW = 5, W = '#fff';
  const F = (c, f, s, lw) => { c.lineJoin = c.lineCap = 'round'; D.fs(c, f, s === undefined ? O : s, lw || LW); };
  const gloss = (c, x, y, rx, ry, a) => { D.ell(c, x, y, rx, ry, a == null ? -0.6 : a); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); };
  const curve = (c, m, ...q) => { c.beginPath(); c.moveTo(m[0], m[1]); for (const p of q) p.length === 4 ? c.quadraticCurveTo(...p) : p.length === 6 ? c.bezierCurveTo(...p) : c.lineTo(...p); };
  const disc = (c, a, b, s) => { D.ell(c, 0, 0, 45, 45); F(c, D.lin(c, 0, -45, 0, 45, a, b), s || '#5d3216', 5); };

  I.bell = (c) => { curve(c, [-8, -40], [0, -52, 8, -40]); D.fs(c, null, '#e8443f', 8); D.ell(c, 0, 0, 36, 36); F(c, D.rad(c, -10, -12, 52, '#fff2a8', '#ffcf3a', '#d8921a')); D.rr(c, -37, -5, 74, 12, 5); F(c, '#ffe27a', undefined, 4); D.ell(c, 0, 16, 7, 7); D.fs(c, O); D.line(c, [0, 18, 0, 33], O, 6); gloss(c, -14, -18, 9, 6); };
  I.clover = (c) => { curve(c, [2, 8], [6, 30, 18, 42]); D.fs(c, null, '#2f7a30', 7); for (let i = 0; i < 4; i++) { c.save(); c.translate(0, -4); c.rotate((i * Math.PI) / 2 + 0.78); curve(c, [0, 0], [-30, -10, -22, -34, 0, -28], [22, -34, 30, -10, 0, 0]); F(c, D.lin(c, 0, 0, 0, -32, '#57b956', '#9be27a'), '#2f7a30'); c.restore(); } };
  I.heartShape = (c, x, y, r, col, s, lw) => { c.beginPath(); c.moveTo(x, y + r * 0.9); c.bezierCurveTo(x - r * 1.6, y - r * 0.15, x - r * 0.78, y - r * 1.2, x, y - r * 0.38); c.bezierCurveTo(x + r * 0.78, y - r * 1.2, x + r * 1.6, y - r * 0.15, x, y + r * 0.9); c.closePath(); c.lineJoin = 'round'; D.fs(c, col, s, lw); };
  FB.pawMark = (c, x, y, r, col) => { c.fillStyle = col; D.ell(c, x, y + r * 0.35, r * 0.72, r * 0.58); c.fill(); for (let i = 0; i < 4; i++) { D.ell(c, x + (i - 1.5) * r * 0.56, y - r * (i % 3 ? 0.66 : 0.3), r * 0.25, r * 0.34); c.fill(); } };
  I.heart = (c) => { I.heartShape(c, 0, 2, 38, D.lin(c, 0, -36, 0, 36, '#ff8a9a', '#ee3f58'), '#7e1828', LW); gloss(c, -17, -14, 8, 5.5); };
  I.maxHp = (c) => { I.heart(c); D.line(c, [0, -9, 0, 15], '#fff', 8); D.line(c, [-12, 3, 12, 3], '#fff', 8); };
  I.speed = (c) => { for (const [y, x] of [[-14, -44], [4, -38], [22, -44]]) D.line(c, [x, y, x + 20, y], '#8fd0ff', 7); curve(c, [-8, -26], [18, -20, 14, 6], [44, 8, 42, 26], [20, 34, -16, 28], [-20, 0, -8, -26]); F(c, D.lin(c, 0, -26, 0, 30, '#8fd8ff', '#3f94dc'), '#1c4a7a'); D.line(c, [-14, 28, 40, 28], '#fff', 6); };
  I.pickup = (c) => { c.save(); c.rotate(0.5); c.beginPath(); c.arc(0, -2, 26, Math.PI, 0); c.lineTo(26, 28); c.moveTo(-26, -2); c.lineTo(-26, 28); c.strokeStyle = O; c.lineWidth = 24; c.lineCap = 'butt'; c.stroke(); c.beginPath(); c.arc(0, -2, 26, Math.PI, 0); c.lineTo(26, 16); c.moveTo(-26, -2); c.lineTo(-26, 16); c.strokeStyle = '#ee4f4a'; c.lineWidth = 15; c.stroke(); c.strokeStyle = '#f4f4f4'; c.beginPath(); c.moveTo(26, 14); c.lineTo(26, 25); c.moveTo(-26, 14); c.lineTo(-26, 25); c.stroke(); c.restore(); };
  I.crit = (c) => { D.star(c, 0, 0, 45, 0.42, 8, 0.2); F(c, '#ffb52e', '#8a3a10'); D.star(c, 0, 0, 24, 0.5, 5); D.fs(c, '#fff8d0'); };
  I.armor = (c) => { curve(c, [0, -42], [18, -30, 36, -30], [38, 22, 0, 44], [-38, 22, -36, -30], [-18, -30, 0, -42]); c.closePath(); F(c, D.lin(c, -30, 0, 30, 0, '#a8d4ff', '#5a94dc'), '#234a7a'); curve(c, [0, -30], [12, -21, 25, -20], [26, 16, 0, 31]); c.closePath(); D.fs(c, 'rgba(255,255,255,.35)'); };
  I.coin = (c) => { D.ell(c, 0, 4, 40, 40); D.fs(c, '#8a5010'); D.ell(c, 0, 0, 40, 40); F(c, D.lin(c, -30, -30, 30, 30, '#fff2a0', '#ffc93c', '#e8951a'), '#8a5010'); D.ell(c, 0, 0, 29, 29); D.fs(c, null, 'rgba(160,90,16,.5)', 4); FB.pawMark(c, 0, 3, 17, '#b8741a'); gloss(c, -17, -19, 9, 5); };
  I.revive = (c) => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); curve(c, [10, 10], [28, -34, 48, -28], [46, -8, 40, 0], [40, 10, 32, 12], [26, 22, 10, 18]); c.closePath(); F(c, '#fff', '#6a8ab0'); c.restore(); } I.heartShape(c, 0, 8, 22, '#ff7a90', '#7e1828', 4); };
  I.play = (c) => { D.poly(c, [-22, -34, 36, 0, -22, 34]); c.lineJoin = 'round'; D.fs(c, W, W, 12); };
  I.pause = (c) => { c.fillStyle = W; D.rr(c, -30, -34, 21, 68, 7); c.fill(); D.rr(c, 9, -34, 21, 68, 7); c.fill(); };
  I.home = (c) => { D.poly(c, [-42, 0, 0, -38, 42, 0]); c.lineJoin = 'round'; D.fs(c, W, W, 8); D.rr(c, -28, -2, 56, 40, 5); D.fs(c, W); D.rr(c, -9, 12, 18, 27, 4); c.save(); c.globalCompositeOperation = 'destination-out'; c.fill(); c.restore(); };
  I.restart = (c) => { c.beginPath(); c.arc(0, 2, 30, -0.5, 4.3); c.strokeStyle = W; c.lineWidth = 12; c.lineCap = 'round'; c.stroke(); D.poly(c, [-22, -46, 4, -27, -20, -8]); c.lineJoin = 'round'; D.fs(c, W, W, 5); };
  I.gear = (c) => { c.fillStyle = W; for (let i = 0; i < 8; i++) { c.save(); c.rotate((i / 8) * TAU); D.rr(c, -9, -45, 18, 22, 5); c.fill(); c.restore(); } D.ell(c, 0, 0, 32, 32); c.fill(); c.save(); c.globalCompositeOperation = 'destination-out'; D.ell(c, 0, 0, 13, 13); c.fill(); c.restore(); };
  I.trophy = (c) => { for (const s of [-1, 1]) { D.ell(c, s * 30, -16, 14, 14); D.fs(c, null, '#8a4e06', 11); D.ell(c, s * 30, -16, 14, 14); D.fs(c, null, '#ffd23e', 5); } curve(c, [-28, -38], [-28, 12, 0, 14], [28, 12, 28, -38]); c.closePath(); F(c, D.lin(c, -28, 0, 28, 0, '#fff2a0', '#ffc93c', '#e8951a'), '#8a4e06'); D.rr(c, -7, 12, 14, 16, 3); F(c, '#ffc93c', '#8a4e06', 4); D.rr(c, -22, 26, 44, 14, 5); F(c, '#c98a4b', '#5d3216', 4); D.star(c, 0, -14, 12); D.fs(c, '#fffbe0'); };
  I.lock = (c) => { c.beginPath(); c.arc(0, -10, 19, Math.PI, 0); c.lineTo(19, 4); c.moveTo(-19, -10); c.lineTo(-19, 4); D.fs(c, null, '#fff4dc', 10); D.rr(c, -31, -2, 62, 44, 11); D.fs(c, '#fff4dc'); D.ell(c, 0, 15, 7, 7); D.fs(c, '#7a5a40'); D.rr(c, -3.5, 16, 7, 15, 3); D.fs(c, '#7a5a40'); };
  I.check = (c) => D.line(c, [-30, 2, -8, 26, 32, -24], W, 15);
  I.cross = (c) => { D.line(c, [-24, -24, 24, 24], W, 14); D.line(c, [24, -24, -24, 24], W, 14); };
  I.back = (c) => { D.line(c, [8, -30, -22, 0, 8, 30], W, 14); D.line(c, [-18, 0, 34, 0], W, 14); };
  I.next = (c) => { c.save(); c.scale(-1, 1); I.back(c); c.restore(); };
  I.star = (c) => { D.star(c, 0, 2, 44, 0.5); F(c, D.lin(c, 0, -40, 0, 40, '#fff2a0', '#ffc02e'), '#8a4e06', 6); gloss(c, -8, -12, 7, 4); };
  I.starOff = (c) => { D.star(c, 0, 2, 44, 0.5); F(c, 'rgba(90,60,40,.3)', 'rgba(90,60,40,.45)', 6); };
  I.crown = (c) => { curve(c, [-38, 28], [-42, -22], [-18, 0], [0, -36], [18, 0], [42, -22], [38, 28]); c.closePath(); F(c, D.lin(c, 0, -36, 0, 28, '#fff2a0', '#ffc02e'), '#8a4e06'); for (const [x, y, k] of [[-42, -24, '#ee4f6a'], [0, -38, '#62b6e8'], [42, -24, '#7fc95a']]) { D.ell(c, x, y, 7, 7); F(c, k, '#8a4e06', 3); } };
  I.music = (c) => { D.line(c, [-14, 26, -14, -28, 28, -36, 28, 18], W, 8); for (const [x, y] of [[-24, 28], [18, 20]]) { D.ell(c, x, y, 13, 10, -0.3); D.fs(c, W); } D.line(c, [-14, -22, 28, -30], W, 13); };
  I.sound = (c) => { D.poly(c, [-42, -14, -24, -14, -2, -34, -2, 34, -24, 14, -42, 14]); c.lineJoin = 'round'; D.fs(c, W, W, 5); for (const r of [18, 34]) { c.beginPath(); c.arc(4, 0, r, -0.85, 0.85); c.strokeStyle = W; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(); } };
  I.mute = (c) => { D.poly(c, [-42, -14, -24, -14, -2, -34, -2, 34, -24, 14, -42, 14]); c.lineJoin = 'round'; D.fs(c, W, W, 5); D.line(c, [14, -14, 40, 14], W, 8); D.line(c, [40, -14, 14, 14], W, 8); };
  I.shake = (c) => { c.save(); c.rotate(0.25); D.rr(c, -17, -30, 34, 60, 8); D.fs(c, null, W, 8); c.restore(); for (const s of [-1, 1]) D.line(c, [s * 36, -20, s * 42, -6, s * 34, 8, s * 40, 22], W, 6); };
  I.full = (c) => { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) D.line(c, [x * 34, y * 12, x * 34, y * 34, x * 12, y * 34], W, 10); };
  I.trash = (c) => { D.rr(c, -26, -20, 52, 60, 8); D.fs(c, W); D.rr(c, -36, -36, 72, 11, 5); D.fs(c, W); };
  I.clock = (c) => { D.ell(c, 0, 0, 38, 38); D.fs(c, '#fffdf0', '#5d3216', 7); D.line(c, [0, 0, 0, -22], '#5d3216', 7); D.line(c, [0, 0, 16, 8], '#5d3216', 7); };
  I.burst = (c) => { for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = i % 2 ? 34 : 45; D.line(c, [Math.cos(a) * 19, Math.sin(a) * 19, Math.cos(a) * r, Math.sin(a) * r], ['#ff5a7a', '#ffc24d', '#62c8ff', '#a99bff', '#7fdc6a'][i % 5], 8); } D.ell(c, 0, 0, 15, 15); F(c, '#fff8d0', '#a8652a', 4); FB.pawMark(c, 0, 1, 8, '#ee6a3a'); };
  I.combo = (c) => { curve(c, [0, -46], [34, -14, 32, 14], [28, 44, 0, 44], [-32, 42, -30, 10], [-22, 4, -16, -10], [-10, -30, 0, -46]); F(c, D.lin(c, 0, -46, 0, 44, '#ffd23e', '#ff7a2e', '#ee3f3a'), '#7e1c14'); curve(c, [2, -4], [18, 14, 12, 28], [0, 40, -12, 28], [-12, 14, 2, -4]); D.fs(c, '#fff2a0'); };
  I.paw = (c) => { D.ell(c, 0, 0, 44, 44); F(c, '#ffc24d'); FB.pawMark(c, 0, 5, 25, '#8a4e14'); };
  I.magnet = I.pickup;
  I.rapid = (c) => { for (const [x, a] of [[-22, 0.55], [4, 1]]) { c.globalAlpha = a; D.poly(c, [x, -34, x + 34, 0, x, 34, x + 8, 0]); F(c, D.lin(c, 0, -30, 0, 30, '#fff2a0', '#ffae22'), '#8a4e06', 5); } c.globalAlpha = 1; };
  I.power = (c) => { D.ell(c, 0, 0, 40, 40); F(c, D.rad(c, -8, -10, 50, '#ff9a6a', '#ee4f3a'), '#7e1c14'); FB.pawMark(c, 0, 4, 23, '#fff3e0'); };
  I.graze = (c) => { D.ell(c, 0, 0, 38, 38); c.setLineDash([14, 9]); D.fs(c, null, '#6ff0ff', 7); c.setLineDash([]); D.ell(c, 0, 0, 11, 11); F(c, '#fff', '#ff5a8a', 6); D.ell(c, 33, -22, 12, 12); F(c, '#ff4f9a', '#5a0a3a', 5); D.ell(c, 33, -22, 5, 5); D.fs(c, '#fff'); };
  I.charge = (c) => { D.ell(c, 0, 0, 43, 43); F(c, D.rad(c, 0, -8, 50, '#ffe9a0', '#ff9a4d', '#ee4f5a'), '#7e1c28'); FB.drawFace(c, 'pop', 0, 2, 30, 'happy'); };
  I.drone = (c) => { c.save(); c.scale(3.4, 3.4); FB.drawShot(c, 'bee', 10); c.restore(); };
  I.crate = (c) => { D.rr(c, -36, -30, 72, 66, 12); F(c, D.lin(c, 0, -30, 0, 36, '#f0bd78', '#b8743a')); D.line(c, [-34, -8, 34, -8], '#8a5028', 5); D.star(c, 0, 8, 22, 0.5); F(c, '#ffe27a', '#8a4e06', 4); curve(c, [-30, -32], [-10, -56, 0, -36], [10, -56, 30, -32]); D.fs(c, null, '#ee4f5a', 7); };
  I.flag = (c) => { D.line(c, [-22, 40, -22, -40], O, 9); curve(c, [-20, -38], [0, -50, 14, -34], [26, -24, 38, -32], [38, 4], [24, 10, 12, -2], [0, -12, -20, -2]); c.closePath(); F(c, D.lin(c, 0, -40, 0, 5, '#ff8a7a', '#ee4f3a')); };
  I.encore = (c) => { disc(c, '#ffe27a', '#ff9a2e'); D.star(c, 0, -2, 30, 0.5); F(c, '#fff', '#a8540c', 4); D.line(c, [0, -16, 0, 10], '#ee4f3a', 7); D.line(c, [-13, -3, 13, -3], '#ee4f3a', 7); };
  I.five = (c) => { FB.ORDER.forEach((id, i) => { const p = [[0, -24], [-27, -6], [27, -6], [-16, 24], [16, 24]][i]; FB.drawFace(c, id, p[0], p[1], 19); }); };
  I.rainbow = (c) => { ['#ff5a6a', '#ff9d3e', '#ffd84a', '#6fd66a', '#4fb8ff', '#a078ff'].forEach((k, i) => { c.beginPath(); c.arc(0, 20, 43 - i * 5.5, Math.PI, 0); D.fs(c, null, k, 6); }); for (const s of [-1, 1]) for (const [x, y, r] of [[30, 24, 12], [40, 28, 9], [21, 28, 9]]) { D.ell(c, s * x, y, r, r); D.fs(c, '#fff'); } };
  I.fire = (c) => { for (const x of [-22, 0, 22]) for (const y of [-26, 6]) { D.rr(c, x - 6, y + Math.abs(x) * 0.4, 12, 24, 6); D.fs(c, W); } };
  I.hand = (c) => { D.ell(c, 0, 8, 27, 25); F(c, '#ffd98c', '#7a4312', 5); for (const [x, y] of [[-26, -14], [-10, -29], [10, -29], [26, -14]]) { D.ell(c, x, y, 9.5, 11.5); F(c, '#ffd98c', '#7a4312', 5); } D.ell(c, 0, 12, 15, 12); D.fs(c, '#d88a5a'); for (const [x, y] of [[-25, -14], [-10, -28], [10, -28], [25, -14]]) { D.ell(c, x, y, 4.6, 5.6); D.fs(c, '#d88a5a'); } };
  I.plane = (c) => { D.poly(c, [0, -44, 9, -14, 44, 6, 44, 16, 9, 8, 6, 28, 18, 38, 18, 44, 0, 38, -18, 44, -18, 38, -6, 28, -9, 8, -44, 16, -44, 6, -9, -14]); c.lineJoin = 'round'; D.fs(c, W, W, 5); };
  I.foeWarn = (c) => { D.poly(c, [0, -40, 42, 34, -42, 34]); F(c, '#ffe04a', '#8a1030', 8); D.line(c, [0, -14, 0, 10], '#8a1030', 9); D.ell(c, 0, 24, 5, 5); D.fs(c, '#8a1030'); };
  I.loop = (c) => { for (const s of [1, -1]) { c.save(); c.scale(s, s); c.beginPath(); c.arc(0, 0, 30, -2.7, -0.4); D.fs(c, null, W, 11); D.poly(c, [38, -30, 40, -2, 14, -8]); c.lineJoin = 'round'; D.fs(c, W, W, 4); c.restore(); } };
  /* rescues */
  const hexp = (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + Math.cos((i / 6) * TAU) * r, y + Math.sin((i / 6) * TAU) * r); c.closePath(); };
  I.r_pop = (c) => { c.beginPath(); c.arc(0, 14, 40, Math.PI, 0); c.closePath(); F(c, D.lin(c, 0, -26, 0, 14, '#fff2a0', '#ffae22'), '#8a4e06'); for (const [x, y] of [[0, -8], [-20, 2], [20, 2]]) { hexp(c, x, y, 11); D.fs(c, 'rgba(255,255,255,.55)', '#c87a10', 3.5); } D.rr(c, -44, 14, 88, 14, 7); F(c, '#ffd23e', '#8a4e06'); };
  I.r_dot = (c) => { I.rainbow(c); for (const [x, y, r] of [[0, 14, 13], [-18, -30, 8], [22, -34, 6]]) { D.ell(c, x, y, r, r); D.fs(c, 'rgba(230,250,255,.85)', '#ff86bd', 4); gloss(c, x - r * 0.3, y - r * 0.35, r * 0.26, r * 0.18); } };
  I.r_mochi = (c) => { curve(c, [-38, -24], [0, -14, 38, -24], [30, 6, 38, 34], [0, 26, -38, 34], [-30, 6, -38, -24]); c.closePath(); F(c, D.lin(c, 0, -26, 0, 34, '#fff', '#ffb3c8'), '#a04a68'); D.ell(c, 0, 4, 17, 17); F(c, '#fffdf0', '#a04a68', 4); D.line(c, [0, 4, 0, -7], '#a04a68', 4); D.line(c, [0, 4, 8, 8], '#a04a68', 4); };
  I.r_ink = (c) => { for (const s of [1, -1]) { c.save(); c.rotate(s * 0.78); curve(c, [-46, 3], [0, -14, 46, -2], [0, 6, -46, 3]); F(c, '#2a2838', '#c8f08a', 4); c.restore(); } D.star(c, 0, 0, 10, 0.3, 4); D.fs(c, '#fff'); };
  I.r_bao = (c) => { for (const [x, y, s] of [[-20, 8, 0.75], [20, 8, 0.75], [0, -4, 1]]) { c.save(); c.translate(x, y); c.scale(s * 3.4, s * 3.4); FB.drawShot(c, 'carrot', 10); c.restore(); } };
  /* encore mutators */
  I.m_starrain = (c) => { for (const [x, y, r] of [[-20, 10, 17], [16, -8, 21], [20, 30, 12]]) { D.line(c, [x + r * 0.5, y - r, x + r * 1.1, y - r * 2], '#fff2a0', 6); D.star(c, x, y, r, 0.5); F(c, '#ffc93c', '#8a4e06', 4); } };
  I.m_gianthead = (c) => { D.ell(c, 0, -6, 41, 34); F(c, '#ff9d6e', '#7e2a14'); D.rr(c, -13, 26, 26, 18, 8); F(c, '#ff9d6e', '#7e2a14'); for (const s of [-1, 1]) { D.ell(c, s * 15, -8, 8, 11); D.fs(c, '#2a1010'); D.ell(c, s * 15 - 3, -12, 3, 4); D.fs(c, '#fff'); D.ell(c, s * 27, 6, 6, 4); D.fs(c, '#ff5a6a'); } D.ell(c, 0, 9, 7, 5); D.fs(c, '#7e2a14'); };
  I.m_overdrive = (c) => { c.save(); c.scale(0.95, 0.95); I.rainbow(c); c.restore(); D.poly(c, [6, -24, -16, 14, -1, 14, -8, 42, 18, 2, 3, 2]); F(c, '#fff27a', '#8a4e06', 4.5); };
  I.m_cloudwalls = (c) => { for (const s of [-1, 1]) { for (const y of [-26, 0, 26]) { D.ell(c, s * 38, y, 15, 16); F(c, '#fff', '#7a8ad0', 4); } D.rr(c, s > 0 ? 38 : -52, -40, 14, 80, 5); D.fs(c, '#fff'); } D.line(c, [-14, 26, 14, 2, -14, -24], '#ff5a8a', 7); D.poly(c, [-18, -36, 0, -26, -16, -12]); D.fs(c, '#ff5a8a'); };
  I.m_turborescue = (c) => { D.line(c, [-46, 20, -26, 20], '#6ff0d0', 7); D.line(c, [-46, 34, -20, 34], '#6ff0d0', 7); FB.drawFace(c, 'dot', -12, -12, 27, 'happy'); FB.drawFace(c, 'mochi', 18, 14, 27, 'happy'); };
  I.m_parade = (c) => { I.crown(c); };
  I.arsenal = I.crate;
  /* worlds */
  I.gstar = (c) => { D.star(c, 0, 2, 42, 0.52); F(c, D.lin(c, -30, -30, 30, 30, '#ff9ccb', '#ffe27a', '#8af0e0'), '#8a4e06', 5); D.star(c, 0, 2, 25, 0.52); D.fs(c, '#fffbe0'); for (const s of [-1, 1]) { D.ell(c, s * 8, 0, 3, 5); D.fs(c, '#8a4e06'); } };
  I.moonz = (c) => { disc(c, '#b9c4ff', '#7a7ad8', '#3a3a8a'); c.beginPath(); c.arc(-4, 4, 22, 0.5, 5.2); c.quadraticCurveTo(-8, 2, 15, 15); c.closePath(); F(c, '#fff2a0', '#3a3a8a', 4); D.text(c, 'z', 17, -14, 28, '#fff', '#3a3a8a', 6); };
  I.w1 = (c) => { disc(c, '#8fdcff', '#c8f0ff', '#2a6a9a'); D.ell(c, 0, 24, 30, 11); D.fs(c, '#7fcf5a', '#3f7a28', 4); hexp(c, 0, -6, 20); F(c, '#ffc93c', '#8a4e06', 5); hexp(c, 0, -6, 9); D.fs(c, '#ffe9a0'); };
  I.w2 = (c) => { disc(c, '#ffd0a0', '#ff8a5a', '#8a2f14'); D.poly(c, [-32, 6, 0, -8, 34, -24, 8, 8, 4, 30, -6, 10]); F(c, '#fff', '#8a2f14', 4); D.poly(c, [0, -8, 8, 8, -6, 10]); D.fs(c, '#ffcfae'); };
  I.w3 = (c) => { disc(c, '#ffe0ec', '#ffa8c8', '#8a3a5a'); D.ell(c, 20, 4, 10, 10); D.fs(c, null, '#2f6a5c', 6); curve(c, [-26, -8], [-24, 26, 0, 26], [24, 26, 24, -8]); c.closePath(); F(c, '#a8e8d8', '#2f6a5c', 4.5); D.line(c, [-8, -18, -4, -28], '#fff', 6); D.line(c, [6, -18, 10, -28], '#fff', 6); };
  I.w4 = (c) => { disc(c, '#8a7ae8', '#4a3a9a', '#251a5a'); D.lantern(c, -8, -4, 16, '#ff9a4d', { tassel: false }); D.poly(c, [18, -24, 6, 6, 16, 6, 10, 30, 30, -2, 19, -2]); F(c, '#ffe04a', '#251a5a', 4); };
  I.w5 = (c) => { disc(c, '#1f3a8a', '#2a8a9a', '#101a4a'); curve(c, [-36, 8], [-12, -30, 6, 0], [20, 22, 38, -12]); D.fs(c, null, '#6ff0d0', 8); D.star(c, 4, -4, 17, 0.42); F(c, '#fff2a0', '#101a4a', 4); };
  I.w6 = (c) => { disc(c, '#fff2a0', '#ffb52e', '#8a4e06'); c.save(); c.scale(0.66, 0.66); I.crown(c); c.restore(); };
  for (const id of FB.ORDER) I['face_' + id] = (c) => FB.drawFace(c, id, 0, 0, 46);

  FB.drawIcon = (c, name, x, y, r) => { c.save(); c.translate(x, y); c.scale(r / 50, r / 50); (I[name] || I.star)(c); c.restore(); };
  const BUCKET = [10, 16, 24, 36, 54, 80];
  FB.icon = (c, name, x, y, r, a) => { if (r < 0.5) return; const b = BUCKET.find((v) => v >= r) || Math.ceil(r), s = D.sprite('i:' + name + b, b * 2.3, b * 2.3, D.scaleOf(c), (q) => FB.drawIcon(q, name, 0, 0, b)); s.lw = s.lh = r * 2.3; if (a != null) { const g = c.globalAlpha; c.globalAlpha = g * a; D.put(c, s, x, y); c.globalAlpha = g; } else D.put(c, s, x, y); };

  /** Cannon badge: the actual projectile on a tinted tile. */
  FB.cannonTile = (c, plane, slot, x, y, r, o) => {
    o = o || {}; const def = FB.CANNONS[plane][slot - 1], key = 'ct:' + def.id + (o.locked ? 'L' : '') + r.toFixed(0);
    const s = D.sprite(key, r * 2.4, r * 2.4, D.scaleOf(c), (q) => {
      const P = FB.PLANES[plane]; D.rr(q, -r, -r, r * 2, r * 2, r * 0.46); D.fs(q, o.locked ? D.lin(q, 0, -r, 0, r, '#b9b4c4', '#8c879c') : D.lin(q, 0, -r, 0, r, '#ffffff', FB.mix(P.col, '#ffffff', 0.45)), o.locked ? '#5d586c' : P.dark, r * 0.1);
      q.save(); D.rr(q, -r * 0.92, -r * 0.92, r * 1.84, r * 1.84, r * 0.4); q.clip(); if (o.locked) q.globalAlpha = 0.35; else { q.fillStyle = D.rad(q, 0, 0, r * 1.1, 'rgba(255,255,255,.95)', 'rgba(255,255,255,0)'); q.fillRect(-r, -r, r * 2, r * 2); }
      FB.cannonArt(q, def.id, r); q.restore();
    }); D.put(c, s, x, y);
  };
})();
