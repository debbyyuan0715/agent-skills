/* Five Bears Tacti-Paws - game flow, input, animation, UI and platform adapter. */
(function (root) {
  'use strict';
  var S = root.TactiSolver, LEVELS = root.TactiLevels, T = root.TactiEngine, B = root.TactiBears, A = root.TactiAudio, SPR = T.SPR, NB = B.NB, PAD = root.TactiPad, ENC = root.TactiEncore, META = root.TactiMeta.create(LEVELS), save = META.data;
  var doc = document, $ = function (id) { return doc.getElementById(id); };
  var clamp = T.clamp, smooth = T.smooth, PI = Math.PI;

  /* ================= icons ================= */
  var ICON = {
    undo: '<path d="M8 4 3.500 8.500 8 13"/><path d="M4 8.500h9.500a6 6 0 0 1 0 12H9"/>',
    reset: '<path d="M20 12a8 8 0 1 1-2.600-5.900"/><path d="M20.500 2.800v4.700h-4.700"/>',
    bulb: '<path class="fill" fill-opacity=".28" d="M12 2.500a6.700 6.700 0 0 0-4 12.100c.8.700 1.200 1.500 1.200 2.400h5.600c0-.9.400-1.700 1.200-2.400a6.700 6.700 0 0 0-4-12.100z"/><path d="M12 2.500a6.700 6.700 0 0 0-4 12.100c.8.700 1.200 1.500 1.200 2.400h5.600c0-.9.400-1.700 1.200-2.400a6.700 6.700 0 0 0-4-12.100zM9.700 21h4.600"/>',
    grid: '<g class="fill"><rect x="3" y="3" width="7.600" height="7.600" rx="2.300"/><rect x="13.400" y="3" width="7.600" height="7.600" rx="2.300"/><rect x="3" y="13.400" width="7.600" height="7.600" rx="2.300"/><rect x="13.400" y="13.400" width="7.600" height="7.600" rx="2.300"/></g>',
    pause: '<g class="fill"><rect x="5" y="4" width="5" height="16" rx="2"/><rect x="14" y="4" width="5" height="16" rx="2"/></g>',
    play: '<path class="fill" d="M6 4.300c0-1.500 1.600-2.400 2.900-1.600l12 7.700c1.200.7 1.200 2.500 0 3.200l-12 7.700C7.600 22.100 6 21.200 6 19.700z"/>',
    next: '<path class="fill" d="M3 5.600c0-1.300 1.400-2 2.400-1.300l8.600 6.300c.9.700.9 2.100 0 2.800l-8.600 6.300C4.400 20.400 3 19.700 3 18.400z"/><rect class="fill" x="17" y="4" width="4.200" height="16" rx="1.900"/>',
    sound: '<path class="fill" d="M3 9.500v5c0 .6.400 1 1 1h3.200l4.600 3.900c.7.500 1.600.100 1.600-.8V5.400c0-.9-.9-1.300-1.600-.8L7.200 8.500H4c-.6 0-1 .4-1 1z"/><path d="M16.800 8.800a4.500 4.500 0 0 1 0 6.400M19.400 6a8.400 8.400 0 0 1 0 12"/>',
    muted: '<path class="fill" d="M3 9.500v5c0 .6.400 1 1 1h3.200l4.600 3.900c.7.500 1.600.100 1.600-.8V5.400c0-.9-.9-1.300-1.600-.8L7.200 8.500H4c-.6 0-1 .4-1 1z"/><path stroke="#e0483e" d="m17 9.500 5 5m0-5-5 5"/>',
    home: '<path d="M3.500 11.500 12 4l8.500 7.500"/><path class="fill" d="M6 11.400V19c0 .8.600 1.400 1.400 1.400h2.700v-5h3.800v5h2.700c.8 0 1.400-.6 1.400-1.400v-7.600L12 6.200z"/>',
    paw: '<g class="fill"><ellipse cx="5.200" cy="11" rx="2.200" ry="2.900" transform="rotate(-18 5.200 11)"/><ellipse cx="9.400" cy="6" rx="2.300" ry="3.100"/><ellipse cx="14.600" cy="6" rx="2.300" ry="3.100"/><ellipse cx="18.800" cy="11" rx="2.200" ry="2.900" transform="rotate(18 18.800 11)"/><path d="M12 11.200c-3 0-6 3.600-6 6.500 0 2 1.500 3 3.200 2.800 1-.1 1.800-.5 2.800-.5s1.800.4 2.800.5c1.700.2 3.200-.8 3.200-2.800 0-2.900-3-6.500-6-6.500z"/></g>',
    star: '<path d="M12 2.300l2.900 6.100 6.700.900-4.900 4.700 1.200 6.700L12 17.500l-5.900 3.200 1.200-6.700L2.400 9.300l6.700-.9z"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    crown: '<path class="cr" d="M3.200 18.500 1.900 7.400c-.1-.9.900-1.400 1.600-.8l4 3.500 3.600-6.300c.4-.7 1.400-.7 1.800 0l3.600 6.300 4-3.500c.7-.6 1.700-.1 1.600.8l-1.300 11.100c-.1.600-.6 1-1.200 1H4.400c-.6 0-1.100-.4-1.200-1z"/>',
    trophy: '<path d="M7 4.500H3.500c0 4 1.500 6.200 4.300 6.700M17 4.500h3.500c0 4-1.500 6.200-4.300 6.700"/><path class="fill" d="M6.500 2.500h11v6.500a5.500 5.500 0 0 1-11 0z"/><path d="M12 14.500v4"/><rect class="fill" x="7" y="18.300" width="10" height="3.400" rx="1.300"/>',
    gear: '<path class="fill" fill-rule="evenodd" d="M10.300 1.800h3.400l.6 2.900 1.900.8 2.500-1.600 2.400 2.400-1.600 2.500.8 1.900 2.900.6v3.400l-2.900.6-.8 1.900 1.600 2.500-2.400 2.400-2.500-1.600-1.900.8-.6 2.900h-3.400l-.6-2.900-1.900-.8-2.500 1.600-2.400-2.400 1.600-2.500-.8-1.900-2.900-.6v-3.400l2.900-.6.8-1.900L2.900 6.300l2.400-2.400 2.500 1.600 1.900-.8zM12 8.300a3.700 3.700 0 1 0 0 7.400 3.700 3.700 0 0 0 0-7.400z"/>',
    rotR: '<path d="M4 13.500c0-3.300 3.600-5.500 8-5.500 3 0 5.700 1 7 2.700"/><path d="M20.300 5.500v5.700h-5.700"/><path stroke-opacity=".45" d="M4 13.500C4 16.800 7.600 19 12 19c3 0 5.600-1 7-2.600"/>',
    rotL: '<path d="M20 13.500C20 10.200 16.400 8 12 8c-3 0-5.700 1-7 2.700"/><path d="M3.700 5.500v5.700h5.700"/><path stroke-opacity=".45" d="M20 13.500c0 3.300-3.600 5.500-8 5.500-3 0-5.600-1-7-2.600"/>',
    plus: '<circle cx="10.500" cy="10.500" r="7.500"/><path d="M21 21l-5-5M10.500 7.300v6.400M7.300 10.500h6.400"/>', minus: '<circle cx="10.500" cy="10.500" r="7.500"/><path d="M21 21l-5-5M7.300 10.500h6.400"/>',
    lock: '<path d="M7.500 11V7.500a4.500 4.500 0 0 1 9 0V11"/><rect class="fill" x="4.500" y="10.500" width="15" height="11" rx="2.800"/>',
    close: '<path stroke-width="3.400" d="m5 5 14 14M19 5 5 19"/>',
    note: '<path d="M9 17.500V5l11-2.200V15"/><ellipse class="fill" cx="6.200" cy="17.800" rx="3.600" ry="2.900"/><ellipse class="fill" cx="17.200" cy="15.300" rx="3.600" ry="2.900"/>',
    speed: '<path d="M3.500 17.500a9 9 0 1 1 17 0"/><path d="m12 15 4.500-5.500"/><circle class="fill" cx="12" cy="15" r="2.200"/>',
    ffwd: '<path class="fill" d="M2.500 6.500c0-1.200 1.300-1.900 2.300-1.200l7 5.200c.8.600.8 1.800 0 2.400l-7 5.200c-1 .7-2.300 0-2.300-1.200zM12.500 6.500c0-1.200 1.300-1.900 2.300-1.200l7 5.200c.8.600.8 1.800 0 2.400l-7 5.200c-1 .7-2.300 0-2.300-1.200z"/>',
    eye: '<path d="M1.800 12S5.500 5 12 5s10.200 7 10.200 7-3.700 7-10.200 7S1.800 12 1.800 12z"/><circle class="fill" cx="12" cy="12" r="3.400"/>',
    sparkle: '<path class="fill" d="M10 3c.9 5 2.600 6.900 7.500 8-4.900 1.100-6.600 3-7.500 8-.9-5-2.600-6.900-7.500-8C7.400 9.900 9.100 8 10 3zM18.500 14.500c.4 2.300 1.200 3.200 3.500 3.700-2.300.5-3.100 1.400-3.500 3.700-.4-2.300-1.200-3.200-3.500-3.700 2.300-.5 3.100-1.400 3.500-3.700zM18.500 2c.3 1.700.9 2.400 2.600 2.800-1.700.4-2.300 1.100-2.600 2.800-.3-1.700-.9-2.400-2.600-2.800 1.700-.4 2.300-1.100 2.600-2.800z"/>',
    bolt: '<path class="fill" d="M13.800 1.800 4.500 13.300c-.4.500 0 1.200.6 1.200h5.400l-1.600 7c-.2.900.9 1.400 1.500.7l9.200-11.600c.4-.5 0-1.200-.6-1.200h-5.200l1.500-6.800c.2-.9-.9-1.500-1.500-.8z"/>',
    screen: '<rect x="2.500" y="4" width="19" height="13" rx="2.500"/><path d="M8.500 21h7M12 17v4"/>',
    window: '<rect x="4" y="6" width="16" height="12" rx="2.500"/><path d="M4 10h16"/>', full: '<path d="M8.500 3.500h-5v5M15.500 3.500h5v5M8.500 20.500h-5v-5M15.500 20.500h5v-5"/>',
    nose: '<path d="M4 9c0-3 3.600-5 8-5s8 2 8 5c0 3.500-4 7-8 7s-8-3.500-8-7z" class="fill"/><path d="M12 16v2.500M12 18.500c-1 2-3 2.500-5 2M12 18.500c1 2 3 2.500 5 2"/>',
    team: '<g class="fill"><circle cx="12" cy="7" r="3.700"/><circle cx="5.200" cy="10" r="2.900"/><circle cx="18.800" cy="10" r="2.900"/><circle cx="8.200" cy="17" r="3.300"/><circle cx="15.800" cy="17" r="3.300"/></g>',
    encore: '<path class="fill" fill-opacity=".45" d="m8 13.500-2.600 8 4-1.600 2.600 2.600 2.600-2.600 4 1.600-2.600-8z"/><path d="m8 13.500-2.600 8 4-1.600 2.600 2.600 2.600-2.600 4 1.600-2.600-8"/><circle class="fill" cx="12" cy="9" r="7.300"/><path style="fill:#fff;stroke:none" d="m12 4.300 1.450 2.950 3.250.47-2.350 2.300.55 3.230L12 11.720l-2.900 1.530.55-3.230-2.350-2.300 3.250-.47z"/>',
    sakura: '<g class="fill"><ellipse cx="12" cy="6.600" rx="3.300" ry="4.300"/><ellipse cx="12" cy="6.600" rx="3.300" ry="4.300" transform="rotate(72 12 12)"/><ellipse cx="12" cy="6.600" rx="3.300" ry="4.300" transform="rotate(144 12 12)"/><ellipse cx="12" cy="6.600" rx="3.300" ry="4.300" transform="rotate(216 12 12)"/><ellipse cx="12" cy="6.600" rx="3.300" ry="4.300" transform="rotate(288 12 12)"/></g>',
    giant: '<g class="fill"><circle cx="4.800" cy="6" r="3.900"/><circle cx="19.200" cy="6" r="3.900"/><ellipse cx="12" cy="13" rx="10.300" ry="9"/></g><g style="fill:#d63f6c;stroke:none"><circle cx="7.800" cy="12" r="1.900"/><circle cx="16.200" cy="12" r="1.900"/><ellipse cx="12" cy="16" rx="2.300" ry="1.600"/></g>',
    mirror: '<path stroke-dasharray="2.600 2.800" d="M12 2.500v19"/><path class="fill" d="M8.800 6v12L1.800 18z"/><path d="M15.200 6v12h7z"/>',
    snownight: '<path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200 3.800 16.800M9.500 4.300 12 6.600l2.500-2.300M9.500 19.700l2.500-2.300 2.500 2.300"/>',
    festival: '<path d="M12 1.500v3M12 19.500v3M9 4.500h6M9 19.500h6"/><ellipse class="fill" cx="12" cy="12" rx="8.300" ry="6.600"/>',
    rainbow: '<path d="M2.500 18.500a9.500 9.500 0 0 1 19 0M6.500 18.500a5.500 5.500 0 0 1 11 0M10.300 18.500a1.700 1.700 0 0 1 3.400 0"/>',
    heartpaw: '<path class="fill" d="M12 21.500C5 16.500 1.800 12.600 1.800 8.400 1.800 5.200 4.200 3 7 3c2.100 0 3.900 1.100 5 3 1.100-1.900 2.900-3 5-3 2.800 0 5.200 2.200 5.200 5.400 0 4.200-3.200 8.100-10.200 13.100z"/><g style="fill:#fff6d8;stroke:none"><ellipse cx="12" cy="14.200" rx="3.300" ry="2.700"/><circle cx="7.900" cy="10.900" r="1.500"/><circle cx="10.600" cy="9" r="1.500"/><circle cx="13.400" cy="9" r="1.500"/><circle cx="16.100" cy="10.900" r="1.500"/></g>',
    compass: '<circle cx="12" cy="12" r="9.500"/><path class="fill" d="m16.800 7.200-3 6.600-6.600 3 3-6.600z"/><circle cx="12" cy="12" r="1.300" style="fill:#fff6d8;stroke:none"/>',
    flag: '<path d="M6 21V3.500"/><path class="fill" d="M7 4c4-2 7 2 12.500 0v9C14 15 11 11 7 13z"/>'
  };
  var CH_ICON = [
    '<path fill="#b5653a" stroke="#7a3f1e" d="M2.500 11 12 3.500 21.500 11z"/><path fill="#fff6df" stroke="#7a3f1e" d="M5 11h14v9.500H5z"/><path stroke="#c1905a" stroke-width="1.500" d="M12 11v9.500M5 15.700h14M8.500 11v9.500M15.500 11v9.500"/>',
    '<path fill="#8cc35c" stroke="#4a7d2c" stroke-width="1.700" d="M5 2.500h4v19H5zM13 5h4v16.500h-4z"/><path stroke="#4a7d2c" stroke-width="1.700" d="M5 9h4M5 15.500h4M13 11h4M13 17h4"/><path fill="#6fae3f" stroke="#4a7d2c" stroke-width="1.300" d="M17 8.500c1.500-2.500 3.500-3 5.500-3-.5 2.500-2.500 4-5.500 3z"/>',
    '<path fill="#f0632f" stroke="#a5341a" stroke-width="1.500" d="m12 2 1.900 4.200 3-1.700-.7 4.500 5.300-1-1.900 3.600 2.400 1.700-5.500 2.700.8 2.300-4.500-.6L12 22l-.8-4.300-4.500.6.8-2.300L2 13.300l2.400-1.700L2.500 8l5.300 1-.7-4.500 3 1.700z"/>',
    '<g stroke="#3f86cf" stroke-width="2.300"><path d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17"/><path d="m9.300 3.800 2.700 2.500 2.700-2.500M9.300 20.200l2.700-2.500 2.700 2.500M3 10.700l3.400-1L5.500 6M21 10.700l-3.400-1 .9-3.700M3 13.300l3.400 1-.9 3.700M21 13.300l-3.400 1 .9 3.700"/></g>',
    '<path stroke="#7a2a16" d="M12 1.500V5M12 19v3.500"/><ellipse cx="12" cy="12" rx="8" ry="6.800" fill="#ffb52e" stroke="#8d2c14"/><path stroke="#fff0b8" stroke-width="1.500" d="M12 5.500v13M8 6.500c-1.700 3-1.700 8 0 11M16 6.500c1.700 3 1.700 8 0 11"/><path stroke="#7a2a16" stroke-width="3" d="M8.500 5h7M8.500 19h7"/>'
  ];
  var CH_CSS = [['#fff1cf,#f7d795', '#c1884a', '#7a4a1e'], ['#eaf7cf,#b5d98c', '#6f9a4a', '#35591c'], ['#ffe6c4,#f6ae74', '#c0623a', '#7f3216'], ['#f3f9ff,#bdd9f5', '#6a95c6', '#2b5284'], ['#ffe49a,#f0a83c', '#b5551f', '#702713']];
  var BONUS_ICON = '<path fill="#8fcf9a" stroke="#3f7a55" stroke-width="1.500" d="M3 11h15v3.500a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z"/><path stroke="#3f7a55" stroke-width="1.800" d="M18 12h1.500a2.300 2.300 0 0 1 0 4.700H17.500"/><path stroke="#ff9fc0" stroke-width="1.800" d="M7.500 8c-1.200-1.700 1.200-2.600 0-4.500M12.500 8c-1.200-1.700 1.200-2.600 0-4.500"/>';
  function svg(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>'; }
  function star(on) { return '<span class="st' + (on ? '' : ' no') + '">' + svg('star') + '</span>'; }

  /* ================= platform ================= */
  var KEY = 'five-bears-tactipaws-puzzle';
  var Playables = (function () {
    var y = null, loaded = false; try { y = root.ytgame || null; } catch (e) { y = null; }
    function safe(f) { try { return f(); } catch (e) { return undefined; } }
    function local() { return safe(function () { return root.localStorage.getItem(KEY); }) || ''; }
    // Both copies are kept: a cloud save and this device's save are merged by TactiMeta.
    return {
      detected: !!y,
      firstFrameReady: function () { if (y) safe(function () { y.game.firstFrameReady(); }); },
      gameReady: function () { if (y) safe(function () { y.game.gameReady(); }); },
      audio: function (cb) { if (!y) return; safe(function () { cb(y.system.isAudioEnabled() !== false); }); safe(function () { y.system.onAudioEnabledChange(function (v) { cb(v !== false); }); }); },
      lifecycle: function (p, r) { if (!y) return; safe(function () { y.system.onPause(p); }); safe(function () { y.system.onResume(r); }); },
      load: function () {
        var pr = y && safe(function () { return y.game.loadData(); });
        if (!pr || !pr.then) { loaded = true; return Promise.resolve([local()]); }
        return Promise.race([pr.then(function (d) { return [local(), d || '']; }), new Promise(function (ok) { setTimeout(function () { ok([local()]); }, 4000); })])
          .catch(function () { return [local()]; }).then(function (d) { loaded = true; return d; });
      },
      save: function (str) {
        safe(function () { root.localStorage.setItem(KEY, str); });
        if (y && loaded) { var r = safe(function () { return y.game.saveData(str); }); if (r && r.catch) r.catch(function () {}); }
      },
      score: function (v) { if (y) { var r = safe(function () { return y.engagement.sendScore({ value: v }); }); if (r && r.catch) r.catch(function () {}); } }
    };
  })();
  var booted = false, unsaved = false;
  // Nothing is written before the stored copies have been merged, or they could be overwritten.
  function persist() { if (booted) Playables.save(META.dump(Date.now())); else unsaved = true; }
  function totalStars() { return META.total().stars; }

  /* ================= state ================= */
  var E, props, bearMesh, bones = {}, G = { mode: 'title', level: 1, moves: 0, undo: [], sel: null, state: null, p: null, lv: null, solved: false };
  var views = {}, crates = [], bub = { x: 0, z: 0, s: 0, op: 0, wob: 0 }, board = null, tweens = [], queue = [], hint = null, legal = [], cardShown = false, idle = 0, tutorial = false, won = null, modal = null, foc = null, closeup = null, egg = null;
  var cam = { yaw: 0, zoom: 1 }, ZMIN = 0.75, ZMAX = 2.2;
  // v2.1 extras: emotes, the walk around the rim after a win, landing rings. None of it touches G.state.
  var EMO = { wave: 1.9, bow: 1.7, blush: 2.0, dance: 1.9, munch: 2.1, love: 1.5 }, SIGN = { pop: 'wave', dot: 'bow', mochi: 'blush', ink: 'dance', bao: 'munch' };
  var eggs2 = { played: 0, last: null, parades: 0, cheers: 0, show: null }, teaseT = 0, teaseN = 0, puffs = [], puffI = 0; for (var pi = 0; pi < 10; pi++) puffs.push({ x: 0, y: 0, z: 0, t: 1, w: 1 });
  var calmQ = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : null; function calm() { return !!(calmQ && calmQ.matches); }
  var tmpM = new Float32Array(NB * 16);
  for (var bi = 0; bi < NB; bi++) tmpM.set(T.M.id(), bi * 16);

  /* tweens: fn(k 0..1); blocking ones hold back queued input */
  function tween(d, fn, done, delay, free) { tweens.push({ t: -(delay || 0), d: Math.max(0.001, d), fn: fn, done: done, block: !free }); }
  function runTweens(dt) {
    var list = tweens.slice();
    for (var i = 0; i < list.length; i++) {
      var w = list[i]; if (w.dead) continue; w.t += dt; if (w.t < 0) continue;
      var k = Math.min(1, w.t / w.d); if (w.fn) w.fn(k); if (k >= 1) { w.dead = true; if (w.done) w.done(); }
    }
    tweens = tweens.filter(function (w) { return !w.dead; });
  }
  function busy() { return tweens.some(function (w) { return w.block; }); }
  function flush() {
    for (var n = 0; n < 20 && busy(); n++) tweens.slice().forEach(function (w) { if (w.block && !w.dead) { w.dead = true; if (w.fn) w.fn(1); if (w.done) w.done(); } }), tweens = tweens.filter(function (w) { return !w.dead; });
  }
  function killTweens() { tweens = []; queue = []; }
  function ease(k) { return k * k * (3 - 2 * k); }

  function cellXY(c) { return S.xy(G.p, c); }
  function gateOpen(id) { return S.openGates(G.p, G.state).indexOf(id) >= 0; }
  function tileH(x, y) {
    var t = S.tileAt(G.p, x, y);
    if (t.kind === 'water') return 0.15;
    if (t.kind === 'switch') return 0.045;
    return board.goals.some(function (g) { return g.x === x && g.y === y; }) ? 0.066 : 0;
  }

  /* ================= scenes ================= */
  // NG+: the chapter's Easter egg, or null in a normal game.
  function eggFor(ch) { return save.ng ? ENC.egg(ch) : null; }
  function tall(id) { return B.INFO[id].h * (egg && egg.head ? 1.16 : 1); }
  function disposeBoard() { if (board) board.dispose(); board = null; }
  function mkView(id, x, y, i) { return { id: id, x: x, z: y, y: 0, yaw: PI / 4, look: 0, face: null, hold: 0, act: null, at: 0, sit: 0, sitT: 0, seed: i, happy: 0, happyT: 0, emo: null, emoT: 0, bump: 9 }; }

  function showTitle() {
    G.mode = 'title'; closeup = null; doc.body.classList.remove('bare'); setModal(null); killTweens(); hint = null; E.clearParticles(); disposeBoard(); G.p = null; G.state = null; G.sel = null;
    var rows = ['...............', '...............', '...............'], p = S.parseLevel({ rows: rows, bears: [], crates: [] });
    egg = eggFor(1); var th = egg ? ENC.theme(1) : T.THEMES[1]; E.setTheme(th); board = T.buildBoard(E, p, { chapter: 1, theme: th, seed: 3, stage: true });
    views = {}; ['ink', 'mochi', 'pop', 'dot', 'bao'].forEach(function (id, i) { views[id] = mkView(id, 0, 0, i); });
    crates = []; bub.op = 0; useBoard(); layout(); E.intro(); ui(); A.setChapter(1);
  }
  function useBoard() { board.sides.forEach(function (s) { s.rise = board.stands(s, PI / 4 + cam.yaw * PI / 2) ? 1 : 0; }); E.shadowC = board.center; E.shadowR = board.radius; E.stillDirty = true; E.water(board.water); }

  function loadLevel(n, noIntro) {
    n = clamp(n | 0 || 1, 1, LEVELS.length);
    var base = LEVELS[n - 1], eg = eggFor(base.chapter), lv = eg ? ENC.level(base) : base, fresh = G.lv !== lv || egg !== eg || !board || !G.p; egg = eg;
    killTweens(); hint = null; won = null; E.clearParticles(); cardShown = false; idle = 0; teaseT = 0; eggs2.show = null; G.hinted = false; setModal(null);
    if (fresh) { cam.yaw = 0; cam.zoom = 1; } // a retry keeps the player's view
    G.mode = 'playing'; G.level = n; G.lv = lv; G.p = S.parseLevel(lv); G.state = S.initialState(G.p); G.moves = 0; G.undo = []; G.solved = false; G.sel = null;
    if (fresh) {
      var th = egg ? ENC.theme(lv.chapter) : T.THEMES[lv.chapter]; disposeBoard(); E.setTheme(th);
      board = T.buildBoard(E, G.p, { chapter: lv.chapter, theme: th, seed: n, goals: lv.bears.map(function (b) { return { id: b.id, x: b.goal[0], y: b.goal[1], col: B.INFO[b.id].ring }; }) });
      useBoard(); A.setChapter(lv.chapter);
    }
    views = {}; lv.bears.forEach(function (b, i) { views[b.id] = mkView(b.id, b.start[0], b.start[1], i); });
    crates = G.state.crates.map(function () { return { x: 0, z: 0, y: 0, tilt: 0 }; });
    bub.op = 0; bub.s = 0; board.gates.forEach(function (g) { g.open = g.target = gateOpen(g.id) ? 1 : 0; });
    snapViews(); refreshLegal();
    if (n > 1 && lv.bears.length === 1) select(lv.bears[0].id, true);
    tutorial = n === 1; save.last = n; if (egg) META.seeEncore(base.chapter); persist();
    buildHud(); ui(); layout(); if (egg) tween(0.01, null, awards, 1.4, true);
    if (!noIntro) {
      E.intro();
      lv.bears.forEach(function (b, i) { var v = views[b.id]; v.act = 'drop'; v.at = 0; tween(0.5, function (k) { v.act = 'drop'; v.at = k; }, function () { v.act = null; dust(v.x, v.z, 4); A.play('hop', { heavy: b.id === 'pop' }); }, 0.22 + i * 0.09); });
    }
  }
  function snapViews() {
    G.lv.bears.forEach(function (b) { var q = S.bearPos(G.p, G.state, b.id), v = views[b.id]; v.x = q[0]; v.z = q[1]; v.y = tileH(q[0], q[1]); v.act = null; });
    G.state.crates.forEach(function (c, i) { var q = cellXY(c); crates[i].x = q[0]; crates[i].z = q[1]; crates[i].y = crateH(q[0], q[1]); });
    if (G.state.bubble >= 0) { var q = cellXY(G.state.bubble); bub.x = q[0]; bub.z = q[1]; bub.op = 1; bub.s = 1; } else bub.op = 0;
    settle();
  }
  function crateH(x, y) { return S.tileAt(G.p, x, y).kind === 'water' ? 0.11 : S.tileAt(G.p, x, y).kind === 'switch' ? 0.05 : 0; }
  // Reactions to where everybody now stands.
  function settle(sound) {
    var open = S.openGates(G.p, G.state);
    board.gates.forEach(function (g) { var o = open.indexOf(g.id) >= 0 ? 1 : 0; if (g.target !== o) { g.target = o; if (sound) A.play(o ? 'open' : 'close'); } });
    var bao = views.bao; if (bao) { var q = S.bearPos(G.p, G.state, 'bao'); bao.sitT = S.tileAt(G.p, q[0], q[1]).kind === 'switch' ? 1 : 0; }
    G.lv.bears.forEach(function (b) { views[b.id].home = G.state.bears[G.p.bearIndex[b.id]] === G.p.goals[G.p.bearIndex[b.id]]; });
    dock(); if (cam.zoom > 1.02 && sound) layout();
  }
  function onGoal(id) { var i = G.p.bearIndex[id]; return G.state.bears[i] === G.p.goals[i]; }

  /* ================= effects ================= */
  function dust(x, z, n, y) {
    y = y || 0; var p = puffs[puffI = (puffI + 1) % 10]; p.x = x; p.y = y + 0.075; p.z = z; p.t = 0; p.w = (0.75 + n * 0.055) * (y < 0 ? 0.6 : 1);
    E.burst({ cell: SPR.SNOW, x: x, y: y + 0.06, z: z, n: n, speed: 0.9, up: 0.5, grav: 1.2, size: 0.15, life: 0.4, cols: [G.lv && G.lv.chapter === 4 ? '#ffffff' : '#f1dfc0'], spread: 0.18 });
  }
  // A soft ring rolls out from every landing.
  function drawPuffs(dt) {
    for (var i = 0; i < 10; i++) { var p = puffs[i]; if (p.t >= 1) continue; p.t += dt / 0.42; var k = Math.min(1, p.t), o = 1 - (1 - k) * (1 - k), s = p.w * (0.45 + 0.85 * o), a = (1 - k) * 0.55; E.spr(SPR.RING, p.x, p.y, p.z, s, s, 0, 1, 0.97, 0.88, a, 0.2, true); E.spr(SPR.SNOW, p.x, p.y - 0.004, p.z, s * 1.15, s * 1.15, 0, 1, 0.95, 0.84, a * 0.45, 0, true); }
  }
  function drops(x, z, n) { E.burst({ cell: SPR.SNOW, x: x, y: 0.05, z: z, n: n, speed: 1, up: 1.9, grav: 6, size: 0.10, life: 0.5, cols: ['#bfeaff', '#ffffff', '#7fd0f5'], spread: 0.25 }); }
  function sparkle(x, y, z, n, col) { E.burst({ cell: SPR.SPARK, x: x, y: y, z: z, n: n, speed: 1.1, up: 1.6, grav: 1.8, size: 0.24, life: 0.75, cols: [col, '#fff6d0'], add: 0.8, spread: 0.3, spin: 4 }); }

  /* ================= moves ================= */
  function refreshLegal() { legal = G.state && !G.solved ? S.legalMoves(G.p, G.state) : []; }
  function clearHint() { hint = null; $('bUndo').classList.remove('pulse'); $('bHint').classList.remove('pulse'); }
  function select(id, quiet) {
    if (!views[id] || G.mode !== 'playing') return;
    var changed = G.sel !== id; G.sel = id; dock(); if (changed && cam.zoom > 1.02) { E.glide(0.8); layout(); }
    if (!quiet) { A.play('select', { i: B.IDS.indexOf(id) }); var v = views[id]; if (!v.act) tween(0.35, function (k) { if (!v.emo && (!v.act || v.act === 'poke')) { v.act = 'poke'; v.at = k; } }, function () { if (v.act === 'poke') v.act = null; }, 0, true); sparkle(v.x, 0.25, v.z, 5, B.INFO[id].ring); }
    if (changed && hint && hint.move && hint.move.bear !== id) clearHint();
  }
  /* Secret emotes: tapping the bear that is already selected (or any bear on the title) is not a move,
   * so it answers with a pose, a sound and a few sprites. Nothing here may touch G. */
  function emote(id) {
    var v = views[id]; if (!v || closeup || (G.mode !== 'playing' && G.mode !== 'title')) return false;
    teaseT = 0; idle = 0; if (v.act === 'poke') v.act = null; if (v.act || v.happyT || (v.emo && v.emoT < 0.4)) return false;
    var n = v.turn ? 'love' : SIGN[id], x = v.x, z = v.z, top = v.y + tall(id); v.turn = !v.turn; v.emo = n; v.emoT = 0; eggs2.played++; eggs2.last = id + ':' + n;
    A.play('emote', { n: n }); sparkle(x, top * 0.8, z, 4, B.INFO[id].ring);
    function later(at, fn) { tween(0.01, null, function () { if (v.emo === n) fn(); }, at * EMO[n], true); }
    if (n === 'munch') [0.20, 0.33, 0.47, 0.60].forEach(function (q) { later(q, function () { var az = E.camera().az; E.burst({ cell: SPR.SNOW, x: v.x + Math.sin(az) * 0.40, y: v.y + 0.47, z: v.z + Math.cos(az) * 0.40, n: 5, speed: 0.6, up: 0.45, grav: 3.5, size: 0.055, life: 0.5, cols: ['#ff8424', '#ffb066', '#74cc56'], spread: 0.06 }); }); });
    if (n === 'bow') [0.15, 0.45].forEach(function (q) { later(q, function () { E.burst({ cell: SPR.BUBBLE, x: v.x, y: v.y + 0.6, z: v.z, n: 5, speed: 0.7, up: 1.1, grav: -0.3, size: 0.16, life: 1.0, cols: ['#ffffff'], spread: 0.25 }); }); });
    if (META.emote(id)) persist(); awards(); return true;
  }
  function touchBear(id) { if (G.sel === id) emote(id); else select(id); }
  var RISE = { wave: SPR.STAR, bow: SPR.HEART, blush: SPR.HEART, dance: SPR.NOTE, munch: SPR.HEART, love: SPR.HEART };
  function drawEmote(v, bone) {
    var k = v.emoT, az = E.camera().az, rx = Math.cos(az), rz = -Math.sin(az), cell = RISE[v.emo], gold = cell === SPR.STAR, h = v.y + tall(v.id) + 0.10, i, j;
    for (i = 0; i < 3; i++) {
      var q = (k - 0.10 - i * 0.17) / 0.52; if (q <= 0 || q >= 1) continue; if (v.emo === 'munch' && i < 1) continue;
      var o = (i - 1) * 0.30 + Math.sin(q * 6 + i * 2) * 0.05, s = (v.id === 'pop' ? 0.34 : 0.29) * Math.min(1, q * 6) * (1 + 0.15 * Math.sin(Math.min(1, q * 4) * PI));
      E.spr(cell, v.x + rx * o, h + q * 0.50, v.z + rz * o, s, s, Math.sin(q * 7 + i) * 0.22, 1, gold ? 0.80 : 1, gold ? 0.25 : 1, Math.min(1, (1 - q) * 3), 0, false);
    }
    if (v.emo !== 'blush' && v.emo !== 'love') return;
    // Warm cheeks, pinned to the head bone.
    var sp = B.SPEC[v.id], e = Math.min(1, k * 6) * Math.min(1, (1 - k) * 5) * (0.75 + 0.25 * Math.sin(k * 40)), y = sp.head[1] + sp.blushAt[1], zz = sp.head[2] + sp.hr[2] * 0.78;
    for (j = -1; j < 2; j += 2) { var x = sp.blushAt[0] * j; E.spr(SPR.SNOW, bone[16] * x + bone[20] * y + bone[24] * zz + bone[28], bone[17] * x + bone[21] * y + bone[25] * zz + bone[29], bone[18] * x + bone[22] * y + bone[26] * zz + bone[30], 0.17, 0.12, 0, 1, 0.36, 0.46, 0.62 * e, 0, false); }
  }
  // After a quiet while one undiscovered bear glints, and stops for good once everybody's secret is out.
  function tease(dt) {
    if (closeup || modal || tutorial || !(G.mode === 'title' || (G.mode === 'playing' && G.sel && !busy() && !hint))) { teaseT = 0; return; }
    teaseT += dt; if (teaseT < 9) return; teaseT = 1.5; var id = G.sel;
    if (G.mode === 'title') { var L = B.IDS.filter(function (q) { return !save.emo[q]; }); if (!L.length) return; id = L[teaseN++ % L.length]; }
    if (save.emo[id]) return; var v = views[id]; sparkle(v.x, v.y + tall(id) * 0.95, v.z, 5, B.INFO[id].ring); if (!v.act && !v.emo) v.bump = 0;
  }

  function dirYaw(d) { var q = S.DELTA[d]; return Math.atan2(q[0], q[1]); }
  function nope(id, d) {
    A.play('illegal'); var v = views[id]; if (!v) return;
    if (d) { v.face = dirYaw(d); v.hold = 0.5; }
    tween(0.55, function (k) { v.act = 'nope'; v.at = k; if (k > 0.25) { v.face = null; v.hold = 0; } }, function () { v.act = null; });
  }

  // The only way the logical state advances. Returns false when illegal.
  function doMove(mv) {
    if (G.mode !== 'playing' || !G.state) return false;
    mv = { bear: mv.bear, dir: mv.dir, type: mv.type || 'step' };
    var r = S.resolveMove(G.p, G.state, mv); if (!r) return false;
    var before = G.state, id = mv.bear, v = views[id], EV = S.EV, ev = r.events, wasHome = onGoal(id);
    G.undo.push(before); G.state = r.state; G.moves++; G.sel = id; tutorial = false; idle = 0; clearHint(); refreshLegal();
    G.solved = S.isSolved(G.p, G.state); if (G.solved) { G.mode = 'won'; queue = []; }
    var from = { x: v.x, y: v.y, z: v.z }, path = r.trail.map(cellXY), end = path[path.length - 1];
    v.face = dirYaw(mv.dir); v.hold = 0.55; v.sitT = 0;
    function arrive() {
      v.act = null; v.bump = 0; var q = S.bearPos(G.p, G.state, id); v.x = q[0]; v.z = q[1]; v.y = tileH(q[0], q[1]); settle(true); wobble();
      var tk = S.tileAt(G.p, q[0], q[1]); if (tk.kind === 'switch') { A.play('press'); sparkle(q[0], 0.1, q[1], 8, T.GATE_COL[tk.id]); }
      if (ev & EV.ON_BUBBLE) { bub.wob = 1; A.play('splash'); drops(v.x, v.z, 5); }
      if (!wasHome && onGoal(id)) { A.play('goal'); sparkle(v.x, 0.3, v.z, 9, B.INFO[id].ring); if (!G.solved) { v.happyT = 1; tween(0.75, null, function () { v.happyT = 0; }, 0, true); } }
      if (G.solved) celebrate();
    }
    if (mv.type === 'bubble') {
      var dst = cellXY(G.state.bubble); A.play('bubble'); v.hold = 0.9;
      if (before.bubble >= 0) { drops(bub.x, bub.z, 8); E.burst({ cell: SPR.BUBBLE, x: bub.x, y: 0.2, z: bub.z, n: 5, speed: 0.6, up: 0.8, grav: 0.4, size: 0.12, life: 0.5, cols: ['#ffffff'], spread: 0.2 }); }
      bub.op = 0; bub.s = 0;
      tween(0.62, function (k) {
        v.act = 'blow'; v.at = k; var a = clamp((k - 0.12) / 0.88, 0, 1), m = ease(a);
        bub.op = a > 0 ? 1 : 0; bub.x = from.x + (dst[0] - from.x) * (0.30 + 0.70 * m); bub.z = from.z + (dst[1] - from.z) * (0.30 + 0.70 * m); bub.lift = (1 - m) * 0.52 + Math.sin(a * PI) * 0.12; bub.s = 0.12 + 0.88 * (a < 0.8 ? ease(a / 0.8) * 1.08 : 1.08 - 0.08 * (a - 0.8) / 0.2);
      }, function () { bub.lift = 0; bub.s = 1; bub.op = 1; bub.wob = 1; drops(dst[0], dst[1], 6); arrive(); });
    } else if (mv.type === 'leap') {
      var h1 = tileH(end[0], end[1]); A.play('leap'); dust(v.x, v.z, 4);
      tween(0.56, function (k) { v.act = 'leap'; v.at = k; var m = k < 0.1 ? 0 : ease((k - 0.1) / 0.9); v.x = from.x + (end[0] - from.x) * m; v.z = from.z + (end[1] - from.z) * m; v.y = from.y + (h1 - from.y) * m; }, function () { dust(end[0], end[1], 7); arrive(); });
    } else if (ev & EV.PUSH) {
      var ci = 0; while (G.state.crates[ci] === before.crates[ci]) ci++;
      var c = crates[ci], c0 = { x: c.x, y: c.y, z: c.z }, c1 = cellXY(G.state.crates[ci]), ch = crateH(c1[0], c1[1]), hh = tileH(end[0], end[1]); A.play('push');
      tween(0.47, function (k) {
        var m = ease(clamp((k - 0.15) / 0.85, 0, 1)); c.sq = Math.sin(clamp((k - 0.12) / 0.30, 0, 1) * PI) * 0.09; v.act = 'push'; v.at = k; v.x = from.x + (end[0] - from.x) * m; v.z = from.z + (end[1] - from.z) * m; v.y = from.y + (hh - from.y) * m;
        c.x = c0.x + (c1[0] - c0.x) * m; c.z = c0.z + (c1[1] - c0.z) * m; c.y = c0.y + (ch - c0.y) * smooth(0.6, 1, m); c.tilt = Math.sin(k * PI) * 0.05; c.dir = mv.dir;
      }, function () { c.tilt = 0; c.sq = 0; c.bump = 0; dust(c1[0], c1[1], 5, ch); if (S.tileAt(G.p, c1[0], c1[1]).kind === 'water') { bub.wob = 1; drops(c1[0], c1[1], 6); } arrive(); });
    } else {
      var p1 = path[0], h2 = tileH(p1[0], p1[1]); A.play('hop', { heavy: id === 'pop' });
      tween(0.28, function (k) { var m = ease(clamp((k - 0.14) / 0.86, 0, 1)); v.act = 'hop'; v.at = k; v.x = from.x + (p1[0] - from.x) * m; v.z = from.z + (p1[1] - from.z) * m; v.y = from.y + (h2 - from.y) * m; }, function () {
        if (path.length < 2) { dust(p1[0], p1[1], id === 'pop' ? 7 : 4, h2); arrive(); return; }
        var n = path.length - 1, d = 0.16 + n * 0.105, h3 = tileH(end[0], end[1]), last = 0; A.play('slide', { n: n });
        tween(d, function (k) {
          var m = k + (1 - (1 - k) * (1 - k) - k) * 0.55; v.act = 'slide'; v.at = k; v.hold = 0.4; v.x = p1[0] + (end[0] - p1[0]) * m; v.z = p1[1] + (end[1] - p1[1]) * m; v.y = h2 + (h3 - h2) * smooth(0.85, 1, k);
          if (m * n - last > 0.34) { last = m * n; E.burst({ cell: SPR.SPARK, x: v.x, y: 0.06, z: v.z, n: 2, speed: 0.4, up: 0.6, size: 0.13, life: 0.45, cols: ['#ffffff', '#bfeaff'], add: 0.6, spread: 0.2 }); }
        }, function () { if (ev & (EV.STOP_BEAR | EV.STOP_CRATE)) { A.play('thud'); dust(end[0], end[1], 6); } arrive(); });
      });
    }
    hud(true); return true;
  }
  function wobble() { crates.forEach(function (c) { c.tilt = 0; c.sq = 0; }); }

  function undo() {
    if (G.mode !== 'playing' || !G.undo.length) { if (G.mode === 'playing') A.play('illegal'); return false; }
    queue = []; flush(); clearHint(); idle = 0;
    G.state = G.undo.pop(); G.moves--; G.solved = false; refreshLegal(); A.play('undo'); save.stat.undo++; awards();
    var from = {}, cf = crates.map(function (c) { return { x: c.x, y: c.y, z: c.z }; }); G.lv.bears.forEach(function (b) { var v = views[b.id]; from[b.id] = { x: v.x, y: v.y, z: v.z }; v.happyT = 0; });
    var ob = bub.op ? { x: bub.x, z: bub.z } : null; snapViews(); if (ob && (ob.x !== bub.x || ob.z !== bub.z || !bub.op)) drops(ob.x, ob.z, 4);
    var to = {}, ct = crates.map(function (c) { return { x: c.x, y: c.y, z: c.z }; }); G.lv.bears.forEach(function (b) { var v = views[b.id]; to[b.id] = { x: v.x, y: v.y, z: v.z }; });
    tween(0.17, function (k) {
      var m = ease(k); G.lv.bears.forEach(function (b) { var v = views[b.id], a = from[b.id], z = to[b.id]; v.x = a.x + (z.x - a.x) * m; v.y = a.y + (z.y - a.y) * m; v.z = a.z + (z.z - a.z) * m; });
      crates.forEach(function (c, i) { c.x = cf[i].x + (ct[i].x - cf[i].x) * m; c.y = cf[i].y + (ct[i].y - cf[i].y) * m; c.z = cf[i].z + (ct[i].z - cf[i].z) * m; });
    });
    hud(true); return true;
  }
  function reset() { if (!G.lv || G.mode === 'title' || G.mode === 'map') return; A.play('undo'); var s = G.sel; loadLevel(G.level, true); if (G.level > 1 && s) select(s, true); }

  function doHint() {
    if (G.mode !== 'playing') return null;
    clearHint(); idle = 0; G.hinted = true; var r = S.solve(G.p, G.state); A.play('hint');
    if (!r.solvable || !r.path.length) { hint = { move: null, t: 5 }; $('bUndo').classList.add('pulse'); return null; }
    var mv = r.path[0], res = S.resolveMove(G.p, G.state, mv), at = S.bearPos(G.p, G.state, mv.bear), q = S.DELTA[mv.dir];
    var cells = mv.type === 'bubble' ? [[at[0] + q[0], at[1] + q[1]]] : mv.type === 'leap' ? [[at[0] + q[0] * 2, at[1] + q[1] * 2]] : res.trail.map(cellXY);
    hint = { move: mv, t: 7, from: at, cells: cells, end: cells[cells.length - 1], push: !!(res.events & S.EV.PUSH) }; select(mv.bear, true); return mv;
  }

  /* what does tapping / steering toward something mean for the selected bear? */
  function legalFor(id, dir, type) { return legal.some(function (m) { return m.bear === id && m.dir === dir && m.type === type; }); }
  function moveToward(id, dir) {
    var t = ['step', 'leap', 'bubble'];
    for (var i = 0; i < 3; i++) if (legalFor(id, dir, t[i])) return { bear: id, dir: dir, type: t[i] };
    return null;
  }
  function moveTo(id, x, y) {
    if (!id) return null;
    var a = S.bearPos(G.p, G.state, id), dx = x - a[0], dy = y - a[1]; if ((dx && dy) || (!dx && !dy)) return null;
    var dir = dx ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'), n = Math.abs(dx + dy);
    if (n === 1) return moveToward(id, dir);
    if (n === 2 && legalFor(id, dir, 'leap')) return { bear: id, dir: dir, type: 'leap' };
    if (legalFor(id, dir, 'step')) { var r = S.resolveMove(G.p, G.state, { bear: id, dir: dir, type: 'step' }), c = S.cellAt(G.p, x, y); if (r.trail.indexOf(c) > 0) return { bear: id, dir: dir, type: 'step' }; }
    return null;
  }
  // Arrow keys mean the same thing on screen whichever way the board is turned.
  function screenDir(d) { var O = ['U', 'R', 'D', 'L'], i = O.indexOf(d); return O[(((i - cam.yaw) % 4) + 4) % 4]; }
  function turn(n) { if (G.mode !== 'playing') return false; cam.yaw += n; idle = 0; E.glide(1.1); layout(); A.play('turn'); save.stat.turn += Math.abs(n); awards(); return true; }
  function setZoom(z, quiet) { z = clamp(z, ZMIN, ZMAX); if (Math.abs(z - 1) < 0.04) z = 1; if (G.mode !== 'playing' || z === cam.zoom) return cam.zoom; if (!quiet) { A.play('zoom', { up: z > cam.zoom }); E.glide(0.8); } cam.zoom = z; layout(); $('cIn').classList.toggle('off', z >= ZMAX); $('cOut').classList.toggle('off', z <= ZMIN); return z; }
  function cycle(n) { if (G.mode !== 'playing') return; var L = G.lv.bears, i = -1; L.forEach(function (b, k) { if (b.id === G.sel) i = k; }); select(L[((i < 0 && n < 0 ? 0 : i) + n + L.length) % L.length].id); }
  function steer(dir) {
    if (!G.sel) { if (G.lv.bears.length === 1) select(G.lv.bears[0].id, true); else { select(G.lv.bears[0].id); return; } }
    var m = moveToward(G.sel, dir); if (m) doMove(m); else nope(G.sel, dir);
  }
  function bearBody(id) { var v = views[id], h = tall(id); return E.project(v.x, v.y + h * 0.45, v.z); }
  function bearHit(sx, sy) {
    var u = E.pxPerUnit(), best = null;
    Object.keys(views).forEach(function (id) { var c = bearBody(id), h = tall(id), d = Math.hypot((sx - c.x) / (0.42 * u), (sy - c.y) / (0.52 * h * u)); if (d < 1.12 && (!best || d < best.d)) best = { id: id, d: d }; });
    return best;
  }
  function tapAt(sx, sy) {
    var tile = E.pickTile(sx, sy), hit = bearHit(sx, sy), own = null, mv = null, td = 9;
    if (tile) {
      own = S.bearAt(G.p, G.state, tile[0], tile[1]);
      var c = E.project(tile[0], 0, tile[1]); td = Math.hypot(sx - c.x, sy - c.y) / (0.5 * E.pxPerUnit());
      if (!own) mv = moveTo(G.sel, tile[0], tile[1]);
    }
    // A bear standing in front may cover a legal tile: whichever centre is nearer wins.
    if (own && td < 0.35 && (!hit || hit.d > 0.3)) { touchBear(own); return; }
    // The middle of the selected bear is always the bear, even where it hides a legal tile's edge. No legal tile's centre lies that close.
    if (hit && hit.id === G.sel && hit.d < 0.6 && td > 0.35) { emote(hit.id); return; }
    if (mv && (!hit || hit.id === G.sel || td < hit.d)) { doMove(mv); return; }
    if (hit) { touchBear(hit.id); return; }
    if (own) { touchBear(own); return; }
    if (G.sel && tile && S.tileAt(G.p, tile[0], tile[1]).kind !== 'void') {
      var a = S.bearPos(G.p, G.state, G.sel), dx = tile[0] - a[0], dy = tile[1] - a[1]; nope(G.sel, Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
    }
  }
  function enqueue(fn) { if (G.mode !== 'playing') return; idle = 0; if (busy() || queue.length) { if (queue.length < 3) queue.push(fn); } else fn(); }

  /* ================= win ================= */
  function lvName(n) { return LEVELS[n - 1].name; }
  function hasNext() { return G.level < META.MAIN || (G.level < LEVELS.length && META.open(G.level + 1)); }
  function celebrate() {
    G.mode = 'won'; queue = []; ui(); $('hud').classList.add('dim');
    var st = S.stars(G.moves, G.lv.par), n = G.level, lv = G.lv; won = META.win(n, G.moves, st, G.hinted); if (won.ngPlus) toast({ icon: 'encore', name: 'Encore!' }); if (won.bonus) toast({ icon: 'crown', name: lvName(META.BONUS) }); persist(); Playables.score(totalStars());
    A.play('win'); lv.bears.forEach(function (b, i) { var v = views[b.id]; v.face = null; v.hold = 0; tween(0.01, null, function () { v.happyT = 1; }, i * 0.11, true); }); // a wave, not a chorus line
    var cx = board.center[0], cz = board.center[2], cols = ['#ff5f6d', '#ffc93c', '#4fd08a', '#58b7ff', '#ff9fd0', '#b48bff'];
    for (var i = 0; i < 5; i++) (function (i) {
      tween(0.01, null, function () {
        if (i % 2) E.burst({ cell: SPR.STAR, x: cx, y: 1.0, z: cz, n: 10, speed: 2.0, up: 3.8, grav: 3.0, size: 0.24, life: 2.0, cols: ['#ffd84a', '#fff1a8', '#ffb12e'], spin: 5, spread: board.w * 0.3 });
        E.burst({ cell: i % 2 ? SPR.PETAL : SPR.CONF, x: cx, y: 1.2, z: cz, n: 34, speed: 2.4, up: 3.4, grav: 3.2, size: 0.17, life: 2.4, cols: cols, flip: true, spin: 7, spread: board.w * 0.4 });
        lv.bears.forEach(function (b) { var v = views[b.id]; sparkle(v.x, 0.6, v.z, 4, B.INFO[b.id].ring); });
      }, 0.05 + i * 0.42, true);
    })(i);
    tween(0.01, null, function () { showCard(st); }, 1.55, true); tween(0.01, null, G.moves === lv.par ? parade : friends, 2.75, true); tween(0.01, null, awards, 3.1, true);
  }
  /* Everyone on the walkway: the front edge of the island, from the left corner to the right one. */
  function rimPath() {
    var az = E.camera().goalAz, sx = Math.sin(az), cx = Math.cos(az), P = board.rim, n = P.length, a = 0, b = 0, i, best = null;
    function side(p) { return p[0] * cx - p[1] * sx; } function front(p) { return p[0] * sx + p[1] * cx; }
    for (i = 1; i < n; i++) { if (side(P[i]) < side(P[a]) - 0.01) a = i; if (side(P[i]) > side(P[b]) + 0.01) b = i; }
    [1, -1].forEach(function (d) { var L = [], sum = 0, j = a; for (;;) { L.push(P[j]); sum += front(P[j]); if (j === b) break; j = (j + d + n) % n; } if (!best || sum / L.length > best.f) best = { pts: L, f: sum / L.length }; });
    best.at = [0]; for (i = 1; i < best.pts.length; i++) best.at.push(best.at[i - 1] + Math.hypot(best.pts[i][0] - best.pts[i - 1][0], best.pts[i][1] - best.pts[i - 1][1])); best.len = best.at[i - 1]; return best;
  }
  function onPath(R, s, o) { // corners are rounded by looking half a step both ways
    function pt(q) { q = clamp(q, 0, R.len); var i = 1; while (i < R.at.length - 1 && R.at[i] < q) i++; var k = (q - R.at[i - 1]) / (R.at[i] - R.at[i - 1] || 1), a = R.pts[i - 1], b = R.pts[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
    var a = pt(s - 0.28), b = pt(s + 0.28); o.x = (a[0] + b[0]) / 2; o.z = (a[1] + b[1]) / 2; o.yaw = Math.atan2(b[0] - a[0], b[1] - a[1]); return o;
  }
  var RIM_Y = -0.24;
  // Bears from the level leap over; the ones who sat this level out drop in.
  function joinRim(id, i, spot, delay, done) {
    var v = views[id], from = null, guest = !v;
    tween(guest ? 0.32 : 0.62, function (k) {
      if (guest) { v = views[id] || (views[id] = mkView(id, spot.x, spot.z, i)); v.y = RIM_Y; v.act = 'drop'; v.at = k; v.scale = Math.min(1, 0.2 + k * 1.6); return; }
      if (!from) { from = { x: v.x, y: v.y, z: v.z }; v.happyT = 0; v.sitT = 0; v.emo = null; } v.act = 'leap'; v.at = k; var m = k < 0.1 ? 0 : ease((k - 0.1) / 0.9);
      v.x = from.x + (spot.x - from.x) * m; v.z = from.z + (spot.z - from.z) * m; v.y = from.y + (RIM_Y - from.y) * m;
    }, function () { v.act = null; v.bump = 0; v.scale = 1; dust(v.x, v.z, 4, RIM_Y); A.play('hop', { heavy: id === 'pop' }); done(v); }, delay + (guest ? 0.30 : 0), true); // same landing beat either way
  }
  // Solved, but not at par: absent friends come to cheer.
  function friends() {
    var out = B.IDS.filter(function (id) { return !views[id]; }), R = rimPath(), sp = Math.min(1.1, R.len / (out.length + 1)); if (!out.length) return; eggs2.cheers++; eggs2.show = 'friends';
    out.forEach(function (id, i) { joinRim(id, i, onPath(R, R.len / 2 + (i - (out.length - 1) / 2) * sp, {}), i * 0.16, function (v) { v.happyT = 1; }); });
  }
  // Solved at par: the Five-Bear Parade.
  function parade() {
    var R = rimPath(), s0 = 0.45, V = 2.0, sp = Math.min(1.12, (R.len - 0.9) / 4), fast = save.set.fast ? 1.8 : 1, still = calm(), left = 5, az = E.camera().goalAz, i;
    eggs2.parades++; META.parade(); persist(); eggs2.show = 'parade';
    B.IDS.forEach(function (id, i) {
      var end = Math.max(s0, R.len / 2 + (2 - i) * sp), start = still ? end : Math.min(s0, end), far = end - start;
      joinRim(id, i, onPath(R, start, {}), i * (still ? 0.12 : sp / V), function (v) {
        var next = 0; if (far < 0.05) { halt(); return; }
        tween(far / V, function (k) { var s = start + far * k; onPath(R, s, v.path || (v.path = {})); v.x = v.path.x; v.z = v.path.z; v.y = RIM_Y; v.act = 'march'; v.at = s * 5.2; v.face = lerpAngle(v.path.yaw, az, 0.42); v.hold = 0.12;
          if (s > next) { next = s + 1.1; E.burst({ cell: i % 2 ? SPR.CONF : SPR.PETAL, x: v.x, y: 0.75, z: v.z, n: 3, speed: 0.6, up: 1.5, grav: 2.2, size: 0.13, life: 1.3, cols: [B.INFO[id].ring, '#ffd84a', '#ffffff'], flip: true, spin: 6, spread: 0.2 }); } }, halt, 0, true);
        function halt() { v.act = null; v.face = null; v.hold = 0; v.bump = 0; if (--left) return; finale(); }
      });
    });
    if (!still) for (i = 0; i < 6; i++) (function (i) { tween(0.01, null, function () { A.play('parade', { bar: i, k: fast }); }, 0.35 + i * 0.8, true); })(i);
    function finale() {
      A.play('cheer'); eggs2.show = 'finale';
      B.IDS.forEach(function (id, i) { var v = views[id]; tween(0.01, null, function () { v.happyT = 1; for (var c = 0; c < 2; c++) E.burst({ cell: c ? SPR.CONF : SPR.STAR, x: v.x, y: 0.9, z: v.z, n: still ? 4 : c ? 16 : 5, speed: 1.6, up: 3.4, grav: 3.2, size: c ? 0.16 : 0.22, life: 2.2, cols: ['#ff5f6d', '#ffc93c', '#4fd08a', '#58b7ff', '#ff9fd0', '#b48bff'], flip: !!c, spin: 7, spread: 0.3 }); E.burst({ cell: SPR.HEART, x: v.x, y: RIM_Y + tall(id), z: v.z, n: 2, speed: 0.35, up: 1.3, grav: 0.5, size: 0.26, life: 1.5, cols: ['#ffffff'], spread: 0.2 }); }, i * 0.10, true); });
    }
  }
  function showCard(st) {
    cardShown = true; $('stars').innerHTML = '';
    for (var i = 0; i < 3; i++) { var d = doc.createElement('div'); d.innerHTML = svg('star'); $('stars').appendChild(d); }
    $('crownWin').classList.remove('on'); if (won && won.crown) tween(0.01, null, function () { $('crownWin').classList.add('on'); A.play('crown'); }, 0.28 + st * 0.32 + 0.1, true);
    $('res').innerHTML = '<span><i>' + svg('paw') + '</i>' + G.moves + '</span><span class="p"><i>' + svg('flag') + '</i>' + G.lv.par + '</span>';
    $('wNext').classList.toggle('hide', !hasNext()); $('wMap').classList.toggle('main', !hasNext()); ui(); layout();
    for (i = 0; i < st; i++) (function (i) { tween(0.01, null, function () { var e = $('stars').children[i]; if (e) e.classList.add('on'); A.play('star', { i: i }); }, 0.28 + i * 0.32, true); })(i);
  }

  /* ================= UI ================= */
  function show(id, on) { $(id).classList.toggle('hide', !on); }
  function awards() { var got = META.check(); if (got.length) { persist(); got.forEach(toast); } }
  function ui() {
    var m = G.mode; show('title', m === 'title'); show('map', m === 'map'); show('hud', m === 'playing' || m === 'paused' || m === 'won'); show('pause', m === 'paused'); show('win', m === 'won' && cardShown);
    if (m !== 'won') $('hud').classList.remove('dim');
    if (m !== 'playing') show('hand', false); setFoc(null);
    hud();
  }
  function buildHud() {
    $('badge').innerHTML = (G.lv.bonus ? '<span class="bn">' + svg('crown') + '</span>' : G.level) + (egg ? '<i id="ngTag" title="NG+">' + svg(egg.id) + '</i>' : ''); var par = G.lv.par, two = par + Math.max(2, Math.ceil(par * 0.5));
    $('th').innerHTML = [['', '&#8734;'], ['', two], ['', par]].map(function (q) { return '<div>' + star(true) + q[1] + '</div>'; }).join('');
    var d = $('dock'); d.innerHTML = '';
    G.lv.bears.forEach(function (b) {
      var c = doc.createElement('button'), k = doc.createElement('canvas'), ck = doc.createElement('b'); c.className = 'chip'; c.dataset.id = b.id; c.setAttribute('aria-label', b.id); c.style.setProperty('--c', B.INFO[b.id].ring); k.width = k.height = 144; B.drawFace(k.getContext('2d'), b.id, 72, 76, 47); ck.innerHTML = svg('check');
      c.appendChild(k); c.appendChild(ck); c.addEventListener('click', function () { if (G.mode === 'playing') enqueue(function () { touchBear(b.id); }); }); d.appendChild(c);
    });
    dock();
  }
  function dock() { Array.prototype.forEach.call($('dock').children, function (c) { c.classList.toggle('sel', c.dataset.id === G.sel); c.classList.toggle('home', !!(views[c.dataset.id] && views[c.dataset.id].home)); }); }
  function hud(bump) {
    if (!G.lv) return; var m = $('mv'), st = S.stars(G.moves, G.lv.par); m.textContent = G.moves; if (bump) { m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump'); }
    Array.prototype.forEach.call($('th').children, function (c, i) { c.classList.toggle('out', st < i + 1); }); $('bUndo').classList.toggle('off', !G.undo.length);
  }
  function muteIcons() { if (E && E.ok) A.setVolume('master', save.set.master); ['bMute', 'pMute', 'mapMute', 'titleMute'].forEach(function (id) { $(id).innerHTML = svg(A.isOn() ? 'sound' : 'muted'); }); }
  function toggleAudio() { save.muted = !save.muted; A.setUser(!save.muted); if (!save.muted) { A.unlock(); } muteIcons(); persist(); A.play('click'); return !save.muted; }
  function crownIcon(cls) { return '<span class="crown ' + (cls || '') + '">' + svg('crown') + '</span>'; }
  function buildMap() {
    var html = '', cur = save.last, tt = META.total(); $('total').innerHTML = star(true) + tt.stars + '<small>/ ' + tt.maxStars + '</small><span class="sep"></span><span class="crown st">' + svg('crown') + '</span>' + tt.crowns + '<small>/ ' + tt.levels + '</small>';
    for (var c = 1; c <= META.CHAPTERS; c++) {
      var css = CH_CSS[c - 1], eg = eggFor(c), q = META.chapter(c), isOpen = META.chapterOpen(c), lv = '';
      for (var i = 1; i <= META.PER; i++) {
        var n = (c - 1) * META.PER + i, s = save.stars[n] || 0, open = META.open(n);
        lv += open ? '<button class="lv' + (s ? ' done' : '') + (n === cur ? ' cur' : '') + '" data-n="' + n + '" aria-label="Level ' + n + '">' + n + '<span class="s">' + star(s > 0) + star(s > 1) + star(s > 2) + '</span>' + (META.crown(n) ? '<b class="crown">' + svg('crown') + '</b>' : s ? '<b>' + svg('check') + '</b>' : '') + '</button>'
          : '<button class="lv lock" data-n="' + n + '" data-lock="1" aria-label="Level ' + n + ', locked"><i>' + svg('lock') + '</i><span>' + n + '</span></button>';
      }
      var prev = c > 1 ? META.chapter(c - 1) : null, stat = isOpen ? '<span class="n">' + q.stars + '<small>/' + q.maxStars + '</small>' + star(true) + '</span><span class="n">' + q.crowns + '<small>/' + META.PER + '</small>' + crownIcon(q.crown ? 'all' : q.crowns ? '' : 'no') + '</span>'
        : '<span class="n"><span class="st" style="color:inherit">' + svg('lock').replace('<svg', '<svg style="fill:none;stroke:currentColor;stroke-width:2.400"') + '</span>' + Math.min(prev.clears, q.need) + '<small>/' + q.need + '</small></span>';
      html += '<section class="ch" data-c="' + c + '" style="--bg:linear-gradient(' + css[0] + ');--ln:' + css[1] + ';--fg:' + css[2] + '"><header><span class="ic"><svg viewBox="0 0 24 24">' + CH_ICON[c - 1] + '</svg>' + (eg ? '<i class="egg">' + svg(eg.id) + '</i>' : '') + '</span><span class="bar"><i style="width:' + (isOpen ? q.stars / q.maxStars : Math.min(1, prev.clears / q.need)) * 100 + '%"></i></span>' + stat + '</header><div class="lvs">' + lv + '</div></section>';
    }
    // Below the chapters: the bonus level, and the NG+ switch once it is earned.
    var bn = META.BONUS;
    if (bn) {
      var bo = META.open(bn), bs = save.stars[bn] || 0;
      html += '<div id="encore">' + (bo ? '<button class="lv bon' + (bs ? ' done' : '') + (bn === cur ? ' cur' : '') + '" data-n="' + bn + '" aria-label="Bonus level"><i class="cup"><svg viewBox="0 0 24 24">' + BONUS_ICON + '</svg></i><i class="bc">' + svg('crown') + '</i><span class="s">' + star(bs > 0) + star(bs > 1) + star(bs > 2) + '</span>' + (META.crown(bn) ? '<b class="crown">' + svg('crown') + '</b>' : bs ? '<b>' + svg('check') + '</b>' : '') + '</button>'
        : '<button class="lv lock bon" data-n="' + bn + '" data-lock="1" aria-label="Bonus level, locked"><i class="bc">' + svg('crown') + '</i><i>' + svg('lock') + '</i><span>' + tt.clears + '/' + tt.levels + '</span></button>') + (ngShown() ? '<button class="ngt" id="mapNg" role="switch"></button>' : '') + '</div>';
    }
    $('rows').innerHTML = html; ngButtons();
  }
  // Encore switch: hidden until earned, on both the title and the map.
  function ngShown() { return META.ngUnlocked() || save.ng; }
  function ngButtons() {
    show('titleNg', ngShown());
    ['titleNg', 'mapNg'].forEach(function (id) { var e = $(id); if (!e) return; if (!e.firstChild) e.innerHTML = '<i>' + svg('encore') + '</i>'; e.classList.toggle('on', save.ng); e.classList.toggle('fresh', !save.ngs); e.setAttribute('aria-checked', save.ng); e.setAttribute('aria-label', 'NG+'); });
  }
  function setNgPlus(on) {
    on = !!on; if (on === save.ng) return on; save.ng = on; save.ngs = 1; persist();
    if (G.mode === 'title') showTitle(); else if (G.mode === 'map') buildMap(); else loadLevel(G.level);
    ngButtons(); return on;
  }
  function tapNg() { A.play(save.ng ? 'close' : 'trophy'); setNgPlus(!save.ng); }
  function tapLevel(b) {
    if (b.dataset.lock) { A.play('locked'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
    A.play('click'); loadLevel(+b.dataset.n);
  }

  /* trophies, settings, toast */
  function setModal(m) { if (modal === m) return; modal = m; show('trophy', m === 'trophy'); show('settings', m === 'settings'); if (m === 'trophy') buildTrophies(); if (m === 'settings') syncSettings(); setFoc(null); }
  function openModal(m) { if (G.mode === 'playing') pause(); if (G.mode === 'won') return; setModal(m); }
  function buildTrophies() {
    $('achs').innerHTML = META.list().map(function (a) { return '<div class="ach' + (a.unlocked ? ' on' : '') + '" data-id="' + a.id + '"><span class="medal">' + svg(a.icon) + '</span><div>' + (a.goal > 1 ? '<em>' + a.have + '/' + a.goal + '</em>' : '') + a.name + '<u><i style="width:' + (a.unlocked ? 100 : a.have / a.goal * 100) + '%"></i></u></div></div>'; }).join('');
  }
  var toasts = [], toastT = 0;
  function toast(a) { toasts.push(a); if (toasts.length === 1) nextToast(); }
  function nextToast() {
    var a = toasts[0], e = $('toast'); if (!a) return; e.innerHTML = '<span class="medal">' + svg(a.icon) + '</span><span>' + a.name + '</span><span class="tro">' + svg('trophy') + '</span>'; e.classList.add('on'); A.play('trophy');
    clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('on'); toastT = setTimeout(function () { toasts.shift(); nextToast(); }, 480); }, 3000);
  }
  function applySettings() {
    var s = save.set; ['master', 'bgm', 'sfx'].forEach(function (k) { A.setVolume(k, s[k]); }); E.setQuality(s.gfx === 'high' ? 2 : s.gfx === 'low' ? 0 : null); layout();
  }
  function setSetting(k, v) {
    if (!(k in save.set)) return false; if (k === 'fast') v = !!v; else if (k === 'gfx') { if (['auto', 'high', 'low'].indexOf(v) < 0) return false; } else v = clamp(+v || 0, 0, 1);
    save.set[k] = v; if (k === 'gfx') applySettings(); else if (k !== 'fast') { A.setVolume(k, v); if (k === 'master' && v > 0 && save.muted) toggleAudio(); } persist(); syncSettings(); return true;
  }
  function isFull() { return !!(doc.fullscreenElement || doc.webkitFullscreenElement); }
  function toggleFull(on) {
    if (on === undefined) on = !isFull(); if (on === isFull()) return; var r, el = doc.documentElement;
    try { r = on ? (el.requestFullscreen || el.webkitRequestFullscreen).call(el) : (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc); if (r && r.catch) r.catch(function () {}); } catch (e) { /* not allowed here */ }
  }
  function syncSettings() {
    [['vMaster', 'master'], ['vBgm', 'bgm'], ['vSfx', 'sfx']].forEach(function (q) { var e = $(q[0]), v = Math.round(save.set[q[1]] * 100); e.value = v; e.style.setProperty('--v', v + '%'); e.nextElementSibling.textContent = v; });
    function seg(id, v) { Array.prototype.forEach.call($(id).children, function (b) { var on = b.dataset.v === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
    seg('sSpeed', save.set.fast ? 1 : 0); seg('sGfx', E.quality > 0 ? 'high' : 'low'); seg('sFull', isFull() ? 1 : 0);
    show('rowFull', !Playables.detected && !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled));
  }

  /* focus ring for keyboard and controller in every menu */
  function setFoc(e) { if (foc) foc.classList.remove('foc'); foc = e; if (e) { e.classList.add('foc'); if (e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); } }
  function layer() { return modal ? $(modal) : G.mode === 'paused' ? $('pause') : G.mode === 'won' ? (cardShown ? $('win') : null) : G.mode === 'map' ? $('map') : G.mode === 'title' ? $('title') : null; }
  function targets() { var l = layer(); return l ? Array.prototype.filter.call(l.querySelectorAll('button,input'), function (e) { return e.offsetWidth > 0; }) : []; }
  function firstFoc() { return modal === 'trophy' ? $('trClose') : modal === 'settings' ? $('vMaster') : G.mode === 'title' ? $('play') : G.mode === 'paused' ? $('pResume') : G.mode === 'won' ? ($('wNext').classList.contains('hide') ? $('wMap') : $('wNext')) : G.mode === 'map' ? doc.querySelector('.lv.cur') || doc.querySelector('.lv') : null; }
  function nav(d) {
    var list = targets(); if (!list.length) return; if (!foc || list.indexOf(foc) < 0) { setFoc(firstFoc()); return; }
    if (foc.type === 'range' && (d === 'L' || d === 'R')) { foc.value = +foc.value + (d === 'R' ? 10 : -10); foc.dispatchEvent(new Event('input')); foc.dispatchEvent(new Event('change')); return; }
    var a = foc.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, v = S.DELTA[d], best = null;
    list.forEach(function (e) { if (e === foc) return; var r = e.getBoundingClientRect(), dx = r.left + r.width / 2 - ax, dy = r.top + r.height / 2 - ay, along = dx * v[0] + dy * v[1], off = Math.abs(dx * v[1]) + Math.abs(dy * v[0]); if (along < 6) return; var c = along + off * 2.4; if (!best || c < best.c) best = { e: e, c: c }; });
    if (best) { setFoc(best.e); A.play('zoom', { up: true }); }
  }
  function press() { var e = foc && targets().indexOf(foc) >= 0 ? foc : firstFoc(); if (e && e.tagName === 'BUTTON') e.click(); }
  function back() { if (modal) setModal(null); else if (G.mode === 'paused') resume(); else if (G.mode === 'map') showTitle(); else if (G.mode === 'won' && cardShown) showMap(); }
  function onPad(a) {
    A.unlock(); doc.body.classList.add('pad'); var play = G.mode === 'playing' && !modal, dir = S.DIRS.indexOf(a) >= 0;
    if (!play) { if (dir) nav(a); else if (a === 'a') press(); else if (a === 'b') { A.play('click'); back(); } else if (a === 'start') { if (G.mode === 'paused' && !modal) resume(); else if (!modal) press(); } return; }
    if (dir) enqueue(function () { steer(screenDir(a)); });
    else if (a === 'lb' || a === 'rb') enqueue(function () { cycle(a === 'rb' ? 1 : -1); });
    else if (a === 'a') { if (!G.sel) cycle(1); else emote(G.sel); }
    else if (a === 'b') undo(); else if (a === 'y') doHint(); else if (a === 'x') reset(); else if (a === 'lt') turn(-1); else if (a === 'rt') turn(1); else if (a === 'start') pause(); else if (a === 'select') showMap();
  }
  function showMap() { killTweens(); clearHint(); setModal(null); G.mode = 'map'; cardShown = false; buildMap(); ui(); var e = doc.querySelector('.lv.cur'); if (e && e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); awards(); }
  function pause() { if (G.mode !== 'playing') return; flush(); queue = []; G.mode = 'paused'; ui(); }
  function resume() { if (G.mode !== 'paused') return; setModal(null); G.mode = 'playing'; ui(); }
  function nextLevel() { if (hasNext() && META.open(G.level + 1)) loadLevel(G.level + 1); else showMap(); }

  function drawLogo(w) {
    var c = $('logo'), g = c.getContext('2d'), W = 900, H = 520, k = w * Math.min(2, root.devicePixelRatio || 1) / W, font = '900 ', fam = 'ui-rounded,"SF Pro Rounded","Hiragino Maru Gothic ProN","Arial Rounded MT Bold","Varela Round",Nunito,Quicksand,system-ui,sans-serif';
    c.width = Math.round(W * k); c.height = Math.round(H * k); c.style.width = w + 'px'; c.style.height = w * H / W + 'px'; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.lineJoin = 'round';
    // The five peek over the wordmark.
    [['ink', 168, 116, 70], ['mochi', 312, 102, 70], ['dot', 590, 100, 72], ['bao', 734, 114, 76], ['pop', 450, 96, 88]].forEach(function (f) { g.save(); g.shadowColor = 'rgba(90,45,15,.35)'; g.shadowBlur = 10 * k; g.shadowOffsetY = 5 * k; B.drawFace(g, f[0], f[1], f[2], f[3]); g.restore(); });
    function arc(txt, size, y, bend, sp, layers) {
      g.font = font + size + 'px ' + fam; var ws = txt.split('').map(function (q) { return g.measureText(q).width + sp; }), tot = ws.reduce(function (a, b) { return a + b; }, 0);
      layers.forEach(function (L) { var x = W / 2 - tot / 2; txt.split('').forEach(function (q, i) { var m = x + ws[i] / 2, u = (m - W / 2) / (W / 2); g.save(); g.translate(m, y + u * u * bend + (L.dy || 0)); g.rotate(u * bend / (W / 2) * 1.6); if (L.w) { g.lineWidth = L.w; g.strokeStyle = L.c; g.strokeText(q, 0, 0); } else { if (L.g) { var gr = g.createLinearGradient(0, -size * 0.74, 0, 0); L.g.forEach(function (s, j) { gr.addColorStop(j / (L.g.length - 1), s); }); g.fillStyle = gr; } else g.fillStyle = L.c; g.fillText(q, 0, 0); } g.restore(); x += ws[i]; }); });
    }
    g.font = font + '148px ' + fam; var fit = Math.min(148, 148 * 770 / g.measureText('FIVE BEARS').width);
    arc('FIVE BEARS', fit, 292, 26, 4, [{ w: 46, c: '#6b3a1c', dy: 9 }, { w: 40, c: '#8a4d25' }, { w: 24, c: '#fff6e0' }, { g: ['#ffd95a', '#ffab1f', '#f07a18'] }]);
    // Dot's bow tie doubles as the subtitle ribbon.
    g.save(); g.translate(W / 2, 410);
    [-1, 1].forEach(function (q) { g.beginPath(); g.moveTo(q * 262, -44); g.quadraticCurveTo(q * 345, -78, q * 398, -58); g.quadraticCurveTo(q * 376, 4, q * 398, 66); g.quadraticCurveTo(q * 345, 82, q * 262, 48); g.closePath(); g.lineWidth = 14; g.strokeStyle = '#7c1218'; g.stroke(); g.fillStyle = '#c4222b'; g.fill(); });
    T.rrect(g, -300, -58, 600, 116, 40); g.lineWidth = 16; g.strokeStyle = '#7c1218'; g.stroke(); var rg = g.createLinearGradient(0, -58, 0, 58); rg.addColorStop(0, '#f2525a'); rg.addColorStop(1, '#cf2630'); g.fillStyle = rg; g.fill();
    g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.20)'; for (var i = -8; i < 9; i++) for (var j = -1; j < 2; j++) { g.beginPath(); g.arc(i * 42 + (j & 1) * 21, j * 40, 9, 0, 7); g.fill(); } g.restore();
    g.fillStyle = '#fff'; [-1, 1].forEach(function (q) { [[318, -30], [350, 10], [318, 34], [372, -34], [372, 44]].forEach(function (d) { g.beginPath(); g.arc(q * d[0], d[1], 8, 0, 7); g.fill(); }); });
    g.restore();
    arc('TACTI-PAWS', 82, 440, 0, 3, [{ w: 18, c: '#7c1218', dy: 3 }, { c: '#fffaf0' }]);
  }

  /* ================= layout ================= */
  var VW = 0, VH = 0;
  function layout() {
    VW = root.innerWidth || 360; VH = root.innerHeight || 640; var land = VW / VH > 0.92, b = doc.body.classList; b.toggle('land', land); b.toggle('wide', land); b.toggle('big', Math.min(VW, VH) >= 660);
    E.resize(VW, VH);
    if (!board) return;
    if (closeup) { layoutCloseup(land); return; }
    if (!G.p) { // title
      E.baseAz = undefined;
      var lw = land ? Math.min(VW * 0.42, VH * 0.86, 560) : Math.min(VW * 0.92, VH * 0.56, 520); drawLogo(lw); doc.body.style.setProperty('--lw', lw + 'px');
      var P = land ? { ink: [1.18, 1.50], mochi: [1.98, 1.85], pop: [2.85, 1.05], dot: [3.72, 1.85], bao: [4.54, 1.35] } : { pop: [2.12, 0.62], bao: [3.40, 0.75], ink: [1.36, 1.62], mochi: [2.72, 1.92], dot: [4.02, 1.78] };
      for (var id in P) { views[id].x = P[id][0] + 5; views[id].z = P[id][1]; }
      if (land) { E.frame(titlePts(P), titleBox(lw), 0.16, 0.22, true); return; }
      var pts = [[0.98, 0, 1.8], [4.36, 0, 1.8], [2.35, 1.42, 0.6], [2.7, -0.1, 2.2]];
      pts.forEach(function (q) { q[0] += 5; }); var lh = lw * 520 / 900, top = Math.max(VH * 0.035, 62) + lh; E.frame(pts, { x: VW * 0.05, y: top + VH * 0.03, w: VW * 0.90, h: Math.max(90, VH - top - VH * 0.065 - 112 - VH * 0.07) }, 0.16, 0.22, true); return;
    }
    var hudHidden = $('hud').classList.contains('hide'); if (hudHidden) $('hud').classList.remove('hide');
    E.baseAz = PI / 4; var az = PI / 4 + cam.yaw * PI / 2, el = land ? 0.68 : 0.90, focus = G.sel && cam.zoom > 1 ? S.bearPos(G.p, G.state, G.sel) : null;
    var R = function (id) { return $(id).getBoundingClientRect(); }, box;
    if (land) { var L = Math.max(R('tl').right, R('score').right), Q = Math.min(R('tr').left, R('act').left); box = { x: L + 10, y: 10, w: Q - L - 20, h: VH - 22 }; }
    else { var t = R('score').bottom, bt = R('dock').top; box = { x: 4, y: t + 12, w: VW - 8, h: bt - t - 26 }; }
    if (hudHidden) $('hud').classList.add('hide');
    // Offsets rather than a client rect: the card is still popping in.
    if (G.mode === 'won' && cardShown) { var cr = $('win').firstChild; if (cr.offsetWidth) { if (land) box = { x: 14, y: 14, w: cr.offsetLeft - 30, h: VH - 28 }; else { box.y = 12; box.x = 10; box.w = VW - 20; box.h = Math.max(110, cr.offsetTop - 72); } } }
    E.frame(board.boundsAt(az), box, az, el, false, { zoom: G.mode === 'won' ? 1 : cam.zoom, focus: focus, center: [board.center[0], board.center[2]] });
  }
  // Everything the five may cover on the wide title: ears, arms, wand and carrot included.
  function titlePts(P) {
    var pts = [], up = egg && egg.acc ? 1.14 : 1.05;
    for (var id in P) { var v = views[id], w = id === 'pop' ? 0.58 : 0.46, h = tall(id) * up; pts.push([v.x - w, 0, v.z + 0.2], [v.x + w, 0, v.z + 0.2], [v.x - w, h, v.z], [v.x + w, h, v.z]); }
    return pts;
  }
  // Free space right of the logo: beside the corner buttons or below them, whichever shows the bears larger.
  function titleBox(lw) {
    var el = $('title'), off = el.classList.contains('hide'); el.classList.remove('hide'); show('titleNg', ngShown());
    var c = $('titleMute').getBoundingClientRect(), all = $('titleBtns').getBoundingClientRect(); if (off) el.classList.add('hide');
    var x = VW * 0.03 + lw + Math.max(6, VW * 0.008), bot = VH * 0.86, size = function (b) { return Math.min(b.w / 3, b.h); };
    var side = { x: x, y: VH * 0.17, w: c.left - 14 - x, h: bot - VH * 0.17 }, y = Math.max(VH * 0.17, all.bottom + 14), under = { x: x, y: y, w: c.right - Math.max(6, VW * 0.012) - x, h: bot - y };
    return size(under) > size(side) ? under : side;
  }
  // QA close-up: the five on the title stage, faces filling the frame.
  function layoutCloseup(land) {
    var ids = closeup.ids, P = land ? { ink: [5.55, 1.30], mochi: [6.45, 1.55], pop: [7.45, 0.95], dot: [8.40, 1.55], bao: [9.40, 1.15] } : { pop: [6.95, 0.35], bao: [8.05, 0.40], ink: [6.45, 1.55], mochi: [7.45, 1.75], dot: [8.45, 1.55] }, pts = [];
    E.baseAz = undefined; B.IDS.forEach(function (id) { var v = views[id], on = ids.indexOf(id) >= 0; v.x = P[id][0]; v.z = on ? P[id][1] : -40; v.mood = closeup.mood; if (on) { var h = B.INFO[id].h, w = ids.length > 1 ? 0.42 : 0.5; pts.push([v.x - w, 0.02, v.z], [v.x + w, 0.02, v.z], [v.x, h * 1.05, v.z]); } });
    E.frame(pts, { x: VW * 0.02, y: VH * 0.05, w: VW * 0.96, h: VH * 0.9 }, 0.0, 0.16, true);
  }
  function showCloseup(o) {
    o = o || {}; if (typeof o === 'string') o = { mood: o }; showTitle(); if (o.egg) egg = ENC.egg(o.egg); closeup = { mood: o.mood || null, ids: o.bears || (o.bear ? [o.bear] : B.IDS.slice()) }; doc.body.classList.add('bare'); layout(); return closeup.ids;
  }

  /* ================= render ================= */
  function lerpAngle(a, b, k) { var d = (b - a + PI) % (2 * PI); if (d < 0) d += 2 * PI; return a + (d - PI) * k; }
  function drawBear(v, dt, t) {
    var inf = B.INFO[v.id], C = E.camera(), camYaw = closeup ? (7.45 - v.x) * 0.10 : G.p ? C.az + [0.12, -0.14, 0.16, -0.12, 0.05][B.IDS.indexOf(v.id)] : 0.16 + (7.7 - v.x) * 0.06;
    v.hold -= dt; if (v.hold <= 0 && !v.act) v.face = null;
    v.yaw = lerpAngle(v.yaw, v.face === null ? camYaw : v.face, 1 - Math.exp(-dt * (v.face === null ? 6 : 22)));
    var lk = closeup ? 0.04 : G.p ? C.el * (v.face === null ? 0.54 : 0.30) : 0.08; v.look += (lk - v.look) * (1 - Math.exp(-dt * 9));
    v.big = egg && egg.head; v.sit += (v.sitT - v.sit) * (1 - Math.exp(-dt * 11)); v.happy += (v.happyT - v.happy) * (1 - Math.exp(-dt * 9)); if (v.happy < 0.01) v.happy = 0;
    v.bump += dt; if (v.emo) { v.emoT += dt / EMO[v.emo]; if (v.emoT >= 1 || v.act || v.happyT) v.emo = null; }
    var bone = bones[v.id] || (bones[v.id] = new Float32Array(NB * 16)), y = B.pose(v, t, bone), sel = G.sel === v.id && G.mode === 'playing', c = T.hex(inf.ring), hk = hint && hint.move && hint.move.bear === v.id ? 0.5 + 0.5 * Math.sin(t * 7) : 0;
    E.draw(bearMesh[v.id], bone, { shells: true, caster: bearMesh[v.id].caster, furLen: v.id === 'pop' ? 0.028 : 0.022, glow: sel ? [c[0] * 0.8, c[1] * 0.8, c[2] * 0.8, 0.30 + hk * 0.6] : null });
    if (egg && egg.acc) E.draw(ENC.accessory(E, v.id, egg.acc), bone, { noShadow: true });
    if (v.emo) drawEmote(v, bone);
    var sh = clamp(1 - (y - v.y) * 0.7, 0.25, 1), sc = E.theme.shadow, sq = T.hex(sc), w = v.id === 'pop' ? 1.06 : v.id === 'bao' ? 0.88 : 0.72; E.spr(SPR.BLOB, v.x, v.y + 0.014, v.z, w * (1.2 - 0.2 * sh), w * (1.2 - 0.2 * sh), 0, sq[0], sq[1], sq[2], 0.58 * sh, 0, true);
    // The stored diorama of light mode cannot receive live shadows, so lay a soft cast one.
    if (!E.quality) E.spr(SPR.BLOB, v.x + 0.13 * inf.h, v.y + 0.013, v.z - 0.36 * inf.h, w * 0.8, w * 0.75 + 0.75 * inf.h, -0.34, sq[0], sq[1], sq[2], 0.40 * sh, 0, true);
    if (sel) { var pu = 1 + 0.035 * Math.sin(t * 4) + hk * 0.12, rs = (v.id === 'pop' ? 1.32 : 1.12) * pu; E.spr(SPR.GLOW, v.x, v.y + 0.016, v.z, rs * 1.35, rs * 1.35, 0, c[0], c[1], c[2], 0.55, 0.7, true); E.spr(SPR.RING, v.x, v.y + 0.02, v.z, rs, rs, 0, c[0], c[1], c[2], 1, 0.15, true); E.spr(SPR.RING, v.x, v.y + 0.022, v.z, rs * 0.97, rs * 0.97, 0, 1, 1, 1, 0.35, 0.8, true); }
  }
  function drawBoardFx(t) {
    var i, c, mode = G.mode;
    board.goals.forEach(function (g, i) {
      var c = T.hex(g.col), v = views[g.id], home = v && v.home && !v.act, p = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.3), lit = G.sel === g.id ? 0.25 : 0;
      E.spr(SPR.GLOW, g.x, 0.012, g.y, 1.7 + p * 0.2, 1.7 + p * 0.2, 0, c[0], c[1], c[2], (home ? 0.75 : 0.30 + lit) + p * 0.16, 0.85, true);
      E.spr(SPR.FACE + B.IDS.indexOf(g.id), g.x, 0.070, g.y, 0.60, 0.60, E.camera().az, 1, 1, 1, 1, 0, true);
      if (home) { var yy = v.y + tall(g.id) * (g.id === 'pop' ? 1.10 : 1.16) + 0.14 + Math.sin(t * 2.6) * 0.03; if (mode === 'playing') E.spr(SPR.CHECK, g.x, yy, g.y, 0.32, 0.32, 0, 1, 1, 1, 1, 0, false); for (var k = 0; k < 3; k++) { var q = (t * 0.45 + k / 3) % 1, a = k * 2.1 + t * 0.6; E.spr(SPR.SPARK, g.x + Math.cos(a) * 0.46, 0.1 + q * 0.9, g.y + Math.sin(a) * 0.46, 0.16, 0.16, t, c[0] * 0.5 + 0.5, c[1] * 0.5 + 0.5, c[2] * 0.5 + 0.5, Math.sin(q * PI) * 0.95, 0.8, false); } }
      else {
        if (mode === 'playing' && !E.introActive()) { var on = null; for (var o in views) if (Math.abs(views[o].x - g.x) + Math.abs(views[o].z - g.y) < 0.6) on = o; var ps = (on ? 0.40 : 0.46) + (G.sel === g.id ? 0.08 : 0); E.spr(SPR.PIN + B.IDS.indexOf(g.id), g.x, (on ? tall(on) + 0.42 : 0.62) + Math.sin(t * 2.2 + i) * 0.045, g.y, ps, ps, 0, 1, 1, 1, 1, 0, false); }
        for (k = 0; k < 2; k++) { q = (t * 0.28 + k / 2 + i * 0.21) % 1; a = k * PI + i; E.spr(SPR.GLOW, g.x + Math.cos(a) * 0.3, 0.08 + q * 0.5, g.y + Math.sin(a) * 0.3, 0.12, 0.12, 0, c[0], c[1], c[2], Math.sin(q * PI) * 0.8, 1, false); }
      }
    });
    // Slow rings wander over the pond.
    var pond = board.pond; for (i = 0; i < Math.min(5, pond.length); i++) { var pt = t / 2.8 + i * 0.37, pn = Math.floor(pt), pf = pt - pn, cell = pond[(pn * 7 + i * 5 + ((pn * i) % 3)) % pond.length], rs = 0.12 + pf * 0.62; E.spr(SPR.RING, cell[0] + Math.sin(pn * 2.3 + i) * 0.14, -0.080, cell[1] + Math.cos(pn * 1.7 + i) * 0.14, rs, rs, 0, 0.88, 0.98, 1, (1 - pf) * Math.min(1, pf * 6) * 0.55, 0.3, true); }
    if (mode !== 'playing') return;
    if (G.sel && !busy()) {
      c = T.hex(B.INFO[G.sel].ring); var a = S.bearPos(G.p, G.state, G.sel), pul = 0.5 + 0.5 * Math.sin(t * 4.2);
      legal.forEach(function (m) {
        if (m.bear !== G.sel) return; var q = S.DELTA[m.dir], n = m.type === 'leap' ? 2 : 1, x = a[0] + q[0] * n, z = a[1] + q[1] * n, wet = S.tileAt(G.p, x, z).kind === 'water', y = m.type === 'bubble' ? -0.03 : wet ? 0.17 : tileH(x, z) + 0.02, cr = S.crateAt(G.p, G.state, x, z) >= 0; if (cr) y = crateH(x, z) + 0.755;
        var s = cr ? 0.74 : 0.94; E.spr(SPR.TILE, x, y, z, s, s, 0, c[0] * 0.55 + 0.45, c[1] * 0.55 + 0.45, c[2] * 0.55 + 0.45, 0.50 + 0.22 * pul, 0.30, true);
        if (m.type === 'bubble') E.spr(SPR.BUBBLE, x, 0.16 + pul * 0.05, z, 0.42, 0.42, 0, 1, 1, 1, 0.85, 0.2, false);
        else if (cr) E.spr(SPR.CHEV, x, y + 0.01, z, 0.40, 0.40, { U: 0, R: -PI / 2, D: PI, L: PI / 2 }[m.dir], 1, 1, 1, 0.95, 0, true);
        else if (m.type === 'leap') E.spr(SPR.CHEV, x, y + 0.01, z, 0.36, 0.36, { U: 0, R: -PI / 2, D: PI, L: PI / 2 }[m.dir], 1, 1, 1, 0.9, 0, true);
        else E.spr(SPR.DOT, x, y + 0.01, z, 0.17 + 0.03 * pul, 0.17 + 0.03 * pul, 0, 1, 1, 1, 0.9, 0, true);
      });
    }
    if (hint && hint.move && !busy()) {
      var e = hint.end, f = hint.from, dx = e[0] - f[0], dz = e[1] - f[1], L = Math.abs(dx) + Math.abs(dz), rot = { U: 0, R: -PI / 2, D: PI, L: PI / 2 }[hint.move.dir], fade = clamp(hint.t * 2, 0, 1), N = Math.max(3, L * 3);
      for (i = 0; i < N; i++) { var u = ((i + t * 1.7) % N) / N, o = Math.sin(u * PI) * fade; E.spr(SPR.CHEV, f[0] + dx * (0.12 + u * 0.88), 0.105 + (hint.push ? 0.02 : 0), f[1] + dz * (0.12 + u * 0.88), 0.34, 0.34, rot, 1, 0.86, 0.25, o, 0.1, true); }
      E.spr(SPR.GLOW, e[0], 0.10, e[1], 1.9, 1.9, 0, 1, 0.78, 0.2, (0.6 + 0.3 * Math.sin(t * 7)) * fade, 0.9, true); E.spr(SPR.RING, e[0], 0.11, e[1], 0.95 + 0.12 * Math.sin(t * 7), 0.95 + 0.12 * Math.sin(t * 7), 0, 1, 0.84, 0.25, fade, 0.1, true);
      tmpM.set(T.M.chain(T.M.T(e[0], (hint.push ? 0.92 : 0.36) + Math.abs(Math.sin(t * 4.4)) * 0.24, e[1]), T.M.RY(E.camera().az + Math.sin(t * 2.2) * 0.25), T.M.RX(-0.5), T.M.S(1.25 * (0.3 + 0.7 * fade))), 0); E.draw(props.arrow, new Float32Array(tmpM), { glow: null });
    }
  }
  function drawProps(dt, t) {
    var M = T.M;
    function put(mesh, m, o) { var b = new Float32Array(tmpM); b.set(m, 0); E.draw(mesh, b, o); }
    crates.forEach(function (c) { var q = c.dir ? S.DELTA[c.dir] : [0, 0], k = c.tilt || 0, sq = c.sq || 0, bs = 0, bob = c.y > 0.08 ? Math.sin(t * 2.2) * 0.012 : 0; if (c.bump < 1) { c.bump += dt; bs = Math.exp(-c.bump * 10) * Math.sin(c.bump * 26) * 0.11; } put(props.crate, M.chain(M.T(c.x, c.y + bob, c.z), M.RX(q[1] * k), M.RZ(-q[0] * k), M.S(1 - Math.abs(q[0]) * sq + bs * 0.5, 1 + sq * 0.6 - bs, 1 - Math.abs(q[1]) * sq + bs * 0.5))); var s = T.hex(E.theme.shadow); E.spr(SPR.BLOB, c.x, c.y + 0.012, c.z, 1.12, 1.12, 0, s[0], s[1], s[2], 0.5, 0, true); if (!E.quality) E.spr(SPR.BLOB, c.x + 0.1, c.y + 0.011, c.z - 0.28, 0.95, 1.3, -0.34, s[0], s[1], s[2], 0.45, 0, true); });
    board.switches.forEach(function (s) { var on = G.state && G.state.bears.indexOf(S.cellAt(G.p, s.x, s.y)) >= 0; s.press += ((on ? 1 : 0) - s.press) * (1 - Math.exp(-dt * 14)); var c = T.hex(T.GATE_COL[s.id]); put(props.plate[s.id], M.chain(M.T(s.x, -s.press * 0.055, s.y), M.RY(E.camera().az - PI / 4)), { glow: [c[0], c[1], c[2], 0.5 + s.press * 1.6 + 0.3 * Math.sin(t * 3)] });
      var wv = (t * 0.7 + s.x * 0.3) % 1; E.spr(SPR.RING, s.x, 0.055, s.y, 0.72 + wv * 0.55, 0.72 + wv * 0.55, 0, c[0], c[1], c[2], (1 - wv) * (0.35 + 0.5 * s.press), 0.6, true);
      if (s.press > 0.3) for (var j = 0; j < 4; j++) { var ry = (t * 0.55 + j / 4) % 1, ra = j * 1.7 + t; E.spr(SPR.SPARK, s.x + Math.cos(ra) * 0.40, 0.08 + ry * 0.75, s.y + Math.sin(ra) * 0.40, 0.15, 0.15, t, c[0] * 0.6 + 0.4, c[1] * 0.6 + 0.4, c[2] * 0.6 + 0.4, Math.sin(ry * PI) * s.press, 0.8, false); } E.spr(SPR.GLOW, s.x, 0.012, s.y, 1.6, 1.6, 0, c[0], c[1], c[2], 0.22 + s.press * 0.55 + 0.06 * Math.sin(t * 3), 0.9, true); });
    board.gates.forEach(function (g) { g.open += (g.target - g.open) * (1 - Math.exp(-dt * 9)); if (Math.abs(g.target - g.open) < 0.004) g.open = g.target; put(props.door[g.id], M.chain(M.T(g.x, -0.735 * g.open, g.y), M.RY(g.alongZ ? PI / 2 : 0))); var c = T.hex(T.GATE_COL[g.id]); E.spr(SPR.GLOW, g.x, 0.02, g.y, 1.2, 1.2, 0, c[0], c[1], c[2], g.open * 0.5, 0.85, true); if (g.open > 0.5) E.spr(SPR.RING, g.x, 0.018, g.y, 0.86, 0.86, 0, c[0], c[1], c[2], (g.open - 0.5) * 1.5, 0.3, true); });
    if (bub.op > 0.01) {
      bub.wob *= Math.exp(-dt * 3.2); var w = Math.sin(t * 13) * bub.wob * 0.08, ld = G.state && G.state.bubble >= 0 && bub.s >= 1 && (S.bearAt.apply(S, [G.p, G.state].concat(cellXY(G.state.bubble))) || G.state.crates.indexOf(G.state.bubble) >= 0) ? 1 : 0; bub.load = (bub.load || 0) + (ld - (bub.load || 0)) * (1 - Math.exp(-dt * 10));
      var sq = 1 - bub.load * 0.34, r = 0.43 * bub.s; E.bubble(props.bubble, M.chain(M.T(bub.x, -0.10 + r * 0.62 * sq + (bub.lift || 0) + Math.sin(t * 2.2) * 0.012, bub.z), M.S(r * (1 + bub.load * 0.10 + w), r * 0.80 * sq * (1 - w), r * (1 + bub.load * 0.10 + w))), bub.op);
      if (!bub.lift) E.spr(SPR.RING, bub.x, -0.075, bub.z, 0.98 + 0.05 * Math.sin(t * 2.2), 0.98 + 0.05 * Math.sin(t * 2.2), 0, 0.85, 0.97, 1, 0.55, 0.4, true);
    }
  }
  function drawHand(t) {
    var on = tutorial && G.mode === 'playing' && !E.introActive() && !busy(); show('hand', on); if (!on) return;
    var p, k = (t * 0.9) % 1, press = k > 0.55 && k < 0.8 ? 1 : 0, id = G.lv.bears[0].id;
    if (!G.sel) p = bearBody(id); else { var q = S.bearPos(G.p, G.state, id), d = S.DELTA[G.lv.solution[0].dir]; p = E.project(q[0] + d[0], 0.04, q[1] + d[1]); }
    var off = (1 - smooth(0.3, 0.6, k) + smooth(0.8, 1, k)) * 20; $('hand').style.transform = 'translate(' + (p.x - 27 + off).toFixed(1) + 'px,' + (p.y - 6 + off).toFixed(1) + 'px) rotate(-14deg) scale(' + (press ? 0.88 : 1) + ')';
  }

  // Edge scenery sinks away on the sides nearest the camera and rises on the far ones.
  function drawSides(dt) {
    if (!board.sides.length) { E.lights = board.lights; return; }
    var az = E.camera().goalAz, L = board.lights.slice();
    board.sides.forEach(function (s) {
      var to = board.stands(s, az) ? 1 : 0; if (s.rise !== to) { s.rise += (to - s.rise) * (1 - Math.exp(-dt * 9)); if (Math.abs(to - s.rise) < 0.01) s.rise = to; E.stillDirty = true; }
      if (s.rise > 0.4) L = L.concat(s.lights); if (s.rise < 0.02) return;
      if (!s.bone) s.bone = new Float32Array(tmpM); s.bone.set(T.M.chain(T.M.T(0, -0.24 - (1 - s.rise) * 0.25, 0), T.M.S(1, s.rise, 1), T.M.T(0, 0.24, 0)), 0);
      E.draw(s.solid, s.bone, { still: true }); E.draw(s.foliage, s.bone, { still: true, shells: true, furLen: 0.05 });
    });
    E.lights = L.slice(0, 4);
  }

  var padOn = false, last = 0, started = false, hostPaused = false, raf = 0;
  function frame(now) {
    raf = 0; if (hostPaused) return; raf = requestAnimationFrame(frame);
    var raw = last ? now - last : 16; last = now; var dt = Math.min(0.16, raw / 1000), sim = G.mode === 'paused' ? 0 : dt;
    if (root.innerWidth !== VW || root.innerHeight !== VH) layout();
    padOn = PAD.poll(onPad); E.calm = calm();
    runTweens(sim * (queue.length ? 1.7 : 1) * (save.set.fast ? 1.8 : 1));
    if (!busy() && queue.length) queue.shift()();
    if (hint) { hint.t -= sim; if (hint.t <= 0) clearHint(); }
    if (G.mode === 'playing' && !busy()) { idle += sim; if (idle > 25 && !hint) { $('bHint').classList.add('pulse'); } }
    tease(sim);
    E.begin(); E.preCamera(dt); var t = E.time;
    if (board) {
      E.draw(board.solid, null, { still: true }); E.draw(board.foliage, null, { still: true, shells: true, furLen: 0.05 }); drawSides(dt);
      if (G.p) { drawProps(sim, t); drawBoardFx(t); } drawPuffs(sim);
      for (var id in views) drawBear(views[id], sim, t);
      if (!G.p && views.dot.z > -9) { for (var i = 0; i < 6; i++) { var q = (t * 0.13 + i / 6) % 1, d = views.dot; E.spr(SPR.BUBBLE, d.x - 0.40 + Math.sin(t + i * 2) * 0.12 + q * 0.5, 0.58 + q * 2.0, d.z + 0.30, 0.10 + q * 0.16, 0.10 + q * 0.16, 0, 0.9, 1, 1, Math.min(1, q * 9) * (1 - q), 0.1, false); } }
      var s = T.hex(E.theme.shadow); E.spr(SPR.BLOB, board.center[0], -1.045, board.center[2], board.w + 4.4, board.h + 4.4, 0, s[0], s[1], s[2], 0.62, 0, true);
      E.particles(sim); if (!closeup) E.ambient(board); drawHand(t);
    }
    E.end(dt, raw);
    if (!started) { started = true; $('load').classList.add('gone'); setTimeout(function () { $('load').classList.add('hide'); }, 450); Playables.firstFrameReady(); boot(); }
  }
  function boot() {
    Playables.load().then(function (copies) {
      copies.forEach(META.merge); booted = true; ngButtons(); if (G.mode === 'title') layout(); if (G.mode === 'title' && !closeup && egg !== eggFor(1)) showTitle(); else if (G.mode === 'playing' && !G.moves && egg !== eggFor(G.lv.chapter)) loadLevel(G.level); A.setUser(!save.muted); applySettings(); muteIcons(); META.check(); if (unsaved) persist(); if (G.mode === 'map') buildMap(); if (modal) { syncSettings(); buildTrophies(); } Playables.gameReady();
    });
  }

  /* ================= input ================= */
  function wire() {
    var cv = $('gl'), dn = null, touch = {}, pinch = null, spin = null;
    function two() { var k = Object.keys(touch); if (k.length !== 2) return null; var a = touch[k[0]], b = touch[k[1]]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, a: Math.atan2(b.y - a.y, b.x - a.x) }; }
    Array.prototype.forEach.call(doc.querySelectorAll('[data-i]'), function (e) { e.innerHTML = svg(e.dataset.i); });
    root.addEventListener('pointerdown', function () { A.unlock(); }, true); root.addEventListener('keydown', function () { A.unlock(); }, true); root.addEventListener('touchend', function () { A.unlock(); }, true);
    cv.addEventListener('pointerdown', function (e) {
      doc.body.classList.remove('pad'); setFoc(null);
      if (e.pointerType === 'touch') { touch[e.pointerId] = { x: e.clientX, y: e.clientY }; var tw = two(); if (tw) { pinch = { d: tw.d, a: tw.a, z: cam.zoom, spun: false }; dn = null; return; } }
      if (e.button === 2 || e.button === 1) { spin = { x: e.clientX, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* synthetic pointer */ } e.preventDefault(); return; }
      if (!e.isPrimary || e.button > 0) return; var h = G.mode === 'playing' || G.mode === 'title' ? bearHit(e.clientX, e.clientY) : null; teaseT = 0; dn = { x: e.clientX, y: e.clientY, bear: h && h.id, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* synthetic pointer */ } e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) {
      if (touch[e.pointerId]) { touch[e.pointerId] = { x: e.clientX, y: e.clientY }; var tw = pinch && two(); if (tw) { setZoom(pinch.z * tw.d / pinch.d, true); var da = tw.a - pinch.a; while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI; if (Math.abs(da) > 0.6) { turn(da > 0 ? -1 : 1); pinch.a = tw.a; } return; } }
      if (spin && e.pointerId === spin.id) { var sx = e.clientX - spin.x; if (Math.abs(sx) > 90) { turn(sx > 0 ? -1 : 1); spin.x = e.clientX; } return; }
      if (!dn && e.pointerType === 'mouse') cv.style.cursor = (G.mode === 'playing' || (G.mode === 'title' && !closeup)) && bearHit(e.clientX, e.clientY) ? 'pointer' : '';
      if (!dn || dn.used || e.pointerId !== dn.id || G.mode !== 'playing') return; var dx = e.clientX - dn.x, dy = e.clientY - dn.y; if (Math.hypot(dx, dy) < 26) return;
      dn.used = true; var bear = dn.bear, best = null, o = E.project(0, 0, 0); S.DIRS.forEach(function (d) { var q = S.DELTA[d], p = E.project(q[0], 0, q[1]), ux = p.x - o.x, uy = p.y - o.y, s = (dx * ux + dy * uy) / Math.hypot(ux, uy); if (!best || s > best.s) best = { d: d, s: s }; });
      enqueue(function () { if (bear && bear !== G.sel) select(bear, true); if (G.sel) steer(best.d); });
    });
    cv.addEventListener('pointerup', function (e) { delete touch[e.pointerId]; if (spin && spin.id === e.pointerId) spin = null; if (pinch) { if (!Object.keys(touch).length) pinch = null; dn = null; return; } if (!dn || e.pointerId !== dn.id) return; var d = dn; dn = null; if (G.mode === 'title') { if (d.bear && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 26) emote(d.bear); return; } if (d.used || G.mode !== 'playing') return; enqueue(function () { tapAt(d.x, d.y); }); });
    cv.addEventListener('pointercancel', function (e) { delete touch[e.pointerId]; dn = spin = null; if (!Object.keys(touch).length) pinch = null; });
    root.addEventListener('wheel', function (e) { if (G.mode !== 'playing' || modal) return; e.preventDefault(); var d = clamp(e.deltaY * (e.deltaMode === 1 ? 30 : 1), -120, 120); if (d) { E.glide(0.6); setZoom(cam.zoom * Math.exp(-d * 0.0016), true); } }, { passive: false });
    doc.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    function on(id, fn, quiet) { $(id).addEventListener('click', function () { if (!quiet) A.play('click'); fn(); this.blur(); }); }
    on('play', showMap); on('bMap', showMap); on('bPause', pause); on('bUndo', undo, true); on('bReset', reset, true); on('bHint', doHint, true); on('bMute', toggleAudio, true);
    on('pResume', resume); on('pRestart', function () { G.mode = 'playing'; reset(); }); on('pMap', showMap); on('pMute', toggleAudio, true); on('wReplay', function () { loadLevel(G.level); }); on('wNext', nextLevel); on('wMap', showMap); on('mapMute', toggleAudio, true); on('titleMute', toggleAudio, true); on('mapHome', showTitle); on('titleNg', tapNg, true);
    on('cRotL', function () { turn(-1); }, true); on('cRotR', function () { turn(1); }, true); on('cIn', function () { setZoom(cam.zoom * 1.25); }, true); on('cOut', function () { setZoom(cam.zoom / 1.25); }, true);
    ['tTrophy', 'mapTrophy', 'pTrophy'].forEach(function (id) { on(id, function () { openModal('trophy'); }); }); ['tSet', 'pSet'].forEach(function (id) { on(id, function () { openModal('settings'); }); }); on('trClose', function () { setModal(null); }); on('stClose', function () { setModal(null); });
    [['vMaster', 'master'], ['vBgm', 'bgm'], ['vSfx', 'sfx']].forEach(function (q) { $(q[0]).addEventListener('input', function () { save.set[q[1]] = this.value / 100; A.setVolume(q[1], this.value / 100); syncSettings(); }); $(q[0]).addEventListener('change', function () { setSetting(q[1], this.value / 100); A.play('hop'); }); });
    function seg(id, fn) { $(id).addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { A.play('click'); fn(b.dataset.v); } }); }
    seg('sSpeed', function (v) { setSetting('fast', v === '1'); }); seg('sGfx', function (v) { setSetting('gfx', v); }); seg('sFull', function (v) { toggleFull(v === '1'); });
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { doc.addEventListener(n, function () { syncSettings(); layout(); }); });
    ['trophy', 'settings'].forEach(function (id) { $(id).addEventListener('pointerdown', function (e) { if (e.target === this) setModal(null); }); });
    Array.prototype.forEach.call(doc.querySelectorAll('button[aria-label]'), function (e) { e.title = e.getAttribute('aria-label'); });
    $('rows').addEventListener('click', function (e) { var b = e.target.closest('.lv'); if (b) tapLevel(b); else if (e.target.closest('.ngt')) tapNg(); });
    root.addEventListener('keydown', function (e) {
      var k = e.key.toLowerCase(), D = { arrowup: 'U', w: 'U', arrowdown: 'D', s: 'D', arrowleft: 'L', a: 'L', arrowright: 'R', d: 'R' }[k]; if (e.metaKey || (e.ctrlKey && k !== 'z') || e.altKey) return;
      if (k === 'f11') { e.preventDefault(); if (!e.repeat) toggleFull(); return; }
      if (k === 'm') { if (!e.repeat) toggleAudio(); return; }
      doc.body.classList.remove('pad');
      if (k === 'escape' || k === 'p') { if (e.repeat) return; if (G.mode === 'playing') pause(); else if (k === 'escape' || G.mode === 'paused') back(); return; }
      if (G.mode !== 'playing' || modal) {
        if (D && !(foc && foc.type === 'range' && doc.activeElement === foc)) { e.preventDefault(); nav(D); }
        else if ((k === 'enter' || k === ' ') && !(doc.activeElement && doc.activeElement.tagName === 'BUTTON' && !foc)) { e.preventDefault(); if (!e.repeat) press(); }
        return;
      }
      if (k === 'enter' || k === ' ') { if (!(doc.activeElement && doc.activeElement.tagName === 'BUTTON')) { e.preventDefault(); if (G.sel) emote(G.sel); else cycle(1); } return; }
      if (D) { e.preventDefault(); enqueue(function () { steer(screenDir(D)); }); }
      else if (k === 'tab') { e.preventDefault(); if (!e.repeat) enqueue(function () { cycle(e.shiftKey ? -1 : 1); }); }
      else if (k >= '1' && k <= '5') { var id = B.IDS[k - 1]; if (views[id]) enqueue(function () { touchBear(id); }); }
      else if (k === 'z' || k === 'u') { e.preventDefault(); undo(); }
      else if (k === '+' || k === '=') setZoom(cam.zoom * 1.25); else if (k === '-' || k === '_') setZoom(cam.zoom / 1.25);
      else if (e.repeat) return; else if (k === 'r') reset(); else if (k === 'h') doHint(); else if (k === 'q') turn(-1); else if (k === 'e') turn(1);
    });
    root.addEventListener('resize', layout);
    function away(v) { hostPaused = v; A.setPaused(v); if (v) { if (raf) cancelAnimationFrame(raf); raf = 0; } else { last = 0; if (!raf) raf = requestAnimationFrame(frame); } }
    Playables.lifecycle(function () { pause(); away(true); }, function () { away(false); }); Playables.audio(function (v) { A.setHost(v); muteIcons(); });
    doc.addEventListener('visibilitychange', function () { if (started) { if (doc.hidden) A.setPaused(true); else { A.setPaused(hostPaused); last = 0; } } });
  }

  /* ================= QA hook ================= */
  function layoutInfo() {
    function pt(e) { if (!e) return null; var r = e.getBoundingClientRect(); if (!r.width) return null; var x = r.left + r.width / 2, y = r.top + r.height / 2, h = doc.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? { x: x, y: y, w: r.width, h: r.height } : null; }
    var o = { tiles: {}, bears: {}, chips: {}, buttons: { mapLevel: [] } }, b = o.buttons, x, y, m = G.mode;
    if (G.p && m !== 'title' && m !== 'map') { for (y = 0; y < G.p.h; y++) for (x = 0; x < G.p.w; x++) if (S.tileAt(G.p, x, y).kind !== 'void') { var q = E.project(x, 0, y); o.tiles[x + ',' + y] = { x: q.x, y: q.y }; } for (var id in views) { q = bearBody(id); o.bears[id] = { x: q.x, y: q.y }; } }
    b.play = pt($('play')); b.undo = pt($('bUndo')); b.reset = pt($('bReset')) || pt($('pRestart')); b.hint = pt($('bHint')); b.map = pt($('bMap')) || pt($('pMap')) || pt($('wMap')); b.pause = pt($('bPause')); b.resume = pt($('pResume')); b.mute = pt($('bMute')) || pt($('pMute')) || pt($('mapMute')) || pt($('titleMute')); b.next = pt($('wNext')); b.replay = pt($('wReplay')); b.home = pt($('mapHome'));
    b.rotateLeft = pt($('cRotL')); b.rotateRight = pt($('cRotR')); b.zoomIn = pt($('cIn')); b.zoomOut = pt($('cOut')); b.trophy = pt($('tTrophy')) || pt($('pTrophy')) || pt($('mapTrophy')); b.bonus = m === 'map' ? pt(doc.querySelector('.bon')) : null; b.ngPlus = pt($('titleNg')) || pt($('mapNg')); b.settings = pt($('tSet')) || pt($('pSet')); b.close = pt($('trClose')) || pt($('stClose'));
    if (m === 'map') Array.prototype.forEach.call(doc.querySelectorAll('.lv:not(.bon)'), function (e) { var p = pt(e); if (p) b.mapLevel.push({ level: +e.dataset.n, x: p.x, y: p.y, w: p.w, h: p.h, locked: !!e.dataset.lock }); });
    Array.prototype.forEach.call($('dock').children, function (e) { o.chips[e.dataset.id] = pt(e); }); return o;
  }
  root.__game = {
    levelCount: LEVELS.length, rotate: function (n) { return turn(n === undefined ? 1 : n | 0); }, zoom: function (z) { return z === undefined ? cam.zoom : setZoom(z); }, setSetting: setSetting, openSettings: function () { openModal('settings'); }, openTrophies: function () { openModal('trophy'); }, closeModal: function () { setModal(null); }, closeup: showCloseup, select: function (id) { select(id); },
    exportSave: function () { return META.dump(Date.now()); }, importSave: function (str) { var ok = META.merge(str); META.check(); persist(); ngButtons(); if (G.mode === 'map') buildMap(); return ok; }, fps: function () { return E.frames; },
    engine: function () { return E; },
    getState: function () {
      var g = {}, st = G.state; if (st && board) board.gates.forEach(function (q) { g[q.id] = gateOpen(q.id); });
      return {
        mode: G.mode, level: G.level, chapter: LEVELS[G.level - 1].chapter, moves: G.moves, par: LEVELS[G.level - 1].par, stars: S.stars(G.moves, LEVELS[G.level - 1].par), selectedBear: G.sel,
        bears: st ? G.lv.bears.map(function (b) { var q = S.bearPos(G.p, st, b.id); return { id: b.id, x: q[0], y: q[1], goal: b.goal.slice(), onGoal: onGoal(b.id) }; }) : [], crates: st ? st.crates.map(cellXY) : [], bubble: st && st.bubble >= 0 ? cellXY(st.bubble) : null, gates: g,
        undoDepth: G.undo.length, hintActive: !!hint, hintMove: hint && hint.move ? hint.move : null, audioEnabled: A.isOn(), ytgameDetected: Playables.detected, webgl2: !!(E && E.ok), frames: E ? E.frames : 0, solved: G.solved, quality: E ? E.quality : 0, savedStars: Object.assign({}, save.stars),
        levelCount: LEVELS.length, levelName: LEVELS[G.level - 1].name, modal: modal, cameraYaw: ((cam.yaw % 4) + 4) % 4 * 90, cameraTurns: cam.yaw, cameraAzimuth: E ? E.camera().az : 0, cameraZoom: cam.zoom, cameraMoving: E ? E.camera().moving : false,
        achievements: META.list(), settings: Object.assign({}, save.set, { muted: save.muted, fullscreen: isFull() }), chapters: [1, 2, 3, 4, 5].map(function (c) { var q = META.chapter(c); q.open = META.chapterOpen(c); return q; }), totals: META.total(),
        unlocked: LEVELS.filter(function (l) { return META.open(l.id); }).map(function (l) { return l.id; }), masterPar: LEVELS.filter(function (l) { return META.crown(l.id); }).map(function (l) { return l.id; }), gamepad: padOn, ngPlus: !!save.ng, ngUnlocked: META.ngUnlocked(), egg: egg ? egg.id : null, mirrored: !!(G.lv && G.lv.mirrored), bonusUnlocked: META.open(META.BONUS), bonusCleared: META.cleared(META.BONUS), mainLevelCount: META.MAIN, saveVersion: save.v, song: A.song(),
        eggs2: { emotes: Object.keys(save.emo), encores: Object.keys(save.enc).map(Number), parades: save.par, paradesNow: eggs2.parades, cheersNow: eggs2.cheers, played: eggs2.played, last: eggs2.last, show: eggs2.show, active: Object.keys(views).filter(function (id) { return views[id].emo; }) }
      };
    },
    emote: emote, bearPoints: function () { var o = {}; Object.keys(views).forEach(function (id) { var p = bearBody(id); o[id] = { x: p.x, y: p.y }; }); return o; },
    setNgPlus: setNgPlus, getStoredSolution: function () { return G.lv ? G.lv.solution.map(function (m) { return Object.assign({}, m); }) : null; },
    getLayout: layoutInfo, loadLevel: function (n) { loadLevel(n); }, start: function () { showMap(); }, showMap: showMap, showTitle: showTitle, undo: undo, reset: reset, hint: doHint, pause: pause, resume: resume, toggleAudio: toggleAudio,
    getSolution: function () { return G.state ? S.solve(G.p, G.state).path : null; },
    applyMove: function (m) { flush(); return doMove(m); }, isAnimating: function () { return busy() || queue.length > 0 || E.introActive() || (!!G.p && E.camera().moving); }, project: function (x, y) { var p = E.project(x, 0, y); return { x: p.x, y: p.y }; }
  };

  /* ================= boot ================= */
  E = T.create($('gl'));
  if (!E.ok) { $('load').innerHTML = '<div style="animation:none">' + svg('paw') + '</div>'; return; }
  wire(); props = T.buildProps(E); bearMesh = B.buildAll(E); muteIcons(); VW = root.innerWidth; VH = root.innerHeight; E.resize(VW, VH);
  var m = /[?&]level=(\d+)/.exec(root.location.search); if (m) loadLevel(+m[1]); else showTitle();
  raf = requestAnimationFrame(frame);
})(typeof globalThis !== 'undefined' ? globalThis : this);
