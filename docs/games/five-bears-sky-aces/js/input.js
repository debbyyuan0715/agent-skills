/* input.js - keyboard, relative drag (mouse/touch), gamepad. Produces {mx,my,dx,dy,fire,focus,rescue,weapon} and menu events. */
(function () {
  'use strict';
  const FB = window.FB;
  const DIR = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  FB.Input = class Input {
    /** h: game callbacks - playing, nav, ok, back, pause, unlock, full, mute, digit, uiDown(x,y)->bool, weapon(i), cycle(d), rescue, auto, code(k) */
    constructor(el, h) {
      this.h = h; this.el = el; this.keys = {}; this.mode = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys'; this.ptr = { x: -1, y: -1, down: false, id: null }; this.drag = null; this.dx = this.dy = 0; this.pad = { b: [], nx: 0, ny: 0, rt: 0 }; this.clicks = []; this.wheel = 0; this.gx = this.gy = 0; this.used = 0;
      addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.code; if (DIR[k] || k === 'Space' || k === 'Tab') e.preventDefault(); if (e.repeat && !DIR[k]) return; h.unlock(); this.mode = 'keys'; this.keys[k] = true; if (!e.repeat) h.code(k);
        if (h.playing()) { this.used++; if (e.repeat) return; if (k === 'Space' || k === 'ShiftLeft' || k === 'ShiftRight' || k === 'KeyR') h.rescue(); else if (k === 'Escape' || k === 'KeyP') h.pause(); else if (/^(Digit|Numpad)[1-5]$/.test(k)) h.weapon(+k.slice(-1) - 1); else if (k === 'KeyQ') h.cycle(-1); else if (k === 'KeyE') h.cycle(1); else if (k === 'KeyF') h.auto(); }
        else { if (DIR[k]) h.nav(DIR[k][0], DIR[k][1]); if (k === 'Tab') h.nav(e.shiftKey ? -1 : 1, 0, true); if ((k === 'Enter' || k === 'Space') && !e.repeat) h.ok(); if (k === 'Escape' || k === 'Backspace') h.back(); if (/^Digit[1-5]$/.test(k)) h.digit(+k[5] - 1); if (k === 'KeyP') h.pause(); }
        if (k === 'KeyM') h.mute(); if (k === 'F11') return;
      });
      addEventListener('keyup', (e) => { this.keys[e.code] = false; }); addEventListener('blur', () => this.clear());
      const pos = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); h.unlock(); const [x, y] = pos(e); this.mode = e.pointerType === 'mouse' ? 'mouse' : 'touch'; try { el.setPointerCapture(e.pointerId); } catch (q) { /* synthetic event */ } if (h.playing()) { if (h.uiDown(x, y)) return; this.used++; this.drag = { id: e.pointerId, x, y }; return; } Object.assign(this.ptr, { x, y, down: true, id: e.pointerId, moved: 0, touch: e.pointerType !== 'mouse' }); });
      el.addEventListener('pointermove', (e) => { const [x, y] = pos(e), d = this.drag; if (d && d.id === e.pointerId) { this.dx += x - d.x; this.dy += y - d.y; d.x = x; d.y = y; return; } const p = this.ptr; if (p.down && p.id === e.pointerId) { p.moved += Math.abs(x - p.x) + Math.abs(y - p.y); this.wheel += p.y - y; } if (e.pointerType === 'mouse' && this.mode !== 'mouse' && Math.abs(p.x - x) + Math.abs(p.y - y) > 3) this.mode = 'mouse'; p.x = x; p.y = y; });
      const up = (e) => { if (this.drag && this.drag.id === e.pointerId) { this.drag = null; return; } const p = this.ptr; if (p.down && p.id === e.pointerId) { p.down = false; const [x, y] = pos(e); if (p.moved < 18 && e.type === 'pointerup') this.clicks.push([x, y]); if (p.touch) p.x = p.y = -1; } };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', (e) => e.preventDefault()); el.addEventListener('wheel', (e) => { e.preventDefault(); if (h.playing()) h.cycle(e.deltaY > 0 ? 1 : -1); else this.wheel += e.deltaY; }, { passive: false });
    }
    clear() { this.keys = {}; this.drag = null; this.dx = this.dy = 0; this.ptr.down = false; }
    /** Standard mapping: stick/d-pad move, LB/RB switch, B/X rescue, A/RT fire, LT focus, Start pause. */
    pollPad(dt) {
      let g = null; try { const l = navigator.getGamepads ? navigator.getGamepads() : []; for (const q of l) if (q && q.connected !== false) { g = q; break; } } catch (e) { /* blocked by policy */ } this.gx = this.gy = 0; this.gFire = this.gFocus = false; if (!g) return; const P = this.pad, b = Array.from(g.buttons, (q) => (typeof q === 'object' ? q.pressed || q.value > 0.5 : q > 0.5)), hit = (i) => b[i] && !P.b[i]; let x = g.axes[0] || 0, y = g.axes[1] || 0; if (Math.hypot(x, y) < 0.2) x = y = 0; if (b[14]) x = -1; if (b[15]) x = 1; if (b[12]) y = -1; if (b[13]) y = 1; if (x || y || b.some(Boolean)) { this.mode = 'pad'; if (b.some(Boolean)) this.h.unlock(); }
      const h = this.h; if (h.playing()) { this.gx = x; this.gy = y; if (x || y) this.used++; this.gFire = b[0] || b[7]; this.gFocus = b[6]; if (hit(1) || hit(2)) h.rescue(); if (hit(4)) h.cycle(-1); if (hit(5)) h.cycle(1); if (hit(3)) h.auto(); if (hit(9) || hit(8)) h.pause(); }
      else { const nx = Math.abs(x) > 0.5 ? Math.sign(x) : 0, ny = Math.abs(y) > 0.5 ? Math.sign(y) : 0; if (nx || ny) { if (nx !== P.nx || ny !== P.ny || (P.rt -= dt) <= 0) { P.rt = nx !== P.nx || ny !== P.ny ? 0.38 : 0.13; h.nav(nx, ny); } } P.nx = nx; P.ny = ny; if (hit(0)) h.ok(); if (hit(1)) h.back(); if (hit(9)) h.pause(); if (hit(4)) h.tab(-1); if (hit(5)) h.tab(1); } P.b = b;
    }
    /** Fill the simulation input. fs = css pixels per field unit. */
    read(o, fs, auto) { let x = 0, y = 0; for (const k in DIR) if (this.keys[k]) { x += DIR[k][0]; y += DIR[k][1]; } x = Math.max(-1, Math.min(1, x)); y = Math.max(-1, Math.min(1, y)); if (this.gx || this.gy) { x = this.gx; y = this.gy; } o.mx = x; o.my = y; o.dx = (this.dx / fs) * 1.2; o.dy = (this.dy / fs) * 1.2; o.fire = auto || !!this.drag || this.keys.KeyZ || this.keys.KeyJ || this.keys.KeyK || this.gFire; o.focus = this.keys.KeyC || this.keys.KeyL || this.gFocus; return o; }
    /** The sim caps drag speed; whatever it did not use carries over to the next step. */
    consume(o, fs) { this.dx = ((o.dx - (o.usedX || 0)) * fs) / 1.2; this.dy = ((o.dy - (o.usedY || 0)) * fs) / 1.2; if (!this.drag) { this.dx *= 0.5; this.dy *= 0.5; } if (Math.abs(this.dx) + Math.abs(this.dy) < 0.3) this.dx = this.dy = 0; const m = 160; this.dx = Math.max(-m, Math.min(m, this.dx)); this.dy = Math.max(-m, Math.min(m, this.dy)); }
  };
})();
