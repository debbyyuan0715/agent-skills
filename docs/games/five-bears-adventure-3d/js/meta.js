/* Five Bears Adventure 3D - meta.js
 * Everything around the stages: save normalising and merging, medals, achievements and their toasts, the settings and
 * trophy panels, hard mode and keyboard / controller menu navigation. Icon-only: no visible words, letters or digits.
 */
(function () {
'use strict';
const FB = window.FB, M = FB.M, $ = id => document.getElementById(id), num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
/* seconds for [gold, silver, bronze] on courtyard, canyon, foundry, arena, sky lanterns */
const TIMES = [[130, 210, 480], [170, 270, 600], [180, 285, 600], [120, 200, 480], [80, 130, 280]], ACORNS = 3;
const ICON = {
  bear: 'M6.200 2.200a3.600 3.600 0 0 1 3.300 2.100 9 9 0 0 1 5 0 3.600 3.600 0 1 1 4.900 4.700c.9 1.300 1.300 2.600 1.300 4 0 3.900-3.900 6.400-8.700 6.400S3.300 16.900 3.300 13c0-1.400.4-2.700 1.300-4a3.600 3.600 0 0 1 1.600-6.800zM8.600 10.400a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600zm6.800 0a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600zM12 13.200c-1.500 0-2.400.6-2.400 1.400 0 .9 1.100 1.900 2.400 1.900s2.400-1 2.400-1.900c0-.8-.9-1.400-2.400-1.400zM7 20.600h10v2.200H7z',
  acorn: 'M3.800 10.400C3.800 6.600 7 4.300 10.800 4V2.200l2.400-.6V4c3.800.3 7 2.600 7 6.400v1H3.800zM5 12.900h14c0 5.200-3.300 7.900-7 9.700-3.700-1.800-7-4.500-7-9.700z',
  trophy: 'M6 2h12v2h4v3c0 3-2 5-4.600 5.300A6 6 0 0 1 13.200 15v3H17v3.500H7V18h3.800v-3a6 6 0 0 1-4.200-2.700C4 12 2 10 2 7V4h4zm0 4H4v1c0 1.600.9 2.700 2.200 3.100zm12 0v4.100C19.100 9.700 20 8.600 20 7V6z',
  flame: 'M12.500 1.500c.6 4-4.900 6.200-5.900 11C5.600 18 8.600 22 12 22s7-2.600 6.600-7.600c-.2-2.700-1.600-4.300-2.300-6-.7 1.400-1.200 2.200-2.300 2.700.6-3.600.5-7.100-1.500-9.600zM12.100 20c-1.700 0-2.900-1.300-2.700-3 .2-1.600 1.700-2.400 2.200-4 1.600 1 3.100 2.500 3 4.400-.1 1.600-1.100 2.600-2.500 2.600z',
  note: 'M9 4.500L20 2v13.700a3.400 3.400 0 1 1-2.400-3.200V7L11.400 8.400v10a3.400 3.400 0 1 1-2.400-3.200z', bell: 'M12 1.600a2 2 0 0 1 2 2c3 1 4.500 3.600 4.500 6.700 0 4 1 5.500 2.500 6.700v1.500H3V17c1.500-1.200 2.500-2.700 2.500-6.700C5.500 7.200 7 4.600 10 3.600a2 2 0 0 1 2-2zM9.500 19.700h5a2.500 2.500 0 0 1-5 0z',
  camera: 'M3 7.500h3.500l1.600-2.700h7.800l1.600 2.700H21v12H3zM12 9.200a4.200 4.200 0 1 0 0 8.400 4.200 4.200 0 0 0 0-8.400zm0 2.200a2 2 0 1 1 0 4 2 2 0 0 1 0-4z', gem: 'M6.500 3h11L22 9.200 12 21.500 2 9.200zM8 5.200L5.500 8.600h4L11 5.200zM5.600 10.400l4.300 5.300-1.500-5.300zM18.400 10.400h-2.800l-1.500 5.300z', bolt: 'M13.600 1L4 13.800h6.200L8.800 23l11-14h-7z',
  full: 'M3 3h7v2.600H5.600V10H3zM14 3h7v7h-2.600V5.600H14zM3 14h2.600v4.400H10V21H3zM18.400 14H21v7h-7v-2.600h4.400z', close: 'M5 2.800l7 7 7-7L21.200 5l-7 7 7 7-2.200 2.200-7-7-7 7L2.800 19l7-7-7-7z', shield: 'M12 1.500l9 3v7c0 5.500-4 9-9 11-5-2-9-5.500-9-11v-7zM12 17.200c3.600-2.700 5-4.300 5-6.200 0-3-3.700-3.800-5-1.400-1.300-2.400-5-1.600-5 1.400 0 1.900 1.400 3.500 5 6.200z', flag: 'M4.500 1.500h2.400v21H4.500zM8.200 3h12.300l-3.400 4.500 3.400 4.500H8.200z',
  paw: 'M12 11c3.600 0 7 3.600 7 7 0 2.700-2.300 3.600-4.200 3-1.700-.5-3.900-.5-5.600 0C7.300 21.600 5 20.700 5 18c0-3.400 3.400-7 7-7zM3.600 8.200c1.500 0 2.600 1.500 2.600 3.200s-1.100 2.900-2.600 2.900S1 13.100 1 11.400s1.100-3.200 2.600-3.200zm16.800 0c1.500 0 2.600 1.500 2.600 3.200s-1.100 2.900-2.600 2.900-2.600-1.200-2.600-2.900 1.100-3.200 2.600-3.200zM8.700 2.600c1.600 0 2.800 1.700 2.800 3.700S10.300 9.900 8.700 9.900 5.900 8.300 5.900 6.300s1.200-3.700 2.800-3.700zm6.600 0c1.600 0 2.800 1.700 2.800 3.700s-1.200 3.600-2.800 3.600-2.800-1.600-2.800-3.600 1.200-3.700 2.800-3.700z'
};
const ACH = ['firstClear', 'fiveSkills', 'worldAcorns', 'allAcorns', 'goldMedal', 'boss', 'hardBoss', 'noDamage', 'secretShrine', 'allSecrets'];
let G = null, X = null, P = ICON; /* quality preset currently applied */ const toasts = []; let toastT = 0, open = null, focus = null, navOn = false, savT = 0;
const ic = (n, c) => '<svg viewBox="0 0 24 24" class="' + (c || '') + '" aria-hidden="true"><path fill-rule="evenodd" d="' + P[n] + '"/></svg>';
/* medal: ribbon + disc, one / two / three stars so the grade never relies on colour alone */
const medal = n => { const st = (x, y, s) => '<path class="ms" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0-5l1.500 3.200 3.500.4-2.600 2.400.7 3.500L0 2.800l-3.100 1.700.7-3.500L-5-1.400l3.500-.4z"/>', S = [[], [[12, 15.5, .95]], [[9.300, 15.500, .62], [14.700, 15.500, .62]], [[12, 12.800, .62], [9.100, 17, .62], [14.900, 17, .62]]][n]; return '<svg viewBox="0 0 24 24" class="medal m' + n + '" aria-hidden="true"><path class="mr" d="M5.500 1h5l2.500 7-3 2zM18.500 1h-5l-3.200 8.500 3.700.5z"/><circle class="mo" cx="12" cy="15.300" r="7.700"/><circle class="mi" cx="12" cy="15.300" r="6"/>' + S.map(a => st(a[0], a[1], a[2])).join('') + '</svg>'; };
const achIcon = i => i === 3 ? '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(-.6 8.500) scale(.6)"><path d="' + P.acorn + '"/></g><g transform="translate(10.200 8.500) scale(.6)"><path d="' + P.acorn + '"/></g><g transform="translate(4.800 -.8) scale(.6)"><path d="' + P.acorn + '"/></g></svg>' : i === 6 ? '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(-.5 6) scale(.74)"><path fill-rule="evenodd" d="' + P.w3 + '"/></g><g transform="translate(11 -.5) scale(.56)"><path fill-rule="evenodd" d="' + P.flame + '"/></g></svg>' : i === 4 ? medal(3) : ic(['flag', 'paw', 'acorn', '', '', 'w3', '', 'shield', 'gift', 'magic'][i]);
const RAINBOW = '<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none" stroke-width="2">' + ['#ff6b6b', '#ffab4a', '#ffd93d', '#5fd078', '#5fb4f5', '#a981f0'].map((c, k) => { const r = 10.5 - k * 1.75; return '<path stroke="' + c + '" d="M' + (12 - r) + ' 17.500a' + r + ' ' + r + ' 0 0 1 ' + r * 2 + ' 0"/>'; }).join('') + '</svg>';
const bits = m => { let n = 0; for (m |= 0; m; m &= m - 1) n++; return n; };

const Meta = FB.Meta = { _q: 1,
  TIMES, ACH, ICON, medalSvg: medal, icon: ic, bits, get navOn() { return navOn; }, acornCount: () => G.save.ac.reduce((a, m) => a + bits(m), 0),
  /* fills in the v2 fields on any older or partial save without touching fields it does not know */
  normalize(s) {
    const arr = (a, n) => Array.from({ length: n }, (_, i) => Math.max(0, num(a && a[i], 0))); s.best = arr(s.best, 5); s.ac = arr(s.ac, 5).map(v => v & 7); s.bt = arr(s.bt, 5); s.md = arr(s.md, 5).map(v => Math.min(3, v | 0)); s.ach = num(s.ach, 0) | 0; s.hard = !!s.hard; s.hs = num(s.hs, 0); s.clr = num(s.clr, 0) | 0; s.ngu = s.ngu || num(s.won, 0) > 0 || s.clr & 8 || (s.clr & 7) === 7 ? 1 : 0; s.ng = s.ng && s.ngu ? 1 : 0; s.gt = s.gt ? 1 : 0; s.sec = num(s.sec, 0) & 23;
    const q = s.set && typeof s.set === 'object' ? s.set : {}, u = (v, d) => M.clamp(num(v, d), 0, 1); s.set = Object.assign({}, q, { m: u(q.m, 1), b: u(q.b, 1), s: u(q.s, 1), c: u(q.c, .5), q: q.q === 0 ? 0 : 1 }); return s;
  },
  /* progress only ever grows: used when a cloud save arrives late or a second device wrote in between */
  merge(a, b, prefs) {
    b = Meta.normalize(Object.assign({}, b)); const o = Object.assign({}, b, a); o.best = a.best.map((v, i) => Math.max(v, b.best[i])); o.ac = a.ac.map((v, i) => v | b.ac[i]); o.bt = a.bt.map((v, i) => v && b.bt[i] ? Math.min(v, b.bt[i]) : v || b.bt[i]); o.md = a.md.map((v, i) => Math.max(v, b.md[i])); o.ach = a.ach | b.ach; o.hs = Math.max(a.hs, b.hs); for (const k of ['unlocked', 'won']) o[k] = Math.max(num(a[k], 0), num(b[k], 0)); o.clr = (a.clr | 0) | (b.clr | 0); o.ngu = a.ngu || b.ngu || (o.clr & 7) === 7 ? 1 : 0; o.gt = a.gt || b.gt ? 1 : 0; o.sec = (a.sec | 0) | (b.sec | 0); o.ng = a.ng || 0; if (prefs) { o.set = b.set; o.hard = b.hard; o.ng = b.ng; if (b.muted !== undefined) o.muted = !!b.muted; } return o;
  },
  medalFor(w, t) { const T = TIMES[w]; return t <= T[0] ? 3 : t <= T[1] ? 2 : t <= T[2] ? 1 : 0; },
  has: i => !!(G.save.ach >> i & 1),
  unlock(i) { if (Meta.has(i)) return false; G.save.ach |= 1 << i; X.persist(); toasts.push(i); if (!toastT) Meta.nextToast(); return true; },
  nextToast() { const e = $('toast'); if (!toasts.length) { toastT = 0; return; } const i = toasts.shift(); e.innerHTML = '<span class="tt">' + ic('trophy') + '</span><span class="ta a' + i + '">' + achIcon(i) + '</span><span class="tp">' + ACH.map((_, k) => '<i class="' + (Meta.has(k) ? 'on' : '') + '"></i>').join('') + '</span>'; e.setAttribute('aria-label', ACH[i]); e.classList.add('show'); X.A.sfx('achieve'); toastT = 3.6; },
  tick(dt) { if (toastT > 0) { toastT -= dt; if (toastT < .5) $('toast').classList.remove('show'); if (toastT <= 0) { toastT = 0; Meta.nextToast(); } } if (savT > 0) { savT -= dt; if (savT <= 0) X.persist(); } },

  /* ---- stage hooks */
  onAcorn(e) { const w = G.world; if (w === 3) return; const had = G.save.ac[w] >> e.i & 1; G.save.ac[w] |= 1 << e.i; if (!had) X.persist(); Meta.hudAcorns(e.i); if (bits(G.save.ac[w]) >= ACORNS) Meta.unlock(2); if (G.save.ac.slice(0, 3).every(v => v === 7)) Meta.unlock(3); },
  onSkill() { if (Object.values(G.abilitiesUsed).every(v => v > 0)) Meta.unlock(1); },
  onClear() {
    const w = G.world, s = G.save, t = Math.round(G.runT * 100) / 100, m = Meta.medalFor(w, t); G.result = { time: t, medal: m, record: !s.bt[w] || t < s.bt[w], mult: G.hard ? 1.5 : 1 }; if (G.result.record) s.bt[w] = t; s.md[w] = Math.max(s.md[w], m);
    Meta.unlock(0); if (m === 3) Meta.unlock(4); if (w === 3) { Meta.unlock(5); if (G.hard) Meta.unlock(6); } if (!G.dmg) Meta.unlock(7);
    const base = s.best.reduce((a, v) => a + v, 0) * 100 + (s.won ? 1000 : 0) + Meta.acornCount() * 200 + s.md.reduce((a, v) => a + v, 0) * 150; G.result.score = Math.floor(base * G.result.mult); s.hs = Math.max(s.hs, G.result.score); return s.hs;
  },
  clearCard() {
    const r = G.result || { time: 0, medal: 0 }, w = G.world, T = TIMES[w]; $('c-medal').innerHTML = medal(r.medal); $('c-medal').className = r.record ? 'rec' : '';
    /* time strip: three medal zones and a paw where this run landed */
    const f = v => M.clamp(v <= T[0] ? v / T[0] * .34 : v <= T[1] ? .34 + (v - T[0]) / (T[1] - T[0]) * .33 : .67 + (v - T[1]) / (T[2] - T[1]) * .33, .02, .98) * 100; $('c-time').innerHTML = '<b class="z3"></b><b class="z2"></b><b class="z1"></b><i style="left:' + f(r.time) + '%">' + ic('paw') + '</i>'; $('c-acorns').innerHTML = w !== 3 ? Meta.acornRow(w) : ''; $('c-acorns').style.display = w !== 3 ? '' : 'none';
  },
  acornRow: w => { let h = ''; for (let i = 0; i < ACORNS; i++) h += ic('acorn', 'ac' + (G.save.ac[w] >> i & 1 ? ' on' : '')); return h; },
  hudAcorns(i) { const e = $('acorns'); if (!e) return; e.style.display = G.world !== 3 ? '' : 'none'; if (G.world !== 3) { e.innerHTML = Meta.acornRow(G.world); if (i !== undefined && e.children[i]) e.children[i].classList.add('new'); } },
  /* time-trial dial: drains through the best medal still in reach, then swaps to the next one down */
  dial() { const T = TIMES[G.world], t = G.runT, m = Meta.medalFor(G.world, t), hi = m === 3 ? T[0] : m === 2 ? T[1] : m === 1 ? T[2] : 1, lo = m === 3 ? 0 : m === 2 ? T[0] : m === 1 ? T[1] : 0, k = m ? Math.round((1 - (t - lo) / (hi - lo)) * 60) : 0, key = m * 100 + k; if (key === Meta._d) return; const e = $('dial'); if (m !== Meta._m) { Meta._m = m; e.innerHTML = medal(m); e.classList.remove('sw'); void e.offsetWidth; e.classList.add('sw'); } Meta._d = key; e.style.setProperty('--t', k * 6 + 'deg'); },

  /* ---- settings */
  apply() { const s = G.save.set, e = G.eng, A = X.A; A.setVolumes(s.m, s.b, s.s); G.camSens = .35 + s.c * 1.3; if (G.lockQ) return; if (s.q !== Meta._q) { Meta._q = s.q; if (!s.q) { e.quality = 0; e.maxDpr = 1; e.scale = .7; G.lowFx = 0; } else { e.quality = e.soft ? 0 : 2; e.maxDpr = e.soft ? 1 : Math.min(screen.width, screen.height) < 820 ? 1.75 : 2; e.scale = e.soft ? .8 : 1; G.lowFx = e.soft ? 0 : 1; } } },
  setSetting(k, v) { const s = G.save.set; if (!(k in s)) return; s[k] = k === 'q' ? (v ? 1 : 0) : M.clamp(+v || 0, 0, 1); Meta.apply(); savT = .4; if (open === 'settings') Meta.paint(); },
  setHard(v) { G.hard = G.save.hard = !!v; X.persist(); Meta.paintHard(); },
  paintHard() { for (const id of ['t-hard']) { const e = $(id); if (e) { e.classList.toggle('on', G.hard); e.setAttribute('aria-pressed', String(G.hard)); } } $('hardb').style.display = G.hard ? '' : 'none'; document.body.classList.toggle('hard', G.hard); },
  /* encore: opens after the first full clear; every stage then plays by a playful extra rule */
  setNg(v) { G.ng = !!(v && G.save.ngu); G.save.ng = G.ng ? 1 : 0; X.persist(); Meta.paintNg(); },
  paintNg() { const e = $('t-ng'); e.style.display = G.save.ngu ? '' : 'none'; e.classList.toggle('on', G.ng); e.setAttribute('aria-pressed', String(G.ng)); const on = !!(G.W && G.W.ng), b = $('ngb'), k = on ? FB.Encore.NAMES[G.world] : ''; b.style.display = on ? '' : 'none'; if (b.dataset.rule !== k) { b.dataset.rule = k; if (on) { b.innerHTML = G.world === 4 ? RAINBOW : ic('ng' + G.world); b.className = 'n' + G.world; b.setAttribute('aria-label', 'Encore ' + k); } } },
  fullscreen() { try { const d = document, el = d.documentElement, on = d.fullscreenElement || d.webkitFullscreenElement, f = on ? d.exitFullscreen || d.webkitExitFullscreen : el.requestFullscreen || el.webkitRequestFullscreen; if (!f) return false; const p = f.call(on ? d : el); if (p && p.catch) p.catch(() => {}); return true; } catch (e) { return false; } },

  /* ---- panels */
  get open() { return open; },
  show(n) { if (!(G.mode === 'title' || G.mode === 'paused' || G.mode === 'clear' || G.mode === 'victory')) return false; Meta.hide(true); open = n; $('m-' + n).classList.add('show'); document.body.classList.add('modal'); if (n === 'trophies') Meta.trophies(); else Meta.paint(); X.A.sfx('ui'); if (navOn) Meta.setFocus(n === 'settings' ? $('s-m') : $('a-close')); return true; },
  hide(q) { if (!open) return false; $('m-' + open).classList.remove('show'); open = null; focus = null; document.body.classList.remove('modal'); if (savT > 0) { savT = 0; X.persist(); } if (!q) { X.A.sfx('ui'); if (navOn) Meta.autoFocus(); } return true; },
  trophies() { $('a-grid').innerHTML = ACH.map((n, i) => '<div class="ach a' + i + (Meta.has(i) ? ' on' : '') + '" role="img" aria-label="' + n + '">' + achIcon(i) + (Meta.has(i) ? '' : '<span class="alock">' + ic('lock') + '</span>') + '</div>').join(''); $('a-worlds').innerHTML = [0, 1, 2, 3, 4].map(w => '<div class="aw w' + w + '">' + ic('w' + w, 'awi') + medal(G.save.md[w]) + '<span class="acs">' + (w !== 3 ? Meta.acornRow(w) : ic('crown', 'cr' + (G.save.won ? ' on' : '')) + (G.save.ngu ? ic('bear', 'gtb' + (G.save.gt ? ' on' : '')) : '')) + (w !== 3 ? ic('gift', 'sc' + (G.save.sec >> w & 1 ? ' on' : '')) : '') + '</span></div>').join(''); },
  paint() { const s = G.save.set; for (const k of ['m', 'b', 's', 'c']) { const e = $('s-' + k); e.style.setProperty('--v', s[k]); e.setAttribute('aria-valuenow', String(Math.round(s[k] * 100))); e.parentElement.classList.toggle('zero', s[k] < .02); } $('s-hi').classList.toggle('on', s.q === 1); $('s-lo').classList.toggle('on', s.q === 0); $('s-full').classList.toggle('on', !!(document.fullscreenElement || document.webkitFullscreenElement)); },
  init(g, x) {
    G = g; X = x; P = Object.assign({}, x.PATHS, ICON); const tap = x.tap;
    $('m-settings').innerHTML = '<div class="card panel" role="dialog" aria-label="Settings"><button class="rb x" id="s-close" aria-label="Close">' + ic('close') + '</button>' + [['m', 'sound', 'Master volume'], ['b', 'note', 'Music volume'], ['s', 'bell', 'Effects volume'], ['c', 'camera', 'Camera sensitivity']].map(q => '<div class="srow">' + ic(q[1], 'si') + '<div class="sl" id="s-' + q[0] + '" role="slider" tabindex="0" aria-label="' + q[2] + '" aria-valuemin="0" aria-valuemax="100"><b></b><i></i></div></div>').join('') + '<div class="srow seg"><button id="s-hi" class="sg" aria-label="High graphics">' + ic('gem') + '</button><button id="s-lo" class="sg" aria-label="Performance graphics">' + ic('bolt') + '</button><button id="s-full" class="sg fs" aria-label="Fullscreen">' + ic('full') + '</button></div></div>';
    $('m-trophies').innerHTML = '<div class="card panel" role="dialog" aria-label="Achievements"><button class="rb x" id="a-close" aria-label="Close">' + ic('close') + '</button><div class="ahead">' + ic('trophy') + '</div><div id="a-grid"></div><div id="a-worlds"></div></div>';
    tap($('s-close'), () => Meta.hide()); tap($('a-close'), () => Meta.hide()); tap($('s-hi'), () => { X.A.sfx('ui'); Meta.setSetting('q', 1); }); tap($('s-lo'), () => { X.A.sfx('ui'); Meta.setSetting('q', 0); });
    /* fullscreen needs a real click for touch activation */
    $('s-full').addEventListener('click', () => { X.A.sfx('ui'); Meta.fullscreen(); }); $('s-full')._act = () => { X.A.sfx('ui'); Meta.fullscreen(); }; for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => Meta.paint());
    for (const id of ['m-settings', 'm-trophies']) $(id).addEventListener('pointerdown', e => { if (e.target === $(id)) { e.preventDefault(); Meta.hide(); } });
    for (const k of ['m', 'b', 's', 'c']) { const e = $('s-' + k); let on = false; const at = q => { const r = e.getBoundingClientRect(), pad = 14; Meta.setSetting(k, (q.clientX - r.left - pad) / Math.max(1, r.width - pad * 2)); }; e.addEventListener('pointerdown', q => { q.preventDefault(); q.stopPropagation(); X.A.unlock(); on = true; try { e.setPointerCapture(q.pointerId); } catch (z) { /* synthetic pointer */ } at(q); }); e.addEventListener('pointermove', q => { if (on) at(q); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, () => { if (on && k !== 'c') X.A.sfx('ui'); on = false; }); e._slide = d => { Meta.setSetting(k, G.save.set[k] + d * .1); X.A.sfx('ui'); }; }
    for (const [id, n] of [['t-set', 'settings'], ['p-set', 'settings'], ['t-ach', 'trophies'], ['p-ach', 'trophies']]) { $(id).innerHTML = ic(n === 'settings' ? 'gear' : 'trophy'); tap($(id), () => Meta.show(n)); }
    $('t-hard').innerHTML = '<span class="hk">' + ic('flame') + '</span>'; tap($('t-hard'), () => { Meta.setHard(!G.hard); X.A.sfx(G.hard ? 'hardon' : 'ui'); }); $('hardb').innerHTML = ic('flame'); Meta.paintHard(); $('t-ng').innerHTML = '<span class="hk">' + ic('ng') + '</span>'; tap($('t-ng'), () => { Meta.setNg(!G.ng); X.A.sfx(G.ng ? 'achieve' : 'ui'); }); Meta.paintNg(); Meta.apply(); window.addEventListener('pointerdown', () => Meta.wake(false), true);
  },
  refresh() { if (G.mode !== Meta._mode) { Meta._mode = G.mode; Meta.hide(true); } Meta.paintNg(); for (let i = 0; i < 5; i++) { const m = $('pm' + i), a = $('pa' + i); if (m) { m.innerHTML = G.save.md[i] ? medal(G.save.md[i]) : ''; m.style.display = G.save.md[i] ? '' : 'none'; } if (a) a.innerHTML = i !== 3 ? Meta.acornRow(i) : ic('crown', 'ac' + (G.save.won ? ' on' : '')); } focus = null; Meta.mark(); if (navOn && G.mode !== 'playing') Meta.autoFocus(); },

  /* ---- keyboard / controller navigation */
  root() { return open ? $('m-' + open) : G.mode === 'title' ? document : G.mode === 'paused' ? $('pause') : $('clear').classList.contains('show') ? $('clear') : null; },
  items() { const r = Meta.root(); if (!r) return []; const q = r === document ? '.ttl button' : 'button,.sl'; return [...r.querySelectorAll(q)].filter(e => e.offsetWidth > 0 && (e._act || e._slide)); },
  wake(v) { navOn = v; if (!v) { focus = null; Meta.mark(); } else if (!focus && G.mode !== 'playing') Meta.autoFocus(); },
  mark() { document.querySelectorAll('.foc').forEach(e => { if (e !== focus) e.classList.remove('foc'); }); if (focus && navOn) focus.classList.add('foc'); }, setFocus(e) { focus = e; Meta.mark(); },
  autoFocus() { const l = Meta.items(); if (!l.length) return; Meta.setFocus(l.find(e => ['t-play', 'm-play', 's-m', 'a-close'].includes(e.id)) || l.find(e => e.id === 'c-next') || l[0]); },
  nav(dx, dy) {
    navOn = true; const l = Meta.items(); if (!l.length) return; if (!focus || !l.includes(focus)) { Meta.autoFocus(); return; } if (focus._slide && dx) { focus._slide(dx); return; }
    const c = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; }, a = c(focus); let best = null, bd = 1e9; for (const e of l) { if (e === focus) continue; const b = c(e), x = b[0] - a[0], y = b[1] - a[1], f = x * dx + y * dy, s = Math.abs(x * dy) + Math.abs(y * dx); if (f < 6) continue; const d = f + s * 2.2; if (d < bd) { bd = d; best = e; } } if (best) { Meta.setFocus(best); X.A.sfx('focus'); }
  },
  ok() { if (focus && Meta.items().includes(focus)) { if (focus._act) focus._act(); return true; } return false; },
  back() { if (open) return Meta.hide(); if (G.mode === 'paused') { X.resume(); return true; } if (G.mode === 'title' || G.mode === 'playing') return false; if ($('clear').classList.contains('show')) { X.toTitle(); return true; } return false; },
  /* returns true when a key was used by the menus */
  key(c) {
    if (c === 'F11') { Meta.fullscreen(); return true; } if (G.mode === 'playing') return false; const d = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[c]; if (d) { if (!Meta.root()) return false; if (!navOn) { navOn = true; Meta.autoFocus(); if (open === 'settings' && d[0]) Meta.nav(d[0], 0); } else Meta.nav(d[0], d[1]); return true; }
    if (c === 'Enter' || c === 'Space') { if (navOn && Meta.ok()) return true; return !!open; } if (c === 'Escape' || c === 'Backspace') { if (open) { Meta.hide(); return true; } return false; } if (c === 'Tab') { const l = Meta.items(); if (l.length) { navOn = true; Meta.setFocus(l[(l.indexOf(focus) + 1) % l.length]); } return true; } return !!open && c !== 'KeyM';
  }
};
})();
