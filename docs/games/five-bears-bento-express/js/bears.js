/* bears.js - the Five Bears as a chef crew. Procedural vector rig for a front view behind a counter (or full body).
   Local space: origin at the feet, up is negative, a cub is about 100 units tall without the hat. */
(function (g) {
  'use strict';
  const BB = g.BB, D = BB.D, { lerp, clamp, mix, rgba, TAU } = BB;
  const LOOK = {
    pop: { S: 1.32, hx: 33, hy: 28.5, hY: -76, bx: 32, by: 31, bY: -34, eX: 13.2, eY: -0.5, eR: 7.6, mz: [15, 11.2, 11.5], earX: 23.5, earY: -19.5, earR: 9.6, leg: 14, legX: 15, arm: 14, shY: -52, shX: 25,
      fur: '#f3b645', light: '#ffe091', dark: '#d08a28', line: '#8f5518', belly: '#fff0c9', muzzle: '#fff0cc', ear: '#cf8a3f', nose: '#5a2f1c', iris: '#8a4a1c', brow: '#a8641c', blush: '#ff9a7a', pad: '#8a5530' },
    dot: { S: 1, hx: 34, hy: 29.5, hY: -65, bx: 21, by: 21, bY: -24, eX: 14.8, eY: 1.5, eR: 9.3, mz: [11.5, 8.4, 12.6], earX: 25, earY: -21, earR: 10.6, leg: 10, legX: 10.5, arm: 10.4, shY: -36, shX: 16,
      fur: '#f8bf4f', light: '#ffe8a4', dark: '#d8932f', line: '#94591a', belly: '#fff3d2', muzzle: '#fff3d6', ear: '#ef9f6a', nose: '#5a2f1c', iris: '#8a4517', brow: '#a8641f', blush: '#ff7f88', pad: '#7a4a2c' },
    mochi: { S: 1, hx: 35, hy: 29.5, hY: -64, bx: 23, by: 22, bY: -24, eX: 14.8, eY: 2.4, eR: 8.6, mz: [10.5, 7.6, 12.6], earX: 25, earY: -20.5, earR: 9.6, leg: 10.5, legX: 11, arm: 10.8, shY: -36, shX: 17.5,
      fur: '#fcf9f4', light: '#ffffff', dark: '#d6cdd9', line: '#91859b', belly: '#fffdf6', muzzle: '#ffffff', ear: '#ffcbd0', nose: '#3a2a2c', iris: '#4a3234', brow: '#a397a6', blush: '#ff94ab', pad: '#c9a8ac' },
    ink: { S: 1, hx: 34, hy: 29.5, hY: -64, bx: 21, by: 21, bY: -25, eX: 14.8, eY: 1, eR: 9.1, mz: [12.8, 9.4, 12], earX: 25, earY: -21, earR: 10, leg: 10.5, legX: 13, arm: 10.8, shY: -36, shX: 16,
      fur: '#45414f', light: '#77728a', dark: '#2a2733', line: '#17151d', belly: '#55516a', muzzle: '#eccb98', ear: '#6e5f6b', nose: '#241b1c', iris: '#7a441c', brow: '#17141c', blush: '#ff7f92', pad: '#8d7d88' },
    bao: { S: 1.13, hx: 35, hy: 30, hY: -68, bx: 25, by: 24, bY: -26, eX: 14.8, eY: 2.2, eR: 8.2, mz: [11.4, 8.4, 13], earX: 26, earY: -21.5, earR: 10.4, leg: 11.5, legX: 13, arm: 12, shY: -40, shX: 19,
      fur: '#fdfbf7', light: '#ffffff', dark: '#d5d0d8', line: '#5d5666', belly: '#ffffff', muzzle: '#ffffff', ear: '#5b5665', nose: '#241f26', iris: '#5e3a22', brow: '#4b4552', blush: '#ff9db2', pad: '#8d8796', limb: '#3b3744', limbLight: '#6d687a', limbLine: '#1b1922' },
  };
  BB.LOOK = LOOK;

  /* ---------- animation state ---------- */
  BB.newAnim = (seed) => ({ t: seed == null ? Math.random() * 20 : seed, blink: 0, blinkT: BB.rand(0.6, 3), ear: 0, earT: BB.rand(1, 4), tilt: 0, tiltTo: 0, tiltT: BB.rand(1, 5), sq: 0, sqv: 0, hop: 0, hopv: 0, lx: 0, ly: 0, lxT: 0, lyT: 0, lookT: BB.rand(1, 3), expr: null, exprT: 0, act: 0, actT: BB.rand(1.5, 6), work: 0, workTo: 0, chop: 0, cheer: 0, cheerTo: 0, glow: 0, wt: 0, nib: 0 });
  const A = (BB.Anim = {});
  A.squash = (a, v) => { a.sqv += v; };
  A.hop = (a, v) => { if (a.hop <= 0) a.hopv = v || 130; };
  A.express = (a, e, t) => { a.expr = e; a.exprT = t || 1; };
  A.look = (a, x, y, t) => { a.lxT = x; a.lyT = y; a.lookT = t || 1; };
  A.update = (a, id, dt) => {
    a.t += dt; a.wt += dt * a.work;
    if ((a.blinkT -= dt) <= 0) { a.blink = 1; a.blinkT = Math.random() < 0.2 ? 0.26 : BB.rand(1.8, 4.6); }
    a.blink = Math.max(0, a.blink - dt * 6.2);
    if ((a.earT -= dt) <= 0) { a.ear = 1; a.earT = BB.rand(2, 5.5); } a.ear = Math.max(0, a.ear - dt * 2.2);
    if ((a.tiltT -= dt) <= 0) { a.tiltTo = Math.abs(a.tiltTo) > 0.01 ? 0 : BB.pick([-1, 1]) * BB.rand(0.06, 0.14); a.tiltT = BB.rand(1.4, 4); } a.tilt = BB.damp(a.tilt, a.tiltTo, 6, dt);
    if ((a.lookT -= dt) <= 0) { a.lxT = BB.pick([0, 0, 0, -0.7, 0.7]); a.lyT = BB.pick([0, 0, -0.5, 0.35]); a.lookT = BB.rand(1.1, 3); }
    a.lx = BB.damp(a.lx, a.lxT, 12, dt); a.ly = BB.damp(a.ly, a.lyT, 12, dt);
    a.work = BB.damp(a.work, a.workTo, 11, dt); a.cheer = BB.damp(a.cheer, a.cheerTo, 9, dt); a.chop = Math.max(0, a.chop - dt * 5); a.glow = Math.max(0, a.glow - dt * 1.6);
    const h = Math.min(dt, 0.033); a.sqv += (-260 * a.sq - 15 * a.sqv) * h; a.sq = clamp(a.sq + a.sqv * h, -0.35, 0.35);
    if (a.hop > 0 || a.hopv > 0) { a.hop += a.hopv * h; a.hopv -= 640 * h; if (a.hop <= 0) { a.hop = 0; a.hopv = 0; A.squash(a, -3.4); } }
    if (a.exprT > 0 && (a.exprT -= dt) <= 0) a.expr = null;
    if (a.act > 0) a.act = Math.max(0, a.act - dt); else if ((a.actT -= dt) <= 0) { a.act = 1.8; a.actT = BB.rand(3, 7); }
  };

  /* ---------- cached gradients per context ---------- */
  const gc = new WeakMap();
  function grads(c, id) {
    let m = gc.get(c); if (!m) gc.set(c, (m = {})); if (m[id]) return m[id]; const L = LOOK[id];
    const ball = (x, y, r, a, b, d) => { const q = c.createRadialGradient(x, y, 1, x * 0.35, y * 0.15, r); q.addColorStop(0, a); q.addColorStop(0.5, b); q.addColorStop(0.82, mix(b, d, 0.45)); q.addColorStop(1, d); return q; };
    const bl = c.createRadialGradient(0, 0, 0, 0, 0, 9); bl.addColorStop(0, rgba(L.blush, 0.8)); bl.addColorStop(0.5, rgba(L.blush, 0.46)); bl.addColorStop(1, rgba(L.blush, 0));
    return (m[id] = { head: ball(-L.hx * 0.35, -L.hy * 0.6, L.hx * 1.32, L.light, L.fur, L.dark), body: ball(-L.bx * 0.3, -L.by * 0.5, L.bx * 1.5, L.light, L.fur, L.dark), iris: D.lg(c, 0, -L.eR, 0, L.eR, [0, '#140809'], [0.5, mix(L.iris, '#140809', 0.45)], [1, mix(L.iris, '#ffc27a', 0.3)]), blush: bl, hat: D.lg(c, -12, 0, 14, 0, '#ffffff', '#fffdf8', '#dcd3dd'), belly: ball(-3, -6, L.bx, '#ffffff', L.belly, mix(L.belly, L.dark, 0.35)) });
  }

  /* ---------- parts ---------- */
  function headPath(c, rx, ry) {
    c.beginPath(); c.moveTo(0, -ry); c.bezierCurveTo(rx * 0.6, -ry * 1.02, rx * 0.96, -ry * 0.6, rx * 0.99, ry * 0.06); c.bezierCurveTo(rx * 1.09, ry * 0.68, rx * 0.58, ry * 1.01, 0, ry);
    c.bezierCurveTo(-rx * 0.58, ry * 1.01, -rx * 1.09, ry * 0.68, -rx * 0.99, ry * 0.06); c.bezierCurveTo(-rx * 0.96, -ry * 0.6, -rx * 0.6, -ry * 1.02, 0, -ry); c.closePath();
  }
  function bodyPath(c, rx, ry) { c.beginPath(); c.moveTo(0, -ry); c.bezierCurveTo(rx * 0.75, -ry, rx * 0.98, -ry * 0.2, rx, ry * 0.3); c.bezierCurveTo(rx, ry * 0.92, rx * 0.5, ry, 0, ry); c.bezierCurveTo(-rx * 0.5, ry, -rx, ry * 0.92, -rx, ry * 0.3); c.bezierCurveTo(-rx * 0.98, -ry * 0.2, -rx * 0.75, -ry, 0, -ry); c.closePath(); }
  function limb(c, x0, y0, x1, y1, w, fill, light, line, bend, pad) {
    const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2 + Math.abs(bend) * 0.4; c.lineCap = 'round'; c.lineJoin = 'round';
    D.ell(c, x1, y1, w * 0.64 + 1.5, w * 0.62 + 1.5); D.fs(c, line); D.q(c, x0, y0, mx, my, x1, y1, line, w + 3.2); D.q(c, x0, y0, mx, my, x1, y1, fill, w);
    D.ell(c, x1, y1, w * 0.64, w * 0.62); D.fs(c, fill); c.save(); c.globalAlpha *= 0.55; D.q(c, x0 - w * 0.18, y0, mx - w * 0.2, my - w * 0.14, x1 - w * 0.2, y1 - w * 0.18, light, w * 0.3); c.restore();
    if (pad) { c.fillStyle = pad; for (let i = -1; i <= 1; i++) { D.ell(c, x1 + i * w * 0.27, y1 + w * 0.44, w * 0.09, w * 0.13); c.fill(); } }
  }
  /** Glossy eye. mode: null | 'happy' | 'star' | 'squeeze' */
  function eye(c, L, G, s, o) {
    const r = L.eR, rx = r * 0.94, ry = r * 1.08;
    if (o.mode === 'happy') { c.beginPath(); c.arc(0, r * 0.45, r * 0.92, Math.PI * 1.13, Math.PI * 1.87); c.strokeStyle = o.ink; c.lineWidth = r * 0.4; c.lineCap = 'round'; c.stroke(); return; }
    if (o.mode === 'squeeze') { c.lineJoin = 'round'; D.line(c, [s * r * 0.7, -r * 0.6, -s * r * 0.5, 0, s * r * 0.7, r * 0.6], o.ink, r * 0.36); return; }
    if (o.open < 0.18) { c.beginPath(); c.arc(0, -r * 0.3, r * 0.9, Math.PI * 0.14, Math.PI * 0.86); c.strokeStyle = o.ink; c.lineWidth = r * 0.34; c.lineCap = 'round'; c.stroke(); return; }
    const k = o.wide ? 1.1 : 1; D.ell(c, 0, 0, rx * k, ry * k); D.fs(c, '#fffdfa', rgba(o.ink, 0.6), r * 0.1);
    const ix = o.lx * r * 0.17 - s * r * 0.03, iy = o.ly * r * 0.13 + r * 0.05, ir = r * (o.wide ? 0.76 : 0.94);
    c.save(); c.translate(ix, iy); D.ell(c, 0, 0, ir * 0.88, ir * 1.02); D.fs(c, G.iris);
    if (o.mode === 'star') { D.star(c, 0, 0, ir * 0.8, 0.48, Math.sin(o.t * 5) * 0.2); D.fs(c, '#ffd84d', '#fff4bf', r * 0.1); }
    else { D.ell(c, 0, -r * 0.06, ir * 0.58, ir * 0.7); D.fs(c, '#12080a'); c.beginPath(); c.arc(0, r * 0.06, ir * 0.7, 0.55, Math.PI - 0.55); c.strokeStyle = 'rgba(255,205,140,.42)'; c.lineWidth = r * 0.13; c.stroke(); } c.restore();
    const f = 1 - o.open, up = Math.max(0, o.slant), dn = Math.max(0, -o.slant), yi = ry * (-0.56 + 1.45 * f + up * 0.6), yo = ry * (-0.56 + 1.45 * f + dn * 0.5 - up * 0.1), ym = ry * (-1.03 + 1.95 * f + up * 0.4 + dn * 0.2), cy = 2 * ym - (yi + yo) / 2, xi = -s * rx * 0.9, xo = s * rx * 0.9;
    if (f > 0.02 || o.slant) { c.beginPath(); c.moveTo(xi * 1.3, yi); c.bezierCurveTo(xi * 1.3, -ry * 1.6, xo * 1.3, -ry * 1.6, xo * 1.3, yo); c.lineTo(xo, yo); c.quadraticCurveTo(0, cy, xi, yi); c.closePath(); D.fs(c, o.skin); }
    if (o.mode !== 'star') { const hy = Math.max(iy * 0.6 - r * 0.38, ym + r * 0.42); D.ell(c, ix * 0.6 - r * 0.28, hy, r * 0.35, r * 0.38, -0.3); D.fs(c, '#fff'); D.ell(c, ix * 0.6 + r * 0.34, iy * 0.6 + r * 0.44, r * 0.18, r * 0.18); D.fs(c, '#fff'); }
    c.beginPath(); c.moveTo(xi, yi); c.quadraticCurveTo(0, cy, xo, yo); c.lineTo(xo * 1.16, yo - r * 0.1); c.strokeStyle = o.ink; c.lineWidth = r * 0.25; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }
  function mouth(c, kind, y, w, t) {
    const ln = '#5a2a1c', red = '#a8323c', ton = '#ff8f95'; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = ln; c.lineWidth = 1.7;
    if (kind === 'open' || kind === 'bigopen') { const q = kind === 'bigopen' ? 1.18 : 1; c.beginPath(); c.moveTo(-w * 0.62 * q, y); c.quadraticCurveTo(0, y + w * 0.24, w * 0.62 * q, y); c.quadraticCurveTo(w * 0.5 * q, y + w * 1.04 * q, 0, y + w * 1.06 * q); c.quadraticCurveTo(-w * 0.5 * q, y + w * 1.04 * q, -w * 0.62 * q, y); c.closePath(); D.fs(c, red, ln, 1.6); D.ell(c, 0, y + w * 0.78 * q, w * 0.34, w * 0.2); D.fs(c, ton); }
    else if (kind === 'tongue') { c.beginPath(); c.moveTo(-w * 0.5, y + w * 0.16); c.quadraticCurveTo(0, y + w * 0.42, w * 0.5, y + w * 0.04); c.stroke(); c.save(); c.translate(w * 0.3, y + w * 0.24); c.rotate(-0.25 + Math.sin(t * 5) * 0.12); c.beginPath(); c.moveTo(-w * 0.2, -w * 0.06); c.quadraticCurveTo(-w * 0.24, w * 0.44, 0, w * 0.46); c.quadraticCurveTo(w * 0.24, w * 0.44, w * 0.2, -w * 0.1); c.closePath(); D.fs(c, ton, ln, 1.3); c.restore(); }
    else if (kind === 'o') { D.ell(c, 0, y + w * 0.34, w * 0.24, w * 0.32); D.fs(c, red, ln, 1.6); }
    else if (kind === 'wavy') { c.beginPath(); c.moveTo(-w * 0.62, y + w * 0.34); c.bezierCurveTo(-w * 0.4, y, -w * 0.22, y + w * 0.05, 0, y + w * 0.34); c.bezierCurveTo(w * 0.22, y + w * 0.62, w * 0.4, y + w * 0.6, w * 0.62, y + w * 0.26); c.stroke(); }
    else if (kind === 'pout') { c.beginPath(); c.moveTo(-w * 0.36, y + w * 0.46); c.quadraticCurveTo(0, y + w * 0.06, w * 0.36, y + w * 0.46); c.stroke(); }
    else if (kind === 'chew') { D.ell(c, 0, y + w * 0.24, w * (0.36 + 0.08 * Math.sin(t * 22)), w * (0.14 + 0.12 * Math.abs(Math.sin(t * 11)))); D.fs(c, red, ln, 1.5); }
    else { c.beginPath(); c.moveTo(-w * 0.64, y - 0.8); c.quadraticCurveTo(-w * 0.34, y + w * 0.5, 0, y); c.quadraticCurveTo(w * 0.34, y + w * 0.5, w * 0.64, y - 0.8); c.stroke(); }
  }
  /** Little chef hat, accent band. */
  function hat(c, col, G, sc, t, big) {
    c.save(); c.scale(sc, sc); c.rotate(Math.sin(t * 2.2) * 0.02); const ln = '#8d8296'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-10.5, 0); c.bezierCurveTo(-11, -5, -18.5, -5, -17.5, -13); c.bezierCurveTo(-16.5, -20.5, -9, -21, -7.5, -18.5); c.bezierCurveTo(-5, -26, 7, -26, 8.5, -18.5); c.bezierCurveTo(11, -21, 18, -19.5, 18, -12.5); c.bezierCurveTo(18, -5, 11, -5, 10.5, 0); c.closePath(); D.fs(c, G.hat, ln, 2);
    D.q(c, -5, -3, -6.5, -8, -5.5, -12, 'rgba(150,135,165,.45)', 1.6); D.q(c, 5, -3, 6.2, -8, 5, -12, 'rgba(150,135,165,.45)', 1.6);
    D.rr(c, -11.5, -2.2, 23, 7, 3); D.fs(c, col, mix(col, '#3a1420', 0.45), 1.7); D.rr(c, -9, -0.9, 15, 1.8, 0.9); D.fs(c, 'rgba(255,255,255,.5)'); c.restore();
  }
  const bow = (c, y, t, k) => {
    c.save(); c.translate(0, y); c.scale(k || 1, k || 1); c.rotate(Math.sin(t * 2.6) * 0.03); c.lineJoin = 'round';
    for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.beginPath(); c.moveTo(1, -2.5); c.bezierCurveTo(7, -9.5, 17, -10.5, 18.5, -6.5); c.quadraticCurveTo(20.5, 1, 18, 7.5); c.bezierCurveTo(15, 10.5, 7, 8, 1, 3); c.closePath(); D.fs(c, '#ea3844', '#85141f', 1.9); c.fillStyle = '#fff'; for (const [x, yy, r] of [[7, -2.8, 1.5], [12.6, -5, 1.6], [12.2, 1.2, 1.7], [16.6, -1.6, 1.3], [7.4, 2.9, 1.2], [15.8, 5, 1.4]]) { D.ell(c, x, yy, r, r); c.fill(); } c.restore(); }
    D.rr(c, -4, -4.6, 8, 9.4, 3.2); D.fs(c, '#ff5a64', '#85141f', 1.9); D.ell(c, 0, 0, 1.4, 1.4); D.fs(c, '#fff'); c.restore();
  };
  function wand(c, x, y, ang, blow, t) {
    c.save(); c.translate(x, y); c.rotate(ang); D.line(c, [0, 6, 0, -13], '#a83572', 4.8); D.line(c, [0, 6, 0, -13], '#ff86bd', 2.7);
    D.ell(c, 0, -20, 7.6, 7.6); D.fs(c, 'rgba(210,240,255,.5)', '#a83572', 5); D.ell(c, 0, -20, 7.6, 7.6); D.fs(c, null, '#ff9ccb', 2.8); c.restore();
    if (blow > 0.1) { const r = 2.5 + blow * 8, bx = x + Math.sin(ang) * 20 + 8 + r * 0.5, by = y - Math.cos(ang) * 20 - 3 - blow * 3; D.ell(c, bx, by, r * (1 + Math.sin(t * 9) * 0.05), r); D.fs(c, 'rgba(255,205,232,.42)', 'rgba(255,120,185,.95)', 1.4); D.ell(c, bx - r * 0.35, by - r * 0.4, r * 0.26, r * 0.18, -0.6); D.fs(c, '#fff'); }
  }
  BB.drawCarrot = (c, x, y, ang, L, gold) => { // tip along +y
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(L / 40, L / 40); c.lineJoin = 'round';
    for (const [a, l] of [[-0.6, 13], [0.6, 13], [0, 17]]) { c.save(); c.translate(0, -17); c.rotate(a); c.beginPath(); c.moveTo(-1.5, 2); c.quadraticCurveTo(-7, -l * 0.6, 0, -l); c.quadraticCurveTo(7, -l * 0.6, 1.5, 2); c.closePath(); D.fs(c, a ? '#57a63c' : '#7fd05b', '#2c6420', 1.9); c.restore(); }
    c.beginPath(); c.moveTo(-9.5, -13); c.quadraticCurveTo(0, -21, 9.5, -13); c.quadraticCurveTo(9, 6, 1.6, 21.5); c.quadraticCurveTo(0, 23.5, -1.6, 21.5); c.quadraticCurveTo(-9, 6, -9.5, -13); c.closePath(); D.fs(c, gold ? '#ffd23f' : '#ff8f32', gold ? '#9c6a08' : '#a04608', 2.2);
    for (const [x1, y1, w] of [[-8, -6, 6], [3, 0, 5], [-5.5, 6, 4.6], [1, 12, 2.8]]) D.line(c, [x1, y1, x1 + w, y1 + 0.8], gold ? 'rgba(170,110,0,.7)' : 'rgba(180,74,8,.75)', 1.5);
    D.q(c, -5.4, -10, -5.4, 0, -2.4, 9, 'rgba(255,238,190,.85)', 2.1); c.restore();
  };

  /* ---------- expressions ---------- */
  const EX = {
    idle:   {}, focus: { slant: 0.1, open: 0.94, brow: [1.2, -0.6], mouth: 'tongue' }, proud: { mode: 'star', brow: [-1, -1.4], mouth: 'open' }, happy: { mode: 'happy', brow: [-1.6, -1.2], mouth: 'open' }, joy: { mode: 'happy', brow: [-2, -1.6], mouth: 'bigopen' },
    sweat:  { wide: true, brow: [-3.2, 1.2], mouth: 'wavy', sweat: 1 }, puff: { slant: 0.36, open: 0.86, brow: [3, -1.8], mouth: 'pout', puff: 1 }, oops: { mode: 'squeeze', brow: [-2, 1], mouth: 'wavy' }, wow: { wide: true, brow: [-2.6, -2], mouth: 'o' }, wink: { wink: 1, brow: [-1, -0.8], mouth: 'open' }, chew: { mode: 'happy', brow: [-1, -1], mouth: 'chew', puff: 0.6 }, fierce: { slant: 0.4, open: 1, brow: [2.6, -1.8], mouth: 'open' },
  };
  function drawHead(c, id, a, ex, p, o) {
    const L = LOOK[id], G = grads(c, id), panda = id === 'bao', X = EX[ex] || EX.idle, wig = a.ear > 0 ? Math.sin(a.ear * 22) * a.ear * 0.2 : 0, B = BB.BEAR[id];
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * L.earX, L.earY); c.rotate(s * wig + (ex === 'sweat' ? s * 0.32 : X.mode ? -s * 0.08 : 0)); const ec = panda ? L.limb : L.fur, el = panda ? L.limbLine : L.line;
      D.ell(c, s * 2, -3, L.earR, L.earR * 0.98); D.fs(c, ec, el, 2.2); D.ell(c, s * 1.6, -1.6, L.earR * 0.6, L.earR * 0.57); D.fs(c, L.ear);
      c.beginPath(); c.arc(s * 2, -3, L.earR * 0.8, -2.5, -1.2); D.fs(c, null, panda || id === 'ink' ? 'rgba(205,200,235,.55)' : 'rgba(255,255,255,.75)', 1.6); c.restore();
    }
    headPath(c, L.hx, L.hy); D.fs(c, G.head, L.line, 2.3);
    c.strokeStyle = rgba(id === 'ink' ? L.light : L.dark, 0.5); c.lineWidth = 1.3; c.lineCap = 'round'; // cheek fluff
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const y = 7 + i * 5; c.beginPath(); c.moveTo(s * (L.hx * 0.93 - i * 2), y); c.quadraticCurveTo(s * (L.hx * 0.85 - i * 2.4), y + 2.4, s * (L.hx * 0.82 - i * 3), y - 0.6); c.stroke(); }
    c.beginPath(); c.ellipse(0, 0, L.hx * 0.88, L.hy * 0.87, 0, Math.PI * 1.08, Math.PI * 1.4); c.strokeStyle = id === 'ink' ? 'rgba(195,190,236,.6)' : 'rgba(255,255,255,.85)'; c.lineWidth = 2.5; c.stroke();
    if (!(o && o.nohat)) { c.save(); c.translate(id === 'pop' ? 2 : 3, -L.hy + 3.5); c.rotate(0.1); hat(c, B.col, G, id === 'pop' ? 1.06 : 1, a.t); c.restore(); }
    c.save(); c.translate(a.lx * 2 + 0.6, a.ly * 1.4);
    if (panda) for (const s of [-1, 1]) { c.save(); c.translate(s * (L.eX + 1), L.eY + 1.8); c.rotate(s * 0.55); D.ell(c, 0, 0, 10.2, 12.6); D.fs(c, '#3b3744'); c.restore(); }
    const pf = X.puff || 0;
    for (const s of [-1, 1]) { c.save(); c.translate(s * L.hx * 0.68, L.eY + 12); if (pf) { D.ell(c, 0, 0, 8.6 * (0.8 + pf * 0.3), 7 * (0.8 + pf * 0.3)); D.fs(c, id === 'ink' ? '#5a5568' : mix(L.fur, '#ffb0a8', 0.35), rgba(L.line, 0.4), 1); } c.scale(1.08 + pf * 0.15, 0.8); c.fillStyle = G.blush; c.fillRect(-9, -9, 18, 18); if (X.mode) c.fillRect(-9, -9, 18, 18); c.restore(); }
    const [mw, mh, my] = L.mz; D.ell(c, 0, my + 0.4, mw, mh); if (id !== 'mochi' && !panda) { D.fs(c, L.muzzle, rgba(L.line, id === 'ink' ? 0.55 : 0.28), 1.2); D.ell(c, -mw * 0.3, my - mh * 0.42, mw * 0.4, mh * 0.26); D.fs(c, 'rgba(255,255,255,.55)'); } else D.fs(c, 'rgba(255,255,255,.9)', 'rgba(160,140,160,.26)', 1.1);
    const ink = panda ? '#0e0c12' : id === 'ink' ? '#0b0a10' : '#3a1d16', skin = panda ? '#3b3744' : id === 'pop' ? mix(L.fur, L.dark, 0.18) : L.fur;
    let open = X.open || 1, slant = X.slant || 0; if (!X.slant && id === 'ink' && !X.wide) slant = 0.16; if (!X.mode && !X.wide && id === 'pop' && !X.open) open = 0.95; if (p && p.doze && !X.mode) open -= p.doze * 0.25;
    if (a.blink > 0 && !X.mode) { const z = Math.sin(Math.min(1, a.blink) * Math.PI); open *= z > 0.4 ? 0 : 1 - z * 0.4; } // snap shut: a half-lid reads as bored
    const br = X.brow || (id === 'ink' ? [1.8, -0.6] : id === 'pop' ? [-0.9, 0.7] : [-0.3, 0.7]);
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * L.eX, L.eY); let mode = X.mode || null, op = open; if (X.wink && s > 0) mode = 'happy'; if (p && p.blow > 0.4 && s > 0 && !X.mode) op *= 0.6;
      eye(c, L, G, s, { open: op, slant, mode, wide: X.wide, ink: (mode === 'happy' || mode === 'squeeze' || op < 0.18) && (panda || id === 'ink') ? '#fff3e2' : ink, skin, lx: a.lx, ly: a.ly, t: a.t });
      const by = -L.eR * (panda ? 1.9 : 1.62) - (X.wide ? 2 : 0) - (mode ? 0.8 : 0);
      c.beginPath(); c.moveTo(-s * L.eR * 0.6, by + br[0]); c.quadraticCurveTo(0, by - 1.7 + (br[0] + br[1]) * 0.3, s * L.eR * 0.68, by + br[1]); c.strokeStyle = L.brow; c.lineWidth = id === 'ink' || id === 'pop' ? 3 : 2.2; c.lineCap = 'round'; if (!panda || ex !== 'idle') c.stroke(); c.restore();
    }
    const ny = my - mh * 0.44, nw = id === 'pop' ? 6 : 4.5;
    c.beginPath(); c.moveTo(-nw, ny - nw * 0.36); c.quadraticCurveTo(0, ny - nw * 0.95, nw, ny - nw * 0.36); c.quadraticCurveTo(nw * 0.85, ny + nw * 0.56, 0, ny + nw * 0.78); c.quadraticCurveTo(-nw * 0.85, ny + nw * 0.56, -nw, ny - nw * 0.36); c.closePath(); D.fs(c, L.nose, '#26120e', 1); D.ell(c, -nw * 0.3, ny - nw * 0.26, nw * 0.36, nw * 0.2, -0.2); D.fs(c, 'rgba(255,255,255,.85)');
    let mk = X.mouth || 'smile'; if (p && p.blow > 0.4 && !X.mode) mk = 'o'; if (p && p.nib > 0.4 && ex === 'idle') mk = 'chew'; const m0 = ny + nw * 0.78;
    if (mk === 'smile') D.line(c, [0, m0, 0, m0 + 1.6], '#5a2a1c', 1.5); mouth(c, mk, m0 + (mk === 'smile' ? 1.5 : 1.1), id === 'pop' ? 9.8 : 7.8, a.t);
    if (X.sweat) { const q = (a.t * 1.1) % 1; c.save(); c.globalAlpha *= 1 - q * 0.7; c.translate(L.hx * 0.86, -L.hy * 0.5 + q * 13); c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(5.4, 1, 0, 4.4); c.quadraticCurveTo(-5.4, 1, 0, -7); D.fs(c, '#8fd8ff', '#3b88bf', 1.3); D.ell(c, -1.2, 0, 1, 1.6); D.fs(c, '#fff'); c.restore(); }
    if (ex === 'puff') { const q = (a.t * 1.6) % 1; for (const s of [-1, 1]) { D.ell(c, s * (L.hx + 4 + q * 9), -8 - q * 9, 3 + q * 3.4, 2.6 + q * 3); D.fs(c, `rgba(255,255,255,${0.85 * (1 - q)})`, `rgba(150,120,120,${0.5 * (1 - q)})`, 1); } }
    c.restore();
  }

  /* ---------- poses: hand targets for left/right paw ---------- */
  const IDLE = { pop: [-35, -28, 35, -28], dot: [-23, -21, 23, -33], mochi: [-24, -19, 24, -19], ink: [-28, -33, 26, -40], bao: [-13, -19, 16, -21] };
  function pose(id, a, o) {
    const I = IDLE[id], t = a.t, L = LOOK[id], p = { lx: I[0], ly: I[1], rx: I[2], ry: I[3], dy: 0, rot: 0, sq: Math.sin(t * 2.7) * 0.018, blow: 0, nib: 0, doze: 0 };
    const act = a.act > 0 && a.work < 0.3 && a.cheer < 0.3 ? Math.sin((1 - a.act / 1.8) * Math.PI) : 0;
    if (id === 'ink') { const b = Math.abs(Math.sin(t * 3)); p.dy -= b * 2.2; p.rx += Math.sin(t * 3) * 2; if (act) { const q = Math.sin((1 - a.act / 1.8) * Math.PI * 3); p.rx = lerp(p.rx, 40, act); p.ry = lerp(p.ry, -44 + q * 16, act); p.lx = lerp(p.lx, -16, act); p.ly = lerp(p.ly, -40, act); p.rot += act * 0.06; } }
    if (id === 'dot') { p.dy -= Math.abs(Math.sin(t * 2.2)) * 1.5; p.rx = lerp(p.rx, 17, act); p.ry = lerp(p.ry, -45, act); p.blow = act; }
    if (id === 'mochi') { p.rot += Math.sin(t * 1.5) * 0.06; p.ly -= act * 7; p.ry -= act * 7; p.lx += act * 6; p.rx -= act * 6; p.doze = act; }
    if (id === 'bao') { p.ly = lerp(p.ly, -40, act); p.ry = lerp(p.ry, -42, act); p.nib = act; p.rot += Math.sin(t * 1.7) * 0.02; }
    if (id === 'pop') { p.rot += Math.sin(t * 1.15) * 0.028; if (act) { p.rx = lerp(p.rx, 25, act); p.ry = lerp(p.ry, -101 + Math.sin(t * 9) * 2, act); p.wipe = act; } }
    const w = a.work; // busy at the station
    if (w > 0.02) {
      const q = a.wt; let W;
      if (id === 'pop') W = [-33, -36 + Math.sin(q * 4) * 2, 30 + Math.sin(q * 7) * 8, -40 + Math.cos(q * 7) * 5];
      else if (id === 'dot') { const s = Math.sin(q * 13); W = [-14, -34 + s * 5, 16, -44 + s * 6]; p.rot += s * 0.03 * w; }
      else if (id === 'mochi') { const s = Math.abs(Math.sin(q * 5.5)); W = [-13 - s * 3, -30 + s * 7, 13 + s * 3, -30 + s * 7]; p.sq += (s - 0.5) * 0.05 * w; p.dy += (s * 2) * w; }
      else if (id === 'ink') { const s = Math.pow(Math.abs(Math.sin(q * 8)), 0.6); W = [-18, -30, 22, -62 + s * 32]; p.rot += (s - 0.5) * 0.05 * w; p.slash = s; }
      else { const s = Math.sin(q * 6); W = [-16, -26, 27 + s * 3, -48 + Math.abs(s) * 9]; }
      p.lx = lerp(p.lx, W[0], w); p.ly = lerp(p.ly, W[1], w); p.rx = lerp(p.rx, W[2], w); p.ry = lerp(p.ry, W[3], w);
    }
    if (a.chop > 0) { p.rx = lerp(p.rx, 26, a.chop); p.ry = lerp(p.ry, -24, a.chop); p.rot += 0.08 * a.chop; }
    const ch = a.cheer; if (ch > 0.02) { const s = Math.sin(t * 9 + (id.charCodeAt(1) % 5)), b = Math.abs(s); p.dy -= b * 12 * ch; p.sq += (b - 0.5) * 0.1 * ch; p.rot += Math.sin(t * 4.5) * 0.07 * ch; const X = L.hx + 7, Y = L.hY - 18 - b * 6; p.lx = lerp(p.lx, id === 'bao' ? -L.hx - 5 : -X, ch); p.ly = lerp(p.ly, id === 'bao' ? L.hY - 10 : Y, ch); p.rx = lerp(p.rx, X, ch); p.ry = lerp(p.ry, Y, ch); }
    return p;
  }

  /** Draw a chef bear. (x, y) = feet, size = pixel height of a cub. o:{expr, shadow, alpha, noLegs, gold} */
  BB.drawBear = (c, id, x, y, size, a, o) => {
    o = o || {}; const L = LOOK[id], G = grads(c, id), k = (size / 100) * L.S, p = pose(id, a, o), sq = clamp(a.sq + p.sq, -0.35, 0.35), B = BB.BEAR[id], panda = id === 'bao';
    const ex = a.expr || (a.cheer > 0.4 ? 'joy' : o.expr) || (a.work > 0.5 ? 'focus' : p.wipe > 0.5 ? 'happy' : 'idle');
    if (o.shadow !== false) D.shadow(c, x, y + 1, k * L.bx * 1.35, k * 8.5, 0.2);
    c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha; c.translate(x, y - (a.hop * size) / 100); c.scale(k * (1 - sq * 0.75), k * (1 + sq)); c.rotate(p.rot * 0.5);
    if (a.glow > 0) { const r = 70; c.fillStyle = D.rg(c, 0, -55, 10, r, `rgba(255,236,150,${0.7 * a.glow})`, 'rgba(255,236,150,0)'); c.fillRect(-r, -55 - r, r * 2, r * 2); }
    const lc = panda ? L.limb : L.fur, ll = panda ? L.limbLight : L.light, lo = panda ? L.limbLine : L.line;
    if (!o.noLegs) for (const s of [-1, 1]) { const w = L.leg, fx = s * L.legX; limb(c, s * L.bx * 0.45, -w * 1.5 + p.dy * 0.7, fx, -w * 0.72, w * 1.25, lc, ll, lo, s); D.ell(c, fx + s * 1.6, -w * 0.46, w * 0.84, w * 0.56); D.fs(c, lc, lo, 2.1); D.ell(c, fx + s * 1.6 - w * 0.2, -w * 0.68, w * 0.36, w * 0.15); D.fs(c, ll); c.fillStyle = L.pad; for (let i = -1; i <= 1; i++) { D.ell(c, fx + s * 1.6 + i * w * 0.32, -w * 0.18, w * 0.1, w * 0.13); c.fill(); } }
    c.translate(0, p.dy);
    c.save(); c.translate(0, L.bY); bodyPath(c, L.bx, L.by); D.fs(c, G.body, L.line, 2.3);
    if (panda) { c.save(); bodyPath(c, L.bx - 1, L.by - 1); c.clip(); D.ell(c, 0, -L.by * 0.86, L.bx * 1.3, L.by * 0.72); D.fs(c, L.limb); c.restore(); }
    else if (id !== 'ink') { D.ell(c, 0, L.by * 0.2, L.bx * 0.68, L.by * 0.72); D.fs(c, G.belly); }
    // apron in the bear's own colour with a paw pocket, cream belly still peeks out at the sides
    const ax = L.bx * 0.62, ay = L.by; c.beginPath(); c.moveTo(-ax * 0.62, -ay * 0.42); c.quadraticCurveTo(0, -ay * 0.28, ax * 0.62, -ay * 0.42); c.quadraticCurveTo(ax * 0.7, ay * 0.05, ax * 1.16, ay * 0.16); c.quadraticCurveTo(ax * 1.2, ay * 0.72, ax * 0.78, ay * 0.86); c.quadraticCurveTo(0, ay * 1.02, -ax * 0.78, ay * 0.86); c.quadraticCurveTo(-ax * 1.2, ay * 0.72, -ax * 1.16, ay * 0.16); c.quadraticCurveTo(-ax * 0.7, ay * 0.05, -ax * 0.62, -ay * 0.42); c.closePath();
    c.lineJoin = 'round'; D.fs(c, B.col, B.deep, 1.8); D.q(c, -ax * 0.98, ay * 0.62, 0, ay * 0.92, ax * 0.98, ay * 0.62, 'rgba(255,255,255,.55)', 1.6);
    D.line(c, [-ax * 1.14, ay * 0.18, -L.bx * 0.96, ay * 0.1], B.deep, 2.2); D.line(c, [ax * 1.14, ay * 0.18, L.bx * 0.96, ay * 0.1], B.deep, 2.2);
    c.fillStyle = 'rgba(255,255,255,.92)'; const pr = L.bx * 0.14; D.ell(c, 0, ay * 0.4, pr * 1.25, pr); c.fill(); for (let i = -1; i <= 1; i++) { D.ell(c, i * pr * 1.15, ay * 0.4 - pr * (i ? 1.2 : 1.55), pr * 0.46, pr * 0.54); c.fill(); }
    c.restore();
    D.ell(c, 0, L.hY + L.hy * 0.98, L.bx * 0.72, 4.4); D.fs(c, id === 'ink' ? 'rgba(10,8,16,.4)' : 'rgba(120,60,20,.2)');
    if (panda) { c.lineJoin = 'round'; c.beginPath(); c.moveTo(-25, -48); c.quadraticCurveTo(0, -35, 25, -48); c.lineTo(25, -38); c.quadraticCurveTo(12, -27, 1, -17); c.quadraticCurveTo(-12, -27, -25, -38); c.closePath(); D.fs(c, '#a5e0fa', '#3f86ad', 1.9); D.q(c, -18, -40, 0, -30, 18, -40, 'rgba(255,255,255,.85)', 1.5); }
    const arm = (s) => { const hx = s < 0 ? p.lx : p.rx, hy = s < 0 ? p.ly : p.ry; limb(c, s * L.shX, L.shY, hx, hy, L.arm, lc, ll, lo, s * (hy < L.hY - 14 ? 18 : hy < L.shY - 14 ? 9 : 5), L.pad); };
    const high = (s) => (s < 0 ? p.ly : p.ry) < L.hY - L.hy * 0.3 && !(id === 'pop' && p.wipe && s > 0);
    for (const s of [-1, 1]) if (high(s)) arm(s);
    if (id === 'dot') bow(c, -36, a.t);
    c.save(); c.translate(0, L.hY); c.rotate(a.tilt * (1 - a.work * 0.6) + p.rot * 0.7); if (ex === 'puff') c.translate(Math.sin(a.t * 30) * 0.5, 0); drawHead(c, id, a, ex, p, o); c.restore();
    if (id === 'dot') bow(c, -34.5, a.t);
    if (panda) { const up = a.cheer > 0.5, wk = a.work; if (up) BB.drawCarrot(c, p.rx, p.ry - 14, 0.35, 40, o.gold); else BB.drawCarrot(c, lerp((p.lx + p.rx) / 2, p.lx + 4, wk), lerp((p.ly + p.ry) / 2, p.ly - 2, wk), -0.62 + p.nib * 0.3 * Math.sin(a.t * 11), 40, o.gold); }
    if (id === 'dot') wand(c, p.rx + 2, p.ry - 2, lerp(0.35, 0.05, p.blow), p.blow, a.t);
    if (id === 'pop' && a.work > 0.3) { c.save(); c.translate(p.rx, p.ry); c.rotate(0.5 + Math.sin(a.wt * 7) * 0.25); D.line(c, [0, 6, 0, -16], '#6b3a1c', 5); D.line(c, [0, 6, 0, -16], '#b9743c', 2.8); D.rr(c, -6, -29, 12, 14, 3); D.fs(c, '#dfe6ee', '#6d7888', 1.8); D.line(c, [-2, -26, -2, -19], '#8995a5', 1.4); D.line(c, [2, -26, 2, -19], '#8995a5', 1.4); c.restore(); }
    if (id === 'mochi' && a.work > 0.3) { const s = Math.abs(Math.sin(a.wt * 5.5)); D.ell(c, 0, -26 + s * 4, 11 + s * 2, 9 - s * 2.4); D.fs(c, '#ffffff', '#a89bb5', 1.6); }
    for (const s of [-1, 1]) if (!high(s)) arm(s);
    if (id === 'ink' && (a.work > 0.4 && p.slash > 0.5 || a.chop > 0.25)) { c.save(); c.globalAlpha *= a.chop > 0.25 ? a.chop : 0.75; c.beginPath(); c.arc(10, -36, 26, -1.2, 0.55); c.strokeStyle = '#bfe6ff'; c.lineWidth = 4; c.lineCap = 'round'; c.stroke(); c.beginPath(); c.arc(10, -36, 26, -0.9, 0.5); c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.stroke(); c.restore(); }
    if (ex === 'proud' || ex === 'joy') { for (let i = 0; i < 3; i++) { const q = (a.t * 0.9 + i / 3) % 1, an = i * 2.1 + 0.6; D.sparkle(c, Math.cos(an) * (L.hx + 12), L.hY - 4 + Math.sin(an) * (L.hy + 6), 6 * Math.sin(q * Math.PI), i % 2 ? '#fff2a8' : '#ffffff', q); } }
    c.restore();
  };
  const still = Object.assign(BB.newAnim(0), { blink: 0, lx: 0.1 });
  /** Face-only icon centred at (x, y), r = half size. */
  BB.drawFace = (c, id, x, y, r, ex) => { const L = LOOK[id], k = (r * 0.9) / 36; c.save(); c.translate(x, y + r * 0.1); c.scale(k, k); if (id === 'dot') { c.translate(0, -5); drawHead(c, id, still, ex || 'idle', null, { nohat: 1 }); bow(c, 31, 0, 1.25); } else drawHead(c, id, still, ex || 'idle', null, { nohat: 1 }); c.restore(); };
  BB.stillAnim = still;
})(typeof window !== 'undefined' ? window : globalThis);
