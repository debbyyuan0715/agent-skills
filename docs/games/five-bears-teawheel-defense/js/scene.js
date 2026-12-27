/* scene.js - responsive layout, world projection, and the pre-painted courtyard / title backdrops */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, TAU = FB.TAU, W0 = FB.WORLD;

  /* ---------- layout ---------- */
  const R = (x, y, w, h) => ({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });
  FB.computeLayout = (W, H, benchN) => {
    const portrait = H > W * 1.02, L = { W, H, portrait }, N = benchN || FB.BENCH_SIZE, slots = [...Array(N).keys()];
    if (!portrait) {
      const s = (L.s = Math.min(W / 1280, H / 720)), panelW = 366 * s;
      L.panel = R(W - panelW, 0, panelW, H);
      const bx = 0, bw = W - panelW, barH = 104 * s, hud = 60 * s;
      L.bar = R(0, H - barH, bw, barH);
      L.board = R(bx, 0, bw, H - barH);
      const uy = 0.845;
      const u = Math.min((bw - 34 * s) / W0.w, (H - barH - hud - 26 * s) / (W0.h * uy));
      L.u = u; L.k = uy;
      const ww = W0.w * u, wh = W0.h * u * uy;
      L.ox = bx + (bw - ww) / 2 + 2 * s; L.oy = hud + 22 * s + (H - barH - hud - 22 * s - wh) / 2;
      // HUD chips start right of the garden gate, so arriving enemies are never hidden
      const hx = L.ox + u * 1.86; L.hpChip = R(hx, 12 * s, 196 * s, 44 * s); L.coinChip = R(hx + 204 * s, 12 * s, 108 * s, 44 * s); L.waveChip = R(hx + 320 * s, 12 * s, 124 * s, 44 * s);
      L.charmStrip = R(hx + 452 * s, 10 * s, Math.min(400 * s, bw - hx - 462 * s), 48 * s);
      L.bossBar = R(bw / 2 - 250 * s, 68 * s, 500 * s, 32 * s);
      // panel
      const px = W - panelW, pad = 18 * s, bh = 46 * s, g = 7 * s, bwid = (panelW - pad * 2 - g * 4) / 5;
      L.speedButtons = [0, 1, 2].map((i) => R(px + pad + i * (bwid + g), 14 * s, bwid, bh));
      L.muteButton = R(px + pad + 3 * (bwid + g), 14 * s, bwid, bh); L.pauseButton = R(px + pad + 4 * (bwid + g), 14 * s, bwid, bh);
      const wr = 143 * s; L.wheel = { x: px + panelW / 2, y: 73 * s + wr * 1.23, r: wr };
      L.spinButton = R(px + pad, 435 * s, panelW - pad * 2 - 74 * s, 78 * s); L.autoSpinButton = R(px + panelW - pad - 66 * s, 435 * s, 66 * s, 78 * s);
      L.info = R(px + pad, 526 * s, panelW - pad * 2, H - 526 * s - 14 * s);
      // bottom bar
      const sl = 78 * s, sg = 6 * s, by = H - barH + (barH - sl) / 2 + 2 * s;
      const sw = N > 5 ? (5 * (sl + sg)) / N - sg : sl; L.benchSlots = slots.map((i) => R(14 * s + i * (sw + sg), by, sw, sl));
      const after = 14 * s + 5 * (sl + sg);
      L.sellButton = R(after + 4 * s, by, 60 * s, sl);
      L.startWaveButton = R(bw - 172 * s, by, 160 * s, sl); L.autoButton = R(bw - 230 * s, by + 14 * s, 52 * s, sl - 28 * s);
      L.bond = R(after + 72 * s, by, bw - 238 * s - after - 72 * s, sl);
      L.bondInline = true;
    } else {
      const s = (L.s = Math.min(W / 390, H / 800)), m = 8 * s;
      const hud = 50 * s, botH = 236 * s, benchH = 66 * s;
      L.panel = R(0, H - botH, W, botH); L.bar = R(0, H - botH - benchH, W, benchH);
      L.board = R(0, 0, W, H - botH - benchH);
      const uy = 0.8, topPad = 30 * s, avail = H - botH - benchH - hud - topPad - 8 * s;
      const u = Math.min((W - 4) / W0.h, avail / (W0.w * uy)); L.u = u; L.k = uy;
      L.ox = (W - W0.h * u) / 2; L.oy = hud + topPad + (avail - W0.w * u * uy) / 2;
      L.hpChip = R(m, m, 118 * s, 36 * s); L.coinChip = R(m + 123 * s, m, 78 * s, 36 * s); L.waveChip = R(m + 206 * s, m, 76 * s, 36 * s); L.charmStrip = R(m, m + 40 * s, 250 * s, 24 * s);
      const tb = Math.max(36, 39 * s); L.muteButton = R(W - m * 0.6 - tb * 2 - 4 * s, m - 2 * s, tb, tb); L.pauseButton = R(W - m * 0.6 - tb, m - 2 * s, tb, tb);
      L.bossBar = R(22 * s, H - botH - benchH - 34 * s, 252 * s, 23 * s);
      const sl = 56 * s, sg = 5 * s, by = H - botH - benchH + 5 * s;
      const sw = N > 5 ? (5 * (sl + sg)) / N - sg : sl; L.benchSlots = slots.map((i) => R(m + i * (sw + sg), by, sw, sl));
      L.sellButton = R(W - m - 56 * s, by, 56 * s, sl);
      const wr = 92 * s, cx = m + wr * 1.13, top = H - botH; L.wheel = { x: cx, y: top + 16 * s + wr * 1.16, r: wr };
      const rx = cx + wr * 1.17 + 4 * s, rw = W - rx - m;
      L.info = R(rx, top + 8 * s, rw, 52 * s);
      const sb = (rw - 8 * s) / 3; L.speedButtons = [0, 1, 2].map((i) => R(rx + i * (sb + 4 * s), top + 66 * s, sb, 42 * s));
      L.startWaveButton = R(rx, top + 113 * s, rw - 50 * s, 50 * s); L.autoButton = R(rx + rw - 46 * s, top + 113 * s, 46 * s, 50 * s);
      L.spinButton = R(rx, top + 168 * s, rw - 50 * s, 62 * s); L.autoSpinButton = R(rx + rw - 46 * s, top + 168 * s, 46 * s, 62 * s);
      L.bond = R(3 * s, L.oy + 5.52 * u * uy - 60 * s, 27 * s, 132 * s); L.bondVertical = true;
    }
    // world projection: portrait transposes the world, so distances (and balance) are identical
    L.project = portrait ? (x, y) => ({ x: L.ox + y * L.u, y: L.oy + x * L.u * L.k }) : (x, y) => ({ x: L.ox + x * L.u, y: L.oy + y * L.u * L.k });
    L.cells = [];
    for (let c = 0; c < FB.COLS; c++) for (let r = 0; r < FB.ROWS; r++) {
      const w = FB.cellPos(c, r), p = L.project(w.x, w.y);
      L.cells.push({ col: c, row: r, x: p.x - L.u / 2, y: p.y - (L.u * L.k) / 2, w: L.u, h: L.u * L.k, cx: p.x, cy: p.y });
    }
    const t = Math.min(W, H); // title / overlay buttons
    if (portrait) { const s = L.s; L.playButton = R(W / 2 - 92 * s, H - 94 * s, 184 * s, 74 * s); L.continueButton = R(W / 2 + 100 * s, H - 88 * s, 74 * s, 62 * s); L.ngButton = R(W / 2 - 174 * s, H - 88 * s, 74 * s, 62 * s); L.titleMute = R(W - 54 * s, 40 * s, 44 * s, 42 * s); L.diffButtons = [0, 1, 2].map((i) => R(W / 2 + (i * 114 - 170) * s, H - 154 * s, 112 * s, 48 * s)); L.titleIcons = [0, 1, 2].map((i) => R(10 * s + i * 50 * s, 40 * s, 44 * s, 42 * s)); }
    else { const s = L.s; L.playButton = R(120 * s + (W - 1280 * s) * 0.18, 426 * s + (H - 720 * s) / 2, 240 * s, 88 * s); L.continueButton = R(L.playButton.x + 254 * s, L.playButton.y + 5 * s, 98 * s, 78 * s); L.ngButton = R(L.playButton.x - 98 * s, L.playButton.y + 5 * s, 84 * s, 78 * s); L.titleMute = R(W - 74 * s, 14 * s, 56 * s, 50 * s); L.diffButtons = [0, 1, 2].map((i) => R(L.playButton.x + (i * 108 - 40) * s, L.playButton.y - 70 * s, 102 * s, 54 * s)); L.titleIcons = [0, 1, 2].map((i) => R(W - (136 + i * 62) * s, 14 * s, 56 * s, 50 * s)); }
    const s = L.s, cw = portrait ? 340 * s : 480 * s, ch = portrait ? 410 * s : 430 * s, oy = (H - ch) / 2;
    L.card = R((W - cw) / 2, oy, cw, ch);
    const b = portrait ? 68 * s : 86 * s, gap = portrait ? 11 * s : 16 * s, yy = oy + ch - b - 24 * s;
    L.row = (keys, y) => { const o = {}, x0 = W / 2 - (b * keys.length + gap * (keys.length - 1)) / 2; keys.forEach((k, i) => { o[k] = R(x0 + i * (b + gap), (y == null ? yy : y) - (k === 'main' ? 8 * s : 0), b, b + (k === 'main' ? 8 * s : 0)); }); return o; };
    L.overlayButtons = L.row(['restart', 'main', 'settings', 'home']); L.btnSize = b;
    L.min = t;
    return L;
  };

  /* ---------- scenery props (px units; u = one tile) ---------- */
  const lg = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const Prop = (FB.Prop = {});
  Prop.rock = (c, x, y, r, col) => {
    D.softShadow(c, x + r * 0.1, y + r * 0.1, r * 1.15, r * 0.5, 0.35);
    c.beginPath(); c.moveTo(x - r, y); c.bezierCurveTo(x - r, y - r * 0.8, x - r * 0.4, y - r * 1.05, x, y - r * 0.95); c.bezierCurveTo(x + r * 0.7, y - r * 0.9, x + r, y - r * 0.5, x + r, y); c.bezierCurveTo(x + r * 0.6, y + r * 0.36, x - r * 0.6, y + r * 0.36, x - r, y); c.closePath();
    D.fs(c, lg(c, x - r, y - r, x + r * 0.6, y + r * 0.3, '#d9d9cf', col || '#a3a79f', '#747a74'), '#565c56', Math.max(1, r * 0.09));
    D.ell(c, x - r * 0.25, y - r * 0.72, r * 0.45, r * 0.16, -0.1); D.fs(c, 'rgba(126,168,84,.8)');
  };
  Prop.bush = (c, x, y, r, col, flower) => {
    D.softShadow(c, x, y, r * 1.2, r * 0.42, 0.35);
    const pts = [[-0.7, -0.3, 0.5], [0.7, -0.3, 0.5], [0, -0.35, 0.72], [-0.35, -0.72, 0.5], [0.38, -0.7, 0.48]], dark = FB.mix(col, '#1c3a1c', 0.45);
    for (const [a, b, q] of pts) { D.ell(c, x + a * r, y + b * r, q * r + r * 0.07, q * r * 0.92 + r * 0.07); D.fs(c, dark); }
    for (const [a, b, q] of pts) { D.ell(c, x + a * r, y + b * r, q * r, q * r * 0.92); D.fs(c, col); }
    for (const [a, b, q] of pts) { D.ell(c, x + a * r - q * r * 0.22, y + b * r - q * r * 0.32, q * r * 0.56, q * r * 0.42); D.fs(c, FB.rgba(FB.mix(col, '#f4ffb8', 0.55), 0.55)); }
    if (flower) for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * 0.75 * Math.sqrt((i + 1) / 9); D.ell(c, x + Math.cos(a) * q, y - r * 0.45 + Math.sin(a) * q * 0.7, r * 0.12, r * 0.12); D.fs(c, flower, 'rgba(120,30,60,.35)', 0.8); D.ell(c, x + Math.cos(a) * q, y - r * 0.45 + Math.sin(a) * q * 0.7, r * 0.04, r * 0.04); D.fs(c, '#fff3a8'); }
  };
  Prop.tree = (c, x, y, r, kind) => { // kind: 'sakura' | 'maple'
    const pal = kind === 'maple' ? ['#a93622', '#de5a34', '#ff9550'] : ['#d2718f', '#f7a9c0', '#ffd9e4'];
    D.softShadow(c, x, y, r * 1.2, r * 0.36, 0.42);
    c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - r * 0.1, y - r * 0.6, x + r * 0.14, y - r * 0.8, x, y - r * 1.4); c.moveTo(x + r * 0.03, y - r * 0.75); c.quadraticCurveTo(x + r * 0.4, y - r * 1.0, x + r * 0.55, y - r * 1.4); c.moveTo(x, y - r * 0.85); c.quadraticCurveTo(x - r * 0.34, y - r * 1.05, x - r * 0.5, y - r * 1.4);
    c.strokeStyle = '#4a2a1a'; c.lineWidth = r * 0.27; c.stroke(); c.strokeStyle = '#875636'; c.lineWidth = r * 0.16; c.stroke();
    const blobs = [[-0.75, -1.4, 0.48], [0.78, -1.42, 0.48], [0, -1.32, 0.5], [-0.4, -1.86, 0.55], [0.42, -1.88, 0.53], [0, -2.15, 0.45]], rng = FB.makeRng((x * 3 + y) | 0);
    for (const [a, b, q] of blobs) { D.ell(c, x + a * r, y + b * r, q * r + r * 0.06, q * r * 0.86 + r * 0.06); D.fs(c, pal[0]); }
    for (const [a, b, q] of blobs) { D.ell(c, x + a * r, y + b * r, q * r, q * r * 0.86); D.fs(c, pal[1]); }
    for (const [a, b, q] of blobs) { D.ell(c, x + a * r - q * r * 0.18, y + b * r - q * r * 0.24, q * r * 0.62, q * r * 0.48); D.fs(c, FB.rgba(pal[2], 0.7)); for (let i = 0; i < 9; i++) { const an = rng() * TAU, d = q * r * (0.4 + rng() * 0.62); D.ell(c, x + a * r + Math.cos(an) * d, y + b * r + Math.sin(an) * d * 0.86, r * 0.055, r * 0.045, an); D.fs(c, rng() > 0.45 ? pal[2] : pal[0]); } }
  };
  Prop.lantern = (c, x, y, h) => { // stone garden lantern
    const w = h * 0.42, st = '#5a605e', f = lg(c, x - w, 0, x + w, 0, '#dcdcd0', '#a9ada5', '#7a807c'), lw = Math.max(1, h * 0.025);
    D.softShadow(c, x, y, w * 1.05, w * 0.4, 0.42); c.lineJoin = 'round';
    D.rr(c, x - w * 0.62, y - h * 0.12, w * 1.24, h * 0.14, 3); D.fs(c, f, st, lw);
    D.rr(c, x - w * 0.24, y - h * 0.46, w * 0.48, h * 0.36, 2); D.fs(c, f, st, lw);
    D.rr(c, x - w * 0.6, y - h * 0.54, w * 1.2, h * 0.1, 3); D.fs(c, f, st, lw);
    D.rr(c, x - w * 0.42, y - h * 0.76, w * 0.84, h * 0.23, 2); D.fs(c, f, st, lw);
    D.rr(c, x - w * 0.23, y - h * 0.725, w * 0.46, h * 0.155, 2); D.fs(c, '#ffdc7a', '#a8641c', lw);
    c.beginPath(); c.moveTo(x - w * 0.95, y - h * 0.73); c.quadraticCurveTo(x - w * 0.35, y - h * 0.8, x, y - h * 0.96); c.quadraticCurveTo(x + w * 0.35, y - h * 0.8, x + w * 0.95, y - h * 0.73); c.quadraticCurveTo(x, y - h * 0.8, x - w * 0.95, y - h * 0.73); c.closePath(); D.fs(c, f, st, lw);
    D.ell(c, x, y - h * 0.97, w * 0.13, h * 0.045); D.fs(c, '#c6c8bd', st, lw);
    D.ell(c, x - w * 0.34, y - h * 0.81, w * 0.3, h * 0.028, -0.25); D.fs(c, 'rgba(126,168,84,.75)');
  };
  Prop.bamboo = (c, x, y, h, n) => {
    for (let i = 0; i < n; i++) {
      const bx = x + (i - (n - 1) / 2) * h * 0.13, hh = h * (0.78 + ((i * 37) % 10) / 30), w = h * 0.055, lean = ((i * 53) % 7 - 3) * h * 0.012;
      c.lineCap = 'butt'; c.beginPath(); c.moveTo(bx, y); c.lineTo(bx + lean, y - hh); c.strokeStyle = '#33612a'; c.lineWidth = w + 2; c.stroke(); c.strokeStyle = i % 2 ? '#86bd55' : '#6fa948'; c.lineWidth = w; c.stroke();
      c.beginPath(); c.moveTo(bx - w * 0.2, y); c.lineTo(bx + lean - w * 0.2, y - hh); c.strokeStyle = 'rgba(230,255,190,.5)'; c.lineWidth = w * 0.24; c.stroke();
      for (let q = 1; q < 6; q++) { const yy = y - (hh * q) / 6, xx = bx + (lean * q) / 6; c.beginPath(); c.moveTo(xx - w * 0.62, yy); c.lineTo(xx + w * 0.62, yy); c.strokeStyle = '#33612a'; c.lineWidth = 1.5; c.stroke(); if (q > 2) for (const s of [-1, 1]) { c.save(); c.translate(xx, yy); c.rotate(s > 0 ? 0.5 : Math.PI - 0.5); FB.Icon.leaf(c, h * 0.1, 0, h * 0.075, '#7cbb4e', '#33612a'); c.restore(); } }
    }
  };
  /** Pop's tea house, the thing to defend. (x,y) = middle of its front step. */
  Prop.teaHouse = (c, x, y, w) => {
    const h = w * 0.62, wl = w * 0.42, lw = Math.max(1.2, w * 0.014), dk = '#4b2814';
    D.softShadow(c, x, y + h * 0.02, w * 0.62, h * 0.16, 0.45); c.lineJoin = 'round';
    c.fillStyle = '#5f3519'; c.fillRect(x - w * 0.44, y - h * 0.1, w * 0.88, h * 0.1);
    D.rr(c, x - w * 0.5, y - h * 0.18, w, h * 0.11, 3); D.fs(c, lg(c, 0, y - h * 0.18, 0, y - h * 0.07, '#e8b272', '#b67a3f'), dk, lw);
    D.rr(c, x - w * 0.16, y - h * 0.06, w * 0.32, h * 0.1, 3); D.fs(c, '#b9bcb2', '#5a605e', lw);
    c.beginPath(); c.rect(x - wl, y - h * 0.72, wl * 2, h * 0.55); D.fs(c, lg(c, 0, y - h * 0.72, 0, y - h * 0.18, '#8a532a', '#a9693a'), dk, lw);
    const pw = (wl * 2) / 4; // shoji: two closed panels each side, warm open doorway in the middle
    for (const i of [0, 3]) { const px = x - wl + i * pw + pw * 0.08, py = y - h * 0.66; c.beginPath(); c.rect(px, py, pw * 0.84, h * 0.46); D.fs(c, '#fff6df', dk, lw); c.beginPath(); for (let q = 1; q < 3; q++) { c.moveTo(px + (pw * 0.84 * q) / 3, py); c.lineTo(px + (pw * 0.84 * q) / 3, py + h * 0.46); } for (let q = 1; q < 4; q++) { c.moveTo(px, py + (h * 0.46 * q) / 4); c.lineTo(px + pw * 0.84, py + (h * 0.46 * q) / 4); } D.fs(c, null, '#a87245', lw * 0.6); }
    c.beginPath(); c.rect(x - pw, y - h * 0.66, pw * 2, h * 0.48); D.fs(c, lg(c, 0, y - h * 0.66, 0, y - h * 0.18, '#ffd98a', '#e08e3e'), dk, lw);
    D.ell(c, x, y - h * 0.24, pw * 0.8, h * 0.05); D.fs(c, '#8a4e24', dk, lw * 0.8); // low tea table + pot
    D.ell(c, x, y - h * 0.325, pw * 0.27, h * 0.07); D.fs(c, '#5cb8a8', '#17403c', lw * 0.8); D.ell(c, x, y - h * 0.4, pw * 0.08, h * 0.02); D.fs(c, '#ffd25a', '#17403c', lw * 0.6); for (const s of [-1, 1]) { D.ell(c, x + s * pw * 0.5, y - h * 0.27, pw * 0.11, h * 0.03); D.fs(c, '#fff', '#7a4a26', lw * 0.6); }
    for (const [i, cl] of ['#4a6fb5', '#5a82c8', '#4a6fb5'].entries()) { const nx = x - pw + (i * pw * 2) / 3; c.beginPath(); c.moveTo(nx + 1, y - h * 0.67); c.lineTo(nx + (pw * 2) / 3 - 1, y - h * 0.67); c.lineTo(nx + (pw * 2) / 3 - 2, y - h * 0.52); c.quadraticCurveTo(nx + pw / 3, y - h * 0.5, nx + 2, y - h * 0.52); c.closePath(); D.fs(c, cl, '#22396b', lw * 0.7); FB.Icon.leaf(c, nx + pw / 3, y - h * 0.59, h * 0.035, '#fff', '#fff'); }
    c.beginPath(); c.moveTo(x - w * 0.6, y - h * 0.68); c.quadraticCurveTo(x - w * 0.42, y - h * 0.84, x - w * 0.3, y - h * 1.12); c.lineTo(x + w * 0.3, y - h * 1.12); c.quadraticCurveTo(x + w * 0.42, y - h * 0.84, x + w * 0.6, y - h * 0.68); c.quadraticCurveTo(x, y - h * 0.8, x - w * 0.6, y - h * 0.68); c.closePath();
    D.fs(c, lg(c, 0, y - h * 1.12, 0, y - h * 0.68, '#7d92a6', '#4f6478', '#384859'), '#1f2a36', lw * 1.2);
    c.save(); c.clip(); c.strokeStyle = 'rgba(20,30,40,.45)'; c.lineWidth = lw * 0.8; for (let i = -7; i <= 7; i++) { c.beginPath(); c.moveTo(x + i * w * 0.045, y - h * 1.12); c.quadraticCurveTo(x + i * w * 0.062, y - h * 0.9, x + i * w * 0.088, y - h * 0.68); c.stroke(); } c.strokeStyle = 'rgba(210,228,240,.25)'; for (let q = 1; q < 4; q++) { c.beginPath(); c.moveTo(x - w * 0.6, y - h * (0.68 + q * 0.1)); c.quadraticCurveTo(x, y - h * (0.8 + q * 0.085), x + w * 0.6, y - h * (0.68 + q * 0.1)); c.stroke(); } c.restore();
    D.rr(c, x - w * 0.33, y - h * 1.18, w * 0.66, h * 0.09, 4); D.fs(c, '#93a7ba', '#1f2a36', lw);
  };
  Prop.shoji = (c, x, y, w, h, cols, rows) => {
    c.beginPath(); c.rect(x, y, w, h); D.fs(c, lg(c, 0, y, 0, y + h, '#fffdf2', '#fbeecb'), '#6b3d1e', Math.max(2, w * 0.035));
    c.beginPath(); for (let i = 1; i < cols; i++) { c.moveTo(x + (w * i) / cols, y); c.lineTo(x + (w * i) / cols, y + h); } for (let i = 1; i < rows; i++) { c.moveTo(x, y + (h * i) / rows); c.lineTo(x + w, y + (h * i) / rows); } D.fs(c, null, '#b27c4c', Math.max(1.2, w * 0.014));
  };

  const ground = (c, x, y, w, h, seed) => {
    c.fillStyle = lg(c, 0, y, 0, y + h, '#b9d883', '#9cc569', '#84b257'); c.fillRect(x, y, w, h);
    const rng = FB.makeRng(seed), n = (w * h) / 420;
    for (let i = 0; i < n / 7; i++) { c.fillStyle = rng() > 0.5 ? 'rgba(210,236,140,.22)' : 'rgba(86,136,56,.13)'; D.ell(c, x + rng() * w, y + rng() * h, 20 + rng() * 50, 10 + rng() * 20); c.fill(); }
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const px = x + rng() * w, py = y + rng() * h, q = rng(); if (q < 0.86) { c.strokeStyle = q < 0.45 ? 'rgba(72,120,44,.42)' : 'rgba(224,246,152,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(px - 2, py); c.lineTo(px - 3, py - 4); c.moveTo(px, py); c.lineTo(px, py - 5.5); c.moveTo(px + 2, py); c.lineTo(px + 3.4, py - 4); c.stroke(); } else { c.fillStyle = ['#fff', '#ffd1e0', '#ffe98a'][(rng() * 3) | 0]; for (let k = 0; k < 4; k++) { D.ell(c, px + Math.cos(k * 1.57) * 1.7, py + Math.sin(k * 1.57) * 1.5, 1.2, 1.1); c.fill(); } } }
  };

  /* ---------- courtyard backdrop ---------- */
  FB.paintCourtyard = (c, L) => {
    const { u, k, s } = L, B = L.board, P = L.project, rng = FB.makeRng(77);
    ground(c, B.x, B.y, B.w, B.h, 5);
    // back fence / house wall along the top edge
    const top = P(0, 0).y - u * (L.portrait ? 0.15 : 0.1), fh = Math.max(top, 40 * s);
    c.fillStyle = lg(c, 0, 0, 0, fh, '#7c4a26', '#a86a3a'); c.fillRect(B.x, 0, B.w, fh);
    const pw = Math.max(56 * s, u * 0.95), np = Math.ceil(B.w / pw);
    for (let i = 0; i < np; i++) { const x = B.x + i * pw; if (i % 4 === 3) { c.fillStyle = lg(c, x, 0, x + pw, 0, '#8d5730', '#b27643', '#8d5730'); c.fillRect(x + 3, 0, pw - 6, fh); } else Prop.shoji(c, x + 3, -fh * 0.25, pw - 6, fh * 1.13, 3, 4); }
    c.fillStyle = 'rgba(60,28,10,.28)'; c.fillRect(B.x, 0, B.w, fh * 0.32);
    c.fillStyle = lg(c, 0, fh - 5 * s, 0, fh + 13 * s, '#efc083', '#b67a3f'); c.fillRect(B.x, fh - 5 * s, B.w, 15 * s); c.fillStyle = '#5d3216'; c.fillRect(B.x, fh + 10 * s, B.w, 3 * s); c.fillStyle = 'rgba(40,50,20,.22)'; c.fillRect(B.x, fh + 13 * s, B.w, 9 * s);
    c.strokeStyle = 'rgba(90,48,20,.45)'; c.lineWidth = 1.2; for (let x = B.x + 30 * s; x < B.x + B.w; x += 62 * s) { c.beginPath(); c.moveTo(x, fh - 5 * s); c.lineTo(x, fh + 10 * s); c.stroke(); }

    // koi pond in the right-hand garden
    const pond = P(10.65, 3.15), prx = (L.portrait ? 1.35 : 0.82) * u, pry = (L.portrait ? 0.62 : 1.45) * u * k;
    for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; Prop.rock(c, pond.x + Math.cos(a) * prx * 1.05, pond.y + Math.sin(a) * pry * 1.05 + 3, u * (0.13 + rng() * 0.07), ['#a3a79f', '#b5b0a2', '#959c9c'][i % 3]); }
    D.ell(c, pond.x, pond.y, prx, pry); D.fs(c, lg(c, 0, pond.y - pry, 0, pond.y + pry, '#8fdce0', '#4fb0c4', '#2f86a4'), '#24687e', 2);
    D.ell(c, pond.x - prx * 0.25, pond.y - pry * 0.5, prx * 0.5, pry * 0.12, -0.1); D.fs(c, 'rgba(255,255,255,.4)');
    for (const [a, b, r] of [[0.45, 0.55, 0.17], [0.18, 0.72, 0.13], [-0.5, -0.5, 0.14]]) { const x = pond.x + prx * a, y = pond.y + pry * b; c.beginPath(); c.moveTo(x, y); c.ellipse(x, y, r * u, r * u * 0.62, 0, 0.35, TAU - 0.1); c.closePath(); D.fs(c, '#6cb04a', '#2f6420', 1.4); }
    FB.Icon.lotus(c, pond.x + prx * 0.45, pond.y + pry * 0.5, u * 0.13); L.pond = { x: pond.x, y: pond.y, rx: prx, ry: pry };

    // garden path: bed of raked gravel with stepping stones
    const line = () => { c.beginPath(); FB.PATH.forEach((p, i) => { const q = P(p[0], p[1]); if (i) c.lineTo(q.x, q.y); else { const z = P(p[0], p[1] - 0.6); c.moveTo(z.x, z.y); } }); };
    c.save(); c.beginPath(); c.rect(B.x, fh + 11 * s, B.w, B.h); c.clip();
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const [w, col, dy] of [[0.98, 'rgba(52,84,32,.4)', 5], [0.94, '#8f7a52', 2], [0.88, '#e9d7ab', 0], [0.76, '#f4e6c2', 0]]) { c.save(); c.translate(0, dy * s); line(); c.strokeStyle = col; c.lineWidth = w * u * (0.5 + k / 2); c.stroke(); c.restore(); }
    for (let i = 0; i < FB.PATH_LEN * 26; i++) { const p = FB.pathAt(rng() * FB.PATH_LEN), o = (rng() - 0.5) * 0.74, q = P(p.x - p.dy * o, p.y + p.dx * o); c.fillStyle = rng() > 0.5 ? 'rgba(168,140,92,.4)' : 'rgba(255,255,255,.65)'; D.ell(c, q.x, q.y, 1 + rng() * 1.3, 0.8 + rng() * 0.8); c.fill(); }
    for (let d = 0.25; d < FB.PATH_LEN - 0.2; d += 0.68) {
      const p = FB.pathAt(d), o = (rng() - 0.5) * 0.16, q = P(p.x - p.dy * o, p.y + p.dx * o), r = u * (0.25 + rng() * 0.045), a = (rng() - 0.5) * 0.5;
      D.ell(c, q.x, q.y + 3 * s, r * 1.06, r * 0.72, a); D.fs(c, 'rgba(96,74,40,.5)'); D.ell(c, q.x, q.y, r, r * 0.66, a); D.fs(c, lg(c, q.x - r, q.y - r, q.x + r, q.y + r, '#eceade', '#c6c5b8', '#a2a398'), '#807f70', 1.4); D.ell(c, q.x - r * 0.2, q.y - r * 0.2, r * 0.5, r * 0.2, a); D.fs(c, 'rgba(255,255,255,.55)');
    }
    c.restore();

    if (!L.portrait) { // red garden gate where the troublemakers sneak in
      const q = P(1, 0), w = u * 1.02, gy = fh + 14 * s, gh = gy - 18 * s; c.fillStyle = lg(c, 0, gy - gh, 0, gy, '#2a1220', '#5a3040'); c.fillRect(q.x - w / 2, gy - gh, w, gh);
      for (const e of [-1, 1]) D.wood(c, q.x + e * w * 0.5 - 6 * s, gy - gh - 6 * s, 12 * s, gh + 9 * s, 3, { base: '#c8402f', vertical: true, knot: false, edge: '#5e1410' });
      D.wood(c, q.x - w * 0.74, gy - gh - 3 * s, w * 1.48, 11 * s, 4, { base: '#c8402f', knot: false, edge: '#5e1410' });
    }

    if (L.portrait) { // the gate seen from the side: a red arch on the left edge
      const q = P(1, 0), h = u * 0.62, g = c.createRadialGradient(0, q.y, 2, 0, q.y, u * 0.72); g.addColorStop(0, 'rgba(52,22,52,.95)'); g.addColorStop(0.55, 'rgba(82,38,72,.7)'); g.addColorStop(1, 'rgba(82,38,72,0)'); c.fillStyle = g; c.fillRect(0, q.y - u * 0.8, u * 0.8, u * 1.6);
      c.lineCap = 'round'; c.beginPath(); c.ellipse(0, q.y, u * 0.3, h, 0, -Math.PI / 2, Math.PI / 2); D.fs(c, null, '#5e1410', u * 0.17); D.fs(c, null, '#d8483a', u * 0.1);
    }
    // tatami platforms: one per pocket
    for (let pk = 0; pk < 3; pk++) {
      const cells = L.cells.filter((q) => (q.col >> 1) === pk), x0 = Math.min(...cells.map((q) => q.x)), y0 = Math.min(...cells.map((q) => q.y)), x1 = Math.max(...cells.map((q) => q.x + q.w)), y1 = Math.max(...cells.map((q) => q.y + q.h)), e = 2 * s, th = 9 * s;
      c.fillStyle = 'rgba(40,50,16,.35)'; D.rr(c, x0 - e, y0 + th, x1 - x0 + e * 2, y1 - y0 + e + 7 * s, 9 * s); c.fill();
      D.rr(c, x0 - e, y0 - e, x1 - x0 + e * 2, y1 - y0 + e * 2 + th, 8 * s); D.fs(c, '#7a4522', '#46230d', 2);
      D.rr(c, x0 - e, y0 - e, x1 - x0 + e * 2, y1 - y0 + e * 2, 8 * s); D.fs(c, '#c08549', '#5d3216', 2);
      for (const q of cells) {
        const g = 2.6 * s, x = q.x + g, y = q.y + g, w = q.w - g * 2, h = q.h - g * 2, alt = (q.col + q.row) % 2;
        D.rr(c, x, y, w, h, 5 * s); D.fs(c, alt ? '#dfe3a2' : '#e9e6b0', '#8d8a4e', 1.3);
        c.save(); c.clip(); c.lineWidth = 1; for (let i = 0; i < (alt ? w : h); i += 3.4) { c.strokeStyle = i % 2 > 1 ? 'rgba(136,140,66,.3)' : 'rgba(255,255,225,.5)'; c.beginPath(); if (alt) { c.moveTo(x + i, y); c.lineTo(x + i, y + h); } else { c.moveTo(x, y + i); c.lineTo(x + w, y + i); } c.stroke(); }
        c.fillStyle = alt ? '#48764f' : '#8b3e4c'; if (alt) { c.fillRect(x, y, w, 4 * s); c.fillRect(x, y + h - 4 * s, w, 4 * s); } else { c.fillRect(x, y, 4 * s, h); c.fillRect(x + w - 4 * s, y, 4 * s, h); }
        c.restore(); D.rr(c, x, y, w, h, 5 * s); D.fs(c, null, 'rgba(90,70,30,.55)', 1.2);
      }
    }
    // props, back to front
    const props = [];
    const put = (x, y, fn) => { const q = P(x, y); props.push([q.y, () => fn(q.x, q.y)]); };
    if (!L.portrait) {
      put(2.55, 0.95, (x, y) => Prop.tree(c, x, y, u * 0.5, 'maple')); put(1.85, 0.95, (x, y) => Prop.rock(c, x, y, u * 0.16)); put(3.25, 0.98, (x, y) => Prop.bush(c, x, y, u * 0.24, '#6fae4a', '#fff'));
      put(8.6, 0.98, (x, y) => Prop.tree(c, x, y, u * 0.56, 'sakura')); put(9.65, 0.95, (x, y) => Prop.lantern(c, x, y, u * 1.0)); put(7.85, 1.0, (x, y) => Prop.bush(c, x, y, u * 0.22, '#7dba55', '#ff9fc0'));
      put(5.05, 7.35, (x, y) => Prop.bush(c, x, y, u * 0.3, '#64a546', '#ffd1e0')); put(5.95, 7.3, (x, y) => Prop.lantern(c, x, y, u * 0.72)); put(5.5, 7.5, (x, y) => Prop.rock(c, x, y, u * 0.17));
      put(0.16, 1.7, (x, y) => Prop.bamboo(c, x, y, u * 1.5, 3)); put(0.2, 3.3, (x, y) => Prop.lantern(c, x, y, u * 0.85)); put(0.16, 4.9, (x, y) => Prop.bush(c, x, y, u * 0.3, '#74b34c', '#ff9fc0')); put(0.18, 6.4, (x, y) => Prop.bamboo(c, x, y, u * 1.2, 3)); put(0.2, 7.4, (x, y) => Prop.rock(c, x, y, u * 0.2));
      put(11.5, 1.25, (x, y) => Prop.bamboo(c, x, y, u * 1.3, 3)); put(10.4, 1.1, (x, y) => Prop.bush(c, x, y, u * 0.28, '#6fae4a'));
    } else {
      put(0.85, 2.55, (x, y) => Prop.tree(c, x - u * 0.52, y, u * 0.42, 'maple')); put(0.86, 8.6, () => {});
      put(8.5, 0.55, (x, y) => Prop.tree(c, x - u * 0.12, y, u * 0.46, 'sakura')); put(9.6, 0.5, (x, y) => Prop.lantern(c, x, y, u * 0.85)); put(7.7, 0.62, (x, y) => Prop.bush(c, x, y, u * 0.24, '#7dba55', '#ff9fc0'));
      put(5.2, 7.48, (x, y) => Prop.lantern(c, x, y, u * 0.72)); put(5.95, 7.45, (x, y) => Prop.bush(c, x, y, u * 0.24, '#64a546', '#ffd1e0')); put(4.98, 7.2, () => {}); put(2.6, 0.42, () => {});
      put(0.25, 5.4, (x, y) => Prop.bush(c, x, y, u * 0.26, '#74b34c', '#fff')); put(0.22, 4.2, (x, y) => Prop.lantern(c, x, y, u * 0.7)); put(0.3, 7.3, (x, y) => Prop.bamboo(c, x, y, u * 0.9, 3)); put(0.3, 2.9, (x, y) => Prop.rock(c, x, y, u * 0.15));
      put(11.3, 0.45, (x, y) => Prop.bush(c, x, y, u * 0.26, '#6fae4a', '#fff'));
    }
    // extra planting when the board area is wider/taller than the world
    const wl = P(0, 0).x - (L.portrait ? 0 : u * 0.25), wr = P(L.portrait ? 0 : W0.w, L.portrait ? W0.h : 0).x;
    for (const [x0, x1] of [[B.x, wl], [wr, B.x + B.w]]) if (x1 - x0 > 26) for (let i = 0; i < (x1 - x0) / 34; i++) { const x = x0 + rng() * (x1 - x0), y = fh + u * 0.5 + rng() * (B.h - fh - u * 0.7), q = rng(); props.push([y, () => (q < 0.45 ? Prop.bush(c, x, y, u * 0.28, '#70ae4b', q < 0.2 ? '#ffd1e0' : null) : q < 0.75 ? Prop.rock(c, x, y, u * 0.16) : Prop.bamboo(c, x, y, u * 1.2, 3))]); }
    props.sort((a, b) => a[0] - b[0]).forEach((p) => p[1]());
    const hs = P(FB.PATH[6][0] + (L.portrait ? 0.1 : 0.42), FB.PATH[6][1]); // tea house on top of the path end
    L.house = { x: hs.x + (L.portrait ? 0 : u * 0.18), y: hs.y + (L.portrait ? u * 0.7 : u * 0.34), w: u * (L.portrait ? 1.75 : 1.95) };
    if (L.portrait) L.house.x = Math.min(L.house.x, L.W - L.house.w * 0.56);
    Prop.teaHouse(c, L.house.x, L.house.y, L.house.w);
    // warm vignette
    const v = c.createRadialGradient(B.x + B.w / 2, B.h / 2, Math.min(B.w, B.h) * 0.45, B.x + B.w / 2, B.h / 2, Math.max(B.w, B.h) * 0.72); v.addColorStop(0, 'rgba(255,238,190,0)'); v.addColorStop(1, 'rgba(98,48,16,.28)'); c.fillStyle = v; c.fillRect(B.x, B.y, B.w, B.h);
  };

  /* ---------- title backdrop ---------- */
  FB.paintTitle = (c, L) => {
    const { W, H, s, portrait } = L, floor = H * (portrait ? 0.66 : 0.72);
    c.fillStyle = lg(c, 0, 0, 0, floor, '#9fdcf2', '#d8f1ea', '#fff0c8'); c.fillRect(0, 0, W, H);
    const sun = c.createRadialGradient(W * 0.62, floor * 0.45, 10, W * 0.62, floor * 0.45, Math.max(W, H) * 0.5); sun.addColorStop(0, 'rgba(255,246,190,.95)'); sun.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = sun; c.fillRect(0, 0, W, floor);
    const hill = (y, a, col, ph) => { c.beginPath(); c.moveTo(0, floor); for (let i = 0; i <= 40; i++) { const x = (i / 40) * W; c.lineTo(x, y + Math.sin(i * 0.3 + ph) * a + Math.sin(i * 0.13 + ph * 2) * a * 1.3); } c.lineTo(W, floor); c.closePath(); c.fillStyle = col; c.fill(); };
    hill(floor * 0.56, 26 * s, '#a9d3c4', 0.4); hill(floor * 0.68, 20 * s, '#8cc49a', 2.2); hill(floor * 0.8, 13 * s, '#a3cf74', 4);
    const rng = FB.makeRng(9);
    for (let i = 0; i < 15; i++) Prop.bush(c, (i / 14) * W, floor * 0.97 + rng() * 6, (24 + rng() * 20) * s, i % 2 ? '#6fae4a' : '#82bd58', i % 3 === 0 ? '#ffc3d6' : null);
    Prop.tree(c, W * (portrait ? 0.05 : 0.53), floor + 6 * s, (portrait ? 68 : 96) * s, 'sakura'); Prop.tree(c, W * (portrait ? 0.96 : 0.965), floor + 4 * s, (portrait ? 62 : 104) * s, 'maple');
    Prop.lantern(c, W * (portrait ? 0.84 : 0.595), floor + 4 * s, (portrait ? 92 : 124) * s);
    // tatami floor in perspective
    c.fillStyle = lg(c, 0, floor, 0, H, '#d8a567', '#c08a4c'); c.fillRect(0, floor, W, 22 * s); c.fillStyle = '#6b3d1e'; c.fillRect(0, floor + 20 * s, W, 4 * s);
    const f0 = floor + 24 * s, vx = W * (portrait ? 0.5 : 0.6); c.fillStyle = lg(c, 0, f0, 0, H, '#d3d492', '#ebe7b2'); c.fillRect(0, f0, W, H - f0);
    c.save(); c.beginPath(); c.rect(0, f0, W, H - f0); c.clip(); for (let i = -70; i <= 70; i++) { c.beginPath(); c.moveTo(vx + i * 15 * s, f0); c.lineTo(vx + i * 30 * s, H); c.strokeStyle = i % 9 === 0 ? '#48764f' : 'rgba(140,140,66,.28)'; c.lineWidth = i % 9 === 0 ? 7 * s : 1.1; c.stroke(); } c.strokeStyle = '#48764f'; c.lineWidth = 5 * s; c.beginPath(); c.moveTo(0, f0 + (H - f0) * 0.4); c.lineTo(W, f0 + (H - f0) * 0.4); c.stroke(); c.restore();
    if (!portrait) { // low tea table with a full tea set
      const x = 250 * s + (W - 1280 * s) * 0.18, y = H - 66 * s, u = s; D.softShadow(c, x, y + 26 * u, 190 * u, 26 * u, 0.4);
      for (const e of [-1, 1]) { D.rr(c, x + e * 118 * u - 9 * u, y, 18 * u, 32 * u, 4); D.fs(c, '#7a4522', '#46230d', 2.4); }
      D.ell(c, x, y + 7 * u, 170 * u, 36 * u); D.fs(c, '#6b3a1a', '#3e1e0b', 2.4); D.ell(c, x, y, 170 * u, 36 * u); D.fs(c, lg(c, x - 170 * u, y - 30 * u, x + 170 * u, y + 30 * u, '#e6ab69', '#b87840', '#9a5c2e'), '#4d2610', 2.6); D.ell(c, x, y - 2 * u, 148 * u, 28 * u); D.fs(c, null, 'rgba(255,232,186,.5)', 2);
      const px = x - 26 * u, py = y - 8 * u; c.lineCap = 'round'; c.beginPath(); c.arc(px, py - 52 * u, 34 * u, Math.PI * 1.05, Math.PI * 1.95); D.fs(c, null, '#4a2a16', 9 * u); D.fs(c, null, '#a8713e', 5 * u);
      c.beginPath(); c.moveTo(px + 34 * u, py - 22 * u); c.quadraticCurveTo(px + 58 * u, py - 28 * u, px + 64 * u, py - 54 * u); c.lineTo(px + 74 * u, py - 52 * u); c.quadraticCurveTo(px + 70 * u, py - 12 * u, px + 34 * u, py - 6 * u); c.closePath(); c.lineJoin = 'round'; D.fs(c, '#4aa596', '#17403c', 2.8);
      D.ell(c, px, py - 26 * u, 44 * u, 33 * u); const g = c.createRadialGradient(px - 14 * u, py - 42 * u, 2, px, py - 26 * u, 48 * u); g.addColorStop(0, '#d2faea'); g.addColorStop(0.55, '#5cbaa9'); g.addColorStop(1, '#2b7a72'); D.fs(c, g, '#17403c', 3);
      D.ell(c, px, py - 55 * u, 23 * u, 7 * u); D.fs(c, '#7fd0bd', '#17403c', 2.6); D.ell(c, px, py - 64 * u, 6 * u, 5.4 * u); D.fs(c, '#ffd25a', '#7a4a08', 2.2); FB.Icon.leaf(c, px - 2 * u, py - 24 * u, 13 * u, '#e6fff2', '#2b7a72');
      for (const [cx, cy] of [[-112, 2], [86, 9], [122, -8]]) { const q = x + cx * u, z = y + cy * u; D.ell(c, q, z + 1 * u, 23 * u, 7 * u); D.fs(c, '#a9dcf4', '#4b8fb4', 1.8); c.beginPath(); c.moveTo(q - 15 * u, z - 18 * u); c.quadraticCurveTo(q - 13 * u, z, q - 6 * u, z); c.lineTo(q + 6 * u, z); c.quadraticCurveTo(q + 13 * u, z, q + 15 * u, z - 18 * u); c.closePath(); D.fs(c, '#fffaf0', '#7a5a48', 2.2); D.ell(c, q, z - 18 * u, 15 * u, 4.6 * u); D.fs(c, '#a7c85a', '#7a5a48', 2); }
      L.pot = { x: px + 68 * u, y: py - 56 * u };
    }
    // room frame: beam, posts, shoji
    const post = (x, w) => D.wood(c, x, -10, w, floor + 40 * s, 3, { base: '#a8693a', vertical: true, knot: false });
    if (!portrait) { Prop.shoji(c, 24 * s, 52 * s, 206 * s, floor - 30 * s, 4, 7); Prop.shoji(c, 236 * s, 52 * s, 206 * s, floor - 30 * s, 4, 7); post(-6, 30 * s); post(444 * s, 26 * s); post(W - 24 * s, 34 * s); }
    else { post(-8 * s, 20 * s); post(W - 12 * s, 20 * s); }
    D.wood(c, -10, -10, W + 20, (portrait ? 34 : 58) * s, 3, { base: '#9a5c2e', knot: false });
    const v = c.createLinearGradient(0, H * 0.75, 0, H); v.addColorStop(0, 'rgba(120,60,20,0)'); v.addColorStop(1, 'rgba(120,60,20,.25)'); c.fillStyle = v; c.fillRect(0, H * 0.75, W, H * 0.25);
  };
})();
