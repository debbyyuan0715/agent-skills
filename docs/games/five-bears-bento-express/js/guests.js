/* guests.js - the travelling animal guests: 11 species, busts for the train window / tea-house counter. */
(function (g) {
  'use strict';
  const BB = g.BB, D = BB.D, { mix, rgba, lerp } = BB;
  /* fur, dark, outline, muzzle, inner ear, nose, cheeks */
  const S = {
    rabbit:   { f: '#fffaf5', d: '#dccfd6', l: '#93818f', m: '#ffffff', e: '#ffc4d0', n: '#f2829b', b: '#ffa0b4', robe: ['#7cc6e8', '#ffb35c'] },
    fox:      { f: '#ff9f55', d: '#df6f2a', l: '#8a3d12', m: '#fff6ea', e: '#5a2c1c', n: '#3a1c14', b: '#ff7a5c', robe: ['#5b8fd8', '#7bbf6a'] },
    hedgehog: { f: '#ffe6c4', d: '#dfb489', l: '#7a4f30', m: '#fff4e2', e: '#e8a884', n: '#4a2a1c', b: '#ff9f8c', robe: ['#f2789a', '#6cc1b0'], q: '#a9764c' },
    sparrow:  { f: '#c98c5a', d: '#97592c', l: '#5c3216', m: '#fff3df', e: '#8a4e28', n: '#f6a731', b: '#ff9a7a', robe: ['#ffcf5a', '#8fc8f0'] },
    cat:      { f: '#fff3e0', d: '#e0c9ac', l: '#86624a', m: '#ffffff', e: '#ffb9b0', n: '#e8788a', b: '#ffa79a', robe: ['#9b86ee', '#ff8fae'], p1: '#f3a24c', p2: '#6b5148' },
    deer:     { f: '#dda06a', d: '#b0713c', l: '#6b3c1a', m: '#fff1dc', e: '#ffcfb8', n: '#4a2418', b: '#ff9a80', robe: ['#6cb87a', '#e8707c'] },
    tanuki:   { f: '#b98d68', d: '#8a6242', l: '#4e3220', m: '#f6e6cd', e: '#6b4a34', n: '#2e1c16', b: '#ff9a80', robe: ['#4f9ad8', '#ef8a3c'], mask: '#5d4030' },
    monkey:   { f: '#d8c5b4', d: '#ab927e', l: '#6e5646', m: '#ffb7a2', e: '#ff9c8a', n: '#c4604e', b: '#ff7a68', robe: ['#e8707c', '#5b8fd8'] },
    crane:    { f: '#ffffff', d: '#d8dde8', l: '#7d8798', m: '#ffffff', e: '#e8413c', n: '#5d5348', b: '#ffb6bd', robe: ['#c9405a', '#3f5f9c'] },
    panda:    { f: '#ffffff', d: '#d8d2de', l: '#4c4656', m: '#ffffff', e: '#4a4556', n: '#221d26', b: '#ff9db2', robe: ['#6a3fa8', '#6a3fa8'] },
  };
  BB.SPECIES = Object.keys(S);
  const gc = new WeakMap();
  const grad = (c, id) => { let m = gc.get(c); if (!m) gc.set(c, (m = {})); if (!m[id]) { const q = S[id]; const r = c.createRadialGradient(-11, -16, 2, -3, -2, 42); r.addColorStop(0, mix(q.f, '#ffffff', 0.45)); r.addColorStop(0.55, q.f); r.addColorStop(1, q.d); m[id] = r; } return m[id]; };
  function eye(c, s, o) {
    const r = o.r; c.save(); c.translate(s * o.x, o.y); c.lineCap = 'round';
    if (o.m === 'happy') { c.beginPath(); c.arc(0, r * 0.5, r * 0.95, Math.PI * 1.13, Math.PI * 1.87); c.strokeStyle = o.ink; c.lineWidth = r * 0.42; c.stroke(); }
    else if (o.m === 'sleep' || o.open < 0.2) { c.beginPath(); c.arc(0, -r * 0.3, r * 0.9, Math.PI * 0.14, Math.PI * 0.86); c.strokeStyle = o.ink; c.lineWidth = r * 0.36; c.stroke(); }
    else {
      if (o.white) { D.ell(c, 0, 0, r * 1.02, r * 1.14); D.fs(c, '#fffdfa', rgba(o.ink, 0.5), r * 0.1); }
      D.ell(c, o.lx * r * 0.15, o.ly * r * 0.12, r * 0.86, r * (o.white ? 0.98 : 1.06)); D.fs(c, D.lg(c, 0, -r, 0, r, [0, '#1d0f12'], [0.6, '#3a1f1c'], [1, '#9a5a38']));
      D.ell(c, o.lx * r * 0.1 - r * 0.26, -r * 0.34, r * 0.33, r * 0.36, -0.3); D.fs(c, '#fff'); D.ell(c, r * 0.3, r * 0.42, r * 0.17); D.fs(c, '#fff');
      const sl = o.slant || 0; c.beginPath(); c.moveTo(-s * r * 0.92, -r * (0.62 - sl * 0.9)); c.quadraticCurveTo(0, -r * (1.42 - sl * 0.7), s * r * 1.08, -r * (0.6 + sl * 0.2)); if (sl > 0.3) { c.lineTo(s * r * 1.1, -r * 1.7); c.lineTo(-s * r, -r * 1.7); c.closePath(); c.fillStyle = o.skin; c.fill(); c.beginPath(); c.moveTo(-s * r * 0.92, -r * (0.62 - sl * 0.9)); c.quadraticCurveTo(0, -r * (1.42 - sl * 0.7), s * r * 1.08, -r * (0.6 + sl * 0.2)); } c.strokeStyle = o.ink; c.lineWidth = r * 0.26; c.stroke();
    }
    c.restore();
  }
  function mouth(c, k, y, t) {
    const ln = '#5a2a1c'; c.strokeStyle = ln; c.lineWidth = 1.8; c.lineCap = c.lineJoin = 'round';
    if (k === 'joy') { c.beginPath(); c.moveTo(-6, y); c.quadraticCurveTo(0, y + 2, 6, y); c.quadraticCurveTo(5, y + 10, 0, y + 10); c.quadraticCurveTo(-5, y + 10, -6, y); D.fs(c, '#a8323c', ln, 1.6); D.ell(c, 0, y + 7.4, 3, 1.8); D.fs(c, '#ff8f95'); }
    else if (k === 'eat') { D.ell(c, 0, y + 2.4, 3.6 + Math.sin(t * 20), 1.6 + 1.2 * Math.abs(Math.sin(t * 10))); D.fs(c, '#a8323c', ln, 1.5); }
    else if (k === 'flat') { c.beginPath(); c.moveTo(-4, y + 2.6); c.quadraticCurveTo(0, y + 1.4, 4, y + 3); c.stroke(); }
    else if (k === 'frown') { c.beginPath(); c.moveTo(-5, y + 5); c.quadraticCurveTo(0, y, 5, y + 5); c.stroke(); }
    else if (k === 'shout') { c.beginPath(); c.moveTo(-6, y + 7); c.quadraticCurveTo(-6, y, 0, y); c.quadraticCurveTo(6, y, 6, y + 7); c.quadraticCurveTo(0, y + 9.4, -6, y + 7); D.fs(c, '#a8323c', ln, 1.6); }
    else if (k === 'o') { D.ell(c, 0, y + 3, 2.4, 3); D.fs(c, '#a8323c', ln, 1.4); }
    else { c.beginPath(); c.moveTo(-6, y - 0.6); c.quadraticCurveTo(-3, y + 4, 0, y); c.quadraticCurveTo(3, y + 4, 6, y - 0.6); c.stroke(); }
  }
  /** Draw a guest bust; (x, y) = bottom centre at the counter line, size = height of a normal bust.
      o: {t, seed, kind, mood:0..2, act:'wait'|'eat'|'sleep'|'happy'|'angry'|'taste', head, blink, robe} */
  BB.drawGuest = (c, id, x, y, size, o) => {
    const q = S[id], k = size / 100, t = o.t + (o.seed || 0) * 9, act = o.act || 'wait', mood = o.mood || 0, kid = o.kind === 'kid', vip = o.kind === 'vip', crit = o.kind === 'critic', hs = (o.head || 1);
    const jig = act === 'angry' ? Math.sin(t * 34) * 1.4 : mood === 2 && act === 'wait' ? Math.sin(t * 22) * 0.9 : 0, bob = act === 'happy' ? -Math.abs(Math.sin(t * 8)) * 8 : act === 'sleep' ? Math.sin(t * 1.6) * 1.4 : kid && act === 'wait' ? -Math.abs(Math.sin(t * 5)) * 3.4 : Math.sin(t * 2.4) * 1.1;
    const rob = o.robe || q.robe[(o.seed || 0) > 0.5 ? 1 : 0], ks = kid ? 0.8 : o.kind === 'big' ? 1.12 : 1;
    c.save(); c.translate(x + jig * k, y); c.scale(k * ks, k * ks); c.lineJoin = 'round'; c.lineCap = 'round';
    c.save(); c.translate(0, bob * 0.45);
    if (id === 'hedgehog') { spikes(c, 0, -26, 38, 30, q); }
    // robe body with crossed collar
    const bw = o.kind === 'big' ? 38 : 31; c.beginPath(); c.moveTo(-bw, 6); c.quadraticCurveTo(-bw - 2, -30, -13, -36); c.lineTo(13, -36); c.quadraticCurveTo(bw + 2, -30, bw, 6); c.closePath(); D.fs(c, D.lg(c, -bw, -30, bw, 6, mix(rob, '#ffffff', 0.25), rob, mix(rob, '#20103a', 0.22)), mix(rob, '#20102a', 0.55), 2.4);
    if (crit) { D.poly(c, [-15, -36, 15, -36, 4, 6, -4, 6]); D.fs(c, '#fffdf6', '#c9b9d8', 1.6); for (const s of [-1, 1]) { D.poly(c, [s * 13, -37, s * 24, -26, s * 5, 2]); D.fs(c, '#4a2a86', '#2a1452', 2); } }
    else { D.poly(c, [-11, -37, 11, -37, 1, -14]); D.fs(c, id === 'sparrow' || id === 'crane' ? q.m : q.f); D.line(c, [-12, -37, 5, -8], '#fff', 5); D.line(c, [12, -37, -2, -12], '#fff', 5); D.line(c, [12, -37, -7, -5], mix(rob, '#20102a', 0.4), 1.6); }
    c.fillStyle = 'rgba(255,255,255,.34)'; if (!crit) for (const [a, b] of [[-21, -14], [20, -16], [-15, -2], [16, 0], [-24, 1]]) { D.ell(c, a, b, 2.3); c.fill(); }
    // paws resting on the counter
    const up = act === 'happy' ? -18 : act === 'angry' ? -6 - Math.abs(Math.sin(t * 16)) * 7 : 0; for (const s of [-1, 1]) { D.ell(c, s * (bw - 9), 2 + up, 7.4, 6.4); D.fs(c, id === 'tanuki' ? q.mask : id === 'panda' ? '#3b3744' : id === 'crane' ? '#fff' : q.f, q.l, 2); }
    c.restore();
    // head
    c.translate(0, -58 + bob); c.rotate((act === 'sleep' ? 0.16 : 0) + (act === 'wait' && !mood ? Math.sin(t * 1.1) * 0.05 : 0) + (act === 'happy' ? Math.sin(t * 8) * 0.08 : 0));
    if (hs !== 1) { c.translate(0, 20); c.scale(hs, hs); c.translate(0, -20); }
    head(c, id, q, act, mood, t, o, vip, crit); c.restore();
  };
  function spikes(c, x, y, rx, ry, q) { c.beginPath(); const n = 17; for (let i = 0; i <= n * 2; i++) { const a = Math.PI * (0.88 + (i / (n * 2)) * 1.24), r = i % 2 ? 1 : 1.2; c.lineTo(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r); } c.closePath(); D.fs(c, q.q, '#5e3a20', 2.4); }
  function head(c, id, q, act, mood, t, o, vip, crit) {
    const G = grad(c, id), ew = Math.sin(t * 3) * 0.03 + (Math.sin(t * 0.7) > 0.96 ? Math.sin(t * 30) * 0.12 : 0), droop = mood === 2 || act === 'angry' ? 0.32 : act === 'sleep' ? 0.4 : 0;
    let rx = 31, ry = 27; if (id === 'sparrow') { rx = 29; ry = 28; } if (id === 'crane') { rx = 25; ry = 26; } if (id === 'tanuki') { rx = 34; ry = 27; }
    // ears behind the head
    for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1);
      if (id === 'rabbit') { c.translate(12, -20); c.rotate(0.14 + ew + droop * 1.4); D.ell(c, 0, -21, 8.6, 24); D.fs(c, q.f, q.l, 2.3); D.ell(c, 0, -19, 4.6, 17); D.fs(c, q.e); }
      else if (id === 'fox' || id === 'cat') { c.translate(18, -17); c.rotate(0.3 + ew + droop); D.poly(c, [-13, 5, 1, -24, 13, 7]); D.fs(c, id === 'cat' && s > 0 ? q.p1 : id === 'cat' ? q.p2 : q.f, q.l, 2.4); D.poly(c, [-6, 2, 1, -14, 7, 4]); D.fs(c, q.e); }
      else if (id === 'deer') { D.line(c, [9, -22, 14, -40, 22, -47], '#7a4a26', 5.4); D.line(c, [13, -36, 7, -45], '#7a4a26', 5); D.line(c, [9, -22, 14, -40, 22, -47], '#c08a54', 2.6); D.line(c, [13, -36, 7, -45], '#c08a54', 2.4); c.translate(27, -13); c.rotate(1.15 + ew + droop * 0.6); D.ell(c, 0, -9, 7.4, 14); D.fs(c, q.f, q.l, 2.3); D.ell(c, 0, -8, 3.8, 9); D.fs(c, q.e); }
      else if (id === 'tanuki' || id === 'panda' || id === 'hedgehog') { c.translate(23, -18); c.rotate(ew + droop * 0.5); D.ell(c, 0, -3, id === 'hedgehog' ? 7 : 10); D.fs(c, id === 'panda' ? '#3b3744' : id === 'hedgehog' ? q.f : q.f, q.l, 2.3); D.ell(c, 0, -2, id === 'hedgehog' ? 4 : 5.6); D.fs(c, q.e); }
      else if (id === 'monkey') { D.ell(c, 31, 1, 8.4, 9.4); D.fs(c, q.m, q.l, 2.2); }
      c.restore();
    }
    if (id === 'hedgehog') spikes(c, 0, -3, 34, 30, q);
    if (id === 'monkey') for (const a of [-0.5, -0.1, 0.35]) { c.save(); c.translate(0, -23); c.rotate(a); D.ell(c, 0, -6, 4.4, 9); D.fs(c, q.f, q.l, 1.8); c.restore(); }
    if (id === 'sparrow') { for (const a of [-0.3, 0.05, 0.4]) { c.save(); c.translate(0, -25); c.rotate(a + ew); D.ell(c, 0, -7, 3.4, 9); D.fs(c, q.f, q.l, 1.8); c.restore(); } }
    c.beginPath(); c.moveTo(0, -ry); c.bezierCurveTo(rx * 0.62, -ry * 1.02, rx * 0.98, -ry * 0.55, rx, ry * 0.08); c.bezierCurveTo(rx * 1.08, ry * 0.7, rx * 0.55, ry, 0, ry); c.bezierCurveTo(-rx * 0.55, ry, -rx * 1.08, ry * 0.7, -rx, ry * 0.08); c.bezierCurveTo(-rx * 0.98, -ry * 0.55, -rx * 0.62, -ry * 1.02, 0, -ry); c.closePath(); D.fs(c, G, q.l, 2.4);
    c.save(); c.clip();
    if (id === 'fox') { for (const s of [-1, 1]) { D.ell(c, s * 21, 17, 19, 17, s * -0.4); D.fs(c, q.m); } D.ell(c, 0, 20, 14, 13); D.fs(c, q.m); }
    if (id === 'cat') { D.ell(c, 19, -22, 17, 16, 0.4); D.fs(c, q.p1); D.ell(c, -22, -20, 14, 15); D.fs(c, q.p2); }
    if (id === 'tanuki') { for (const s of [-1, 1]) { D.ell(c, s * 17, 4, 15, 10.5, s * 0.42); D.fs(c, q.mask); } D.ell(c, 0, 20, 17, 14); D.fs(c, q.m); D.ell(c, 0, -14, 6, 16); D.fs(c, mix(q.f, '#fff', 0.35)); }
    if (id === 'panda') for (const s of [-1, 1]) { D.ell(c, s * 13.4, 2, 9.4, 11.6, s * 0.55); D.fs(c, '#3b3744'); }
    if (id === 'monkey') { D.ell(c, 0, 24, 21, 21); D.fs(c, q.m); for (const s of [-1, 1]) { D.ell(c, s * 10.5, 0, 13, 13); D.fs(c, q.m); } for (let i = -3; i <= 3; i++) { D.poly(c, [i * 8 - 6, -30, i * 8 + 6, -30, i * 7.4, -13 + Math.abs(i) * 2.4]); D.fs(c, mix(q.f, q.d, 0.35)); } }
    if (id === 'sparrow') { for (const s of [-1, 1]) { D.ell(c, s * 17, 10, 15, 14); D.fs(c, q.m); D.ell(c, s * 23, 12, 6, 5.4); D.fs(c, '#6b4028'); } D.ell(c, 0, 26, 12, 10); D.fs(c, '#5c3216'); }
    if (id === 'crane') { D.ell(c, 0, -26, 17, 12); D.fs(c, '#e8413c'); }
    if (id === 'deer') { for (const [a, b] of [[-12, -17], [0, -21], [12, -17], [-6, -11], [6, -11]]) { D.ell(c, a, b, 2.4, 2); D.fs(c, '#fff3dc'); } D.ell(c, 0, 19, 15, 13); D.fs(c, q.m); }
    c.restore();
    D.q(c, -rx * 0.74, -ry * 0.36, -rx * 0.55, -ry * 0.78, -rx * 0.16, -ry * 0.86, 'rgba(255,255,255,.75)', 2.6);
    const lx = act === 'taste' ? Math.sin(t * 2) * 0.8 : Math.sin(t * 0.8) * 0.9, bl = (t * 0.31) % 1, open = bl > 0.965 ? 0 : 1, angry = act === 'angry', hap = act === 'happy' || act === 'eat' || (o.react > 0 && act === 'wait');
    c.save(); c.translate(lx * 1.6, 0);
    for (const s of [-1, 1]) { c.save(); c.translate(s * rx * 0.68, 11); c.globalAlpha *= angry ? 1 : 0.8; const bg = D.rg(c, 0, 0, 0, 9, rgba(angry ? '#ff5a4a' : q.b, 0.9), rgba(q.b, 0)); c.fillStyle = bg; c.scale(1.1, 0.75); c.fillRect(-10, -10, 20, 20); c.restore(); }
    if (id === 'hedgehog') { D.ell(c, 0, 9, 9, 7); D.fs(c, q.m); }
    const dark = id === 'tanuki' || id === 'panda';
    for (const s of [-1, 1]) { eye(c, s, { x: id === 'crane' ? 11 : 13, y: 0, r: id === 'crane' ? 6 : 7.6, m: act === 'sleep' ? 'sleep' : hap ? 'happy' : null, open: act === 'taste' ? 0 : open, slant: angry ? 0.75 : mood === 2 ? 0.45 : mood === 1 ? 0.12 : 0, ink: dark && (hap || act === 'sleep' || act === 'taste' || !open) ? '#fff3e2' : '#3a1d18', white: dark, skin: id === 'tanuki' ? q.mask : id === 'panda' ? '#3b3744' : id === 'monkey' ? q.m : q.f, lx, ly: mood ? 0.3 : -0.2 }); }
    if (id !== 'panda' && id !== 'crane' && (mood || angry)) for (const s of [-1, 1]) D.line(c, [s * 7, -10 + (angry ? 2 : 0), s * 18, -13 - (angry ? 1 : 0)], q.l, 2.4);
    // nose / beak
    if (id === 'sparrow') { c.beginPath(); c.moveTo(-6, 7); c.quadraticCurveTo(0, 3, 6, 7); c.quadraticCurveTo(3, 14, 0, 15); c.quadraticCurveTo(-3, 14, -6, 7); D.fs(c, q.n, '#8a4a0c', 1.8); if (hap) { D.ell(c, 0, 16.4, 3, 2.4); D.fs(c, '#a8323c', '#8a4a0c', 1.4); } }
    else if (id === 'crane') { const op = hap ? 2.6 : 0; D.poly(c, [-5, 8, 5, 8, 0, 27 + op]); D.fs(c, '#d9b25a', '#6b4a1a', 1.8); D.poly(c, [-5, 7, 5, 7, 0, 23 - op]); D.fs(c, '#f0cc74', '#6b4a1a', 1.6); }
    else { const ny = id === 'monkey' ? 8 : 6.6; if (id === 'monkey') { for (const s of [-1, 1]) { D.ell(c, s * 2.4, ny, 1.4, 1.1); D.fs(c, q.n); } } else { c.beginPath(); c.moveTo(-4.2, ny - 1.6); c.quadraticCurveTo(0, ny - 4, 4.2, ny - 1.6); c.quadraticCurveTo(3.4, ny + 2.4, 0, ny + 3.2); c.quadraticCurveTo(-3.4, ny + 2.4, -4.2, ny - 1.6); D.fs(c, q.n, rgba(q.l, 0.7), 1); D.ell(c, -1.2, ny - 1.4, 1.4, 0.8); D.fs(c, 'rgba(255,255,255,.85)'); }
      mouth(c, angry ? 'shout' : act === 'eat' ? 'eat' : act === 'taste' ? 'eat' : hap ? 'joy' : act === 'sleep' ? 'o' : mood === 2 ? 'frown' : mood === 1 ? 'flat' : 'smile', ny + 4, t); }
    if (id === 'cat') for (const s of [-1, 1]) for (const d of [-2, 3]) D.line(c, [s * 19, 9 + d * 0.6, s * 31, 8 + d * 1.6], 'rgba(134,98,74,.6)', 1.4);
    if (crit) { D.ell(c, 13.4, 1, 11); D.fs(c, 'rgba(220,242,255,.24)', '#8a5a08', 4.4); D.ell(c, 13.4, 1, 11); D.fs(c, null, '#ffd45a', 2.4); D.q(c, 23, 6, 31, 18, 24, 30, '#ffd45a', 1.8); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 12); c.quadraticCurveTo(s * 9, 9, s * 15, 14); c.quadraticCurveTo(s * 17, 9, s * 19, 8); c.quadraticCurveTo(s * 18, 19, s * 9, 17); c.quadraticCurveTo(s * 3, 16, 0, 12); D.fs(c, '#4a4452', '#241f2a', 1.2); } }
    c.restore();
    if ((mood === 2 && act === 'wait') || angry) { const v = t * 3; for (const [a, b, r] of [[25, -26, 0], [-24, -28, 1.4]].slice(0, angry ? 2 : 1)) { c.save(); c.translate(a, b); c.scale(1 + Math.sin(v) * 0.12, 1 + Math.sin(v) * 0.12); c.strokeStyle = '#e8322c'; c.lineWidth = 2.8; for (let i = 0; i < 4; i++) { c.save(); c.rotate((i * Math.PI) / 2 + 0.3); c.beginPath(); c.arc(6, 6, 4.4, Math.PI, Math.PI * 1.5); c.stroke(); c.restore(); } c.restore(); } }
    // accessories
    if (crit) { c.save(); c.translate(-3, -22); c.rotate(-0.1); D.rr(c, -25, -4, 50, 7, 3.5); D.fs(c, '#3c2470', '#1f0f42', 2.2); D.rr4(c, -16, -31, 32, 28, [5, 5, 0, 0]); D.fs(c, D.lg(c, -16, 0, 16, 0, '#6a45b4', '#4a2a86', '#321a62'), '#1f0f42', 2.2); D.rr(c, -16.5, -11, 33, 7, 1); D.fs(c, '#ffd45a', '#8a5a08', 1.4); D.star(c, 9, -8, 5.4); D.fs(c, '#fff', '#8a5a08', 1); c.restore(); }
    else if (vip) { c.save(); c.translate(0, id === 'deer' ? -22 : -23); D.poly(c, [-14, 2, -16, -13, -7, -5, 0, -17, 7, -5, 16, -13, 14, 2]); D.fs(c, D.lg(c, 0, -17, 0, 2, '#fff0a0', '#ffb91f'), '#8a5408', 2.2); for (const [a, b] of [[-16, -14], [0, -18], [16, -14]]) { D.ell(c, a, b, 2.4); D.fs(c, '#ff5f7c', '#8a1a34', 1); } c.restore(); }
    else if (o.kind === 'kid') { c.save(); c.translate(id === 'rabbit' ? 20 : 14, -23); c.rotate(0.3); D.line(c, [0, 0, 0, -12], '#7a4a20', 2.6); for (let i = 0; i < 4; i++) { c.save(); c.translate(0, -13); c.rotate(t * 5 + i * 1.571); D.poly(c, [0, 0, 9, -3, 7, 4]); D.fs(c, ['#ff6b5e', '#ffd84d', '#5ec1f0', '#86d36b'][i], 'rgba(60,30,20,.6)', 1); c.restore(); } c.restore(); }
    else if (o.kind === 'sleepy') { c.save(); c.translate(-2, -20); c.rotate(-0.15); c.beginPath(); c.moveTo(-23, 4); c.quadraticCurveTo(-14, -28, 22, -22); c.quadraticCurveTo(38, -18, 34, 0); c.quadraticCurveTo(28, -12, 21, 3); c.closePath(); D.fs(c, '#6f8fe0', '#33488c', 2.2); D.rr(c, -25, 0, 50, 7, 3.5); D.fs(c, '#fff', '#8a96b8', 1.8); D.ell(c, 34, 2, 5); D.fs(c, '#fff', '#8a96b8', 1.8); c.restore(); }
    else if (o.world === 3) { c.save(); c.translate(-4, -26); c.rotate(-0.12); D.rr(c, -14, -8, 28, 11, 4); D.fs(c, '#ffffff', '#8fa3b8', 2); D.line(c, [-10, -2, 10, -2], '#8fd0f2', 2); c.restore(); }
    else if (o.world === 1 && (o.seed || 0) > 0.4) BB.blossom(c, 19, -20, 8.6, '#ffb3cf', '#e0487f');
    else if (o.world === 0 && (o.seed || 0) > 0.6 && id !== 'rabbit') { c.save(); c.translate(0, -21); D.ell(c, 0, 0, 27, 6.4); D.fs(c, '#f2d48a', '#94702a', 2); c.beginPath(); c.moveTo(-14, -1); c.quadraticCurveTo(-13, -16, 0, -16); c.quadraticCurveTo(13, -16, 14, -1); c.closePath(); D.fs(c, '#ffe6a6', '#94702a', 2); D.line(c, [-13, -4, 13, -4], '#ef6a5a', 3); c.restore(); }
    else if (o.world === 2 && (o.seed || 0) > 0.55) { c.save(); c.translate(16, -19); c.rotate(0.5); for (let i = -2; i <= 2; i++) { c.save(); c.rotate(i * 0.62); D.ell(c, 0, -6, 2.6, 7); D.fs(c, '#ff6a3c', '#94300f', 1); c.restore(); } c.restore(); }
    if (o.kind === 'big' && act === 'wait') { D.q(c, 7, 19, 9, 24, 7 + Math.sin(t * 2), 27, '#a8e2ff', 3); }
  }
  /** The critic's score paddle. */
  BB.drawPaddle = (c, x, y, s, n) => { c.save(); c.translate(x, y); c.scale(s, s); D.line(c, [0, 20, 0, 56], '#6b3a1c', 9); D.line(c, [0, 20, 0, 56], '#c98a4c', 5); D.ell(c, 0, 0, 27); D.fs(c, '#fffdf4', '#b0302c', 5); D.text(c, n, 0, 1, 32, n >= 8 ? '#d8432e' : '#6b5245'); c.restore(); };
})(typeof window !== 'undefined' ? window : globalThis);
