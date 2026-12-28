/* fx.js - particles, popups, screen shake. Fed by world events; purely cosmetic. */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, TAU = FB.TAU, R = Math.random, rnd = (a, b) => a + R() * (b - a), CONF = ['#ff5a7a', '#ffc24d', '#62c8ff', '#a99bff', '#7fdc6a', '#ffffff'];
  const KCOL = { 1: ['#fff', '#ffe27a', '#bfe8ff'], 2: ['#fff', '#ffb07a', '#9ae4dc'], 3: ['#fff', '#ffc4da', '#b8f0e0'], 4: ['#fff', '#c8bcff', '#ffe86a'], 5: ['#fff', '#8af0e0', '#ffc0f0'] };
  FB.Fx = class {
    constructor() { this.P = new FB.Pool(() => ({}), 700); this.T = []; this.shakeV = 0; this.punch = 0; this.flash = 0; this.flashC = '#fff'; this.hurtV = 0; this.shakeOn = true; this.hitN = this.sparkN = 0; }
    clear() { this.P.clear(); this.T.length = 0; this.shakeV = this.flash = this.hurtV = this.punch = 0; this.badge = null; }
    p(kind, x, y, vx, vy, life, size, col, g) { const p = this.P.add(); if (!p) return; p.kind = kind; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.life = life; p.t = 0; p.s = size; p.col = col; p.g = g || 0; p.rot = R() * TAU; p.vr = rnd(-6, 6); return p; }
    burst(kind, x, y, n, sp, life, size, cols, g) { for (let i = 0; i < n; i++) { const a = R() * TAU, v = sp * rnd(0.35, 1); this.p(kind, x, y, Math.cos(a) * v, Math.sin(a) * v, life * rnd(0.6, 1), size * rnd(0.6, 1.2), cols[(R() * cols.length) | 0], g); } }
    text(s, x, y, size, col, o) { if (this.T.length > 46) this.T.shift(); this.T.push(Object.assign({ s: String(s), x, y, size, col, t: 0, life: 0.8, vy: -46 }, o)); }
    on(e, w) {
      const { x, y, a, b } = e, W = KCOL[Math.min(5, w.showWorld || w.world)] || KCOL[1];
      switch (e.k) {
        case 'shake': this.shakeV = Math.min(16, Math.max(this.shakeV, x)); break;
        case 'hit': if (b) { this.critD = (this.critD || 0) + a; if (w.t > (this.critT || 0) || w.t < (this.critT || 0) - 1) { this.critT = w.t + 0.16; const B = w.boss; this.critS = -(this.critS || 1); this.text(Math.round(this.critD), B ? B.x + this.critS * B.rx * 0.95 : x, B ? B.y - B.ry * 0.3 + (y - B.y) * 0.5 : y - 10, 19, '#ffd23e', { out: '#8a3a08', pop: 1 }); this.critD = 0; } } else if (w.boss) { this.sumD = (this.sumD || 0) + a; if (w.t > (this.sumT || 0) || w.t < (this.sumT || 0) - 1) { this.sumT = w.t + 0.4; if (this.sumD > 2) this.text(Math.round(this.sumD), w.boss.x + ((this.sumS = -(this.sumS || 1)) * w.boss.rx * 0.8), w.boss.y + w.boss.ry * 0.5, 15, '#ffffff', { out: '#4a5a80', life: 0.6 }); this.sumD = 0; } } else if (++this.hitN % 5 === 0 && a > 2) this.text(Math.round(a), x, y - 8, 12, '#ffffff', { out: '#4a5a80', life: 0.5 }); break;
        case 'spark': this.p('spark', x, y, rnd(-60, 60), rnd(-90, 20), 0.18, 8, '#fff'); if (++this.sparkN % 3 === 0) this.burst('star', x, y, 2, 150, 0.28, 4, W, 300); break;
        case 'kill': { const r = a.r || 18; for (let i = 0; i < 5; i++) { const q = (i / 5) * TAU + R(); this.p('puff', x + Math.cos(q) * r * 0.4, y + Math.sin(q) * r * 0.4, Math.cos(q) * 60, Math.sin(q) * 60, 0.45, r * 0.62, '#fff'); } this.p('ring', x, y, 0, 0, 0.3, r * 2.1, '#fff'); this.p('ring', x, y, 0, 0, 0.2, r * 1.2, W[1]); this.burst('star', x, y, 6, 200, 0.6, 6, W, 240); this.burst('spark', x, y, 4, 260, 0.3, 9, W); if (b >= 100) this.text(b, x, y, 13 + Math.min(8, b / 200), '#fff6c0', { out: '#7a4a10' }); break; }
        case 'bigkill': this.punch = Math.max(this.punch, 0.6); this.p('ring', x, y, 0, 0, 0.55, 150, '#fff2a0'); this.burst('puff', x, y, 16, 170, 0.7, 26, ['#fff', '#ffe9b0']); this.burst('star', x, y, 24, 380, 0.9, 10, CONF, 260); this.burst('conf', x, y, 26, 420, 1.2, 7, CONF, 320); this.text(b, x, y, 28, '#ffe27a', { out: '#8a3a08', life: 1.2, pop: 1 }); break;
        case 'boom': this.p('ring', x, y, 0, 0, 0.28, a * 1.1, '#fff2c0'); for (let i = 0; i < 4; i++) this.p('puff', x + rnd(-1, 1) * a * 0.4, y + rnd(-1, 1) * a * 0.4, 0, -20, 0.3, a * 0.3, ['#fff', '#ffe9c0'][i % 2]); break;
        case 'bossBoom': this.p('ring', x, y, 0, 0, 0.4, 70, '#fff'); this.burst('puff', x, y, 6, 110, 0.5, 22, ['#fff', '#ffe0a0', '#ffc0d8']); this.burst('star', x, y, 6, 260, 0.7, 8, CONF, 240); break;
        case 'bossDown': this.punch = 1.3; this.flash = 0.75; this.flashC = '#fffbe0'; for (const s of [150, 260, 380]) this.p('ring', x, y, 0, 0, 0.8, s, '#fff2a0'); this.burst('conf', x, y, 80, 560, 2, 9, CONF, 300); this.burst('star', x, y, 40, 480, 1.4, 13, CONF, 200); this.burst('puff', x, y, 20, 240, 0.9, 36, ['#fff', '#fff0c8']); break;
        case 'phase': this.punch = 1; this.p('ring', x, y, 0, 0, 0.8, 380, '#ffe27a'); this.burst('conf', x, y, 20, 420, 1.1, 7, CONF, 260); this.flash = 0.45; this.flashC = '#fff'; this.p('ring', x, y, 0, 0, 0.6, 260, '#ff9ac8'); this.burst('star', x, y, 22, 360, 0.9, 11, W, 180); break;
        case 'cancel': this.p('spark', x, y, 0, -20, 0.26, 11, '#ffe0f0'); break;
        case 'graze': this.p('spark', x, y, rnd(-90, 90), rnd(-90, 90), 0.24, 9, '#8af4ff'); break;
        case 'triple': this.text('RAINBOW!', x, y - 60, 18, '#fff', { out: '#c0409a', pop: 1, life: 1 }); this.burst('star', x, y, 14, 240, 0.7, 8, CONF); break;
        case 'combo': this.text('x' + a, FB.FW / 2, 250, 40, '#ffe27a', { out: '#a03a10', pop: 1, life: 1.1, vy: -20 }); break;
        case 'star': this.p('ring', x, y, 0, 0, 0.22, 22, '#fff2a0'); this.burst('star', x, y, 2, 90, 0.35, 5, ['#fff2a0']); break; case 'coin': this.p('spark', x, y, 0, 0, 0.2, 10, '#ffe27a'); break;
        case 'heal': for (let i = 0; i < 8; i++) this.p('heart', x + rnd(-30, 30), y + rnd(-20, 20), 0, rnd(-90, -50), 0.9, 8, '#ff7a90'); this.text('+1', x + 34, y - 30, 20, '#ff8aa0', { out: '#7e1828', pop: 1 }); break;
        case 'crate': this.burst('conf', x, y, 18, 260, 0.9, 6, CONF, 260); this.p('ring', x, y, 0, 0, 0.45, 90, '#ffe27a'); { const lv = w.run.lv[a - 1]; this.badge = { slot: a, lv, isNew: b === 2, t: 0, max: b === 0 }; } break;
        case 'hurt': this.hurtV = 1; this.burst('star', x, y, 14, 300, 0.7, 9, ['#ff7a90', '#fff'], 200); this.p('ring', x, y, 0, 0, 0.4, 170, '#ff9ab0'); break;
        case 'shield': this.p('ring', x, y, 0, 0, 0.4, 120, '#bfe8ff'); this.burst('spark', x, y, 14, 260, 0.4, 10, ['#dff4ff']); break;
        case 'revive': this.flash = 0.8; this.flashC = '#fff6d0'; this.burst('star', x, y, 30, 380, 1, 12, CONF, 100); break;
        case 'bell': this.flash = 0.22; this.flashC = '#fff2a0'; this.punch = Math.max(this.punch, 0.4); for (const s of [60, 110, 170]) this.p('ring', x, y, 0, 0, 0.35 + s / 300, s, '#ffd23e'); this.burst('spark', x, y, 18, 330, 0.7, 13, ['#fff', '#ffe27a']); this.burst('star', x, y, 16, 300, 0.9, 8, ['#ffd23e', '#fff2a0', '#fff'], 180); for (let k = 0; k < 5; k++) { const X = rnd(70, 430), Y = rnd(120, 420); this.burst('star', X, Y, 14, 260, 1.1, 8, CONF, 120); this.p('ring', X, Y, 0, 0, 0.5, 90, CONF[k]); } this.text('DING!', x < 250 ? x + 62 : x - 62, y - 44, 36, '#ffe27a', { out: '#8a4e06', pop: 1, life: 1.5, vy: -26 }); break;
        case 'ding': this.p('ring', x, y, 0, 0, 0.3, 34, '#ffe27a'); this.burst('star', x, y, 3, 120, 0.4, 5, ['#ffe27a', '#fff']); break;
        case 'goldstar': this.flash = 0.25; this.flashC = '#fff2a0'; for (const s of [70, 130, 200]) this.p('ring', x, y, 0, 0, 0.6, s, CONF[(s / 10) % 5 | 0]); this.burst('star', x, y, 26, 380, 1.1, 10, CONF, 120); this.text('SHY STAR!', FB.clamp(x, 110, 390), y - 46, 26, '#fff6b0', { out: '#a0409a', pop: 1, life: 1.5, vy: -26 }); break;
        case 'dome': this.flash = 0.35; this.flashC = '#fff2a0'; this.p('ring', x, y, 0, 0, 0.7, 480, '#ffd86a'); this.p('ring', x, y, 0, 0, 0.5, 300, '#fff6c8'); this.burst('hex', x, y, 26, 460, 0.9, 13, ['#ffe27a', '#ffc02e', '#fff6d0']); break;
        case 'pillow': this.flash = 0.35; this.flashC = '#ffe4f0'; this.p('ring', x, y, 0, 0, 0.8, 460, '#ffd0e0'); this.burst('feather', x, y, 34, 340, 1.8, 12, ['#fff', '#ffe4ee'], 40); break;
        case 'slash': this.flash = b ? 0.5 : 0.1; this.flashC = '#fff'; break; case 'confetti': this.burst('conf', x, y, 14, 300, 1, 7, CONF, 300); this.p('ring', x, y, 0, 0, 0.35, 86, '#ffd0a0'); break;
        case 'firework': this.burst('star', x, y, 16, 230, 0.8, 8, CONF, 60); break; case 'splashdown': this.burst('puff', x, y, 7, 90, 0.4, 16, ['#fff', '#ffe0ec']); break; case 'wallhit': case 'wall': this.p('puff', x, y, 0, 0, 0.25, 12, '#fff'); break;
        case 'zap': this.p('spark', x, y, 0, 0, 0.25, 14, '#fff27a'); break; case 'clear': for (let i = 0; i < 6; i++) this.burst('conf', rnd(40, 460), rnd(80, 420), 14, 300, 1.8, 8, CONF, 160); break;
      }
    }
    step(dt) {
      this.punch = Math.max(0, this.punch - dt * 3.2); this.shakeV *= Math.exp(-7 * dt); if (this.shakeV < 0.2) this.shakeV = 0; this.flash = Math.max(0, this.flash - dt * 2.2); this.hurtV = Math.max(0, this.hurtV - dt * 1.6); const P = this.P; for (let i = 0; i < P.n; i++) { const p = P.items[i]; p.t += dt; if (p.t >= p.life) { p.dead = true; continue; } const k = Math.exp(-(p.kind === 'feather' ? 3 : 2.2) * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; } P.sweep();
      for (const t of this.T) { t.t += dt; t.y += t.vy * dt; } this.T = this.T.filter((t) => t.t < t.life); if (this.badge && (this.badge.t += dt) > 1.8) this.badge = null;
    }
    /** Particles go under enemy bullets, numbers and words go on top. */
    drawParts(c) {
      const P = this.P; c.save(); for (let i = 0; i < P.n; i++) {
        const p = P.items[i], k = p.t / p.life, a = 1 - k; c.globalAlpha = p.kind === 'ring' ? a * 0.9 : p.kind === 'puff' ? a * 0.85 : Math.min(1, a * 1.8);
        if (p.kind === 'ring') { c.beginPath(); c.arc(p.x, p.y, p.s * FB.ease.outCubic(k), 0, TAU); c.strokeStyle = p.col; c.lineWidth = 1 + 7 * a; c.stroke(); } else if (p.kind === 'puff') { const s = D.sprite('puff' + p.col, 40, 40, 1.5, (q) => { D.ell(q, 0, 0, 18, 18); D.fs(q, D.rad(q, -3, -4, 20, '#ffffff', p.col, p.col)); }); D.put(c, s, p.x, p.y, (p.s / 18) * (0.6 + k * 0.7)); }
        else { const s = p.s * (p.kind === 'conf' || p.kind === 'feather' ? 1 : 1 - k * 0.5); c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; if (p.kind === 'star') { D.star(c, 0, 0, s, 0.5); c.fill(); } else if (p.kind === 'spark') { D.star(c, 0, 0, s, 0.22, 4); c.fill(); } else if (p.kind === 'conf') { c.scale(1, Math.cos(p.t * 9 + p.rot)); c.fillRect(-s * 0.5, -s * 0.35, s, s * 0.7); } else if (p.kind === 'heart') { c.rotate(-p.rot); FB.ICONS.heartShape(c, 0, 0, s, p.col, '#fff', 1.5); } else if (p.kind === 'hex') { c.beginPath(); for (let j = 0; j < 6; j++) c.lineTo(Math.cos((j / 6) * TAU) * s, Math.sin((j / 6) * TAU) * s); c.closePath(); c.fill(); c.strokeStyle = '#c87a10'; c.lineWidth = 1.5; c.stroke(); } else if (p.kind === 'feather') { D.ell(c, 0, 0, s, s * 0.34); c.fill(); c.strokeStyle = 'rgba(200,150,180,.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-s, 0); c.lineTo(s, 0); c.stroke(); } c.restore(); }
      } c.restore();
    }
    drawText(c) {
      c.save(); for (const t of this.T) { const k = t.t / t.life; c.globalAlpha = Math.min(1, (1 - k) * 2.4); D.text(c, t.s, t.x, t.y, t.size * (t.pop ? FB.ease.outBack(Math.min(1, t.t * 7)) : 1), t.col, t.out || '#4a2a17', t.size * 0.26); } c.restore();
    }
  };
})();
