/* scene.js - responsive layout, world projection, and the pre-painted night-festival courtyard / title backdrops.
   Backdrops also publish L.lanterns, L.rope and L.lights, which view.js and ui.js animate. */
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
      const u = Math.min((bw - 34 * s) / W0.w, (H - barH - hud - 48 * s) / (W0.h * uy));
      L.u = u; L.k = uy;
      const ww = W0.w * u, wh = W0.h * u * uy;
      L.ox = bx + (bw - ww) / 2 + 2 * s; L.oy = hud + 22 * s + (H - barH - hud - 22 * s - wh) * 0.35; // sits a little high: the synergy strip lives below the path
      // HUD chips start right of the garden gate, so arriving enemies are never hidden
      const hx = L.ox + u * 1.86; L.hpChip = R(hx, 12 * s, 196 * s, 44 * s); L.coinChip = R(hx + 204 * s, 12 * s, 108 * s, 44 * s); L.waveChip = R(hx + 320 * s, 12 * s, 124 * s, 44 * s);
      L.charmStrip = R(hx + 452 * s, 10 * s, Math.min(400 * s, bw - hx - 462 * s), 48 * s);
      L.bossBar = R(bw / 2 - 250 * s, 68 * s, 500 * s, 32 * s);
      // panel
      const px = W - panelW, pad = 18 * s, bh = 46 * s, g = 7 * s, bwid = (panelW - pad * 2 - g * 4) / 5;
      L.speedButtons = [0, 1, 2].map((i) => R(px + pad + i * (bwid + g), 14 * s, bwid, bh));
      L.muteButton = R(px + pad + 3 * (bwid + g), 14 * s, bwid, bh); L.pauseButton = R(px + pad + 4 * (bwid + g), 14 * s, bwid, bh);
      const wr = 118 * s; L.wheel = { x: px + panelW / 2, y: 216 * s, r: wr };
      // strategy row: smart reroll, bear focus, lucky-spin gauge
      L.rerollButton = R(px + pad, 366 * s, 118 * s, 46 * s); const fw = 33 * s, fx = px + pad + 118 * s + 8 * s; L.focusBox = R(fx, 366 * s, panelW - pad * 2 - 126 * s, 44 * s); L.focusButtons = [0, 1, 2, 3, 4].map((i) => R(fx + 30 * s + i * (fw + 1.5 * s), 368 * s, fw, 40 * s)); L.pityBar = R(px + pad, 415 * s, panelW - pad * 2, 16 * s);
      L.spinButton = R(px + pad, 435 * s, panelW - pad * 2 - 74 * s, 78 * s); L.autoSpinButton = R(px + panelW - pad - 66 * s, 435 * s, 66 * s, 78 * s);
      L.info = R(px + pad, 526 * s, panelW - pad * 2, H - 526 * s - 14 * s);
      // bottom bar
      const sl = 78 * s, sg = 6 * s, by = H - barH + (barH - sl) / 2 + 2 * s;
      const sw = N > 5 ? (5 * (sl + sg)) / N - sg : sl; L.benchSlots = slots.map((i) => R(14 * s + i * (sw + sg), by, sw, sl));
      const after = 14 * s + 5 * (sl + sg);
      L.sellButton = R(after + 4 * s, by, 60 * s, sl);
      L.startWaveButton = R(bw - 172 * s, by, 160 * s, sl); L.autoButton = R(bw - 230 * s, by + 14 * s, 52 * s, sl - 28 * s);
      L.bond = R(after + 72 * s, by, bw - 238 * s - after - 72 * s, sl);
      L.bondInline = true; L.synStrip = R(14 * s, H - barH - 36 * s, 126 * s, 32 * s); L.synMax = 742 * s;
    } else {
      const s = (L.s = Math.min(W / 390, H / 800)), m = 8 * s;
      const hud = 50 * s, botH = 258 * s, benchH = 66 * s;
      L.panel = R(0, H - botH, W, botH); L.bar = R(0, H - botH - benchH, W, benchH);
      L.board = R(0, 0, W, H - botH - benchH);
      const uy = 0.8, topPad = 30 * s, avail = H - botH - benchH - hud - topPad - 8 * s;
      const u = Math.min((W - 4) / W0.h, avail / (W0.w * uy)); L.u = u; L.k = uy;
      L.ox = (W - W0.h * u) / 2; L.oy = hud + topPad + (avail - W0.w * u * uy) / 2;
      L.hpChip = R(m, m, 118 * s, 36 * s); L.coinChip = R(m + 123 * s, m, 78 * s, 36 * s); L.waveChip = R(m + 206 * s, m, 76 * s, 36 * s); const by0 = H - botH - benchH; L.bond = R(m, by0 - 28 * s, 176 * s, 26 * s); L.bondRow = true; L.synStrip = R(m + 179 * s, by0 - 28 * s, 107 * s, 26 * s); L.charmStrip = R(m, by0 - 53 * s, 164 * s, 23 * s); L.synIcons = R(m + 168 * s, by0 - 53 * s, 116 * s, 23 * s);
      const tb = Math.max(36, 39 * s); L.muteButton = R(W - m * 0.6 - tb * 2 - 4 * s, m - 2 * s, tb, tb); L.pauseButton = R(W - m * 0.6 - tb, m - 2 * s, tb, tb);
      L.bossBar = R(22 * s, by0 - 74 * s, 262 * s, 19 * s);
      const sl = 56 * s, sg = 5 * s, by = H - botH - benchH + 5 * s;
      const sw = N > 5 ? (5 * (sl + sg)) / N - sg : sl; L.benchSlots = slots.map((i) => R(m + i * (sw + sg), by, sw, sl));
      L.sellButton = R(W - m - 56 * s, by, 56 * s, sl);
      const top = H - botH, wr = 82 * s, cx = m + wr * 1.2; L.wheel = { x: cx, y: top + 157 * s, r: wr };
      L.rerollButton = R(m, top + 6 * s, 92 * s, 43 * s); const fx = m + 97 * s, fw = 35 * s; L.focusBox = R(fx, top + 6 * s, 5 * fw + 6 * s, 42 * s); L.focusButtons = [0, 1, 2, 3, 4].map((i) => R(fx + 3 * s + i * fw, top + 7 * s, fw, 41 * s)); L.pityBar = R(fx + 5 * fw + 11 * s, top + 6 * s, W - m - (fx + 5 * fw + 11 * s), 42 * s); L.pityTall = true;
      const rx = cx + wr * 1.24 + 4 * s, rw = W - rx - m;
      L.info = R(rx, top + 54 * s, rw, 44 * s);
      const sb = (rw - 8 * s) / 3; L.speedButtons = [0, 1, 2].map((i) => R(rx + i * (sb + 4 * s), top + 102 * s, sb, 42 * s));
      L.startWaveButton = R(rx, top + 148 * s, rw - 50 * s, 47 * s); L.autoButton = R(rx + rw - 46 * s, top + 148 * s, 46 * s, 47 * s);
      L.spinButton = R(rx, top + 198 * s, rw - 50 * s, 56 * s); L.autoSpinButton = R(rx + rw - 46 * s, top + 198 * s, 46 * s, 56 * s);
    }
    // world projection: portrait transposes the world, so distances (and balance) are identical
    L.project = portrait ? (x, y) => ({ x: L.ox + y * L.u, y: L.oy + x * L.u * L.k }) : (x, y) => ({ x: L.ox + x * L.u, y: L.oy + y * L.u * L.k });
    L.cells = [];
    for (let c = 0; c < FB.COLS; c++) for (let r = 0; r < FB.ROWS; r++) {
      const w = FB.cellPos(c, r), p = L.project(w.x, w.y);
      L.cells.push({ col: c, row: r, x: p.x - L.u / 2, y: p.y - (L.u * L.k) / 2, w: L.u, h: L.u * L.k, cx: p.x, cy: p.y });
    }
    const t = Math.min(W, H); // title / overlay buttons
    if (portrait) { const s = L.s; L.playButton = R(W / 2 - 92 * s, H - 94 * s, 184 * s, 74 * s); L.continueButton = R(W / 2 + 100 * s, H - 88 * s, 74 * s, 62 * s); L.ngButton = R(W / 2 - 174 * s, H - 88 * s, 74 * s, 62 * s); L.titleMute = R(W - 54 * s, 40 * s, 44 * s, 42 * s); L.diffButtons = [0, 1, 2].map((i) => R(W / 2 + (i * 114 - 170) * s, H - 154 * s, 112 * s, 48 * s)); L.titleIcons = [0, 1, 2, 3].map((i) => R(10 * s + i * 50 * s, 40 * s, 44 * s, 42 * s)); }
    else { const s = L.s; L.playButton = R(120 * s + (W - 1280 * s) * 0.18, 426 * s + (H - 720 * s) / 2, 240 * s, 88 * s); L.continueButton = R(L.playButton.x + 254 * s, L.playButton.y + 5 * s, 98 * s, 78 * s); L.ngButton = R(L.playButton.x - 98 * s, L.playButton.y + 5 * s, 84 * s, 78 * s); L.titleMute = R(W - 74 * s, 14 * s, 56 * s, 50 * s); L.diffButtons = [0, 1, 2].map((i) => R(L.playButton.x + (i * 108 - 40) * s, L.playButton.y - 70 * s, 102 * s, 54 * s)); L.titleIcons = [0, 1, 2, 3].map((i) => R(W - (136 + i * 62) * s, 14 * s, 56 * s, 50 * s)); }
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
    D.fs(c, lg(c, x - r, y - r, x + r * 0.6, y + r * 0.3, '#b9a6b8', col || '#7d6a86', '#463654'), '#2c1f3a', Math.max(1, r * 0.09));
    D.ell(c, x - r * 0.25, y - r * 0.72, r * 0.45, r * 0.16, -0.1); D.fs(c, 'rgba(255,190,110,.4)');
  };
  Prop.bush = (c, x, y, r, col, flower) => {
    D.softShadow(c, x, y, r * 1.2, r * 0.42, 0.35);
    col = FB.mix(col, '#2c2350', 0.62); const pts = [[-0.7, -0.3, 0.5], [0.7, -0.3, 0.5], [0, -0.35, 0.72], [-0.35, -0.72, 0.5], [0.38, -0.7, 0.48]], dark = FB.mix(col, '#140c2a', 0.55);
    for (const [a, b, q] of pts) { D.ell(c, x + a * r, y + b * r, q * r + r * 0.07, q * r * 0.92 + r * 0.07); D.fs(c, dark); }
    for (const [a, b, q] of pts) { D.ell(c, x + a * r, y + b * r, q * r, q * r * 0.92); D.fs(c, col); }
    for (const [a, b, q] of pts) { D.ell(c, x + a * r - q * r * 0.22, y + b * r - q * r * 0.32, q * r * 0.56, q * r * 0.42); D.fs(c, FB.rgba(FB.mix(col, '#ffbe78', 0.5), 0.5)); }
    if (flower) for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * 0.75 * Math.sqrt((i + 1) / 9); D.ell(c, x + Math.cos(a) * q, y - r * 0.45 + Math.sin(a) * q * 0.7, r * 0.12, r * 0.12); D.fs(c, flower, 'rgba(120,30,60,.35)', 0.8); D.ell(c, x + Math.cos(a) * q, y - r * 0.45 + Math.sin(a) * q * 0.7, r * 0.04, r * 0.04); D.fs(c, '#fff3a8'); }
  };
  Prop.tree = (c, x, y, r, kind) => { // kind: 'sakura' | 'maple'
    const pal = kind === 'maple' ? ['#5c1730', '#b03434', '#ff8a4a'] : ['#6a2a5e', '#b85a92', '#ffb3cf']; // night colours, lit from below by lanterns
    D.softShadow(c, x, y, r * 1.2, r * 0.36, 0.42);
    c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - r * 0.1, y - r * 0.6, x + r * 0.14, y - r * 0.8, x, y - r * 1.4); c.moveTo(x + r * 0.03, y - r * 0.75); c.quadraticCurveTo(x + r * 0.4, y - r * 1.0, x + r * 0.55, y - r * 1.4); c.moveTo(x, y - r * 0.85); c.quadraticCurveTo(x - r * 0.34, y - r * 1.05, x - r * 0.5, y - r * 1.4);
    c.strokeStyle = '#4a2a1a'; c.lineWidth = r * 0.27; c.stroke(); c.strokeStyle = '#875636'; c.lineWidth = r * 0.16; c.stroke();
    const blobs = [[-0.75, -1.4, 0.48], [0.78, -1.42, 0.48], [0, -1.32, 0.5], [-0.4, -1.86, 0.55], [0.42, -1.88, 0.53], [0, -2.15, 0.45]], rng = FB.makeRng((x * 3 + y) | 0);
    for (const [a, b, q] of blobs) { D.ell(c, x + a * r, y + b * r, q * r + r * 0.06, q * r * 0.86 + r * 0.06); D.fs(c, pal[0]); }
    for (const [a, b, q] of blobs) { D.ell(c, x + a * r, y + b * r, q * r, q * r * 0.86); D.fs(c, pal[1]); }
    for (const [a, b, q] of blobs) { D.ell(c, x + a * r - q * r * 0.18, y + b * r - q * r * 0.24, q * r * 0.62, q * r * 0.48); D.fs(c, FB.rgba(pal[2], 0.7)); for (let i = 0; i < 9; i++) { const an = rng() * TAU, d = q * r * (0.4 + rng() * 0.62); D.ell(c, x + a * r + Math.cos(an) * d, y + b * r + Math.sin(an) * d * 0.86, r * 0.055, r * 0.045, an); D.fs(c, rng() > 0.45 ? pal[2] : pal[0]); } }
  };
  Prop.lantern = (c, x, y, h) => { // stone garden lantern
    const w = h * 0.42, st = '#2a1c38', f = lg(c, x - w, 0, x + w, 0, '#b8a4b4', '#7c6884', '#4a3a58'), lw = Math.max(1, h * 0.025);
    D.softShadow(c, x, y, w * 1.05, w * 0.4, 0.42); c.lineJoin = 'round';
    D.rr(c, x - w * 0.62, y - h * 0.12, w * 1.24, h * 0.14, 3); D.fs(c, f, st, lw);
    D.rr(c, x - w * 0.24, y - h * 0.46, w * 0.48, h * 0.36, 2); D.fs(c, f, st, lw);
    D.rr(c, x - w * 0.6, y - h * 0.54, w * 1.2, h * 0.1, 3); D.fs(c, f, st, lw);
    D.rr(c, x - w * 0.42, y - h * 0.76, w * 0.84, h * 0.23, 2); D.fs(c, f, st, lw);
    D.rr(c, x - w * 0.23, y - h * 0.725, w * 0.46, h * 0.155, 2); D.fs(c, '#ffdc7a', '#a8641c', lw);
    c.beginPath(); c.moveTo(x - w * 0.95, y - h * 0.73); c.quadraticCurveTo(x - w * 0.35, y - h * 0.8, x, y - h * 0.96); c.quadraticCurveTo(x + w * 0.35, y - h * 0.8, x + w * 0.95, y - h * 0.73); c.quadraticCurveTo(x, y - h * 0.8, x - w * 0.95, y - h * 0.73); c.closePath(); D.fs(c, f, st, lw);
    D.ell(c, x, y - h * 0.97, w * 0.13, h * 0.045); D.fs(c, '#a08cae', st, lw); FB.softLight(c, x, y - h * 0.62, h * 0.75, h * 0.62, '#ffb347', 0.6);
  };
  /** Tall festival banner (nobori) on a pole. */
  Prop.banner = (c, x, y, h, kind) => {
    const w = h * 0.24, [a, b] = [['#c22f3c', '#7a1428'], ['#e8912e', '#a8520f'], ['#6a4aa8', '#38236a']][(kind || 0) % 3]; D.softShadow(c, x, y, h * 0.14, h * 0.05, 0.5);
    D.rr(c, x - h * 0.02, y - h, h * 0.04, h, 2); D.fs(c, '#6e4028', '#22101c', 1.4); D.ell(c, x, y - h * 1.01, h * 0.035, h * 0.035); D.fs(c, '#ffd25a', '#7a4208', 1.2);
    c.beginPath(); c.moveTo(x, y - h * 0.95); c.lineTo(x + w, y - h * 0.93); c.quadraticCurveTo(x + w * 1.12, y - h * 0.55, x + w * 0.94, y - h * 0.2); c.lineTo(x, y - h * 0.18); c.closePath(); c.lineJoin = 'round'; D.fs(c, lg(c, x, 0, x + w, 0, FB.mix(a, '#ffb070', 0.25), a, b), '#22101c', 1.6);
    c.fillStyle = 'rgba(255,226,170,.9)'; for (const q of [0.82, 0.62, 0.42]) { D.ell(c, x + w * 0.52, y - h * q, w * 0.26, w * 0.26); c.fill(); FB.Icon.leaf(c, x + w * 0.52, y - h * q, w * 0.17, a, b); }
  };
  /** Standing paper lamp (andon). */
  Prop.andon = (c, x, y, h) => {
    const w = h * 0.4; D.softShadow(c, x, y, w * 0.8, w * 0.3, 0.5); for (const e of [-1, 1]) { D.rr(c, x + e * w * 0.42 - w * 0.06, y - h * 0.98, w * 0.12, h * 0.98, 1.5); D.fs(c, '#5a2c26', '#1e0d18', 1.2); }
    D.rr(c, x - w * 0.42, y - h * 0.9, w * 0.84, h * 0.66, 3); D.fs(c, lg(c, 0, y - h * 0.9, 0, y - h * 0.24, '#ffe9a8', '#ffb347', '#e8702a'), '#3a1820', 1.6); c.beginPath(); c.moveTo(x, y - h * 0.9); c.lineTo(x, y - h * 0.24); c.moveTo(x - w * 0.42, y - h * 0.57); c.lineTo(x + w * 0.42, y - h * 0.57); D.fs(c, null, 'rgba(90,40,30,.6)', 1.4);
    D.rr(c, x - w * 0.56, y - h, w * 1.12, h * 0.1, 2); D.fs(c, '#5a2c26', '#1e0d18', 1.2); FB.softLight(c, x, y - h * 0.5, h * 0.95, h * 0.8, '#ffb347', 0.6);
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
    for (const i of [0, 3]) { const px = x - wl + i * pw + pw * 0.08, py = y - h * 0.66; c.beginPath(); c.rect(px, py, pw * 0.84, h * 0.46); D.fs(c, '#ffe2a0', dk, lw); c.beginPath(); for (let q = 1; q < 3; q++) { c.moveTo(px + (pw * 0.84 * q) / 3, py); c.lineTo(px + (pw * 0.84 * q) / 3, py + h * 0.46); } for (let q = 1; q < 4; q++) { c.moveTo(px, py + (h * 0.46 * q) / 4); c.lineTo(px + pw * 0.84, py + (h * 0.46 * q) / 4); } D.fs(c, null, '#a87245', lw * 0.6); }
    c.beginPath(); c.rect(x - pw, y - h * 0.66, pw * 2, h * 0.48); D.fs(c, lg(c, 0, y - h * 0.66, 0, y - h * 0.18, '#ffd98a', '#e08e3e'), dk, lw);
    D.ell(c, x, y - h * 0.24, pw * 0.8, h * 0.05); D.fs(c, '#8a4e24', dk, lw * 0.8); // low tea table + pot
    D.ell(c, x, y - h * 0.325, pw * 0.27, h * 0.07); D.fs(c, '#5cb8a8', '#17403c', lw * 0.8); D.ell(c, x, y - h * 0.4, pw * 0.08, h * 0.02); D.fs(c, '#ffd25a', '#17403c', lw * 0.6); for (const s of [-1, 1]) { D.ell(c, x + s * pw * 0.5, y - h * 0.27, pw * 0.11, h * 0.03); D.fs(c, '#fff', '#7a4a26', lw * 0.6); }
    for (const [i, cl] of ['#4a6fb5', '#5a82c8', '#4a6fb5'].entries()) { const nx = x - pw + (i * pw * 2) / 3; c.beginPath(); c.moveTo(nx + 1, y - h * 0.67); c.lineTo(nx + (pw * 2) / 3 - 1, y - h * 0.67); c.lineTo(nx + (pw * 2) / 3 - 2, y - h * 0.52); c.quadraticCurveTo(nx + pw / 3, y - h * 0.5, nx + 2, y - h * 0.52); c.closePath(); D.fs(c, cl, '#22396b', lw * 0.7); FB.Icon.leaf(c, nx + pw / 3, y - h * 0.59, h * 0.035, '#fff', '#fff'); }
    c.beginPath(); c.moveTo(x - w * 0.6, y - h * 0.68); c.quadraticCurveTo(x - w * 0.42, y - h * 0.84, x - w * 0.3, y - h * 1.12); c.lineTo(x + w * 0.3, y - h * 1.12); c.quadraticCurveTo(x + w * 0.42, y - h * 0.84, x + w * 0.6, y - h * 0.68); c.quadraticCurveTo(x, y - h * 0.8, x - w * 0.6, y - h * 0.68); c.closePath();
    D.fs(c, lg(c, 0, y - h * 1.12, 0, y - h * 0.68, '#6a4a7e', '#43305e', '#2a1c44'), '#160c28', lw * 1.2);
    c.save(); c.clip(); c.strokeStyle = 'rgba(20,30,40,.45)'; c.lineWidth = lw * 0.8; for (let i = -7; i <= 7; i++) { c.beginPath(); c.moveTo(x + i * w * 0.045, y - h * 1.12); c.quadraticCurveTo(x + i * w * 0.062, y - h * 0.9, x + i * w * 0.088, y - h * 0.68); c.stroke(); } c.strokeStyle = 'rgba(210,228,240,.25)'; for (let q = 1; q < 4; q++) { c.beginPath(); c.moveTo(x - w * 0.6, y - h * (0.68 + q * 0.1)); c.quadraticCurveTo(x, y - h * (0.8 + q * 0.085), x + w * 0.6, y - h * (0.68 + q * 0.1)); c.stroke(); } c.restore();
    D.rr(c, x - w * 0.33, y - h * 1.18, w * 0.66, h * 0.09, 4); D.fs(c, '#8a68a0', '#160c28', lw);
  };
  Prop.shoji = (c, x, y, w, h, cols, rows) => {
    c.beginPath(); c.rect(x, y, w, h); D.fs(c, lg(c, 0, y, 0, y + h, '#4a2f72', '#6a3a78', '#4a2860'), '#1c0c20', Math.max(2, w * 0.035));
    Prop.lattice(c, x, y, w, h, cols, rows);
  };
  Prop.lattice = (c, x, y, w, h, cols, rows) => {
    c.beginPath(); for (let i = 1; i < cols; i++) { c.moveTo(x + (w * i) / cols, y); c.lineTo(x + (w * i) / cols, y + h); } for (let i = 1; i < rows; i++) { c.moveTo(x, y + (h * i) / rows); c.lineTo(x + w, y + (h * i) / rows); } D.fs(c, null, '#2c1430', Math.max(1.6, w * 0.02));
  };

  /** Plum-indigo flagstone court with fallen petals. */
  const ground = (c, x, y, w, h, seed, u) => {
    c.fillStyle = lg(c, 0, y, 0, y + h, '#4a2a5e', '#38235a', '#2a1c4c'); c.fillRect(x, y, w, h); const rng = FB.makeRng(seed), z = u * 0.78;
    for (let r = 0, yy = y; yy < y + h; yy += z * 0.62, r++) for (let xx = x - z * (r % 2 ? 0.5 : 0); xx < x + w; xx += z) { const q = rng(); D.rr(c, xx + 1.5, yy + 1.5, z - 3, z * 0.62 - 3, z * 0.1); D.fs(c, q < 0.33 ? 'rgba(122,74,138,.2)' : q < 0.66 ? 'rgba(84,58,128,.22)' : 'rgba(30,16,54,.2)', 'rgba(22,10,44,.34)', 1.2); }
    for (let i = 0; i < (w * h) / 5200; i++) { const px = x + rng() * w, py = y + rng() * h; D.ell(c, px, py, 2.6, 1.5, rng() * 3); D.fs(c, rng() > 0.5 ? 'rgba(255,170,200,.5)' : 'rgba(255,200,140,.38)'); }
  };

  /* ---------- layered night sky (v3.1) ---------- */
  /** Cheap, wide, browser-independent blur: shrink n times, then grow back to half size. */
  const soften = (k, n) => { const chain = [k]; for (let i = 0; i < n; i++) { const a = chain[i], b = D.canvas(Math.max(2, a.width / 2), Math.max(2, a.height / 2)); b.getContext('2d').drawImage(a, 0, 0, b.width, b.height); chain.push(b); } for (let i = n; i > 1; i--) { const q = chain[i - 1].getContext('2d'); q.globalCompositeOperation = 'copy'; q.imageSmoothingEnabled = true; q.drawImage(chain[i], 0, 0, chain[i - 1].width, chain[i - 1].height); } return chain[Math.min(1, n)]; };
  /** Tiered pagoda silhouette standing on y. */
  const pagoda = (c, x, y, w, h, n, col, win, rng) => {
    const th = h / (n + 0.6); c.fillStyle = col; for (let i = 0; i < n; i++) { const q = w * (1 - i * 0.17), b = y - i * th; c.fillRect(x - q * 0.3, b - th, q * 0.6, th + 1); c.beginPath(); c.moveTo(x - q * 0.62, b - th * 0.72); c.quadraticCurveTo(x - q * 0.36, b - th * 0.86, x - q * 0.24, b - th * 1.16); c.lineTo(x + q * 0.24, b - th * 1.16); c.quadraticCurveTo(x + q * 0.36, b - th * 0.86, x + q * 0.62, b - th * 0.72); c.quadraticCurveTo(x, b - th * 0.9, x - q * 0.62, b - th * 0.72); c.closePath(); c.fill(); for (const e of [-0.16, 0.04]) if (rng() < win) { c.fillStyle = rng() > 0.4 ? '#ffc561' : '#ff9a4e'; c.fillRect(x + q * e, b - th * 0.56, q * 0.12, th * 0.34); c.fillStyle = col; } }
    c.fillRect(x - w * 0.015, y - h * 1.12, w * 0.03, h * 0.24);
  };
  /**
   * The far night behind the festival. build() paints every layer once per resize (already out of focus); draw() only slides and blends them.
   * Layers, back to front: gradient + moon, twinkling stars, clouds, moonlit hills and pagodas (soft), lantern haze, distant sky lanterns, town (less soft), fog.
   */
  FB.Sky = class {
    constructor() { this.key = ''; this.drawn = 0; this.x = this.y = 0; }
    build(r, s, big, q) {
      const key = [r.w, r.h, s.toFixed(3), q, big].join('|'); if (key === this.key) return; this.key = key; const w = r.w, h = r.h, m = (this.m = Math.ceil(30 * s)), rng = FB.makeRng(big ? 12 : 21), z = big ? s * 1.5 : s;
      Object.assign(this, { r, s, big, z }); const layer = (W, fn, blur, k) => { const a = D.canvas(Math.max(2, W * q * (k || 1)), Math.max(2, h * q * (k || 1))), c = a.getContext('2d'); c.scale(a.width / W, a.height / h); fn(c, W); return blur ? soften(a, blur) : a; };
      this.base = layer(w, (c) => {
        c.fillStyle = lg(c, 0, 0, 0, h, '#160d3c', '#2a1758', '#4d2572', '#8a3a74', '#d86f5e'); c.fillRect(0, 0, w, h);
        for (let i = 0; i < 5; i++) FB.softLight(c, w * (0.1 + i * 0.21), h * (0.5 - i * 0.075), w * 0.2, h * 0.14, i % 2 ? '#8a6ae0' : '#c06ac0', 0.16); // a faint river of stars
        for (let i = 0; i < w / (9 * s); i++) { c.globalAlpha = 0.16 + rng() * 0.34; const a = (0.4 + rng() * 0.7) * Math.max(1, s); D.ell(c, rng() * w, rng() * h * 0.6, a, a); D.fs(c, rng() > 0.3 ? '#fff0d8' : '#cfd2ff'); } c.globalAlpha = 1;
        const M = (this.moon = big ? { x: w * (r.tall ? 0.24 : 0.125), y: h * (r.tall ? 0.47 : 0.3), r: 27 * s } : { x: w * 0.73, y: h * 0.6, r: Math.min(h * 0.15, 13 * s) });
        FB.softLight(c, M.x, M.y, M.r * 5, M.r * 5, '#ffd9a0', 0.4); D.ell(c, M.x, M.y, M.r, M.r); D.fs(c, lg(c, M.x - M.r, M.y - M.r, M.x + M.r, M.y + M.r, '#fffbe8', '#ffe9b4', '#f6c98c')); for (const [a, b, e] of [[-0.3, -0.2, 0.22], [0.32, 0.24, 0.17], [0.08, 0.5, 0.12]]) { D.ell(c, M.x + a * M.r, M.y + b * M.r, e * M.r, e * M.r * 0.86); D.fs(c, 'rgba(214,150,110,.3)'); }
      });
      const hill = (c, W, y, amp, col, rim) => { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, y - amp * (0.55 + 0.3 * Math.sin((x / z) * 0.011 + y) + 0.15 * Math.sin((x / z) * 0.031 + amp))); c.lineTo(W, h); c.closePath(); D.fs(c, lg(c, 0, y - amp, 0, h, col, FB.mix(col, '#b0567a', 0.45)), rim, 1.6 * z); };
      const wide = w + m * 2;
      this.far = layer(wide, (c, W) => { hill(c, W, h * 0.8, h * 0.24, '#4a2f7c', 'rgba(255,214,190,.3)'); hill(c, W, h * 0.92, h * 0.2, '#3c2168', 'rgba(255,180,170,.2)'); const n = Math.max(2, Math.round(W / (230 * z))); for (let i = 0; i < n; i++) pagoda(c, W * ((i + 0.3 + rng() * 0.4) / n), h * 0.95, (74 + rng() * 34) * z, h * (big ? 0.4 + rng() * 0.16 : 0.42 + rng() * 0.16), 3 + (i % 2), '#38205f', 0.8, rng); for (let i = 0; i < W / (30 * z); i++) FB.softLight(c, rng() * W, h * (0.8 + rng() * 0.16), 7 * z, 7 * z, i % 3 ? '#ffb347' : '#ff7a5a', 0.7); }, 2);
      this.town = layer(wide, (c, W) => { for (let x = -20 * z; x < W; ) { const bw = (46 + rng() * 60) * z, bh = Math.min(h * 0.26, h * 0.17 * (0.75 + rng() * 0.8)), y = h - bh; c.fillStyle = '#2c1746'; c.fillRect(x + bw * 0.1, y, bw * 0.8, bh); c.beginPath(); c.moveTo(x - bw * 0.08, y + 2); c.quadraticCurveTo(x + bw * 0.2, y - bh * 0.1, x + bw * 0.32, y - bh * 0.42); c.lineTo(x + bw * 0.68, y - bh * 0.42); c.quadraticCurveTo(x + bw * 0.8, y - bh * 0.1, x + bw * 1.08, y + 2); c.closePath(); c.fill(); for (let n = 0; n < 3; n++) if (rng() < 0.8) { c.fillStyle = rng() > 0.4 ? '#ffc561' : '#ff8a4a'; c.fillRect(x + bw * (0.2 + n * 0.23), y + bh * 0.22, bw * 0.13, bh * 0.3); FB.softLight(c, x + bw * (0.26 + n * 0.23), y + bh * 0.36, bw * 0.22, bw * 0.2, '#ff9a4e', 0.45); } x += bw * 0.96; } }, 1);
      const cloud = (n, y0, y1, col, lit, size) => layer(w, (c) => { for (let i = 0; i < n; i++) { const x = ((i + rng() * 0.5) / n) * w, y = h * FB.lerp(y0, y1, rng()), R = size * (0.75 + rng() * 0.5) * z; for (let j = 0; j < 9; j++) { const a = (j / 8) * 2 - 1, X = x + a * R * 1.7, Y = y + (rng() - 0.6) * R * 0.2, W2 = R * (0.75 - Math.abs(a) * 0.35), H2 = W2 * 0.27; for (const o of [-w, 0, w]) if (X + o > -W2 && X + o < w + W2) { c.globalAlpha = 0.34; const sp = FB.lightSprite(j % 3 === 1 ? lit : col); c.drawImage(sp, X + o - W2, Y - H2, W2 * 2, H2 * 2); } } } }, 1, 0.5);
      this.clouds = [cloud(big ? 5 : 6, 0.12, 0.42, '#8a5aa8', '#d58aa8', big ? 92 : 58), cloud(big ? 4 : 5, 0.36, 0.64, '#b0608c', '#ffb488', big ? 104 : 66)];
      this.fog = layer(w, (c) => { const g = c.createLinearGradient(0, h * 0.52, 0, h); g.addColorStop(0, 'rgba(190,110,150,0)'); g.addColorStop(0.55, 'rgba(206,120,142,.26)'); g.addColorStop(1, 'rgba(255,168,116,.5)'); c.fillStyle = g; c.fillRect(0, h * 0.5, w, h * 0.5); }, 0, 0.25);
      this.fit = null; if (!big && FB.softwareGL) { // on the courtyard strip every layer is brought to screen size once, then copied 1:1 at whole pixels: five times cheaper than scaling six layers per repaint
        const fit = (k, W, H) => { const a = D.canvas(Math.round(W * q), Math.round(H * q)); a.getContext('2d').drawImage(k, 0, 0, a.width, a.height); return a; };
        this.base = fit(this.base, w, h); this.far = fit(this.far, wide, h + 8 * s); this.town = fit(this.town, wide, h); this.clouds = this.clouds.map((k) => fit(k, w, h)); this.fog = fit(this.fog, w, h); this.fit = q;
      }
      this.stars = Array.from({ length: 56 }, (_, i) => ({ x: rng() * w, y: big ? Math.pow(rng(), 1.2) * h * 0.58 : h * (0.3 + rng() * 0.42), r: [0.9, 1.25, 1.7][i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0] * Math.max(1, s) * (big ? 1 : 1.4), p: rng() * TAU, v: 0.6 + rng() * 1.5, c: i % 5 === 0 ? '#ffd9a0' : i % 4 === 0 ? '#cdd4ff' : '#fff6e0', big: i % 7 === 0 }));
      this.kites = Array.from({ length: big ? 9 : 6 }, (_, i) => ({ x: (i + 0.2 + rng() * 0.6) / (big ? 9 : 6), y: rng(), r: (3 + rng() * 3.4) * z, v: 0.006 + rng() * 0.007, p: rng() * TAU, k: i % 3 }));
      if (!this.bulb) this.bulb = ['#ffb347', '#ff7a4a', '#ffd76a'].map((col) => { const a = D.canvas(48, 60), c = a.getContext('2d'); D.rr(c, 14, 14, 20, 28, 9); D.fs(c, lg(c, 0, 14, 0, 42, FB.mix(col, '#ffffff', 0.25), col, '#fff0b8')); return soften(a, 1); }); // sky lanterns are small and out of focus
    }
    /** px, py = pointer offset, -1..1. The slide never exceeds the hidden margin of a layer. */
    draw(c, t, px, py, F) {
      const { r, s, m } = this, w = r.w, h = r.h, wind = Math.sin(t * 0.13) * 0.5 + Math.sin(t * 0.071 + 2) * 0.3, slide = (k) => FB.clamp((-px * 0.62 + wind * 0.38) * k * F.par * m, -m, m), rise = (k) => FB.clamp((-py - 1) * k * F.par * 8 * s, -8 * s, 0); this.drawn++;
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.imageSmoothingEnabled = true;
      const M = this.fit && c.getTransform(), put = this.fit && M.a === this.fit && !M.b && !M.e ? (k, x, y) => { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(k, Math.round(x * M.a), Math.round(y * M.a)); c.setTransform(M); } : (k, x, y, W, H) => c.drawImage(k, x, y, W, H); put(this.base, 0, 0, w, h);
      const twinkle = () => { const n = Math.min(F.stars, this.big ? 99 : 48); for (let i = 0; i < n; i++) { const q = this.stars[i], a = 0.5 + 0.34 * Math.sin(t * q.v + q.p) + 0.12 * Math.sin(t * q.v * 2.7 + q.p * 3), x = q.x + slide(0.12), R = q.r * (0.85 + 0.2 * a); c.globalAlpha = a; c.fillStyle = q.c; c.beginPath(); c.arc(x, q.y, R, 0, TAU); c.fill(); if (q.big) { c.globalAlpha = a * 0.55; c.fillRect(x - R * 3.2, q.y - R * 0.16, R * 6.4, R * 0.32); c.fillRect(x - R * 0.16, q.y - R * 3.2, R * 0.32, R * 6.4); c.globalAlpha = a * 0.5; c.drawImage(FB.lightSprite('#ffe2b0'), x - R * 5, q.y - R * 5, R * 10, R * 10); } } }; if (this.big) twinkle();
      const drift = (k, v, a, sl) => { const o = (((t * v * s + slide(sl)) % w) + w) % w; c.globalAlpha = a; put(k, o, 0, w, h); if (o > 0) put(k, o - w, 0, w, h); };
      if (F.clouds) drift(this.clouds[0], 3.2, 0.8, 0.25); c.globalAlpha = 1; put(this.far, -m + slide(0.45), rise(0.5), w + m * 2, h + 8 * s);
      if (F.clouds > 1) drift(this.clouds[1], 6.5, 0.72, 0.6); if (!this.big) twinkle(); // the strip over the courtyard is narrow, so its stars shine through the haze
      const kn = F.clouds > 1 ? this.kites.length : Math.ceil(this.kites.length / 2); for (let i = 0; i < kn; i++) { const q = this.kites[i], k = (q.y + t * q.v) % 1, x = q.x * w + Math.sin(t * 0.4 + q.p) * 8 * s + slide(0.6), y = h * (0.86 - k * 0.76), a = Math.min(1, k * 6, (1 - k) * 4), R = q.r * (1.15 - k * 0.45), f = FB.flicker(t, q.p); c.globalAlpha = a * 0.55 * f; c.drawImage(FB.lightSprite('#ff9a4e'), x - R * 5, y - R * 5, R * 10, R * 10); c.globalAlpha = a * 0.95; c.drawImage(this.bulb[q.k], x - R * 2.4, y - R * 3, R * 4.8, R * 6); }
      c.globalAlpha = 1; put(this.town, -m + slide(1), 0, w + m * 2, h);
      for (let i = 0; i < 2; i++) FB.softLight(c, w * (0.5 + 0.42 * Math.sin(t * 0.045 + i * 2.6)), h * 0.97, w * 0.42, h * (this.big ? 0.35 : 0.5), '#ff9a4e', (this.big ? 0.17 : 0.24) + 0.05 * Math.sin(t * 0.5 + i * 2)); // glowing lantern haze above the rooftops
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.86 + 0.14 * Math.sin(t * 0.21); put(this.fog, 0, 0, w, h); c.globalAlpha = 1;
    }
  };
  /** Horizon behind rect r of a backdrop: a hole for the live sky, or (low tier) one frame of it baked in. */
  FB.skyScale = (title, r) => (title ? Math.min(D.dpr, FB.softwareGL ? Math.min(0.75, Math.sqrt(230000 / (r.w * r.h))) : FB.fx.id === 'high' ? 1.25 : 0.8) : Math.min(D.dpr, 1.5)); // the layers are soft anyway, so without a GPU a small canvas does
  const horizon = (c, L, r, title) => {
    L.sky = r; const S = (FB.sky = FB.sky || new FB.Sky()), live = FB.fx.sky > 0; S.build(r, L.s, title, live ? (L.skyQ = FB.skyScale(title, r)) : 1);
    if (live) return c.clearRect(r.x, r.y, r.w, r.h); c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip(); c.translate(r.x, r.y); S.draw(c, 7, 0, 0, Object.assign({}, FB.QUALITY.high, { par: 0 })); c.restore();
  };

  /* ---------- courtyard backdrop ---------- */
  FB.paintCourtyard = (c, L) => {
    const { u, k, s } = L, B = L.board, P = L.project, rng = FB.makeRng(77);
    ground(c, B.x, B.y, B.w, B.h, 5, u); const lights = (L.lights = []), pool = (x, y, r, col, a, dyn) => { FB.softLight(c, x, y, r, r * 0.66, col, a + (dyn || 0) * 0.35); if (dyn) lights.push({ x, y, r, col, a: dyn, seed: lights.length }); }; // light pools are baked in, so they cost nothing per frame; FB.drawPools adds the flicker
    // dusk skyline, pavilion eaves and the veranda rail along the top edge
    const top = P(0, 0).y - u * (L.portrait ? 0.15 : 0.1), fh = Math.max(top, 40 * s); L.fence = fh;
    horizon(c, L, { x: Math.floor(B.x), y: 0, w: Math.ceil(B.w), h: Math.ceil(fh) }, false); FB.paintEaves(c, B.x, B.w, Math.min(fh * 0.34, 27 * s), s);
    c.fillStyle = lg(c, 0, fh - 5 * s, 0, fh + 13 * s, '#b06a42', '#6b3530'); c.fillRect(B.x, fh - 5 * s, B.w, 15 * s); c.fillStyle = '#2b101c'; c.fillRect(B.x, fh + 10 * s, B.w, 3 * s); c.fillStyle = 'rgba(14,6,30,.4)'; c.fillRect(B.x, fh + 13 * s, B.w, 10 * s); c.fillStyle = 'rgba(255,206,130,.6)'; c.fillRect(B.x, fh - 5 * s, B.w, 1.6 * s);
    c.strokeStyle = 'rgba(40,14,24,.6)'; c.lineWidth = 1.2; for (let x = B.x + 30 * s; x < B.x + B.w; x += 62 * s) { c.beginPath(); c.moveTo(x, fh - 5 * s); c.lineTo(x, fh + 10 * s); c.stroke(); }

    { const g = c.createLinearGradient(0, fh + 13 * s, 0, fh + 13 * s + u * 1.5); g.addColorStop(0, 'rgba(190,116,150,.15)'); g.addColorStop(0.5, 'rgba(160,96,160,.06)'); g.addColorStop(1, 'rgba(150,90,170,0)'); c.fillStyle = g; c.fillRect(B.x, fh + 13 * s, B.w, u * 1.5); } // evening mist creeping in under the rail
    // koi pond in the right-hand garden
    const pond = P(10.65, 3.15), prx = (L.portrait ? 1.35 : 0.82) * u, pry = (L.portrait ? 0.62 : 1.45) * u * k;
    for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; Prop.rock(c, pond.x + Math.cos(a) * prx * 1.05, pond.y + Math.sin(a) * pry * 1.05 + 3, u * (0.13 + rng() * 0.07), ['#7d6a86', '#8c7690', '#6a5a7c'][i % 3]); }
    D.ell(c, pond.x, pond.y, prx, pry); D.fs(c, lg(c, 0, pond.y - pry, 0, pond.y + pry, '#5a5ab0', '#3a4a9a', '#263070'), '#1a1a4a', 2); for (const [a, b, col] of [[-0.35, -0.5, '#ffb347'], [0.3, 0.1, '#ff7a5a'], [-0.1, 0.62, '#ffb347']]) FB.softLight(c, pond.x + prx * a, pond.y + pry * b, prx * 0.42, pry * 0.2, col, 0.55); // lantern reflections
    D.ell(c, pond.x - prx * 0.25, pond.y - pry * 0.5, prx * 0.5, pry * 0.12, -0.1); D.fs(c, 'rgba(255,220,190,.28)');
    for (const [a, b, r] of [[0.45, 0.55, 0.17], [0.18, 0.72, 0.13], [-0.5, -0.5, 0.14]]) { const x = pond.x + prx * a, y = pond.y + pry * b; c.beginPath(); c.moveTo(x, y); c.ellipse(x, y, r * u, r * u * 0.62, 0, 0.35, TAU - 0.1); c.closePath(); D.fs(c, '#4a9a72', '#1a4a44', 1.4); }
    FB.Icon.lotus(c, pond.x + prx * 0.45, pond.y + pry * 0.5, u * 0.13); L.pond = { x: pond.x, y: pond.y, rx: prx, ry: pry };

    // garden path: bed of raked gravel with stepping stones
    const line = () => { c.beginPath(); FB.PATH.forEach((p, i) => { const q = P(p[0], p[1]); if (i) c.lineTo(q.x, q.y); else { const z = P(p[0], p[1] - 0.6); c.moveTo(z.x, z.y); } }); };
    c.save(); c.beginPath(); c.rect(B.x, fh + 11 * s, B.w, B.h); c.clip();
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const [w, col, dy] of [[1.02, 'rgba(12,4,28,.5)', 6], [0.97, '#7a3b2c', 3], [0.94, '#ffcf7a', 0], [0.87, '#a8663e', 0], [0.83, '#dca066', 0], [0.6, '#eab67a', 0]]) { c.save(); c.translate(0, dy * s); line(); c.strokeStyle = col; c.lineWidth = w * u * (0.5 + k / 2); c.stroke(); c.restore(); }
    for (let i = 0; i < FB.PATH_LEN * 26; i++) { const p = FB.pathAt(rng() * FB.PATH_LEN), o = (rng() - 0.5) * 0.74, q = P(p.x - p.dy * o, p.y + p.dx * o); c.fillStyle = rng() > 0.5 ? 'rgba(120,64,40,.4)' : 'rgba(255,240,200,.55)'; D.ell(c, q.x, q.y, 1 + rng() * 1.3, 0.8 + rng() * 0.8); c.fill(); }
    for (let d = 0.25; d < FB.PATH_LEN - 0.2; d += 0.68) {
      const p = FB.pathAt(d), o = (rng() - 0.5) * 0.16, q = P(p.x - p.dy * o, p.y + p.dx * o), r = u * (0.25 + rng() * 0.045), a = (rng() - 0.5) * 0.5;
      D.ell(c, q.x, q.y + 3 * s, r * 1.06, r * 0.72, a); D.fs(c, 'rgba(92,44,34,.6)'); D.ell(c, q.x, q.y, r, r * 0.66, a); D.fs(c, lg(c, q.x - r, q.y - r, q.x + r, q.y + r, '#fff0cc', '#f0cc96', '#c99868'), '#8a5638', 1.4); D.ell(c, q.x - r * 0.2, q.y - r * 0.2, r * 0.5, r * 0.2, a); D.fs(c, 'rgba(255,255,255,.55)');
    }
    for (let d = 1; d < FB.PATH_LEN; d += 2.1) { const p = FB.pathAt(d), q = P(p.x, p.y); FB.softLight(c, q.x, q.y, u * 1.05, u * 0.8, '#ffb347', 0.2); }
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
      c.fillStyle = 'rgba(12,4,28,.5)'; D.rr(c, x0 - e, y0 + th, x1 - x0 + e * 2, y1 - y0 + e + 7 * s, 9 * s); c.fill();
      D.rr(c, x0 - e, y0 - e, x1 - x0 + e * 2, y1 - y0 + e * 2 + th, 8 * s); D.fs(c, '#5a2a26', '#22101a', 2);
      D.rr(c, x0 - e, y0 - e, x1 - x0 + e * 2, y1 - y0 + e * 2, 8 * s); D.fs(c, '#a05c3a', '#3a1820', 2);
      for (const q of cells) {
        const g = 2.6 * s, x = q.x + g, y = q.y + g, w = q.w - g * 2, h = q.h - g * 2, alt = (q.col + q.row) % 2;
        D.rr(c, x, y, w, h, 5 * s); D.fs(c, alt ? '#7a5a82' : '#8a668a', '#3a2248', 1.3);
        c.save(); c.clip(); c.lineWidth = 1; for (let i = 0; i < (alt ? w : h); i += 3.4) { c.strokeStyle = i % 2 > 1 ? 'rgba(46,24,64,.28)' : 'rgba(255,214,190,.13)'; c.beginPath(); if (alt) { c.moveTo(x + i, y); c.lineTo(x + i, y + h); } else { c.moveTo(x, y + i); c.lineTo(x + w, y + i); } c.stroke(); }
        c.fillStyle = alt ? '#c78a3c' : '#a83a50'; if (alt) { c.fillRect(x, y, w, 4 * s); c.fillRect(x, y + h - 4 * s, w, 4 * s); } else { c.fillRect(x, y, 4 * s, h); c.fillRect(x + w - 4 * s, y, 4 * s, h); }
        c.restore(); D.rr(c, x, y, w, h, 5 * s); D.fs(c, null, 'rgba(30,12,44,.6)', 1.2);
      }
    }
    // props, back to front
    const props = [];
    const put = (x, y, fn) => { const q = P(x, y); props.push([q.y, () => fn(q.x, q.y)]); };
    if (!L.portrait) {
      put(2.55, 0.95, (x, y) => Prop.tree(c, x, y, u * 0.5, 'maple')); put(1.85, 0.95, (x, y) => Prop.rock(c, x, y, u * 0.16)); put(3.25, 0.98, (x, y) => Prop.bush(c, x, y, u * 0.24, '#6fae4a', '#fff'));
      put(8.6, 0.98, (x, y) => Prop.tree(c, x, y, u * 0.56, 'sakura')); put(9.65, 0.95, (x, y) => Prop.lantern(c, x, y, u * 1.0)); put(7.85, 1.0, (x, y) => Prop.bush(c, x, y, u * 0.22, '#7dba55', '#ff9fc0'));
      put(5.05, 7.35, (x, y) => Prop.bush(c, x, y, u * 0.3, '#64a546', '#ffd1e0')); put(5.95, 7.3, (x, y) => Prop.lantern(c, x, y, u * 0.72)); put(5.5, 7.5, (x, y) => Prop.rock(c, x, y, u * 0.17));
      put(0.1, 1.75, (x, y) => Prop.banner(c, x, y, u * 1.45, 0)); put(0.2, 3.3, (x, y) => Prop.lantern(c, x, y, u * 0.85)); put(0.16, 4.9, (x, y) => Prop.bush(c, x, y, u * 0.3, '#74b34c', '#ff9fc0')); put(0.1, 6.5, (x, y) => Prop.banner(c, x, y, u * 1.35, 2)); put(0.2, 7.4, (x, y) => Prop.rock(c, x, y, u * 0.2));
      put(11.2, 1.3, (x, y) => Prop.banner(c, x, y, u * 1.3, 1)); put(10.4, 1.1, (x, y) => Prop.bush(c, x, y, u * 0.28, '#6fae4a'));
    } else {
      put(0.85, 2.55, (x, y) => Prop.tree(c, x - u * 0.52, y, u * 0.42, 'maple')); put(0.86, 8.6, () => {});
      put(8.5, 0.55, (x, y) => Prop.tree(c, x - u * 0.12, y, u * 0.46, 'sakura')); put(9.6, 0.5, (x, y) => Prop.lantern(c, x, y, u * 0.85)); put(7.7, 0.62, (x, y) => Prop.bush(c, x, y, u * 0.24, '#7dba55', '#ff9fc0'));
      put(5.2, 7.48, (x, y) => Prop.lantern(c, x, y, u * 0.72)); put(5.95, 7.45, (x, y) => Prop.bush(c, x, y, u * 0.24, '#64a546', '#ffd1e0')); put(4.98, 7.2, () => {}); put(2.6, 0.42, () => {});
      put(0.25, 5.4, (x, y) => Prop.bush(c, x, y, u * 0.26, '#74b34c', '#fff')); put(0.22, 4.2, (x, y) => Prop.lantern(c, x, y, u * 0.7)); put(0.3, 7.25, (x, y) => Prop.banner(c, x, y, u * 0.95, 1)); put(0.3, 2.9, (x, y) => Prop.rock(c, x, y, u * 0.15));
      put(11.3, 0.45, (x, y) => Prop.bush(c, x, y, u * 0.26, '#6fae4a', '#fff'));
    }
    // extra planting when the board area is wider/taller than the world
    const wl = P(0, 0).x - (L.portrait ? 0 : u * 0.25), wr = P(L.portrait ? 0 : W0.w, L.portrait ? W0.h : 0).x;
    for (const [x0, x1] of [[B.x, wl], [wr, B.x + B.w]]) if (x1 - x0 > 26) for (let i = 0; i < (x1 - x0) / 34; i++) { const x = x0 + rng() * (x1 - x0), y = fh + u * 0.5 + rng() * (B.h - fh - u * 0.7), q = rng(); props.push([y, () => (q < 0.45 ? Prop.bush(c, x, y, u * 0.28, '#70ae4b', q < 0.2 ? '#ffd1e0' : null) : q < 0.7 ? Prop.rock(c, x, y, u * 0.16) : Prop.andon(c, x, y, u * 0.7))]); }
    // light pools on the ground first, so every prop and platform edge catches them
    if (!L.portrait) { for (const [x, y, r, col, a, d] of [[0.3, 2.4, 2, '#ff7a4a', 0.4, 0.2], [2.5, 7.4, 1.9, '#ffb347', 0.4, 0.2], [5.5, 7.2, 2, '#ff5a4a', 0.42, 0.2], [5.5, 0.55, 2.2, '#ff9a3c', 0.2, 0.14], [8.6, 0.7, 2, '#ff6a5a', 0.4, 0.2], [10.7, 5.1, 2, '#ffb347', 0.45, 0.2], [11.2, 1.2, 1.7, '#ff9a4a', 0.4, 0.2], [0.3, 5.4, 1.8, '#ffb347', 0.36, 0.18]]) { const q = P(x, y); pool(q.x, q.y, r * u, col, a, d); } props.push([P(0, 7.2).y, () => { const q = P(2.5, 7.62); Prop.andon(c, q.x, q.y, u * 0.62); }], [P(0, 5.2).y, () => { const q = P(9.85, 5.35); Prop.andon(c, q.x, q.y, u * 0.75); }]); }
    else for (const [x, y, r, col, a, d] of [[0.9, 7.2, 1.6, '#ff7a4a', 0.4, 0.2], [2.2, 0.3, 1.8, '#ffb347', 0.4, 0.2], [5.2, 7.4, 1.7, '#ff6a5a', 0.4, 0.2], [8.2, 0.4, 1.9, '#ffb347', 0.4, 0.2], [10.6, 1, 1.7, '#ff7a4a', 0.4, 0.2], [10.9, 5.8, 2, '#ffb347', 0.5, 0.2]]) { const q = P(x, y); pool(q.x, q.y, r * u, col, a, d); }
    props.sort((a, b) => a[0] - b[0]).forEach((p) => p[1]());
    const hs = P(FB.PATH[6][0] + (L.portrait ? 0.1 : 0.42), FB.PATH[6][1]); // tea house on top of the path end
    L.house = { x: hs.x + (L.portrait ? 0 : u * 0.18), y: hs.y + (L.portrait ? u * 0.7 : u * 0.34), w: u * (L.portrait ? 1.75 : 1.95) };
    if (L.portrait) L.house.x = Math.min(L.house.x, L.W - L.house.w * 0.56);
    Prop.teaHouse(c, L.house.x, L.house.y, L.house.w); pool(L.house.x, L.house.y - L.house.w * 0.25, L.house.w * 0.85, '#ffb347', 0.55, 0.3);
    // hanging lanterns are animated, so only their places are fixed here
    { const n = L.portrait ? 6 : 11, y = Math.min(fh * 0.42, 34 * s); L.lanterns = FB.garland(B.x - 10 * s, y, B.x + B.w + 10 * s, y, 10 * s, n).map((q, i) => ({ x: q.x, y: q.y, r: (L.portrait ? 9 : 12.5) * s, kind: [0, 1, 2][i % 3], seed: i })); L.rope = [B.x - 10 * s, y, B.x + B.w + 10 * s, y, 10 * s]; FB.drawRope(c, ...L.rope, Math.max(1.4, 2.4 * s)); }
    // colour grade: warm heart of the festival, cool plum-indigo corners
    { const x = B.x + B.w * 0.5, y = B.h * 0.52, r = Math.max(B.w, B.h) * 0.5; FB.softLight(c, x, y, r, r * (L.portrait ? 1.1 : 0.72), '#ffa24a', 0.09); }
    const v = c.createRadialGradient(B.x + B.w / 2, B.h / 2, Math.min(B.w, B.h) * 0.42, B.x + B.w / 2, B.h / 2, Math.max(B.w, B.h) * 0.72); v.addColorStop(0, 'rgba(30,10,50,0)'); v.addColorStop(0.45, 'rgba(26,14,76,.16)'); v.addColorStop(0.75, 'rgba(20,12,74,.42)'); v.addColorStop(1, 'rgba(12,8,60,.7)'); c.fillStyle = v; c.fillRect(B.x, fh + 13 * s, B.w, B.h);
    // the lanterns burn through the dusk: a warm pool round every standing one, a small one on the rail under every hanging one
    for (const q of lights) FB.softLight(c, q.x, q.y, q.r * 0.72, q.r * 0.5, FB.mix(q.col, '#ff9a3c', 0.5), 0.2); for (const q of L.lanterns) FB.softLight(c, q.x, fh + 6 * s, q.r * 3.4, q.r * 1.5, ['#ffb347', '#ff6a4a', '#ffd76a'][q.kind], 0.3);
  };

  /* ---------- title backdrop ---------- */
  FB.paintTitle = (c, L) => {
    const { W, H, s, portrait } = L, floor = H * (portrait ? 0.66 : 0.72);
    { const x = Math.floor(portrait ? 0 : 446 * s); horizon(c, L, { x, y: 0, w: Math.ceil(W - x), h: Math.ceil(floor), tall: portrait }, true); } const rng = FB.makeRng(9);
    for (let i = 0; i < 26; i++) { const x = rng() * W, y = floor * (0.76 + rng() * 0.22), r = (3 + rng() * 8) * s; c.globalAlpha = 0.14 + rng() * 0.26; D.ell(c, x, y, r, r); D.fs(c, ['#ffb347', '#ff7a5a', '#ffd76a', '#ff8ab0'][i % 4]); } c.globalAlpha = 1; // festival bokeh
    for (let i = 0; i < 15; i++) Prop.bush(c, (i / 14) * W, floor * 0.985 + rng() * 6, (20 + rng() * 16) * s, i % 2 ? '#6fae4a' : '#82bd58', i % 3 === 0 ? '#ff9fc0' : null);
    Prop.tree(c, W * (portrait ? 0.05 : 0.5), floor + 6 * s, (portrait ? 68 : 92) * s, 'sakura'); Prop.tree(c, W * (portrait ? 0.96 : 0.965), floor + 4 * s, (portrait ? 62 : 104) * s, 'maple');
    Prop.lantern(c, W * (portrait ? 0.84 : 0.595), floor + 4 * s, (portrait ? 92 : 118) * s);
    // warm wooden festival deck in perspective
    c.fillStyle = lg(c, 0, floor, 0, H, '#8a4c44', '#45203a'); c.fillRect(0, floor, W, 22 * s); c.fillStyle = '#2b101c'; c.fillRect(0, floor + 20 * s, W, 4 * s); c.fillStyle = 'rgba(255,214,140,.7)'; c.fillRect(0, floor, W, 2 * s);
    const f0 = floor + 24 * s, vx = W * (portrait ? 0.5 : 0.6); c.fillStyle = lg(c, 0, f0, 0, H, '#33193c', '#3e2044', '#241230'); c.fillRect(0, f0, W, H - f0);
    c.save(); c.beginPath(); c.rect(0, f0, W, H - f0); c.clip(); for (let i = -34; i <= 34; i++) { const a = vx + i * 34 * s, b = vx + i * 78 * s; c.beginPath(); c.moveTo(a, f0); c.lineTo(a + 34 * s, f0); c.lineTo(b + 78 * s, H); c.lineTo(b, H); c.closePath(); D.fs(c, i % 3 === 0 ? 'rgba(255,150,120,.07)' : i % 3 === 1 ? 'rgba(14,4,30,.2)' : null, 'rgba(18,6,26,.7)', 2 * s); }
    for (const [x, y, r, col] of [[0.2, 0.7, 0.3, '#ffb347'], [0.62, 0.5, 0.34, '#ffb347'], [0.93, 0.8, 0.24, '#ff6a4a'], [0.42, 1, 0.24, '#ff6a4a']]) FB.softLight(c, W * x, f0 + (H - f0) * y, W * r * (portrait ? 1.7 : 1), (H - f0) * 0.62, col, 0.6); c.restore();
    if (!portrait) { // low tea table with a full tea set
      const x = 250 * s + (W - 1280 * s) * 0.18, y = H - 66 * s, u = s; D.softShadow(c, x, y + 26 * u, 190 * u, 26 * u, 0.4);
      for (const e of [-1, 1]) { D.rr(c, x + e * 118 * u - 9 * u, y, 18 * u, 32 * u, 4); D.fs(c, '#4a2630', '#1c0c18', 2.4); }
      D.ell(c, x, y + 7 * u, 170 * u, 36 * u); D.fs(c, '#3e1f2c', '#1c0c18', 2.4); D.ell(c, x, y, 170 * u, 36 * u); D.fs(c, lg(c, x - 170 * u, y - 30 * u, x + 170 * u, y + 30 * u, '#b87a58', '#7c4a48', '#54303e'), '#22101c', 2.6); D.ell(c, x, y - 2 * u, 148 * u, 28 * u); D.fs(c, null, 'rgba(255,214,150,.4)', 2); FB.softLight(c, x + 10 * u, y - 8 * u, 150 * u, 34 * u, '#ffb347', 0.45);
      const px = x - 26 * u, py = y - 8 * u; c.lineCap = 'round'; c.beginPath(); c.arc(px, py - 52 * u, 34 * u, Math.PI * 1.05, Math.PI * 1.95); D.fs(c, null, '#4a2a16', 9 * u); D.fs(c, null, '#a8713e', 5 * u);
      c.beginPath(); c.moveTo(px + 34 * u, py - 22 * u); c.quadraticCurveTo(px + 58 * u, py - 28 * u, px + 64 * u, py - 54 * u); c.lineTo(px + 74 * u, py - 52 * u); c.quadraticCurveTo(px + 70 * u, py - 12 * u, px + 34 * u, py - 6 * u); c.closePath(); c.lineJoin = 'round'; D.fs(c, '#4aa596', '#17403c', 2.8);
      D.ell(c, px, py - 26 * u, 44 * u, 33 * u); const g = c.createRadialGradient(px - 14 * u, py - 42 * u, 2, px, py - 26 * u, 48 * u); g.addColorStop(0, '#d2faea'); g.addColorStop(0.55, '#5cbaa9'); g.addColorStop(1, '#2b7a72'); D.fs(c, g, '#17403c', 3);
      D.ell(c, px, py - 55 * u, 23 * u, 7 * u); D.fs(c, '#7fd0bd', '#17403c', 2.6); D.ell(c, px, py - 64 * u, 6 * u, 5.4 * u); D.fs(c, '#ffd25a', '#7a4a08', 2.2); FB.Icon.leaf(c, px - 2 * u, py - 24 * u, 13 * u, '#e6fff2', '#2b7a72');
      for (const [cx, cy] of [[-112, 2], [86, 9], [122, -8]]) { const q = x + cx * u, z = y + cy * u; D.ell(c, q, z + 1 * u, 23 * u, 7 * u); D.fs(c, '#a9dcf4', '#4b8fb4', 1.8); c.beginPath(); c.moveTo(q - 15 * u, z - 18 * u); c.quadraticCurveTo(q - 13 * u, z, q - 6 * u, z); c.lineTo(q + 6 * u, z); c.quadraticCurveTo(q + 13 * u, z, q + 15 * u, z - 18 * u); c.closePath(); D.fs(c, '#fffaf0', '#7a5a48', 2.2); D.ell(c, q, z - 18 * u, 15 * u, 4.6 * u); D.fs(c, '#a7c85a', '#7a5a48', 2); }
      L.pot = { x: px + 68 * u, y: py - 56 * u };
    }
    // room frame: beam, posts, shoji
    const post = (x, w) => D.wood(c, x, -10, w, floor + 40 * s, 3, { base: '#54283a', vertical: true, knot: false, edge: '#1a0a18' });
    if (!portrait) { Prop.shoji(c, 24 * s, 52 * s, 206 * s, floor - 30 * s, 4, 7); Prop.shoji(c, 236 * s, 52 * s, 206 * s, floor - 30 * s, 4, 7); c.save(); c.beginPath(); c.rect(24 * s, 52 * s, 420 * s, floor - 30 * s); c.clip(); for (const [x, y, r, a] of [[236, 0.5, 330, 0.5], [128, 0.72, 170, 0.8], [344, 0.68, 185, 0.85]]) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(255,196,104,${a})`); g.addColorStop(0.4, `rgba(236,128,58,${a * 0.62})`); g.addColorStop(1, 'rgba(170,60,70,0)'); c.save(); c.translate(x * s, floor * y); c.scale(r * s, r * 1.2 * s); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); } // lanterns standing behind the paper
      for (const x of [24, 236]) Prop.lattice(c, x * s, 52 * s, 206 * s, floor - 30 * s, 4, 7); c.restore();
      post(-6, 30 * s); post(444 * s, 26 * s); post(W - 24 * s, 34 * s); }
    else { post(-8 * s, 20 * s); post(W - 12 * s, 20 * s); }
    FB.paintEaves(c, 0, W, (portrait ? 36 : 60) * s, s);
    { const y0 = (portrait ? 30 : 50) * s, a = portrait ? 0 : 470 * s, n = portrait ? 5 : 8; L.lanterns = FB.garland(a, y0, W, y0, (portrait ? 8 : 16) * s, n).map((q, i) => ({ x: q.x, y: q.y, r: (portrait ? 11 : i % 2 ? 21 : 26) * s, kind: [1, 0, 2][i % 3], seed: i })); L.rope = [a, y0, W, y0, (portrait ? 8 : 16) * s]; FB.drawRope(c, ...L.rope, 3 * s); if (portrait) L.lanterns = [[0.61, 31, 13, 2], [0.76, 30, 15, 1], [0.1, 217, 16, 1], [0.9, 217, 16, 0]].map(([k, y, r, kind], i) => ({ x: W * k, y: y * s, r: r * s, kind, seed: i * 2 })); // clear of the icons; two hang from the sign
      if (!portrait) L.lanterns.push({ x: 12 * s, y: 56 * s, r: 20 * s, kind: 1, seed: 11 }, { x: 456 * s, y: 56 * s, r: 24 * s, kind: 0, seed: 12 }); L.lights = [[0.62, 0.86, 0.3], [0.2, 0.9, 0.24]].map(([x, y, r], i) => ({ x: W * x, y: H * y, r: W * r * (portrait ? 1.6 : 1), col: '#ffb347', a: 0.2, sq: 0.4, seed: i })); for (const q of L.lights) FB.softLight(c, q.x, q.y, q.r, q.r * 0.4, q.col, 0.22); }
    const v = c.createLinearGradient(0, H * 0.75, 0, H); v.addColorStop(0, 'rgba(30,8,44,0)'); v.addColorStop(1, 'rgba(30,8,44,.45)'); c.fillStyle = v; c.fillRect(0, H * 0.75, W, H * 0.25);
  };
})();
