/* enemies.js - 20 original flying creatures (stats, bullet patterns) and the flight-path library. */
(function (G) {
  'use strict';
  const FB = G.FB, TAU = FB.TAU, FW = FB.FW, FH = FB.FH, { ease, clamp, lerp } = FB, DOWN = Math.PI / 2;
  const F = (FB.FOES = {}), def = (id, world, hp, r, score, o) => { F[id] = Object.assign({ id, world, hp, r, score }, o); };
  FB.hpScale = (n) => 1 + (n - 1) * 0.19 + Math.pow(Math.max(0, n - 10), 1.35) * 0.03;
  const more = (w, a, b) => a + Math.round(w.rank * (b == null ? 2 : b) + (w.encore ? 1 : 0));

  /* ---------- World 1: Sunlit Meadow ---------- */
  def('jelly', 1, 30, 21, 80, { fire: { iv: 2.9, first: 1.5, warn: 0.55 }, shoot(w, e) { w.ring('orb', e.x, e.y + 6, more(w, 6, 3), 105, e.t, { r: 6 }); } });
  def('bee', 1, 15, 16, 50, { fire: { iv: 2.7, first: 1.3, warn: 0.4 }, shoot(w, e) { w.fanAt('needle', e.x, e.y + 12, 1 + (w.rank > 0.4 ? 1 : 0), 0.2, 165, { r: 5 }); } });
  def('glider', 1, 20, 18, 60, { fire: { iv: 1.5, first: 0.9, warn: 0.3 }, shoot(w, e) { w.bul('seed', e.x, e.y + 14, DOWN, 90, { r: 7, ay: 70, maxV: 210 }); } });
  def('puffer', 1, 44, 24, 110, { fire: { iv: 3.4, first: 1.8, warn: 0.7 }, shoot(w, e) { for (let i = 0; i < more(w, 5, 3); i++) w.bul('fluff', e.x, e.y, w.rr(0.5, 2.64), w.rr(60, 120), { r: 7, wob: 40, hue: i }); }, die(w, e) { if (w.B.n < 260 && Math.abs(e.y - w.p.y) > 130) for (let i = 0; i < 5; i++) w.bul('fluff', e.x, e.y, (i / 5) * TAU + 0.3, 62, { r: 7, wob: 40, hue: i }); } });
  /* ---------- World 2: Origami Wind Canyon ---------- */
  def('bat', 2, 17, 17, 60, { fire: { iv: 2.5, first: 1.1, warn: 0.35 }, shoot(w, e) { w.fanAt('dart', e.x, e.y + 8, 2, 0.34, 170, { r: 5 }); } });
  def('sparrow', 2, 26, 18, 80, { fire: { iv: 2.3, first: 1.2, warn: 0.45 }, shoot(w, e) { const n = more(w, 4, 2); e.st.a = (e.st.a || 0) + 0.4; for (let k = 0; k < 2; k++) w.ring('petal', e.x, e.y, n, 95 + k * 38, e.st.a + k * 0.22, { r: 6, curve: 0.35 }); } });
  def('manta', 2, 52, 30, 130, { fire: { iv: 2.9, first: 1.3, warn: 0.6 }, shoot(w, e) { w.fanAt('dart', e.x, e.y + 14, more(w, 5, 4), 1.25, 135, { r: 6 }); } });
  def('owl', 2, 62, 27, 150, { head: 1, fire: { iv: 0.34, first: 1.2, warn: 0.3 }, shoot(w, e) { e.st.a = (e.st.a || 0) + 0.33; e.st.n = (e.st.n || 0) + 1; if (e.st.n % 9 > 5) return; for (let i = 0; i < 2 + (w.rank > 0.5 ? 1 : 0); i++) w.bul('petal', e.x, e.y, e.st.a + (i * TAU) / (2 + (w.rank > 0.5 ? 1 : 0)), 118, { r: 6 }); } });
  /* ---------- World 3: Teacup Cloud Sea ---------- */
  def('teapot', 3, 46, 25, 130, { fire: { iv: 2.5, first: 1.1, warn: 0.6 }, shoot(w, e) { const s = w.p.x > e.x ? 1 : -1; for (let i = 0; i < more(w, 5, 2); i++) w.bul('drop', e.x + s * 26, e.y - 8, -DOWN + s * (0.35 + i * 0.13), 175 + i * 8, { r: 6, ay: 190, maxV: 260 }); } });
  def('pelican', 3, 58, 28, 150, { fire: { iv: 3.1, first: 1.2, warn: 0.7 }, shoot(w, e) { w.bul('puff', e.x, e.y + 16, w.aim(e.x, e.y), 125, { r: 14, split: more(w, 7, 3), splitT: 1.25, hue: e.seed * 6 }); } });
  def('moth', 3, 26, 19, 80, { fire: { iv: 2.3, first: 1, warn: 0.4 }, shoot(w, e) { for (const s of [-1, 1]) for (let i = 0; i < 2 + (w.rank > 0.6 ? 1 : 0); i++) w.bul('fluff', e.x + s * 10, e.y, DOWN + s * 0.75, 115 + i * 26, { r: 6, curve: -s * 0.62 }); } });
  def('whale', 3, 105, 36, 240, { fire: { iv: 1.7, first: 1, warn: 0.5 }, shoot(w, e) { for (let i = 0; i < more(w, 3, 2); i++) w.bul('bubble', e.x + w.rr(-26, 26), e.y + 12, DOWN + w.rr(-0.95, 0.95), w.rr(70, 118), { r: 9, bounce: 2 }); } });
  /* ---------- World 4: Thunder-Lantern Peaks ---------- */
  def('firefly', 4, 21, 16, 70, { fire: { iv: 2.1, first: 1, warn: 0.6 }, shoot(w, e) { for (let i = 0; i < 2; i++) w.bul('spark', e.x, e.y + 6, w.aim(e.x, e.y), 205 + i * 45, { r: 5 }); } });
  def('ray', 4, 58, 28, 150, { fire: { iv: 3.6, first: 1.2, warn: 0.5 }, shoot(w, e) { w.laser(e.x, e.y + 16, DOWN, { w: 15, warn: 0.95, dur: 0.42, own: e, oy: 16 }); w.fanAt('spark', e.x, e.y, 2, 1.5, 120, { r: 5 }, DOWN); } });
  def('beetle', 4, 64, 24, 150, { armor: 0.62, fire: { iv: 2.7, first: 1.3, warn: 0.45 }, shoot(w, e) { for (let k = 0; k < 3; k++) w.fanAt('orb', e.x, e.y + 14, more(w, 2, 2), 0.66, 120 + k * 28, { r: 6 }); } });
  def('dragon', 4, 40, 21, 120, { fire: { iv: 2.6, first: 1.4, warn: 0.4 }, shoot(w, e) { w.ring('spark', e.x, e.y, more(w, 5, 3), 118, e.seed * 6, { r: 5 }); } });
  /* ---------- World 5: Starlight Aurora Spire ---------- */
  def('starfish', 5, 34, 21, 110, { fire: { iv: 2.1, first: 1, warn: 0.4 }, shoot(w, e) { w.ring('star', e.x, e.y, 5, 128, e.t * 2, { r: 7 }); if (w.rank > 0.85) w.ring('star', e.x, e.y, 5, 92, e.t * 2 + 0.6, { r: 7 }); } });
  def('butterfly', 5, 40, 24, 130, { fire: { iv: 2.5, first: 1.1, warn: 0.5 }, shoot(w, e) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) w.bul('petal', e.x, e.y, DOWN + s * (0.35 + i * 0.36), 150 - i * 14, { r: 6, curve: -s * 0.5 }); } });
  def('phoenix', 5, 74, 30, 190, { fire: { iv: 2.8, first: 1.1, warn: 0.6 }, shoot(w, e) { for (let i = 0; i < 7; i++) w.bul('prism', e.x, e.y + 10, w.aim(e.x, e.y) + (i - 3) * 0.17, 165 - Math.abs(i - 3) * 14, { r: 6, hue: i }); } });
  def('koi', 5, 48, 24, 150, { fire: { iv: 2.6, first: 1.2, warn: 0.5 }, shoot(w, e) { for (let i = 0; i < 2; i++) w.bul('orb', e.x, e.y, w.aim(e.x, e.y) + (i ? 0.7 : -0.7), 122, { r: 8, home: 0.9, life: 7 }); } });

  /** Extra signature volley for elites (mini-bosses), themed by world. */
  FB.eliteShot = (w, e) => {
    const n = (e.st.en = (e.st.en || 0) + 1); switch (e.d.world) {
      case 1: w.ring('orb', e.x, e.y, 12, 95, n * 0.13, { r: 6 }); w.ring('orb', e.x, e.y, 12, 130, n * 0.13 + 0.13, { r: 6 }); break;
      case 2: for (let i = 0; i < 6; i++) w.bul('dart', 40 + ((i * 84 + n * 37) % 420), -10, DOWN, 145, { r: 6 }); break;
      case 3: for (let i = 0; i < 6; i++) w.bul('bubble', e.x, e.y, 0.35 + i * 0.49, 125, { r: 10, bounce: 2 }); break;
      case 4: for (const s of [-1, 1]) w.laser(clamp(w.p.x + s * 62, 20, FW - 20), -10, DOWN, { w: 15, warn: 1, dur: 0.4 }); w.fanAt('spark', e.x, e.y, 5, 0.9, 160, { r: 5 }); break;
      default: w.ring('star', e.x, e.y, 14, 120, n * 0.2, { r: 7, curve: 0.3 }); w.ring('star', e.x, e.y, 14, 120, n * 0.2, { r: 7, curve: -0.3 });
    }
  };

  /* ---------- flight paths: set e.x/e.y from e.t; return false when finished ---------- */
  FB.Paths = {
    down(w, e) { const s = e.ps; e.x = e.x0 + e.fx + Math.sin(e.t * (s.w || 1.6) + (s.ph || 0)) * (s.a == null ? 18 : s.a); e.y = e.y0 + e.t * (s.v || 95); },
    hover(w, e, dt) { const s = e.ps, ty = s.ty || 170, k = Math.min(1, e.t / 1.3), stay = e.elite ? 1e9 : s.stay || 6.5; e.x = e.x0 + e.fx + Math.sin(e.t * (s.w || 0.9) + (s.ph || 0)) * (s.a == null ? 26 : s.a); e.y = lerp(e.y0, ty, ease.outCubic(k)) + Math.sin(e.t * 1.7 + (s.ph || 0)) * 7; if (e.t > stay) { const q = e.t - stay; e.y += q * q * 70; } },
    arc(w, e) { const s = e.ps, T = s.T || 4.6, k = e.t / T; if (k > 1) return false; const d = s.dir || 1, x0 = d > 0 ? -50 : FW + 50, x1 = FW - x0, u = 1 - k; e.x = u * u * x0 + 2 * u * k * (FW / 2) + k * k * x1 + e.fx; e.y = u * u * (s.y || 90) + 2 * u * k * ((s.y || 90) + (s.h || 330)) + k * k * (s.y1 || 60); },
    cross(w, e) { const s = e.ps, d = s.dir || 1; e.x = (d > 0 ? -40 : FW + 40) + d * e.t * (s.v || 120); e.y = e.y0 + Math.sin(e.t * (s.w || 2.2) + (s.ph || 0)) * (s.a == null ? 24 : s.a); },
    loop(w, e) { const s = e.ps, d = s.dir || 1, v = s.v || 150, t1 = 1.7, R = 82, T = 2.6; if (e.t < t1) { e.x = e.x0 + e.fx; e.y = e.y0 + v * e.t; } else if (e.t < t1 + T) { const a = ((e.t - t1) / T) * TAU; e.x = e.x0 + e.fx + d * (R - Math.cos(a) * R); e.y = e.y0 + v * t1 + Math.sin(a) * R; } else { e.x = e.x0 + e.fx; e.y = e.y0 + v * t1 + (e.t - t1 - T) * v * 1.3; } },
    dive(w, e, dt) { const s = e.ps, ty = s.ty || 120, wait = s.wait || 1.6; if (e.t < 0.9) { e.x = e.x0 + e.fx; e.y = lerp(e.y0, ty, ease.outCubic(e.t / 0.9)); } else if (e.t < 0.9 + wait) { e.x = e.x0 + e.fx + Math.sin(e.t * 34) * (e.t > 0.5 + wait ? 2.4 : 0); e.dv = null; e.diving = clamp((e.t - 0.3 - wait * 0.6) * 1.6, 0, 1); } else { if (!e.dv) { const a = w.aim(e.x, e.y); e.dv = [Math.cos(a), Math.max(0.35, Math.sin(a))]; e.dt0 = 90; w.ev('dive', e.x, e.y); } e.dt0 = Math.min(430 * (0.7 + w.bs * 0.3), e.dt0 + 640 * dt); e.x += e.dv[0] * e.dt0 * dt; e.y += e.dv[1] * e.dt0 * dt; } },
    snake(w, e) { const s = e.ps, v = s.v || 88; e.y = e.y0 + e.t * v; e.x = FW / 2 + (s.cx || 0) + e.fx + Math.sin(e.t * (s.w || 1.35) + (s.ph || 0)) * (s.a || 165); },
    swirl(w, e) { const s = e.ps, cy = Math.min(s.cy || 210, -60 + e.t * 130) + (e.t > (s.stay || 8) ? (e.t - (s.stay || 8)) ** 2 * 60 : 0), a = e.t * (s.w || 1.05) + (s.ph || 0), R = s.R || 95; e.x = (s.cx || FW / 2) + e.fx + Math.cos(a) * R * 1.35; e.y = cy + Math.sin(a) * R * 0.75; },
    zig(w, e) { const s = e.ps, q = (e.t * (s.w || 0.7) + (s.ph || 0)) % 2, tri = q < 1 ? q : 2 - q; e.x = lerp(s.x0 == null ? 50 : s.x0, s.x1 == null ? FW - 50 : s.x1, ease.inOut(tri)) + e.fx; e.y = e.y0 + e.t * (s.v || 74); },
  };
  void FH;
})(typeof window !== 'undefined' ? window : globalThis);
