/* input.js - pointer (mouse / touch / pen), keyboard and gamepad. All of them speak to the UI regions and the scene. */
(function (g) {
  'use strict';
  const BB = g.BB, U = BB.UI;
  const In = (BB.Input = { mode: 'mouse', pads: 0 });
  const pos = (e) => { const v = BB.v, r = BB.canvas.getBoundingClientRect(); return [(e.clientX - r.left - v.ox) / v.s, (e.clientY - r.top - v.oy) / v.s]; };
  In.attach = (el) => {
    let pid = null, sx = 0, sy = 0, hit = null;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); BB.Audio.unlock(); if (pid !== null) return; pid = e.pointerId; try { el.setPointerCapture(pid); } catch (x) { /* synthetic pointer */ } const [x, y] = pos(e); In.mode = e.pointerType === 'touch' ? 'touch' : 'mouse'; U.showCur = false; sx = x; sy = y; U.mx = x; U.my = y; hit = U.at(x, y, In.mode === 'touch' ? 14 : 4); U.down = hit && hit.id; if (hit && hit.slide) hit.slide((x - hit.x) / hit.w); });
    el.addEventListener('pointermove', (e) => { const [x, y] = pos(e); U.mx = x; U.my = y; if (e.pointerType !== 'touch') { const h = U.at(x, y); U.hover = h && h.id; el.style.cursor = h && h.act ? 'pointer' : 'default'; } if (pid !== e.pointerId || !hit) return; if (hit.slide) return hit.slide(BB.clamp((x - hit.x) / hit.w, 0, 1)); if (!U.drag && hit.drag && Math.hypot(x - sx, y - sy) > 12) { const p = typeof hit.drag === 'function' ? hit.drag() : hit.drag; if (p) U.drag = Object.assign({ id: hit.id }, p); } });
    const up = (e, cancel) => { if (pid !== e.pointerId) return; pid = null; const [x, y] = pos(e); if (U.drag) { const d = U.drag; U.drag = null; if (!cancel) { const t = U.at(x, y, 26, (r) => r.drop); if (!(t && t.drop(d)) && BB.scene && BB.scene.dropMiss) BB.scene.dropMiss(d, x, y); } } else if (hit && !cancel && !hit.slide) { const r = U.get(hit.id) || hit, p = 26; if (x > r.x - p && x < r.x + r.w + p && y > r.y - p && y < r.y + r.h + p) U.fire(r, 'tap'); } else if (!hit && !cancel && BB.scene && BB.scene.tapEmpty) BB.scene.tapEmpty(x, y); U.down = null; hit = null; };
    el.addEventListener('pointerup', (e) => up(e)); el.addEventListener('pointercancel', (e) => up(e, true)); el.addEventListener('contextmenu', (e) => e.preventDefault());
    g.addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; BB.Audio.unlock(); if (In.key(e.code, e.repeat)) e.preventDefault(); });
  };
  const DIR = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  In.key = (code, rep) => {
    In.mode = 'key'; const s = BB.scene; if (DIR[code]) { const r = U.get(U.cur); if (r && r.adjust && DIR[code][0]) { r.adjust(DIR[code][0]); return true; } U.nav(DIR[code][0], DIR[code][1]); return true; } if (rep) return false;
    if (s && s.key && s.key(code)) return true; if (code === 'Enter' || code === 'Space' || code === 'NumpadEnter') { U.showCur = true; U.act(); return true; } if (code === 'Escape' || code === 'KeyP' || code === 'Backspace') { if (s && s.back) s.back(); return true; } return false;
  };
  /* gamepad: d-pad / stick moves, A acts, X or Y fever, B back, Start pause */
  const was = {}; let rt = 0;
  In.poll = (dt) => {
    let l; try { l = g.navigator.getGamepads ? g.navigator.getGamepads() : []; } catch (e) { return; } In.pads = 0;
    for (const p of l) { if (!p || !p.connected) continue; In.pads++; const b = (i) => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5)), ax = p.axes[0] || 0, ay = p.axes[1] || 0, dx = b(14) || ax < -0.55 ? -1 : b(15) || ax > 0.55 ? 1 : 0, dy = b(12) || ay < -0.55 ? -1 : b(13) || ay > 0.55 ? 1 : 0, k = p.index + ':', edge = (i) => { const n = b(i), o = was[k + i]; was[k + i] = n; return n && !o; };
      if (dx || dy) { rt -= dt; if (!was[k + 'd'] || rt <= 0) { rt = was[k + 'd'] ? 0.13 : 0.32; In.mode = 'pad'; const r = U.get(U.cur); if (r && r.adjust && dx) r.adjust(dx); else U.nav(dx, dx ? 0 : dy); } was[k + 'd'] = true; } else was[k + 'd'] = false;
      const a = edge(0), bb = edge(1), x = edge(2), y = edge(3), st = edge(9), lb = edge(4), rb = edge(5); if (a || bb || x || y || st) { In.mode = 'pad'; BB.Audio.unlock(); } const s = BB.scene; if (a) { U.showCur = true; U.act(); } if ((x || y) && s && s.fever) s.fever(); if ((bb || st) && s) { if (st && s.pause) s.pause(); else if (s.back) s.back(st ? 'start' : 'b'); } if ((lb || rb) && s && s.tab) s.tab(rb ? 1 : -1); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
