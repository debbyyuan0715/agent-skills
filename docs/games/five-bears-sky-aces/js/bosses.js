/* bosses.js - six multi-phase bosses built from a library of telegraphed attacks. */
(function (G) {
  'use strict';
  const FB = G.FB, TAU = FB.TAU, FW = FB.FW, FH = FB.FH, { clamp, lerp } = FB, DOWN = Math.PI / 2;
  const B = (FB.Boss = {}), A = (FB.BOSS_ATTACKS = {});
  /** Run fn(i) n times, starting at t0, every iv seconds. */
  const every = (s, k, t, t0, iv, n, fn) => { s[k] = s[k] || 0; while (s[k] < n && t >= t0 + s[k] * iv) fn(s[k]++); };
  const hard = (w, b) => (w.encore ? 1 : 0) + (b.phase > 0 ? 1 : 0);
  const atk = (id, warn, dur, move, f) => { A[id] = { id, warn, dur, move, f }; };

  /* ---------- Queen Honeycomb Zeppelin ---------- */
  atk('hexRings', 0.7, 4.2, 'sway', (w, b, t, s) => every(s, 'a', t, 0, 0.85, 5, (i) => { const n = 18 + hard(w, b) * 6, off = i * 0.17; for (let k = 0; k < n; k++) { const a = (k / n) * TAU + off, q = ((a - off) % (TAU / 6)) - TAU / 12, hex = 1 / Math.cos(q); w.bul('hex', b.x, b.y + 10, a, 118 * hex * 0.9, { r: 7 }); } }));
  atk('beeCall', 0.6, 3.2, 'sway', (w, b, t, s) => { every(s, 'a', t, 0, 0.32, 6 + hard(w, b) * 2, (i) => w.foe('bee', b.x + (i % 2 ? 74 : -74), b.y + 20, 'dive', { ty: b.y + 60 + (i % 3) * 34, wait: 0.7 + i * 0.12 })); every(s, 'b', t, 0.6, 0.9, 3, () => w.fanAt('needle', b.x, b.y + 50, 5, 0.9, 155, { r: 5 })); });
  atk('honeyRain', 0.4, 4.6, 'sway', (w, b, t, s) => every(s, 'a', t, 0, 0.46, 9, (i) => { const x = i % 3 === 0 ? w.p.x : w.rr(40, FW - 40); w.mark(x, 40, 22, 0.75, (q) => { for (let k = 0; k < 3; k++) q.bul('honey', x + (k - 1) * 13, 20 - k * 14, DOWN, 190 + k * 16, { r: 8 }); }); }));
  atk('combWall', 0.8, 4.6, 'center', (w, b, t, s) => every(s, 'a', t, 0, 1.25 - hard(w, b) * 0.12, 4, (i) => { const gap = 1 + ((w.rng() * 7) | 0); for (let k = 0; k < 11; k++) if (Math.abs(k - gap - 0.5) > 1.1) w.bul('hex', 14 + k * 47, -8, DOWN, 128, { r: 10 }); void i; }));
  atk('sting', 0.4, 3.8, 'track', (w, b, t, s) => every(s, 'a', t, 0, 1.15, 3, () => { const a = w.aim(b.x, b.y + 60); for (const q of hard(w, b) ? [-0.32, 0, 0.32] : [0]) w.laser(b.x, b.y + 60, a + q, { w: 20, warn: 0.85, dur: 0.38, own: b, oy: 60 }); w.fanAt('needle', b.x, b.y + 60, 8, 2.2, 120, { r: 5 }); }));
  /* ---------- Great Origami Condor ---------- */
  atk('featherFan', 0.6, 4.2, 'sway', (w, b, t, s) => every(s, 'a', t, 0, 0.55, 7, (i) => { const n = 9 + hard(w, b) * 2; w.fanAt('dart', b.x + (i % 2 ? 80 : -80), b.y + 16, n, 1.5, 150, { r: 6 }, DOWN + (i % 2 ? 0.2 : -0.2)); }));
  atk('wingGust', 0.9, 4.8, 'center', (w, b, t, s) => { if (s.d == null) s.d = w.p.x > FW / 2 ? -1 : 1; w.wind = t < 4 ? s.d * 95 : 0; b.gust = s.d; every(s, 'a', t, 0.2, 0.3, 13, (i) => { const y = 250 + ((i * 173) % 470); w.bul('dart', s.d > 0 ? -12 : FW + 12, y, s.d > 0 ? 0.12 : Math.PI - 0.12, 165, { r: 6 }); }); });
  atk('foldDash', 1.1, 3.4, 'dash', (w, b, t, s) => every(s, 'a', t, 0.5, 0.18, 9, (i) => { w.bul('petal', b.x - 70, b.y, Math.PI - 0.4, 60 + i * 8, { r: 6, ay: 60, maxV: 170 }); w.bul('petal', b.x + 70, b.y, 0.4, 60 + i * 8, { r: 6, ay: 60, maxV: 170 }); }));
  atk('pinwheel', 0.7, 5, 'center', (w, b, t, s) => every(s, 'a', t, 0, 0.13, 36, (i) => { const n = 3 + hard(w, b); for (let k = 0; k < n; k++) w.bul('petal', b.x, b.y + 10, i * 0.19 + (k / n) * TAU, 128, { r: 6, curve: 0.22 }); }));
  atk('cranes', 0.5, 3.6, 'sway', (w, b, t, s) => { every(s, 'a', t, 0, 0.4, 6 + hard(w, b), (i) => w.foe('bat', 0, 90 + i * 22, 'arc', { dir: i % 2 ? 1 : -1, T: 3.4, h: 380 })); every(s, 'b', t, 0.4, 0.8, 4, () => w.fanAt('dart', b.x, b.y + 30, 3, 0.4, 190, { r: 6 })); });
  /* ---------- Admiral Teapot Leviathan ---------- */
  atk('pour', 0.7, 4.4, 'sway', (w, b, t, s) => every(s, 'a', t, 0, 0.09, 46, (i) => { const a = Math.sin(i * 0.17) * 0.85; w.bul('drop', b.x + 96, b.y - 30, -DOWN + 0.2 + a * 0.55, 215, { r: 6, ay: 210, maxV: 265 }); if (hard(w, b) && i % 3 === 0) w.bul('drop', b.x - 96, b.y - 20, -DOWN - 0.3 + a * 0.6, 205, { r: 6, ay: 210, maxV: 250 }); }));
  atk('sugar', 0.6, 4.2, 'track', (w, b, t, s) => every(s, 'a', t, 0, 0.62, 6, (i) => { for (const q of [-1, 1]) w.bul('cube', b.x + q * 50, b.y + 40, DOWN + q * (0.35 + (i % 3) * 0.28), 165, { r: 12, bounce: 3 }); if (hard(w, b)) w.fanAt('drop', b.x, b.y + 40, 3, 0.4, 175, { r: 6 }); }));
  atk('steamRings', 0.8, 4.6, 'center', (w, b, t, s) => every(s, 'a', t, 0, 1.05, 4, (i) => { const n = 26 + hard(w, b) * 4, gap = w.aim(b.x, b.y) + (i % 2 ? 0.5 : -0.5); for (let k = 0; k < n; k++) { const a = (k / n) * TAU; if (Math.abs(FB.angDiff(a, gap)) > 0.26) w.bul('puffy', b.x, b.y, a, 122, { r: 8 }); } }));
  atk('splashdown', 0.4, 5, 'sway', (w, b, t, s) => every(s, 'a', t, 0, 0.62, 7, (i) => { const x = clamp(w.p.x + w.rr(-90, 90), 40, FW - 40), y = clamp(w.p.y + w.rr(-110, 40), 260, FH - 70); w.mark(x, y, 46, 1.05, (q, m) => { q.ev('splashdown', m.x, m.y); q.ring('drop', m.x, m.y, 9 + hard(q, b) * 2, 112, i * 0.3, { r: 6 }); }); }));
  atk('teaParty', 0.5, 3.4, 'sway', (w, b, t, s) => { every(s, 'a', t, 0, 0.6, 3 + hard(w, b), (i) => w.foe('teapot', 90 + i * 108, -40, 'hover', { ty: 270 + (i % 2) * 40, stay: 5 }, { hp: 0.6 })); every(s, 'b', t, 0.7, 0.8, 3, () => w.fanAt('puffy', b.x, b.y + 30, 5, 1, 140, { r: 8 })); });
  /* ---------- Tempest Cloud Whale ---------- */
  atk('columns', 0.3, 4.8, 'sway', (w, b, t, s) => every(s, 'a', t, 0, 1.2, 4, (i) => { const n = 3 + Math.min(1, hard(w, b)), base = i % 2 ? 40 : 90; for (let k = 0; k < n; k++) w.laser(clamp(base + (k * (FW - 60)) / n + w.rr(-20, 20), 20, FW - 20), -10, DOWN, { w: 24, warn: 1, dur: 0.42 }); w.laser(clamp(w.p.x, 20, FW - 20), -10, DOWN, { w: 24, warn: 1, dur: 0.42 }); }));
  atk('spout', 0.8, 4.6, 'center', (w, b, t, s) => every(s, 'a', t, 0, 0.1, 40, (i) => { w.bul('drop', b.x, b.y - 50, -DOWN + Math.sin(i * 1.93) * 0.75, 200 + (i % 5) * 26, { r: 7, ay: 175, maxV: 225 }); }));
  atk('sonic', 0.7, 4.6, 'sway', (w, b, t, s) => every(s, 'a', t, 0, 0.92, 5, (i) => { const n = 13 + hard(w, b) * 3, off = i % 2 ? 0.5 : 0; for (let r = 0; r < 2; r++) for (let k = 0; k < n; k++) w.bul('puffy', b.x, b.y + 20, ((k + off) / n) * TAU, 104 + r * 34, { r: 7 }); }));
  atk('stormOrbs', 0.6, 4.4, 'track', (w, b, t, s) => every(s, 'a', t, 0, 0.95, 4, (i) => { for (const q of [-1, 1]) w.bul('puff', b.x + q * 70, b.y + 20, DOWN + q * (0.15 + 0.2 * (i % 2)), 135, { r: 14, split: 9 + hard(w, b) * 2, splitT: 1.5, hue: i * 0.4 }); w.fanAt('spark', b.x, b.y + 30, 3, 0.3, 215, { r: 5 }); }));
  atk('dragonCall', 0.5, 4, 'sway', (w, b, t, s) => { every(s, 'a', t, 0, 0.26, 7, (i) => w.foe('dragon', FW / 2, -40, 'snake', { a: 175, v: 100, w: 1.5, ph: 0 }, { hp: 0.5, lead: i })); every(s, 'b', t, 0.8, 1, 3, () => w.fanAt('spark', b.x, b.y + 20, 7, 1.7, 145, { r: 5 }, DOWN)); });
  /* ---------- Emperor Starlight Sky-Dragon ---------- */
  atk('galaxy', 0.7, 5.2, 'center', (w, b, t, s) => every(s, 'a', t, 0, 0.14, 35, (i) => { const n = 3; for (let k = 0; k < n; k++) { w.bul('star', b.x, b.y + 20, i * 0.21 + (k / n) * TAU, 132, { r: 7 }); if (hard(w, b) && i % 2 === 0) w.bul('petal', b.x, b.y + 20, -i * 0.17 + (k / n) * TAU, 108, { r: 6 }); } }));
  atk('constellation', 0.4, 5, 'sway', (w, b, t, s) => every(s, 'a', t, 0, 1.6, 3, (i) => { const px = w.p.x, py = w.p.y, n = 3 + Math.min(1, hard(w, b)); for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI + i * 0.5 + 0.35, ox = k ? w.rr(-80, 80) : 0, oy = k ? w.rr(-90, 60) : 0; w.laser(px + ox - Math.cos(a) * 640, py + oy - Math.sin(a) * 640, a, { len: 1300, w: 14, warn: 1.15, dur: 0.36, star: 1 }); } }));
  atk('starfall', 0.5, 4.8, 'sway', (w, b, t, s) => every(s, 'a', t, 0, 0.2, 22, (i) => { const x = (i * 137 + 40) % FW; w.bul('comet', x, -12, DOWN + (i % 2 ? 0.16 : -0.16), 185 + (i % 4) * 18, { r: 8 }); if (i % 5 === 0) w.fanAt('star', b.x, b.y + 30, 3, 0.35, 190, { r: 7 }); }));
  atk('breath', 1.1, 3.8, 'center', (w, b, t, s) => { if (!s.on) { s.on = 1; const d = w.p.x > b.x ? -1 : 1; for (const q of hard(w, b) ? [-1, 1] : [d]) w.laser(b.x, b.y + 60, DOWN + q * (hard(w, b) ? 0.98 : 0.85), { w: 30, warn: 0.9, dur: 2.2, turn: -q * (hard(w, b) ? 0.3 : 0.62), own: b, oy: 60 }); } every(s, 'b', t, 1, 0.42, 6, (i) => w.ring('star', b.x, b.y, 10, 96, i * 0.3, { r: 7 })); });
  atk('prismBloom', 0.7, 4.6, 'sway', (w, b, t, s) => every(s, 'a', t, 0, 0.75, 6, (i) => { const n = 18 + hard(w, b) * 3; for (let k = 0; k < n; k++) { const a = (k / n) * TAU, m = 1 + 0.35 * Math.cos(a * 5 + i); w.bul('prism', b.x, b.y + 10, a + i * 0.11, 116 * m, { r: 6, hue: k % 7 }); } }));
  atk('koiCall', 0.4, 3.2, 'sway', (w, b, t, s) => { every(s, 'a', t, 0, 0.5, 4, (i) => w.foe('koi', FW / 2, -40, 'swirl', { ph: (i * TAU) / 4, cy: 300, R: 130, stay: 5 }, { hp: 0.5 })); every(s, 'b', t, 0.5, 0.8, 3, () => w.fanAt('star', b.x, b.y, 7, 1.3, 140, { r: 7 })); });
  /* ---------- Golden Crown ---------- */
  atk('crownBurst', 0.8, 4.6, 'center', (w, b, t, s) => every(s, 'a', t, 0, 0.66, 7, (i) => { const n = 20; for (let k = 0; k < n; k++) { const a = (k / n) * TAU + i * 0.08; w.bul(k % 4 === 0 ? 'star' : 'orb', b.x, b.y, a, 100 + (k % 4 === 0 ? 46 : 0) + (k % 2) * 16, { r: k % 4 === 0 ? 8 : 6 }); } }));
  atk('fireworks', 0.5, 5, 'sway', (w, b, t, s) => every(s, 'a', t, 0, 0.56, 8, (i) => { const x = 50 + ((i * 167) % 400), y = 210 + ((i * 97) % 230); w.mark(x, y, 40, 0.95, (q, m) => { q.ev('firework', m.x, m.y); q.ring('prism', m.x, m.y, 12, 118, i * 0.4, { r: 6, hue: i % 7 }); }); }));
  atk('ribbons', 0.7, 5, 'center', (w, b, t, s) => every(s, 'a', t, 0, 0.085, 56, (i) => { for (const q of [-1, 1]) w.bul('petal', b.x + q * 60, b.y, DOWN + q * Math.sin(i * 0.13) * 1.25, 158, { r: 6, hue: i }); }));

  /* ---------- roster: hp is per-stage base, phases flip at even HP fractions ---------- */
  FB.BOSSES = {
    queen:   { stage: 5,  name: 'Queen Honeycomb Zeppelin', icon: 'w1', hp: 3300,  rx: 100, ry: 56, y: 150, phases: [['hexRings', 'beeCall', 'honeyRain'], ['combWall', 'sting', 'hexRings', 'beeCall'], ['honeyRain', 'combWall', 'sting', 'hexRings']] },
    condor:  { stage: 10, name: 'Great Origami Condor',     icon: 'w2', hp: 6900,  rx: 112, ry: 50, y: 150, phases: [['featherFan', 'cranes', 'wingGust'], ['pinwheel', 'foldDash', 'featherFan'], ['wingGust', 'pinwheel', 'foldDash', 'cranes']] },
    teapot:  { stage: 15, name: 'Admiral Teapot Leviathan', icon: 'w3', hp: 9800, rx: 96,  ry: 66, y: 158, phases: [['pour', 'sugar', 'teaParty'], ['steamRings', 'splashdown', 'pour'], ['sugar', 'steamRings', 'splashdown', 'pour']] },
    whale:   { stage: 20, name: 'Tempest Cloud Whale',      icon: 'w4', hp: 12800, rx: 116, ry: 58, y: 160, phases: [['spout', 'columns', 'sonic'], ['stormOrbs', 'dragonCall', 'columns'], ['sonic', 'spout', 'stormOrbs', 'columns']] },
    dragon:  { stage: 25, name: 'Emperor Starlight Sky-Dragon', icon: 'w5', hp: 13800, rx: 92, ry: 62, y: 165, phases: [['starfall', 'galaxy', 'koiCall'], ['constellation', 'prismBloom', 'breath'], ['galaxy', 'starfall', 'constellation'], ['breath', 'prismBloom', 'galaxy', 'constellation']] },
    crown:   { stage: 26, name: 'The Golden Crown',         icon: 'w6', hp: 16800, rx: 98,  ry: 72, y: 170, phases: [['hexRings', 'crownBurst', 'honeyRain'], ['pinwheel', 'featherFan', 'wingGust'], ['steamRings', 'sugar', 'splashdown'], ['columns', 'sonic', 'stormOrbs'], ['galaxy', 'constellation', 'prismBloom'], ['fireworks', 'ribbons', 'crownBurst', 'constellation']] },
  };
  FB.bossFor = (stage) => Object.keys(FB.BOSSES).find((k) => FB.BOSSES[k].stage === stage) || null;

  B.spawn = (w, id) => {
    const d = FB.BOSSES[id], big = w.bigHead > 1 ? 1.16 : 1, hp = d.hp * (w.encore ? 1.4 : 1);
    w.boss = { boss: true, id, d, name: d.name, x: FW / 2, y: -130, rx: d.rx * big, ry: d.ry * big, r: d.rx * 0.8, hp, max: hp, phase: 0, phases: d.phases.length, t: 0, inv: true, enter: 2.4, flash: 0, slow: 0, slowK: 1, charge: 0, atk: null, ai: 0, rest: 0.8, dead: false, hx: FW / 2, hy: d.y, look: 0, hurtT: 0, vx: 0 };
    w.cancelAll(0); w.ev('bossIn', FW / 2, 200, id); return w.boss;
  };
  B.next = (w, b) => { const list = b.d.phases[b.phase]; const id = b.force || list[b.ai++ % list.length]; b.force = null; b.atk = A[id]; b.at = -b.atk.warn; b.s = {}; };
  B.step = (w, b, dt) => {
    const p = w.p; b.t += dt; b.flash -= dt; b.slow -= dt; b.hurtT -= dt; const px = b.x; b.look = FB.damp(b.look, clamp((p.x - b.x) / 200, -1, 1), 4, dt);
    if (b.dying) { b.dying -= dt; b.x += Math.sin(b.t * 50) * 1.2; b.y += dt * 16; b.boomT = (b.boomT || 0) - dt; if (b.boomT <= 0) { b.boomT = 0.13; w.ev('bossBoom', b.x + w.rr(-b.rx, b.rx), b.y + w.rr(-b.ry, b.ry)); } if (b.dying <= 0) { b.dead = true; w.boss = null; w.ev('bossDown', b.x, b.y, b.id); w.shake(16); for (let i = 0; i < 26; i++) w.pick(i % 2 ? 'coin' : 'star', b.x + w.rr(-90, 90), b.y + w.rr(-50, 50), { vy: w.rr(-140, 60), vx: w.rr(-60, 60) }); w.pick('heart', b.x, b.y); } return; }
    if (b.enter > 0) { b.enter -= dt; const k = 1 - Math.max(0, b.enter) / 2.4; b.y = lerp(-130, b.hy, FB.ease.outCubic(k)); if (b.enter <= 0) b.inv = false; return; }
    if (b.shift > 0) { b.shift -= dt; b.x = FB.damp(b.x, FW / 2, 3, dt); b.y = FB.damp(b.y, b.hy, 3, dt); if (b.shift <= 0) b.inv = false; return; }
    const k = b.slow > 0 ? 0.88 : 1, d = dt * k;
    if (!b.atk) { b.rest -= d; w.wind = 0; b.charge = 0; if (b.rest <= 0 && w.state === 'play') B.next(w, b); }
    else { b.at += d; b.charge = b.at < 0 ? 1 + b.at / b.atk.warn : 0; if (b.at >= 0 && w.state === 'play') b.atk.f(w, b, b.at, b.s, d); if (b.at >= b.atk.dur) { b.atk = null; w.wind = 0; b.gust = 0; b.rest = (1.15 - 0.15 * b.phase) * (w.encore ? 0.75 : 1); } }
    const m = b.atk ? b.atk.move : 'sway'; let tx = FW / 2 + Math.sin(b.t * 0.62) * 110, ty = b.hy + Math.sin(b.t * 1.1) * 14; if (m === 'center') tx = FW / 2; if (m === 'track') tx = clamp(p.x, 120, FW - 120);
    if (m === 'dash' && b.atk) { const T = b.at; if (T < 0) { b.dx = b.dx == null ? clamp(p.x, 110, FW - 110) : b.dx; tx = b.dx; b.lane = b.dx; } else if (T < 1.1) { tx = b.dx; ty = b.hy + 400 * Math.sin((T / 1.1) * Math.PI); } else { b.dx = null; b.lane = null; } } else { b.lane = null; b.dx = null; }
    const sp = m === 'dash' ? 9 : m === 'track' ? 1.7 : 2.4; b.x = FB.damp(b.x, tx, sp, dt); b.y = FB.damp(b.y, ty, sp, dt); b.vx = (b.x - px) / (dt || 1);
    const th = 1 - (b.phase + 1) / b.phases; if (b.hp / b.max <= th && b.phase < b.phases - 1) { b.phase++; b.atk = null; b.ai = 0; b.rest = 0.5; b.inv = true; b.shift = 1.4; b.hp = Math.min(b.hp, b.max * th); w.wind = 0; b.gust = 0; w.cancelAll(1); w.hitstop(0.1); w.shake(11); w.ev('phase', b.x, b.y, b.phase); if (b.phase % 2 === 1) w.crate(b.x > FW / 2 ? 130 : 370); }
    if (p.inv <= 0 && w.state === 'play' && w.touches(b, p.x, p.y, p.hit * 0.5 - 10)) w.damage();
  };
  B.down = (w, b) => { // the last phase must be reached: a single huge hit can never skip a phase
    if (b.phase < b.phases - 1) { b.hp = b.max * (1 - (b.phase + 1) / b.phases); return; } if (b.dying) return; b.hp = 0; b.dying = 1.7; b.inv = true; b.atk = null; b.charge = 0; w.wind = 0; w.cancelAll(1); w.queue.length = 0; for (let i = 0; i < w.E.n; i++) if (!w.E.items[i].dead) { const e = w.E.items[i]; e.dead = true; w.ev('kill', e.x, e.y, e, 0); } w.hitstop(0.2); w.stats.kills++; w.addCombo(20); w.score += 5000 * w.world; w.ev('bossDying', b.x, b.y, b.id);
  };
})(typeof window !== 'undefined' ? window : globalThis);
