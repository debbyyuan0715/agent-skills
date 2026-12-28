/* cannons.js - 25 cannons (5 per plane), five levels each. Angles are degrees, 0 = straight up.
   `iv(lv)` = seconds between volleys, `shoot(w,p,lv,iv)` spawns shots; `hold(w,p,lv,dt)` runs every frame (beams, orbiters). */
(function (G) {
  'use strict';
  const FB = G.FB, TAU = FB.TAU, FW = FB.FW;
  FB.CANNONS = { pop: [], dot: [], mochi: [], ink: [], bao: [] };
  FB.MAXLV = 5;
  const DPS = [0, 62, 86, 113, 142, 176];
  /** damage per projectile so that a volley of n every iv seconds adds up to the level's budget * k */
  const per = (lv, iv, n, k) => (DPS[lv] * iv * (k || 1)) / n;
  const def = (plane, id, name, col, tag, o) => { const c = Object.assign({ plane, id, name, col, tag, slot: FB.CANNONS[plane].length + 1 }, o); FB.CANNONS[plane].push(c); };
  const fan = (n, step, fn) => { for (let i = 0; i < n; i++) fn((i - (n - 1) / 2) * step, i, i - (n - 1) / 2); };
  /** Wide fan that always keeps one shot on the centre line: even volleys lean left, then right. */
  const lean = (w, n, step, fn) => { const o = n % 2 ? 0 : (w.volley % 2 ? 0.5 : -0.5) * step; fan(n, step, (a, i, q) => fn(a + o, i, q)); };
  const L = (a) => (lv) => a[lv - 1];

  /* ---------- Pop: Honey Biplane ---------- */
  def('pop', 'honey', 'Honey Drops', '#ffb52e', 'spread', { iv: L([0.15, 0.15, 0.14, 0.14, 0.13]), shoot(w, p, lv, iv) {
    const n = lv + 1, d = per(lv, iv, n, 1.4); fan(n, lv > 2 ? 3 : 1.6, (a, i, q) => w.shot('honey', p.x + q * (56 / n), p.y - 26 + Math.abs(q) * 5, a, 760, d, { r: 7 })); } });
  def('pop', 'acorn', 'Acorn Mortar', '#c98238', 'cluster', { iv: L([0.62, 0.6, 0.58, 0.55, 0.52]), shoot(w, p, lv, iv) {
    const n = [1, 1, 2, 2, 3][lv - 1], fr = 4 + lv, d = per(lv, iv, n, 0.62); fan(n, 12, (a, i, q) => w.shot('acorn', p.x + q * 24, p.y - 28, a, 470, d, { r: 11, beh: 'mortar', life: 0.78, splash: 44 + lv * 4, frag: fr, fragD: (d * 1.5) / fr, fragK: 'nut' })); } });
  def('pop', 'bees', 'Busy Bees', '#ffd23e', 'homing', { iv: L([0.44, 0.42, 0.4, 0.38, 0.36]), shoot(w, p, lv, iv) {
    const n = lv + 1, d = per(lv, iv, n, 0.94); fan(n, 26, (a, i, q) => w.shot('bee', p.x + Math.sign(q || 1) * 34, p.y - 6, a * 1.3, 330, d, { r: 8, beh: 'homing', turn: 7.5, acc: 340, life: 3 })); } });
  def('pop', 'comb', 'Honeycomb Ricochet', '#ff9d1e', 'bounce', { iv: L([0.38, 0.38, 0.36, 0.36, 0.34]), shoot(w, p, lv, iv) {
    const n = [1, 2, 2, 3, 3][lv - 1], d = per(lv, iv, n, 0.98); lean(w, n, 22, (a, i, q) => w.shot('comb', p.x + q * 22, p.y - 26, a + (n === 1 ? (w.volley % 2 ? 2 : -2) : 0), 560, d, { r: 12, beh: 'ricochet', hops: 1 + lv, wall: 2 + lv, life: 3 })); } });
  def('pop', 'syrup', 'Golden Syrup Beam', '#ffc93c', 'beam', { iv: L([0.08, 0.08, 0.08, 0.08, 0.08]), shoot(w, p, lv, iv) {
    const wd = 9 + lv * 3, side = lv >= 3 ? 2 : 0, d = per(lv, iv, 1, 0.98); w.beam('syrup', p.x, p.y - 34, wd, side ? d * 0.72 : d, 0.5); if (side) for (const s of [-1, 1]) w.beam('syrup', p.x + s * (30 + lv * 2), p.y - 12, wd * 0.45, d * 0.3, 0.7); } });

  /* ---------- Dot: Bubble Scout ---------- */
  def('dot', 'bubble', 'Bubble Stream', '#7fe0ff', 'wave', { iv: L([0.1, 0.1, 0.1, 0.095, 0.09]), shoot(w, p, lv, iv) {
    const n = [1, 2, 2, 3, 4][lv - 1], d = per(lv, iv, n, 1.05); fan(n, lv > 3 ? 4 : 0, (a, i, q) => w.shot('bubble', p.x + q * 10, p.y - 28, a, 620, d, { r: 7 + (lv > 2 ? 1 : 0), beh: 'wave', amp: 12 + lv * 2, w: 11, ph: w.volley * 0.55 + (i * TAU) / n })); } });
  def('dot', 'ribbon', 'Bow-Tie Boomerang', '#ff5560', 'boomerang', { iv: L([0.7, 0.68, 0.66, 0.62, 0.58]), shoot(w, p, lv, iv) {
    const n = [1, 2, 2, 3, 4][lv - 1], d = per(lv, iv, n, [0.98, 1.2, 1.05, 1.1, 1.1][lv - 1]); lean(w, n, 17 - lv * 2, (a) => w.shot('ribbon', p.x, p.y - 24, a, 620, d, { r: 15 + lv, beh: 'boomerang', pierce: 99, rehit: 0.2, life: 2.4 })); } });
  def('dot', 'sparkle', 'Sparkle Chain', '#fff27a', 'chain', { iv: L([0.3, 0.29, 0.28, 0.27, 0.26]), shoot(w, p, lv, iv) {
    const d = per(lv, iv, 1, 0.66), hops = 1 + lv; for (let k = 0; k < (lv >= 4 ? 2 : 1); k++) w.chain(p.x + (k ? 16 : lv >= 4 ? -16 : 0), p.y - 34, d / (lv >= 4 ? 1.7 : 1), hops, 520, 150, k); } });
  def('dot', 'bigbub', 'Giant Bubble', '#a8f0ff', 'burst', { iv: L([0.86, 0.84, 0.8, 0.76, 0.72]), shoot(w, p, lv, iv) {
    const n = lv >= 4 ? 2 : 1, d = per(lv, iv, n, 0.24 + lv * 0.02), fr = 5 + lv; lean(w, n, n > 1 ? 7 : 12, (a, i, q) => w.shot('bigbub', p.x + q * 6, p.y - 34, a, 250, d, { r: 20 + lv * 3, beh: 'mortar', soft: 1, pierce: 99, rehit: 0.26, life: 1.9, splash: 58, frag: fr, fragD: (d * 5) / fr, fragK: 'bubble' })); } });
  def('dot', 'rainbow', 'Rainbow Arc', '#ff9ccb', 'pierce wave', { iv: L([0.44, 0.42, 0.4, 0.38, 0.36]), shoot(w, p, lv, iv) {
    const n = lv >= 5 ? 3 : lv >= 3 ? 2 : 1, d = per(lv, iv, n, n > 1 ? 1.05 : 0.95); lean(w, n, 17, (a) => w.shot('rainbow', p.x, p.y - 30, a, 520, d, { r: 22 + lv * 4, pierce: 99 })); } });

  /* ---------- Mochi: Cloud Dirigible ---------- */
  def('mochi', 'mallow', 'Marshmallow Scatter', '#fff0f4', 'shotgun', { iv: L([0.36, 0.35, 0.34, 0.33, 0.32]), shoot(w, p, lv, iv) {
    const n = 4 + lv, d = per(lv, iv, n, 2.1); fan(n, 30 / n + 1, (a, i) => w.shot('mallow', p.x, p.y - 28, a + w.rr(-2, 2), 700 - (i % 2) * 90, d, { r: 9, drag: 0.55, life: 1.2 })); } });
  def('mochi', 'cloudlet', 'Cloud Companions', '#cfe6ff', 'orbit', { iv: L([0.3, 0.3, 0.28, 0.27, 0.26]), orbit: (lv) => 1 + lv, shoot(w, p, lv, iv) {
    const n = 1 + lv, d = per(lv, iv, n, 1.45); for (let i = 0; i < n; i++) { const o = w.orbitPos(i, n); w.shot('drop', o.x, o.y - 10, (o.x - p.x) * 0.06, 640, d, { r: 6 }); } },
    hold(w, p, lv, dt) { const n = 1 + lv; for (let i = 0; i < n; i++) { const o = w.orbitPos(i, n); w.area(o.x, o.y, 20, DPS[lv] * 0.7 * dt, 0.5); } } });
  def('mochi', 'pillow', 'Pillow Bounce', '#ffb3c8', 'bounce', { iv: L([0.5, 0.48, 0.46, 0.44, 0.42]), shoot(w, p, lv, iv) {
    const n = [1, 2, 2, 3, 3][lv - 1], d = per(lv, iv, n, 1.0); lean(w, n, 24, (a) => w.shot('pillow', p.x, p.y - 30, a + (n === 1 ? (w.volley % 2 ? 3 : -3) : 0), 470, d, { r: 16 + lv, beh: 'wallb', wall: 4 + lv, pierce: 2 + lv, rehit: 0.3, knock: 8, life: 3.4 })); } });
  def('mochi', 'moon', 'Dream Moons', '#ffe9a0', 'spiral', { iv: L([0.42, 0.4, 0.38, 0.36, 0.34]), shoot(w, p, lv, iv) {
    const n = [1, 2, 2, 3, 4][lv - 1], d = per(lv, iv, n, 0.72); for (let i = 0; i < n; i++) w.shot('moon', p.x, p.y - 24, 0, 330, d, { r: 13 + lv, beh: 'spiral', ph: (i * TAU) / n + w.volley * 0.7, amp: 46 + lv * 9, w: 6.5, pierce: 3 + lv, rehit: 0.3, life: 3 }); } });
  def('mochi', 'snow', 'Snow-Globe Pulse', '#bff0ff', 'nova + slow', { iv: L([0.3, 0.3, 0.28, 0.28, 0.26]), shoot(w, p, lv, iv) {
    const n = lv >= 4 ? 3 : lv >= 2 ? 2 : 1, d = per(lv, iv, n, 1.1); lean(w, n, 9, (a, i, q) => w.shot('flake', p.x + q * 8, p.y - 28, a, 560, d, { r: 9, slow: 0.6, pierce: 1 })); if (w.volley % 4 === 0) w.nova(p.x, p.y - 20, 120 + lv * 22, per(lv, iv * 4, 1, 0.55), 1); } });

  /* ---------- Ink: Bamboo Ninja Jet ---------- */
  def('ink', 'shuriken', 'Swift Shuriken', '#c8f08a', 'rapid', { iv: L([0.1, 0.1, 0.095, 0.09, 0.085]), shoot(w, p, lv, iv) {
    const n = [1, 2, 3, 3, 4][lv - 1], d = per(lv, iv, n, 0.98); fan(n, 3, (a, i, q) => w.shot('shuriken', p.x + (n === 1 ? (w.volley % 2 ? 8 : -8) : q * 10), p.y - 28, a, 980, d, { r: 7 })); } });
  def('ink', 'lance', 'Bamboo Lance', '#8fd35c', 'pierce', { iv: L([0.42, 0.42, 0.4, 0.4, 0.38]), shoot(w, p, lv, iv) {
    const n = [1, 1, 2, 2, 3][lv - 1], d = per(lv, iv, n, 0.94); fan(n, 0, (a, i, q) => w.shot('lance', p.x + q * 26, p.y - 40 + Math.abs(q) * 12, 0, 1150, d, { r: 12 + (lv > 3 ? 3 : 0), pierce: 99 })); } });
  def('ink', 'brush', 'Ink-Brush Slash', '#4a4660', 'blade', { iv: L([0.32, 0.31, 0.3, 0.29, 0.28]), shoot(w, p, lv, iv) {
    const n = lv >= 5 ? 3 : lv >= 3 ? 2 : 1, d = per(lv, iv, n, n > 1 ? 1.7 : 1.5); lean(w, n, 25, (a) => w.shot('brush', p.x, p.y - 36, a, 560, d, { r: 30 + lv * 4, pierce: 99, life: 0.6 + lv * 0.05, cancel: lv >= 2 ? 1 + lv : 0, flip: w.volley % 2 })); } });
  def('ink', 'shadow', 'Shadow Wingmen', '#8a7ad8', 'clones', { iv: L([0.13, 0.13, 0.12, 0.12, 0.11]), clones: (lv) => (lv >= 5 ? 4 : lv >= 3 ? 3 : 2), shoot(w, p, lv, iv) {
    const n = lv >= 5 ? 4 : lv >= 3 ? 3 : 2, d = per(lv, iv, n, 0.86); for (let i = 0; i < n; i++) { const o = w.clonePos(i, n); w.shot('kunai', o.x, o.y - 14, 0, 900, d, { r: 6, beh: 'homing', turn: 1.8, acc: 0 }); } } });
  def('ink', 'inkwell', 'Inkwell Splash', '#3d3a5c', 'zone', { iv: L([0.7, 0.68, 0.64, 0.6, 0.56]), shoot(w, p, lv, iv) {
    const n = [1, 1, 2, 2, 3][lv - 1], d = per(lv, iv, n, 0.29); lean(w, n, 14, (a, i, q) => w.shot('inkdrop', p.x + q * 10, p.y - 28, a, 560, d, { r: 11, beh: 'mortar', life: 0.72, splash: 40 + lv * 5, zone: 1.5 + lv * 0.1, zoneD: d * 0.34 })); } });

  /* ---------- Bao: Carrot Rocket-Fighter ---------- */
  def('bao', 'carrot', 'Carrot Rockets', '#ff8b2c', 'rocket', { iv: L([0.34, 0.33, 0.32, 0.31, 0.3]), shoot(w, p, lv, iv) {
    const n = [1, 2, 2, 3, 4][lv - 1], d = per(lv, iv, n, 0.6 + lv * 0.03); fan(n, lv > 3 ? 1.5 : 0, (a, i, q) => w.shot('carrot', p.x + (n === 1 ? (w.volley % 2 ? 20 : -20) : q * (lv > 3 ? 13 : 18)), p.y - 20, a, 300, d, { r: 10, acc: 1100, splash: 34 + lv * 3, splashK: 0.7 })); } });
  def('bao', 'swarm', 'Baby-Carrot Swarm', '#ffa94d', 'homing', { iv: L([0.8, 0.78, 0.74, 0.7, 0.66]), shoot(w, p, lv, iv) {
    const n = 3 + lv, d = per(lv, iv, n, 0.72); fan(n, 150 / n, (a) => w.shot('mini', p.x + Math.sin((a * Math.PI) / 180) * 20, p.y - 4, a, 260, d, { r: 7, beh: 'homing', turn: 6.5, acc: 520, splash: 22, splashK: 0.35, life: 3 })); } });
  def('bao', 'drill', 'Turbo Drill', '#ffd09a', 'drill', { iv: L([0.78, 0.76, 0.74, 0.7, 0.66]), shoot(w, p, lv, iv) {
    const n = [1, 1, 2, 2, 3][lv - 1], d = per(lv, iv, n, 0.25); fan(n, 0, (a, i, q) => w.shot('drill', p.x + q * 40, p.y - 36, 0, 330, d, { r: 16 + lv * 2, pierce: 99, rehit: 0.09, drill: 1 })); } });
  def('bao', 'gatling', 'Bamboo Gatling', '#a8d84e', 'gatling', { iv: L([0.055, 0.05, 0.05, 0.045, 0.045]), shoot(w, p, lv, iv) {
    const n = lv >= 4 ? 2 : 1, d = per(lv, iv, n, 0.96); for (let i = 0; i < n; i++) w.shot('shoot', p.x + (w.volley + i) % 2 * 22 - 11, p.y - 32, w.rr(-1, 1) * (3 + lv * 1.3), 900, d, { r: 6 }); } });
  def('bao', 'roll', 'Panda Roll', '#ffffff', 'bowling', { iv: L([1.1, 1.05, 1.0, 0.92, 0.84]), shoot(w, p, lv, iv) {
    const n = lv >= 4 ? 2 : 1, d = per(lv, iv, n, 0.29); lean(w, n, 26, (a) => w.shot('roll', p.x, p.y - 36, a + (n === 1 ? w.rr(-8, 8) : 0), 420, d, { r: 22 + lv * 2, beh: 'ricochet', hops: 4 + lv * 2, wall: 6, life: 4, knock: 10 })); } });

  FB.CANNON_LIST = FB.ORDER.flatMap((p) => FB.CANNONS[p]);
  void FW;
})(typeof window !== 'undefined' ? window : globalThis);
