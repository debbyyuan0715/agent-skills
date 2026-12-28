/* postfx.js - selective bloom. Emitters call FB.glow.light()/ellipse() while the frame is drawn; flush() blurs the small buffer and adds it on top.
   Quarter resolution, two smooth up-scales instead of a filter, and only the touched rectangle is composited, so it stays cheap on a CPU canvas. */
(function () {
  'use strict';
  const FB = window.FB, D = FB.D, TAU = FB.TAU, Q = 0.25;

  /** Cached soft light sprite. */
  const sprites = {};
  FB.lightSprite = (col) => {
    if (sprites[col]) return sprites[col]; const k = D.canvas(64, 64), c = k.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, FB.rgba(FB.mix(col, '#ffffff', 0.45), 0.95)); g.addColorStop(0.18, FB.rgba(col, 0.62)); g.addColorStop(0.5, FB.rgba(col, 0.2)); g.addColorStop(1, FB.rgba(col, 0));
    c.fillStyle = g; c.fillRect(0, 0, 64, 64); return (sprites[col] = k);
  };
  /** Draws a soft additive light straight onto a canvas (works with bloom off, too). */
  FB.softLight = (c, x, y, rx, ry, col, a) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; c.drawImage(FB.lightSprite(col), x - rx, y - ry, rx * 2, ry * 2); c.restore(); };

  FB.Glow = class {
    constructor() { this.on = true; this.low = false; this.a = null; this.n = 0; this.flushed = 0; this.box = [1e9, 1e9, -1e9, -1e9]; }
    resize(W, H) { const w = Math.ceil(W * Q) + 2, h = Math.ceil(H * Q) + 2; if (this.a && this.a.width === w && this.a.height === h) return; this.a = D.canvas(w, h); this.b = D.canvas(w / 2, h / 2); this.c = this.a.getContext('2d'); this.d = this.b.getContext('2d'); this.W = W; this.H = H; }
    grow(x, y, rx, ry) { const b = this.box; b[0] = Math.min(b[0], x - rx); b[1] = Math.min(b[1], y - ry); b[2] = Math.max(b[2], x + rx); b[3] = Math.max(b[3], y + ry); this.n++; }
    light(x, y, r, col, a, sq) { if (!this.on || !this.c || a <= 0.01) return; const c = this.c, ry = r * (sq || 1); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); c.drawImage(FB.lightSprite(col), (x - r) * Q, (y - ry) * Q, r * 2 * Q, ry * 2 * Q); this.grow(x, y, r, ry); }
    /** Glowing outline: wheel rims, telegraphs, shock rings. */
    ring(x, y, rx, ry, lw, col, a) { if (!this.on || !this.c || a <= 0.01) return; const c = this.c; c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); c.beginPath(); c.ellipse(x * Q, y * Q, Math.max(0.1, rx * Q), Math.max(0.1, ry * Q), 0, 0, TAU); c.strokeStyle = col; c.lineWidth = Math.max(1, lw * Q); c.stroke(); this.grow(x, y, rx + lw + 8, ry + lw + 8); }
    /** Vertical beam. */
    beam(x, y0, y1, w, col, a) { if (!this.on || !this.c || a <= 0.01) return; const c = this.c; c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); c.drawImage(FB.lightSprite(col), 0, 30, 64, 4, (x - w) * Q, y0 * Q, w * 2 * Q, (y1 - y0) * Q); this.grow(x, (y0 + y1) / 2, w, (y1 - y0) / 2); }
    flush(c, k) {
      if (!this.n) return; const b = this.box, pad = 10, x0 = Math.max(0, Math.floor((b[0] - pad) / 8) * 8), y0 = Math.max(0, Math.floor((b[1] - pad) / 8) * 8), x1 = Math.min(this.W, b[2] + pad), y1 = Math.min(this.H, b[3] + pad); this.n = 0; this.box = [1e9, 1e9, -1e9, -1e9];
      if (x1 > x0 && y1 > y0) {
        const sx = x0 * Q, sy = y0 * Q, sw = Math.ceil((x1 - x0) * Q), sh = Math.ceil((y1 - y0) * Q), w = sw / Q, h = sh / Q; 
        if (!this.low) { const d = this.d, a = this.c; d.globalCompositeOperation = 'copy'; d.drawImage(this.a, sx, sy, sw, sh, 0, 0, sw / 2, sh / 2); a.globalCompositeOperation = 'lighter'; a.globalAlpha = 0.85; a.drawImage(this.b, 0, 0, sw / 2, sh / 2, sx, sy, sw, sh); } // the wide blur is added while still small
        c.save(); c.globalCompositeOperation = 'lighter'; c.imageSmoothingEnabled = true; c.globalAlpha = 0.6 * (k || 1); c.drawImage(this.a, sx, sy, sw, sh, x0, y0, w, h);
        c.restore(); this.flushed++;
      }
      this.c.globalCompositeOperation = 'source-over'; this.c.globalAlpha = 1; this.c.clearRect(0, 0, this.a.width, this.a.height);
    }
  };
  FB.glow = new FB.Glow();
})();
