/* Five Bears Adventure 3D - input-pad.js
 * Standard-mapping gamepad support. poll() is safe to call at any time, with or without a controller.
 *   left stick / d-pad move - right stick orbit - A jump - X or B skill - LB / RB switch bear - Start pause
 *   in menus: stick / d-pad move the highlight, A confirms, B goes back
 */
(function () {
'use strict';
const FB = window.FB, dead = v => { const a = Math.abs(v); return a < .18 ? 0 : Math.sign(v) * Math.min(1, (a - .18) / .74); };
const prev = {}; let rep = 0, lastDir = '', lastT = 0;
const Pad = FB.Pad = {
  x: 0, z: 0, rx: 0, ry: 0, jump: false, connected: false, active: false,
  list() { try { const a = navigator.getGamepads ? navigator.getGamepads() : []; return Array.from(a || []).filter(p => p && p.connected !== false && p.buttons); } catch (e) { return []; } },
  /* h: { playing(), jump(), skill(), cycle(d), start(), nav(dx,dy), ok(), back(), wake() } */
  poll(h) {
    const pads = Pad.list(); Pad.connected = pads.length > 0; if (!pads.length) { if (Pad.active) { Pad.x = Pad.z = Pad.rx = Pad.ry = 0; Pad.jump = false; Pad.active = false; } return; }
    const b = i => pads.some(p => { const q = p.buttons[i]; return !!q && (typeof q === 'number' ? q > .5 : q.pressed || q.value > .5); }), ax = i => { let v = 0; for (const p of pads) { const q = dead(+(p.axes && p.axes[i]) || 0); if (Math.abs(q) > Math.abs(v)) v = q; } return v; };
    const edge = i => { const d = b(i), e = d && !prev[i]; prev[i] = d; return e; }; let x = ax(0), z = ax(1); if (b(14)) x = -1; if (b(15)) x = 1; if (b(12)) z = -1; if (b(13)) z = 1;
    const eA = edge(0), eB = edge(1), eX = edge(2), eY = edge(3), eL = edge(4), eR = edge(5), eS = edge(9); Pad.active = true; if (x || z || eA || eB || eX || eY || eL || eR || eS) h.wake();
    if (h.playing()) { Pad.x = x; Pad.z = z; Pad.rx = ax(2); Pad.ry = ax(3); Pad.jump = b(0); if (eA) h.jump(); if (eX || eB) h.skill(); if (eL) h.cycle(-1); if (eR) h.cycle(1); if (eS) h.start(); lastDir = ''; return; }
    Pad.x = Pad.z = Pad.rx = Pad.ry = 0; Pad.jump = false; const dir = Math.abs(x) > Math.abs(z) ? (x > .5 ? 'r' : x < -.5 ? 'l' : '') : z > .5 ? 'd' : z < -.5 ? 'u' : '', now = performance.now();
    if (dir !== lastDir) { lastDir = dir; rep = 380; lastT = now; if (dir) h.nav({ l: -1, r: 1 }[dir] || 0, { u: -1, d: 1 }[dir] || 0); } else if (dir && now - lastT > rep) { lastT = now; rep = 130; h.nav({ l: -1, r: 1 }[dir] || 0, { u: -1, d: 1 }[dir] || 0); }
    if (eA) h.ok(); else if (eB) h.back(); else if (eS) h.start();
  }
};
})();
