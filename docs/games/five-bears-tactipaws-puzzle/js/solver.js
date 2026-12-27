/* Five Bears Tacti-Paws - pure rules engine + BFS solver.
 * Shared by the game and by Node (verify-levels.cjs). No DOM, no globals touched
 * except the single export root.TactiSolver.
 *
 * A state is an immutable-by-convention plain object, JSON safe:
 *   { bears: [cell, ...]   same order as parsed.bears
 *     crates: [cell, ...]  identity preserved, so a view can animate crate i
 *     bubble: cell | -1 }
 * cell = y * parsed.w + x.
 * A move is { bear:'pop', dir:'U'|'D'|'L'|'R', type:'step'|'leap'|'bubble' }.
 *
 * Rule details the brief leaves open, fixed here:
 *  - Gates are judged on the position before the move; the position after the
 *    move must not leave a bear or crate on a closed gate. While Mochi slides,
 *    gates are judged live, so a gate she was holding herself is already shut.
 *  - A bubble that carries a crate cannot be popped, exactly like one that
 *    carries a bear (otherwise the crate would be left hanging over water).
 */
(function (root) {
  'use strict';

  var DIRS = ['U', 'D', 'L', 'R'];
  var DX = [0, 0, -1, 1];
  var DY = [-1, 1, 0, 0];
  var TYPES = ['step', 'leap', 'bubble'];
  var BEAR_IDS = ['pop', 'dot', 'mochi', 'ink', 'bao'];

  // Tile codes. Switch id k is SWITCH+k, gate id k is GATE+k (k = 1..5).
  var VOID = 0, WALL = 1, FLOOR = 2, WATER = 3, ICE = 4, SWITCH = 10, GATE = 20;

  // What happened during a move (bit flags): used for animation and level analysis.
  var EV = {
    PUSH: 1, SLIDE: 2, STOP_BEAR: 4, STOP_CRATE: 8, LEAP_GAP: 16, LEAP_BEAR: 32,
    BUBBLE: 64, BUBBLE_MOVE: 128, GATE: 256, ON_BUBBLE: 512
  };

  function tileCode(ch) {
    if (ch === '#') return WALL;
    if (ch === '.') return FLOOR;
    if (ch === '~') return WATER;
    if (ch === '=') return ICE;
    if (ch >= '1' && ch <= '5') return SWITCH + (ch.charCodeAt(0) - 48);
    if (ch >= 'A' && ch <= 'E') return GATE + (ch.charCodeAt(0) - 64);
    if (ch === ' ') return VOID;
    throw new Error('Unknown tile "' + ch + '"');
  }

  function parseLevel(level) {
    var rows = level.rows, h = rows.length, w = 0, x, y, d, i;
    for (y = 0; y < h; y++) w = Math.max(w, rows[y].length);
    var size = w * h;
    var tiles = new Uint8Array(size);
    var next = new Int16Array(size * 4);
    var switchBit = new Uint8Array(size);
    var gateBit = new Uint8Array(size);
    var rank = new Int16Array(size);
    var ranks = 0;
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        i = y * w + x;
        var t = tileCode(x < rows[y].length ? rows[y][x] : ' ');
        tiles[i] = t;
        if (t > GATE) gateBit[i] = 1 << (t - GATE);
        else if (t > SWITCH) switchBit[i] = 1 << (t - SWITCH);
        rank[i] = (t === VOID || t === WALL) ? -1 : ranks++;
        for (d = 0; d < 4; d++) {
          var nx = x + DX[d], ny = y + DY[d];
          next[i * 4 + d] = (nx < 0 || ny < 0 || nx >= w || ny >= h) ? -1 : ny * w + nx;
        }
      }
    }
    var bears = level.bears.map(function (b) {
      if (BEAR_IDS.indexOf(b.id) < 0) throw new Error('Unknown bear ' + b.id);
      return { id: b.id, start: b.start[1] * w + b.start[0], goal: b.goal[1] * w + b.goal[0] };
    });
    var index = {};
    bears.forEach(function (b, k) { index[b.id] = k; });
    function idx(id) { return index[id] === undefined ? -1 : index[id]; }
    return {
      w: w, h: h, size: size, tiles: tiles, next: next,
      switchBit: switchBit, gateBit: gateBit, rank: rank, ranks: ranks,
      bears: bears, bearIndex: index,
      goals: bears.map(function (b) { return b.goal; }),
      crates: (level.crates || []).map(function (c) { return c[1] * w + c[0]; }),
      n: bears.length, m: (level.crates || []).length,
      pop: idx('pop'), dot: idx('dot'), mochi: idx('mochi'), ink: idx('ink'), bao: idx('bao')
    };
  }

  /* ---- Core rules. They run on a flat position array
   *      [bear cells..., crate cells..., bubble cell]
   * so that the BFS and the game use the very same function. ---- */

  function gateMask(p, s) {
    var mask = 0;
    for (var i = 0; i < p.n; i++) mask |= p.switchBit[s[i]];
    return mask;
  }
  function bearIn(p, s, cell) {
    for (var i = 0; i < p.n; i++) if (s[i] === cell) return i;
    return -1;
  }
  function crateIn(p, s, cell) {
    for (var i = p.n, e = p.n + p.m; i < e; i++) if (s[i] === cell) return i;
    return -1;
  }
  // Terrain only: could something rest on this cell right now?
  function terrainOpen(p, s, cell, mask) {
    var t = p.tiles[cell];
    if (t === WATER) return s[p.n + p.m] === cell;
    if (t > GATE) return (mask & p.gateBit[cell]) !== 0;
    return t !== VOID && t !== WALL;
  }
  function isFree(p, s, cell, mask) {
    return cell >= 0 && terrainOpen(p, s, cell, mask) && bearIn(p, s, cell) < 0 && crateIn(p, s, cell) < 0;
  }

  // Tries a move on s, writing the result to out. Returns 0 if illegal,
  // otherwise EV flags plus the LEGAL bit. trail (optional) collects slide cells.
  var LEGAL = 1 << 20;
  function tryMove(p, s, b, type, d, out, trail) {
    var len = p.n + p.m + 1, bub = len - 1, i, ev = LEGAL;
    var from = s[b], to = p.next[from * 4 + d];
    if (to < 0) return 0;
    // Cheap rejections first: most attempts bump into something.
    var tt = p.tiles[to];
    if (type === 0 && (tt === WALL || tt === VOID || (tt === WATER && s[bub] !== to))) return 0;
    if (type === 2 && tt !== WATER) return 0;
    for (i = 0; i < len; i++) out[i] = s[i];

    if (type === 2) {
      if (b !== p.dot || p.tiles[to] !== WATER || s[bub] === to) return 0;
      if (s[bub] >= 0) {
        if (bearIn(p, s, s[bub]) >= 0 || crateIn(p, s, s[bub]) >= 0) return 0;
        ev |= EV.BUBBLE_MOVE;
      }
      out[bub] = to;
      return ev | EV.BUBBLE;
    }

    var mask = gateMask(p, s);
    if (type === 1) {
      if (b !== p.ink) return 0;
      var over = bearIn(p, s, to) >= 0, mt = p.tiles[to];
      if (!over && mt !== WATER && mt !== VOID) return 0;
      var land = p.next[to * 4 + d];
      if (!isFree(p, s, land, mask)) return 0;
      out[b] = land;
      ev |= over ? EV.LEAP_BEAR : EV.LEAP_GAP;
      to = land;
    } else {
      if (bearIn(p, s, to) >= 0) return 0;
      var c = crateIn(p, s, to);
      if (c >= 0) {
        if (b !== p.pop) return 0;
        var beyond = p.next[to * 4 + d];
        if (!isFree(p, s, beyond, mask)) return 0;
        out[c] = beyond;
        ev |= EV.PUSH;
      } else if (!terrainOpen(p, s, to, mask)) return 0;
      out[b] = to;
      if (trail) trail.push(to);
      if (b === p.mochi && p.tiles[to] === ICE) {
        var live = gateMask(p, out);
        while (p.tiles[to] === ICE) {
          var nx = p.next[to * 4 + d];
          if (!isFree(p, out, nx, live)) {
            if (nx >= 0 && terrainOpen(p, out, nx, live)) {
              ev |= bearIn(p, out, nx) >= 0 ? EV.STOP_BEAR : EV.STOP_CRATE;
            }
            break;
          }
          to = nx;
          out[b] = to;
          ev |= EV.SLIDE;
          if (trail) trail.push(to);
        }
      }
    }
    var after = gateMask(p, out);
    for (i = 0; i < bub; i++) {
      var g = p.gateBit[out[i]];
      if (g && !(after & g)) return 0;
    }
    if (p.gateBit[to]) ev |= EV.GATE;
    if (p.tiles[to] === WATER) ev |= EV.ON_BUBBLE;
    return ev;
  }

  /* ---- Public state API ---- */

  function toFlat(state) { return state.bears.concat(state.crates, [state.bubble]); }
  function fromFlat(p, f) {
    return { bears: f.slice(0, p.n), crates: f.slice(p.n, p.n + p.m), bubble: f[p.n + p.m] };
  }
  function initialState(p) {
    return { bears: p.bears.map(function (b) { return b.start; }), crates: p.crates.slice(), bubble: -1 };
  }
  // Crates are interchangeable, so they are sorted in the key.
  function stateKey(state) {
    var crates = state.crates.slice().sort(function (a, b) { return a - b; });
    return state.bears.concat(crates, [state.bubble + 1]).map(function (v) { return v.toString(36); }).join('.');
  }
  function decode(p, move) {
    var b = p.bearIndex[move.bear], t = TYPES.indexOf(move.type || 'step'), d = DIRS.indexOf(move.dir);
    return (b === undefined || t < 0 || d < 0) ? null : { b: b, t: t, d: d };
  }
  // Full result of a move, or null if illegal:
  // { state, events, trail } where trail lists every cell a stepping bear enters.
  function resolveMove(p, state, move) {
    var m = decode(p, move);
    if (!m) return null;
    var out = [], trail = [];
    var ev = tryMove(p, toFlat(state), m.b, m.t, m.d, out, trail);
    if (!ev) return null;
    if (m.t === 1) trail.push(out[m.b]);
    return { state: fromFlat(p, out), events: ev & ~LEGAL, trail: trail };
  }
  function applyMove(p, state, move) {
    var r = resolveMove(p, state, move);
    if (!r) throw new Error('Illegal move ' + JSON.stringify(move));
    return r.state;
  }
  function isLegal(p, state, move) { return resolveMove(p, state, move) !== null; }
  function legalMoves(p, state) {
    var s = toFlat(state), out = [], list = [];
    for (var b = 0; b < p.n; b++) {
      for (var t = 0; t < 3; t++) {
        if ((t === 1 && b !== p.ink) || (t === 2 && b !== p.dot)) continue;
        for (var d = 0; d < 4; d++) {
          if (tryMove(p, s, b, t, d, out)) list.push({ bear: p.bears[b].id, dir: DIRS[d], type: TYPES[t] });
        }
      }
    }
    return list;
  }
  function isSolved(p, state) {
    for (var i = 0; i < p.n; i++) if (state.bears[i] !== p.goals[i]) return false;
    return true;
  }
  function stars(moves, par) {
    if (moves <= par) return 3;
    return moves <= par + Math.max(2, Math.ceil(par * 0.5)) ? 2 : 1;
  }

  /* ---- BFS ----
   * opts.maxStates  give up beyond this many states (default 4,000,000)
   * opts.ban        EV mask; moves with any of these events are not explored
   * opts.trace      object that receives the raw search tables (design tools)
   * Returns { solvable, moves, path, states, aborted }.
   * If aborted is true, solvable:false means "unknown", not "impossible". */
  function solve(p, state, opts) {
    opts = opts || {};
    var maxStates = opts.maxStates || 4000000, ban = opts.ban || 0;
    if (isSolved(p, state)) return { solvable: true, moves: 0, path: [], states: 1, aborted: false };

    var n = p.n, m = p.m, len = n + m + 1, radix = p.ranks + 1;
    var exact = Math.pow(radix, len) < 9007199254740991; // key fits a double exactly
    var cap = 1 << 12, store = new Uint8Array(cap * len), parent = new Int32Array(cap), via = new Uint8Array(cap);
    var keys = exact ? new Float64Array(cap) : null;
    var hcap = 1 << 14, table = new Int32Array(hcap), seen = exact ? null : new Set();
    var cur = new Int16Array(len), out = new Int16Array(len), sorted = new Int16Array(m);
    var count = 0, i, j;

    function encode(a) {
      var k = 0, v;
      for (i = 0; i < n; i++) k = k * radix + p.rank[a[i]];
      for (i = 0; i < m; i++) {
        v = a[n + i];
        for (j = i - 1; j >= 0 && sorted[j] > v; j--) sorted[j + 1] = sorted[j];
        sorted[j + 1] = v;
      }
      if (!exact) return a.slice(0, n).join() + '|' + sorted.join() + '|' + a[len - 1];
      for (i = 0; i < m; i++) k = k * radix + p.rank[sorted[i]];
      return k * radix + (a[len - 1] < 0 ? 0 : p.rank[a[len - 1]] + 1);
    }
    function hash(k) {
      var hi = Math.floor(k / 4294967296), lo = k % 4294967296;
      var x = Math.imul(lo ^ Math.imul(hi, 0x9E3779B1), 0x85EBCA6B);
      x ^= x >>> 15; x = Math.imul(x, 0xC2B2AE35);
      return (x ^ (x >>> 13)) >>> 0;
    }
    function place(k, at) {
      var q = hash(k) & (hcap - 1);
      while (table[q]) q = (q + 1) & (hcap - 1);
      table[q] = at + 1;
    }
    function grow(a, C) { var b = new C(a.length * 2); b.set(a); return b; }
    // Adds state a unless already known.
    function add(a, par, mv) {
      var k = encode(a);
      if (exact) {
        var q = hash(k) & (hcap - 1);
        while (table[q]) {
          if (keys[table[q] - 1] === k) return;
          q = (q + 1) & (hcap - 1);
        }
        table[q] = count + 1;
      } else {
        if (seen.has(k)) return;
        seen.add(k);
      }
      if (count === cap) {
        store = grow(store, Uint8Array); parent = grow(parent, Int32Array); via = grow(via, Uint8Array);
        if (exact) keys = grow(keys, Float64Array);
        cap *= 2;
      }
      if (exact) keys[count] = k;
      for (i = 0; i < len; i++) store[count * len + i] = a[i] < 0 ? 255 : a[i];
      parent[count] = par; via[count] = mv; count++;
      if (exact && count * 2 > hcap) {
        hcap *= 2; table = new Int32Array(hcap);
        for (i = 0; i < count; i++) place(keys[i], i);
      }
    }

    add(toFlat(state), -1, 0);
    for (var head = 0; head < count; head++) {
      if (opts.trace) { opts.trace.count = count; opts.trace.len = len; opts.trace.store = store; opts.trace.parent = parent; opts.trace.via = via; }
      if (count > maxStates) return { solvable: false, moves: -1, path: null, states: count, aborted: true };
      for (var z = 0; z < len; z++) { cur[z] = store[head * len + z]; }
      if (cur[len - 1] === 255) cur[len - 1] = -1;
      for (var b = 0; b < n; b++) {
        for (var t = 0; t < 3; t++) {
          if ((t === 1 && b !== p.ink) || (t === 2 && b !== p.dot)) continue;
          for (var d = 0; d < 4; d++) {
            var ev = tryMove(p, cur, b, t, d, out);
            if (!ev || (ev & ban)) continue;
            var mv = b * 12 + t * 4 + d, won = true;
            for (var g = 0; g < n; g++) if (out[g] !== p.goals[g]) { won = false; break; }
            if (won) {
              var path = [mv];
              for (var at = head; parent[at] >= 0; at = parent[at]) path.push(via[at]);
              path = path.reverse().map(function (v) {
                return { bear: p.bears[Math.floor(v / 12)].id, dir: DIRS[v % 4], type: TYPES[Math.floor(v % 12 / 4)] };
              });
              return { solvable: true, moves: path.length, path: path, states: count, aborted: false };
            }
            add(out, head, mv);
          }
        }
      }
    }
    return { solvable: false, moves: -1, path: null, states: count, aborted: false };
  }

  /* ---- Queries for the view ---- */

  function xy(p, cell) { return [cell % p.w, Math.floor(cell / p.w)]; }
  function cellAt(p, x, y) { return (x < 0 || y < 0 || x >= p.w || y >= p.h) ? -1 : y * p.w + x; }
  // { kind, id }: kind is void|wall|floor|water|ice|switch|gate; id is 1..5 or 0.
  function tileAt(p, x, y) {
    var c = cellAt(p, x, y), t = c < 0 ? VOID : p.tiles[c];
    if (t > GATE) return { kind: 'gate', id: t - GATE };
    if (t > SWITCH) return { kind: 'switch', id: t - SWITCH };
    return { kind: ['void', 'wall', 'floor', 'water', 'ice'][t], id: 0 };
  }
  function openGates(p, state) {
    var mask = gateMask(p, state.bears), ids = [];
    for (var k = 1; k <= 5; k++) if (mask & (1 << k)) ids.push(k);
    return ids;
  }
  function bearAt(p, state, x, y) {
    var i = state.bears.indexOf(cellAt(p, x, y));
    return i < 0 ? null : p.bears[i].id;
  }
  function crateAt(p, state, x, y) { return state.crates.indexOf(cellAt(p, x, y)); }
  function bearPos(p, state, id) { return xy(p, state.bears[p.bearIndex[id]]); }

  var API = {
    DIRS: DIRS, TYPES: TYPES, BEAR_IDS: BEAR_IDS, EV: EV,
    DELTA: { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] },
    parseLevel: parseLevel, initialState: initialState, stateKey: stateKey,
    legalMoves: legalMoves, isLegal: isLegal, applyMove: applyMove, resolveMove: resolveMove,
    isSolved: isSolved, stars: stars, solve: solve,
    xy: xy, cellAt: cellAt, tileAt: tileAt, openGates: openGates,
    bearAt: bearAt, crateAt: crateAt, bearPos: bearPos
  };
  root.TactiSolver = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
