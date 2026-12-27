/* Five Bears Tacti-Paws - game flow, input, animation, UI and platform adapter. */
(function (root) {
  'use strict';
  var S = root.TactiSolver, LEVELS = root.TactiLevels, T = root.TactiEngine, B = root.TactiBears, A = root.TactiAudio, SPR = T.SPR;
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
    flag: '<path d="M6 21V3.500"/><path class="fill" d="M7 4c4-2 7 2 12.500 0v9C14 15 11 11 7 13z"/>'
  };
  var CH_ICON = [
    '<path fill="#b5653a" stroke="#7a3f1e" d="M2.500 11 12 3.500 21.500 11z"/><path fill="#fff6df" stroke="#7a3f1e" d="M5 11h14v9.500H5z"/><path stroke="#c1905a" stroke-width="1.500" d="M12 11v9.500M5 15.700h14M8.500 11v9.500M15.500 11v9.500"/>',
    '<ellipse cx="12" cy="14" rx="9.500" ry="6.500" fill="#48b3dc" stroke="#1d6f96"/><path stroke="#e2f7ff" stroke-width="1.800" d="M6 14c1.500-1.500 2.700-1.500 4 0s2.700 1.500 4 0 2.500-1.500 4 0"/><path fill="#ffb1c9" stroke="#c4607f" stroke-width="1.500" d="M12 9.500C8.500 8 9 4.500 12 2.500c3 2 3.500 5.500 0 7z"/>',
    '<path fill="#8cc35c" stroke="#4a7d2c" stroke-width="1.700" d="M5 2.500h4v19H5z"/><path stroke="#4a7d2c" stroke-width="1.700" d="M5 9h4M5 15.500h4"/><g stroke="#4aa3dc" stroke-width="2"><path d="M16.500 6v12M11.300 9l10.400 6M21.700 9l-10.400 6"/></g>',
    '<path stroke="#7a2a16" d="M12 1.500V5M12 19v3.500"/><ellipse cx="12" cy="12" rx="8" ry="6.800" fill="#ff7b3d" stroke="#8d2c14"/><path stroke="#ffd18a" stroke-width="1.500" d="M12 5.500v13M8 6.500c-1.700 3-1.700 8 0 11M16 6.500c1.700 3 1.700 8 0 11"/><path stroke="#7a2a16" stroke-width="3" d="M8.500 5h7M8.500 19h7"/>',
    '<path fill="#ffe9a8" stroke="#c9a24a" stroke-width="1.500" d="M16.500 2.500a7.500 7.500 0 1 0 5 11.500 6.500 6.500 0 0 1-5-11.500z"/><path fill="#8d95d8" stroke="#3d4390" stroke-width="1.700" d="M1.500 21.500 8 11l4 6 2.500-3.500 5.500 8z"/>'
  ];
  var CH_CSS = [['#fff1cf,#f7d795', '#c1884a', '#7a4a1e'], ['#dcf6ea,#9ddcc6', '#4c9c86', '#1f5f50'], ['#eefaff,#bfe4f3', '#6ba6bf', '#2a6179'], ['#ffd9b8,#f2a36f', '#b0532c', '#7a2a16'], ['#dfe0ff,#a9aeee', '#5d64b5', '#343a85']];
  function svg(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>'; }
  function star(on) { return '<span class="st' + (on ? '' : ' no') + '">' + svg('star') + '</span>'; }

  /* ================= platform ================= */
  var KEY = 'five-bears-tactipaws-puzzle';
  var Playables = (function () {
    var y = null, loaded = false; try { y = root.ytgame || null; } catch (e) { y = null; }
    function safe(f) { try { return f(); } catch (e) { return undefined; } }
    function local() { return safe(function () { return root.localStorage.getItem(KEY); }) || ''; }
    return {
      detected: !!y,
      firstFrameReady: function () { if (y) safe(function () { y.game.firstFrameReady(); }); },
      gameReady: function () { if (y) safe(function () { y.game.gameReady(); }); },
      audio: function (cb) { if (!y) return; safe(function () { cb(y.system.isAudioEnabled() !== false); }); safe(function () { y.system.onAudioEnabledChange(function (v) { cb(v !== false); }); }); },
      lifecycle: function (p, r) { if (!y) return; safe(function () { y.system.onPause(p); }); safe(function () { y.system.onResume(r); }); },
      load: function () {
        var pr = y && safe(function () { return y.game.loadData(); });
        if (!pr || !pr.then) { loaded = true; return Promise.resolve(local()); }
        return Promise.race([pr.then(function (d) { return d || local(); }), new Promise(function (ok) { setTimeout(function () { ok(local()); }, 4000); })])
          .catch(function () { return local(); }).then(function (d) { loaded = true; return d; });
      },
      save: function (str) {
        safe(function () { root.localStorage.setItem(KEY, str); });
        if (y && loaded) { var r = safe(function () { return y.game.saveData(str); }); if (r && r.catch) r.catch(function () {}); }
      },
      score: function (v) { if (y) { var r = safe(function () { return y.engagement.sendScore({ value: v }); }); if (r && r.catch) r.catch(function () {}); } }
    };
  })();
  var save = { v: 1, stars: {}, best: {}, last: 1, muted: false };
  function mergeSave(str) {
    var d; try { d = JSON.parse(str || '{}') || {}; } catch (e) { d = {}; }
    LEVELS.forEach(function (l) {
      var s = d.stars && d.stars[l.id] | 0, b = d.best && d.best[l.id] | 0;
      if (s > 0) save.stars[l.id] = Math.max(save.stars[l.id] || 0, Math.min(3, s));
      if (b > 0) save.best[l.id] = Math.min(save.best[l.id] || 1e9, b);
    });
    if (d.last >= 1 && d.last <= LEVELS.length) save.last = d.last | 0;
    if (d.muted) save.muted = true;
  }
  function persist() { Playables.save(JSON.stringify(save)); }
  function totalStars() { var n = 0; for (var k in save.stars) n += save.stars[k]; return n; }

  /* ================= state ================= */
  var E, props, bearMesh, bones = {}, G = { mode: 'title', level: 1, moves: 0, undo: [], sel: null, state: null, p: null, lv: null, solved: false };
  var views = {}, crates = [], bub = { x: 0, z: 0, s: 0, op: 0, wob: 0 }, board = null, tweens = [], queue = [], hint = null, legal = [], cardShown = false, idle = 0, tutorial = false;
  var tmpM = new Float32Array(160);
  for (var bi = 0; bi < 10; bi++) tmpM.set(T.M.id(), bi * 16);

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
  function disposeBoard() { if (board) board.dispose(); board = null; }
  function mkView(id, x, y, i) { return { id: id, x: x, z: y, y: 0, yaw: PI / 4, face: null, hold: 0, act: null, at: 0, sit: 0, sitT: 0, seed: i, happy: 0, happyT: 0 }; }

  function showTitle() {
    G.mode = 'title'; killTweens(); hint = null; E.clearParticles(); disposeBoard(); G.p = null; G.state = null; G.sel = null;
    var rows = ['...............', '...............', '...............'], p = S.parseLevel({ rows: rows, bears: [], crates: [] });
    E.setTheme(1); board = T.buildBoard(E, p, { chapter: 1, seed: 3, stage: true });
    views = {}; ['ink', 'mochi', 'pop', 'dot', 'bao'].forEach(function (id, i) { views[id] = mkView(id, 0, 0, i); });
    crates = []; bub.op = 0; useBoard(); layout(); E.intro(); ui(); A.setChapter(1);
  }
  function useBoard() { E.lights = board.lights; E.shadowC = board.center; E.shadowR = board.radius; E.stillDirty = true; E.water(board.water); }

  function loadLevel(n, noIntro) {
    n = clamp(n | 0 || 1, 1, LEVELS.length);
    var lv = LEVELS[n - 1], fresh = G.lv !== lv || !board || !G.p;
    killTweens(); hint = null; E.clearParticles(); cardShown = false; idle = 0;
    G.mode = 'playing'; G.level = n; G.lv = lv; G.p = S.parseLevel(lv); G.state = S.initialState(G.p); G.moves = 0; G.undo = []; G.solved = false; G.sel = null;
    if (fresh) {
      disposeBoard(); E.setTheme(lv.chapter);
      board = T.buildBoard(E, G.p, { chapter: lv.chapter, seed: n, goals: lv.bears.map(function (b) { return { id: b.id, x: b.goal[0], y: b.goal[1], col: B.INFO[b.id].ring }; }) });
      useBoard(); A.setChapter(lv.chapter);
    }
    views = {}; lv.bears.forEach(function (b, i) { views[b.id] = mkView(b.id, b.start[0], b.start[1], i); });
    crates = G.state.crates.map(function () { return { x: 0, z: 0, y: 0, tilt: 0 }; });
    bub.op = 0; bub.s = 0; board.gates.forEach(function (g) { g.open = g.target = gateOpen(g.id) ? 1 : 0; });
    snapViews(); refreshLegal();
    if (n > 1 && lv.bears.length === 1) select(lv.bears[0].id, true);
    tutorial = n === 1; save.last = n; persist();
    buildHud(); ui(); layout();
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
    dock();
  }
  function onGoal(id) { var i = G.p.bearIndex[id]; return G.state.bears[i] === G.p.goals[i]; }

  /* ================= effects ================= */
  function dust(x, z, n) { E.burst({ cell: SPR.SNOW, x: x, y: 0.06, z: z, n: n, speed: 0.9, up: 0.5, grav: 1.2, size: 0.15, life: 0.4, cols: [G.lv && G.lv.chapter === 3 ? '#ffffff' : '#f1dfc0'], spread: 0.18 }); }
  function drops(x, z, n) { E.burst({ cell: SPR.SNOW, x: x, y: 0.05, z: z, n: n, speed: 1, up: 1.9, grav: 6, size: 0.10, life: 0.5, cols: ['#bfeaff', '#ffffff', '#7fd0f5'], spread: 0.25 }); }
  function sparkle(x, y, z, n, col) { E.burst({ cell: SPR.SPARK, x: x, y: y, z: z, n: n, speed: 1.1, up: 1.6, grav: 1.8, size: 0.24, life: 0.75, cols: [col, '#fff6d0'], add: 0.8, spread: 0.3, spin: 4 }); }

  /* ================= moves ================= */
  function refreshLegal() { legal = G.state && !G.solved ? S.legalMoves(G.p, G.state) : []; }
  function clearHint() { hint = null; $('bUndo').classList.remove('pulse'); $('bHint').classList.remove('pulse'); }
  function select(id, quiet) {
    if (!views[id] || G.mode !== 'playing') return;
    var changed = G.sel !== id; G.sel = id; dock();
    if (!quiet) { A.play('select', { i: B.IDS.indexOf(id) }); var v = views[id]; if (!v.act) tween(0.35, function (k) { if (!v.act || v.act === 'poke') { v.act = 'poke'; v.at = k; } }, function () { if (v.act === 'poke') v.act = null; }, 0, true); }
    if (changed && hint && hint.move && hint.move.bear !== id) clearHint();
  }
  function dirYaw(d) { var q = S.DELTA[d]; return Math.atan2(q[0], q[1]); }
  function nope(id, d) {
    A.play('illegal'); var v = views[id]; if (!v) return;
    if (d) { v.face = dirYaw(d); v.hold = 0.5; }
    tween(0.42, function (k) { v.act = 'nope'; v.at = k; }, function () { v.act = null; });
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
      v.act = null; var q = S.bearPos(G.p, G.state, id); v.x = q[0]; v.z = q[1]; v.y = tileH(q[0], q[1]); settle(true); wobble();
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
      tween(0.44, function (k) {
        var m = ease(clamp((k - 0.08) / 0.92, 0, 1)); v.act = 'push'; v.at = k; v.x = from.x + (end[0] - from.x) * m; v.z = from.z + (end[1] - from.z) * m; v.y = from.y + (hh - from.y) * m;
        c.x = c0.x + (c1[0] - c0.x) * m; c.z = c0.z + (c1[1] - c0.z) * m; c.y = c0.y + (ch - c0.y) * smooth(0.6, 1, m); c.tilt = Math.sin(k * PI) * 0.05; c.dir = mv.dir;
      }, function () { c.tilt = 0; dust(c1[0], c1[1], 5); if (S.tileAt(G.p, c1[0], c1[1]).kind === 'water') { bub.wob = 1; drops(c1[0], c1[1], 6); } arrive(); });
    } else {
      var p1 = path[0], h2 = tileH(p1[0], p1[1]); A.play('hop', { heavy: id === 'pop' });
      tween(0.25, function (k) { var m = ease(k); v.act = 'hop'; v.at = k; v.x = from.x + (p1[0] - from.x) * m; v.z = from.z + (p1[1] - from.z) * m; v.y = from.y + (h2 - from.y) * m; }, function () {
        if (path.length < 2) { dust(p1[0], p1[1], id === 'pop' ? 6 : 3); arrive(); return; }
        var n = path.length - 1, d = 0.16 + n * 0.105, h3 = tileH(end[0], end[1]), last = 0; A.play('slide', { n: n });
        tween(d, function (k) {
          var m = k + (1 - (1 - k) * (1 - k) - k) * 0.55; v.act = 'slide'; v.at = k; v.hold = 0.4; v.x = p1[0] + (end[0] - p1[0]) * m; v.z = p1[1] + (end[1] - p1[1]) * m; v.y = h2 + (h3 - h2) * smooth(0.85, 1, k);
          if (m * n - last > 0.34) { last = m * n; E.burst({ cell: SPR.SPARK, x: v.x, y: 0.06, z: v.z, n: 2, speed: 0.4, up: 0.6, size: 0.13, life: 0.45, cols: ['#ffffff', '#bfeaff'], add: 0.6, spread: 0.2 }); }
        }, function () { if (ev & (EV.STOP_BEAR | EV.STOP_CRATE)) { A.play('thud'); dust(end[0], end[1], 6); } arrive(); });
      });
    }
    hud(true); return true;
  }
  function wobble() { crates.forEach(function (c) { c.tilt = 0; }); }

  function undo() {
    if (G.mode !== 'playing' || !G.undo.length) { if (G.mode === 'playing') A.play('illegal'); return false; }
    queue = []; flush(); clearHint(); idle = 0;
    G.state = G.undo.pop(); G.moves--; G.solved = false; refreshLegal(); A.play('undo');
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
    clearHint(); idle = 0; var r = S.solve(G.p, G.state); A.play('hint');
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
  function steer(dir) {
    if (!G.sel) { if (G.lv.bears.length === 1) select(G.lv.bears[0].id, true); else { select(G.lv.bears[0].id); return; } }
    var m = moveToward(G.sel, dir); if (m) doMove(m); else nope(G.sel, dir);
  }
  function bearBody(id) { var v = views[id], h = B.INFO[id].h; return E.project(v.x, v.y + h * 0.45, v.z); }
  function bearHit(sx, sy) {
    var u = E.pxPerUnit(), best = null;
    G.lv.bears.forEach(function (b) { var c = bearBody(b.id), h = B.INFO[b.id].h, d = Math.hypot((sx - c.x) / (0.42 * u), (sy - c.y) / (0.52 * h * u)); if (d < 1.12 && (!best || d < best.d)) best = { id: b.id, d: d }; });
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
    if (own && td < 0.35 && (!hit || hit.d > 0.3)) { select(own); return; }
    if (mv && (!hit || hit.id === G.sel || td < hit.d)) { doMove(mv); return; }
    if (hit) { select(hit.id); return; }
    if (own) { select(own); return; }
    if (G.sel && tile && S.tileAt(G.p, tile[0], tile[1]).kind !== 'void') {
      var a = S.bearPos(G.p, G.state, G.sel), dx = tile[0] - a[0], dy = tile[1] - a[1]; nope(G.sel, Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
    }
  }
  function enqueue(fn) { if (G.mode !== 'playing') return; idle = 0; if (busy() || queue.length) { if (queue.length < 3) queue.push(fn); } else fn(); }

  /* ================= win ================= */
  function celebrate() {
    G.mode = 'won'; queue = []; ui(); $('hud').classList.add('dim');
    var st = S.stars(G.moves, G.lv.par), n = G.level, lv = G.lv;
    save.stars[n] = Math.max(save.stars[n] || 0, st); save.best[n] = Math.min(save.best[n] || 1e9, G.moves); if (n < LEVELS.length) save.last = n + 1; persist(); Playables.score(totalStars());
    A.play('win'); lv.bears.forEach(function (b) { views[b.id].happyT = 1; views[b.id].face = null; views[b.id].hold = 0; });
    var cx = board.center[0], cz = board.center[2], cols = ['#ff5f6d', '#ffc93c', '#4fd08a', '#58b7ff', '#ff9fd0', '#b48bff'];
    for (var i = 0; i < 4; i++) (function (i) {
      tween(0.01, null, function () {
        E.burst({ cell: i % 2 ? SPR.PETAL : SPR.CONF, x: cx, y: 1.2, z: cz, n: 34, speed: 2.4, up: 3.4, grav: 3.2, size: 0.17, life: 2.4, cols: cols, flip: true, spin: 7, spread: board.w * 0.4 });
        lv.bears.forEach(function (b) { var v = views[b.id]; sparkle(v.x, 0.6, v.z, 4, B.INFO[b.id].ring); });
      }, 0.05 + i * 0.42, true);
    })(i);
    tween(0.01, null, function () { showCard(st); }, 1.55, true);
  }
  function showCard(st) {
    cardShown = true; $('stars').innerHTML = '';
    for (var i = 0; i < 3; i++) { var d = doc.createElement('div'); d.innerHTML = svg('star'); $('stars').appendChild(d); }
    $('res').innerHTML = '<span><i>' + svg('paw') + '</i>' + G.moves + '</span><span class="p"><i>' + svg('flag') + '</i>' + G.lv.par + '</span>';
    $('wNext').classList.toggle('hide', G.level >= LEVELS.length); $('wMap').classList.toggle('main', G.level >= LEVELS.length); ui(); layout();
    for (i = 0; i < st; i++) (function (i) { tween(0.01, null, function () { var e = $('stars').children[i]; if (e) e.classList.add('on'); A.play('star', { i: i }); }, 0.28 + i * 0.32, true); })(i);
  }

  /* ================= UI ================= */
  function show(id, on) { $(id).classList.toggle('hide', !on); }
  function ui() {
    var m = G.mode; show('title', m === 'title'); show('map', m === 'map'); show('hud', m === 'playing' || m === 'paused' || m === 'won'); show('pause', m === 'paused'); show('win', m === 'won' && cardShown);
    if (m !== 'won') $('hud').classList.remove('dim');
    if (m !== 'playing') show('hand', false);
    hud();
  }
  function buildHud() {
    $('badge').textContent = G.level; var par = G.lv.par, two = par + Math.max(2, Math.ceil(par * 0.5));
    $('th').innerHTML = [['', '&#8734;'], ['', two], ['', par]].map(function (q) { return '<div>' + star(true) + q[1] + '</div>'; }).join('');
    var d = $('dock'); d.innerHTML = '';
    G.lv.bears.forEach(function (b) {
      var c = doc.createElement('button'), k = doc.createElement('canvas'), ck = doc.createElement('b'); c.className = 'chip'; c.dataset.id = b.id; c.setAttribute('aria-label', b.id); c.style.setProperty('--c', B.INFO[b.id].ring); k.width = k.height = 144; B.drawFace(k.getContext('2d'), b.id, 72, 76, 47); ck.innerHTML = svg('check');
      c.appendChild(k); c.appendChild(ck); c.addEventListener('click', function () { if (G.mode === 'playing') enqueue(function () { select(b.id); }); }); d.appendChild(c);
    });
    dock();
  }
  function dock() { Array.prototype.forEach.call($('dock').children, function (c) { c.classList.toggle('sel', c.dataset.id === G.sel); c.classList.toggle('home', !!(views[c.dataset.id] && views[c.dataset.id].home)); }); }
  function hud(bump) {
    if (!G.lv) return; var m = $('mv'), st = S.stars(G.moves, G.lv.par); m.textContent = G.moves; if (bump) { m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump'); }
    Array.prototype.forEach.call($('th').children, function (c, i) { c.classList.toggle('out', st < i + 1); }); $('bUndo').classList.toggle('off', !G.undo.length);
  }
  function muteIcons() { ['bMute', 'pMute', 'mapMute', 'titleMute'].forEach(function (id) { $(id).innerHTML = svg(A.isOn() ? 'sound' : 'muted'); }); }
  function toggleAudio() { save.muted = !save.muted; A.setUser(!save.muted); if (!save.muted) { A.unlock(); } muteIcons(); persist(); A.play('click'); return !save.muted; }
  function buildMap() {
    var html = '', cur = save.last; $('total').innerHTML = star(true) + totalStars() + '<span style="opacity:.5;font-size:.75em">/ 90</span>';
    for (var c = 0; c < 5; c++) {
      var css = CH_CSS[c], sum = 0, lv = ''; for (var i = 1; i <= 6; i++) { var n = c * 6 + i, s = save.stars[n] || 0; sum += s; lv += '<button class="lv' + (s ? ' done' : '') + (n === cur ? ' cur' : '') + '" data-n="' + n + '" aria-label="Level ' + n + '">' + n + '<span class="s">' + star(s > 0) + star(s > 1) + star(s > 2) + '</span>' + (s ? '<b>' + svg('check') + '</b>' : '') + '</button>'; }
      html += '<section class="ch" style="--bg:linear-gradient(' + css[0] + ');--ln:' + css[1] + ';--fg:' + css[2] + '"><header><span class="ic"><svg viewBox="0 0 24 24">' + CH_ICON[c] + '</svg></span><span class="bar"><i style="width:' + (sum / 18 * 100) + '%"></i></span><span class="n">' + sum + star(true) + '</span></header><div class="lvs">' + lv + '</div></section>';
    }
    $('rows').innerHTML = html;
  }
  function showMap() { killTweens(); clearHint(); G.mode = 'map'; cardShown = false; buildMap(); ui(); }
  function pause() { if (G.mode !== 'playing') return; flush(); queue = []; G.mode = 'paused'; ui(); }
  function resume() { if (G.mode !== 'paused') return; G.mode = 'playing'; ui(); }
  function nextLevel() { if (G.level < LEVELS.length) loadLevel(G.level + 1); else showMap(); }

  function drawLogo(w) {
    var c = $('logo'), g = c.getContext('2d'), W = 900, H = 520, k = w * Math.min(2, root.devicePixelRatio || 1) / W, font = '900 ', fam = 'ui-rounded,"SF Pro Rounded","Hiragino Maru Gothic ProN","Arial Rounded MT Bold","Varela Round",Nunito,Quicksand,system-ui,sans-serif';
    c.width = Math.round(W * k); c.height = Math.round(H * k); c.style.width = w + 'px'; c.style.height = w * H / W + 'px'; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.lineJoin = 'round';
    // The five peek over the wordmark.
    [['ink', 176, 112, 66], ['mochi', 316, 96, 66], ['dot', 584, 96, 68], ['bao', 726, 108, 74], ['pop', 450, 88, 84]].forEach(function (f) { g.save(); g.shadowColor = 'rgba(90,45,15,.35)'; g.shadowBlur = 10 * k; g.shadowOffsetY = 5 * k; B.drawFace(g, f[0], f[1], f[2], f[3]); g.restore(); });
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
    if (!G.p) { // title
      var lw = land ? Math.min(VW * 0.42, VH * 0.86, 560) : Math.min(VW * 0.92, VH * 0.56, 520); drawLogo(lw); doc.body.style.setProperty('--lw', lw + 'px');
      var P = land ? { ink: [1.30, 1.55], mochi: [2.05, 1.85], pop: [2.85, 1.05], dot: [3.68, 1.85], bao: [4.52, 1.35] } : { pop: [2.12, 0.72], bao: [3.36, 0.85], ink: [1.38, 1.62], mochi: [2.72, 1.92], dot: [3.98, 1.78] };
      for (var id in P) { views[id].x = P[id][0] + 5; views[id].z = P[id][1]; }
      var pts = land ? [[1.0, 0, 1.6], [4.95, 0, 1.5], [1.0, 1.0, 1.5], [2.85, 1.42, 1], [2.8, -0.2, 2.2]] : [[0.98, 0, 1.8], [4.36, 0, 1.8], [2.35, 1.42, 0.6], [2.7, -0.1, 2.2]];
      pts.forEach(function (q) { q[0] += 5; }); var lh = lw * 520 / 900, top = Math.max(VH * 0.035, 62) + lh; E.frame(pts, land ? { x: VW * 0.47, y: VH * 0.17, w: VW * 0.51, h: VH * 0.68 } : { x: VW * 0.05, y: top + VH * 0.03, w: VW * 0.90, h: Math.max(90, VH - top - VH * 0.065 - 112 - VH * 0.07) }, 0.16, 0.22, true); return;
    }
    var hudHidden = $('hud').classList.contains('hide'); if (hudHidden) $('hud').classList.remove('hide');
    var R = function (id) { return $(id).getBoundingClientRect(); }, box;
    if (land) { var L = Math.max(R('tl').right, R('score').right), Q = Math.min(R('tr').left, R('act').left); box = { x: L + 10, y: 10, w: Q - L - 20, h: VH - 22 }; }
    else { var t = R('score').bottom, bt = R('dock').top; box = { x: 4, y: t + 12, w: VW - 8, h: bt - t - 26 }; }
    if (hudHidden) $('hud').classList.add('hide');
    if (G.mode === 'won' && cardShown) { var cr = $('win').firstChild.getBoundingClientRect(); if (cr.width) { if (cr.left > VW * 0.4) box = { x: 14, y: 14, w: cr.left - 30, h: VH - 28 }; else { box.y = 12; box.x = 10; box.w = VW - 20; box.h = Math.max(110, cr.top - 72); } } }
    E.frame(board.bounds, box, PI / 4, land ? 0.68 : 0.90, false);
  }

  /* ================= render ================= */
  function lerpAngle(a, b, k) { var d = (b - a + PI) % (2 * PI); if (d < 0) d += 2 * PI; return a + (d - PI) * k; }
  function drawBear(v, dt, t) {
    var inf = B.INFO[v.id], camYaw = G.p ? PI / 4 + [0.12, -0.14, 0.16, -0.12, 0.05][B.IDS.indexOf(v.id)] : 0.16 + (7.7 - v.x) * 0.06;
    v.hold -= dt; if (v.hold <= 0 && !v.act) v.face = null;
    v.yaw = lerpAngle(v.yaw, v.face === null ? camYaw : v.face, 1 - Math.exp(-dt * (v.face === null ? 6 : 22)));
    v.sit += (v.sitT - v.sit) * (1 - Math.exp(-dt * 11)); v.happy += (v.happyT - v.happy) * (1 - Math.exp(-dt * 9)); if (v.happy < 0.01) v.happy = 0;
    var bone = bones[v.id] || (bones[v.id] = new Float32Array(160)), y = B.pose(v, t, bone), sel = G.sel === v.id && G.mode === 'playing', c = T.hex(inf.ring), hk = hint && hint.move && hint.move.bear === v.id ? 0.5 + 0.5 * Math.sin(t * 7) : 0;
    E.draw(bearMesh[v.id], bone, { shells: true, caster: bearMesh[v.id].caster, furLen: v.id === 'pop' ? 0.030 : 0.025, glow: sel ? [c[0] * 0.8, c[1] * 0.8, c[2] * 0.8, 0.30 + hk * 0.6] : null });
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
      if (home) { var yy = v.y + B.INFO[g.id].h * (g.id === 'pop' ? 1.10 : 1.16) + 0.14 + Math.sin(t * 2.6) * 0.03; if (mode === 'playing') E.spr(SPR.CHECK, g.x, yy, g.y, 0.32, 0.32, 0, 1, 1, 1, 1, 0, false); for (var k = 0; k < 3; k++) { var q = (t * 0.45 + k / 3) % 1, a = k * 2.1 + t * 0.6; E.spr(SPR.SPARK, g.x + Math.cos(a) * 0.46, 0.1 + q * 0.9, g.y + Math.sin(a) * 0.46, 0.16, 0.16, t, c[0] * 0.5 + 0.5, c[1] * 0.5 + 0.5, c[2] * 0.5 + 0.5, Math.sin(q * PI) * 0.95, 0.8, false); } }
      else {
        if (mode === 'playing' && !E.introActive()) { var on = null; for (var o in views) if (Math.abs(views[o].x - g.x) + Math.abs(views[o].z - g.y) < 0.6) on = o; var ps = (on ? 0.40 : 0.46) + (G.sel === g.id ? 0.08 : 0); E.spr(SPR.PIN + B.IDS.indexOf(g.id), g.x, (on ? B.INFO[on].h + 0.42 : 0.62) + Math.sin(t * 2.2 + i) * 0.045, g.y, ps, ps, 0, 1, 1, 1, 1, 0, false); }
        for (k = 0; k < 2; k++) { q = (t * 0.28 + k / 2 + i * 0.21) % 1; a = k * PI + i; E.spr(SPR.GLOW, g.x + Math.cos(a) * 0.3, 0.08 + q * 0.5, g.y + Math.sin(a) * 0.3, 0.12, 0.12, 0, c[0], c[1], c[2], Math.sin(q * PI) * 0.8, 1, false); }
      }
    });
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
      tmpM.set(T.M.chain(T.M.T(e[0], (hint.push ? 0.92 : 0.36) + Math.abs(Math.sin(t * 4.4)) * 0.24, e[1]), T.M.RY(PI / 4 + Math.sin(t * 2.2) * 0.25), T.M.RX(-0.5), T.M.S(1.25 * (0.3 + 0.7 * fade))), 0); E.draw(props.arrow, new Float32Array(tmpM), { glow: null });
    }
  }
  function drawProps(dt, t) {
    var M = T.M;
    function put(mesh, m, o) { var b = new Float32Array(tmpM); b.set(m, 0); E.draw(mesh, b, o); }
    crates.forEach(function (c) { var q = c.dir ? S.DELTA[c.dir] : [0, 0], k = c.tilt || 0, bob = c.y > 0.08 ? Math.sin(t * 2.2) * 0.012 : 0; put(props.crate, M.chain(M.T(c.x, c.y + bob, c.z), M.RX(q[1] * k), M.RZ(-q[0] * k))); var s = T.hex(E.theme.shadow); E.spr(SPR.BLOB, c.x, c.y + 0.012, c.z, 1.12, 1.12, 0, s[0], s[1], s[2], 0.5, 0, true); if (!E.quality) E.spr(SPR.BLOB, c.x + 0.1, c.y + 0.011, c.z - 0.28, 0.95, 1.3, -0.34, s[0], s[1], s[2], 0.45, 0, true); });
    board.switches.forEach(function (s) { var on = G.state && G.state.bears.indexOf(S.cellAt(G.p, s.x, s.y)) >= 0; s.press += ((on ? 1 : 0) - s.press) * (1 - Math.exp(-dt * 14)); put(props.plate[s.id], M.T(s.x, -s.press * 0.055, s.y), { glow: null }); var c = T.hex(T.GATE_COL[s.id]); E.spr(SPR.GLOW, s.x, 0.012, s.y, 1.6, 1.6, 0, c[0], c[1], c[2], 0.22 + s.press * 0.55 + 0.06 * Math.sin(t * 3), 0.9, true); });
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

  var last = 0, started = false, hostPaused = false, raf = 0;
  function frame(now) {
    raf = 0; if (hostPaused) return; raf = requestAnimationFrame(frame);
    var raw = last ? now - last : 16; last = now; var dt = Math.min(0.16, raw / 1000), sim = G.mode === 'paused' ? 0 : dt;
    if (root.innerWidth !== VW || root.innerHeight !== VH) layout();
    runTweens(sim * (queue.length ? 1.7 : 1));
    if (!busy() && queue.length) queue.shift()();
    if (hint) { hint.t -= sim; if (hint.t <= 0) clearHint(); }
    if (G.mode === 'playing' && !busy()) { idle += sim; if (idle > 25 && !hint) { $('bHint').classList.add('pulse'); } }
    E.begin(); E.preCamera(dt); var t = E.time;
    if (board) {
      E.draw(board.solid, null, { still: true }); E.draw(board.foliage, null, { still: true, shells: true, furLen: 0.05 });
      if (G.p) { drawProps(sim, t); drawBoardFx(t); }
      for (var id in views) drawBear(views[id], sim, t);
      if (!G.p) { for (var i = 0; i < 6; i++) { var q = (t * 0.13 + i / 6) % 1, d = views.dot; E.spr(SPR.BUBBLE, d.x + 0.12 + Math.sin(t + i * 2) * 0.18 + q * 0.6, 0.62 + q * 2.0, d.z + 0.35, 0.10 + q * 0.16, 0.10 + q * 0.16, 0, 0.9, 1, 1, Math.min(1, q * 9) * (1 - q), 0.1, false); } }
      var s = T.hex(E.theme.shadow); E.spr(SPR.BLOB, board.center[0], -1.045, board.center[2], board.w + 4.4, board.h + 4.4, 0, s[0], s[1], s[2], 0.62, 0, true);
      E.particles(sim); E.ambient(board); drawHand(t);
    }
    E.end(dt, raw);
    if (!started) { started = true; $('load').classList.add('gone'); setTimeout(function () { $('load').classList.add('hide'); }, 450); Playables.firstFrameReady(); boot(); }
  }
  function boot() { Playables.load().then(function (d) { mergeSave(d); A.setUser(!save.muted); muteIcons(); if (G.mode === 'map') buildMap(); Playables.gameReady(); }); }

  /* ================= input ================= */
  function wire() {
    var cv = $('gl'), dn = null;
    Array.prototype.forEach.call(doc.querySelectorAll('[data-i]'), function (e) { e.innerHTML = svg(e.dataset.i); });
    root.addEventListener('pointerdown', function () { A.unlock(); }, true); root.addEventListener('keydown', function () { A.unlock(); }, true); root.addEventListener('touchend', function () { A.unlock(); }, true);
    cv.addEventListener('pointerdown', function (e) { if (!e.isPrimary || e.button > 0) return; var h = G.mode === 'playing' ? bearHit(e.clientX, e.clientY) : null; dn = { x: e.clientX, y: e.clientY, bear: h && h.id, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* synthetic pointer */ } e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) {
      if (!dn || dn.used || e.pointerId !== dn.id || G.mode !== 'playing') return; var dx = e.clientX - dn.x, dy = e.clientY - dn.y; if (Math.hypot(dx, dy) < 26) return;
      dn.used = true; var bear = dn.bear, best = null, o = E.project(0, 0, 0); S.DIRS.forEach(function (d) { var q = S.DELTA[d], p = E.project(q[0], 0, q[1]), ux = p.x - o.x, uy = p.y - o.y, s = (dx * ux + dy * uy) / Math.hypot(ux, uy); if (!best || s > best.s) best = { d: d, s: s }; });
      enqueue(function () { if (bear && bear !== G.sel) select(bear, true); if (G.sel) steer(best.d); });
    });
    cv.addEventListener('pointerup', function (e) { if (!dn || e.pointerId !== dn.id) return; var d = dn; dn = null; if (d.used || G.mode !== 'playing') return; enqueue(function () { tapAt(d.x, d.y); }); });
    cv.addEventListener('pointercancel', function () { dn = null; });
    doc.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    function on(id, fn, quiet) { $(id).addEventListener('click', function () { if (!quiet) A.play('click'); fn(); this.blur(); }); }
    on('play', showMap); on('bMap', showMap); on('bPause', pause); on('bUndo', undo, true); on('bReset', reset, true); on('bHint', doHint, true); on('bMute', toggleAudio, true);
    on('pResume', resume); on('pRestart', function () { G.mode = 'playing'; reset(); }); on('pMap', showMap); on('pMute', toggleAudio, true); on('wReplay', function () { loadLevel(G.level); }); on('wNext', nextLevel); on('wMap', showMap); on('mapMute', toggleAudio, true); on('titleMute', toggleAudio, true); on('mapHome', showTitle);
    $('rows').addEventListener('click', function (e) { var b = e.target.closest('.lv'); if (b) { A.play('click'); loadLevel(+b.dataset.n); } });
    root.addEventListener('keydown', function (e) {
      var k = e.key.toLowerCase(), D = { arrowup: 'U', w: 'U', arrowdown: 'D', s: 'D', arrowleft: 'L', a: 'L', arrowright: 'R', d: 'R' }[k]; if (e.metaKey || (e.ctrlKey && k !== 'z') || e.altKey) return;
      if (k === 'm') { toggleAudio(); return; }
      if (k === 'escape') { if (G.mode === 'playing') pause(); else if (G.mode === 'paused') resume(); else if (G.mode === 'map') showTitle(); return; }
      if ((k === 'enter' || k === ' ') && !(doc.activeElement && doc.activeElement.tagName === 'BUTTON')) { if (G.mode === 'title') showMap(); else if (G.mode === 'won' && cardShown) nextLevel(); else if (G.mode === 'paused') resume(); e.preventDefault(); return; }
      if (G.mode !== 'playing') return;
      if (D) { e.preventDefault(); enqueue(function () { steer(D); }); } else if (k >= '1' && k <= '5') { var id = B.IDS[k - 1]; if (views[id]) enqueue(function () { select(id); }); } else if (k === 'z') { e.preventDefault(); undo(); } else if (k === 'r' && !e.repeat) reset(); else if (k === 'h' && !e.repeat) doHint();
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
    if (m === 'map') Array.prototype.forEach.call(doc.querySelectorAll('.lv'), function (e) { var p = pt(e); if (p) b.mapLevel.push({ level: +e.dataset.n, x: p.x, y: p.y, w: p.w, h: p.h }); });
    Array.prototype.forEach.call($('dock').children, function (e) { o.chips[e.dataset.id] = pt(e); }); return o;
  }
  root.__game = {
    engine: function () { return E; },
    getState: function () {
      var g = {}, st = G.state; if (st && board) board.gates.forEach(function (q) { g[q.id] = gateOpen(q.id); });
      return {
        mode: G.mode, level: G.level, chapter: LEVELS[G.level - 1].chapter, moves: G.moves, par: LEVELS[G.level - 1].par, stars: S.stars(G.moves, LEVELS[G.level - 1].par), selectedBear: G.sel,
        bears: st ? G.lv.bears.map(function (b) { var q = S.bearPos(G.p, st, b.id); return { id: b.id, x: q[0], y: q[1], goal: b.goal.slice(), onGoal: onGoal(b.id) }; }) : [], crates: st ? st.crates.map(cellXY) : [], bubble: st && st.bubble >= 0 ? cellXY(st.bubble) : null, gates: g,
        undoDepth: G.undo.length, hintActive: !!hint, hintMove: hint && hint.move ? hint.move : null, audioEnabled: A.isOn(), ytgameDetected: Playables.detected, webgl2: !!(E && E.ok), frames: E ? E.frames : 0, solved: G.solved, quality: E ? E.quality : 0, savedStars: Object.assign({}, save.stars)
      };
    },
    getLayout: layoutInfo, loadLevel: function (n) { loadLevel(n); }, start: function () { showMap(); }, showMap: showMap, showTitle: showTitle, undo: undo, reset: reset, hint: doHint, pause: pause, resume: resume, toggleAudio: toggleAudio,
    getSolution: function () { return G.state ? S.solve(G.p, G.state).path : null; },
    applyMove: function (m) { flush(); return doMove(m); }, isAnimating: function () { return busy() || queue.length > 0 || E.introActive(); }, project: function (x, y) { var p = E.project(x, 0, y); return { x: p.x, y: p.y }; }
  };

  /* ================= boot ================= */
  E = T.create($('gl'));
  if (!E.ok) { $('load').innerHTML = '<div style="animation:none">' + svg('paw') + '</div>'; return; }
  wire(); props = T.buildProps(E); bearMesh = B.buildAll(E); muteIcons(); VW = root.innerWidth; VH = root.innerHeight; E.resize(VW, VH);
  var m = /[?&]level=(\d+)/.exec(root.location.search); if (m) loadLevel(+m[1]); else showTitle();
  raf = requestAnimationFrame(frame);
})(typeof globalThis !== 'undefined' ? globalThis : this);
