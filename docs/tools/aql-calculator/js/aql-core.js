/* AQL calculation core: ANSI/ASQ Z1.4 normal inspection, single sampling.
   Works in the browser (window.AQLCore) and in Node (module.exports). No DOM access. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AQLCore = api;
})(typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  var LETTERS = 'A B C D E F G H J K L M N P Q R'.split(' ');
  var SAMPLE_SIZE = { A: 2, B: 3, C: 5, D: 8, E: 13, F: 20, G: 32, H: 50, J: 80, K: 125, L: 200, M: 315, N: 500, P: 800, Q: 1250, R: 2000 };

  // Table I: upper limit of each lot range, and the code letters per inspection level.
  var LOT_MAX = [8, 15, 25, 50, 90, 150, 280, 500, 1200, 3200, 10000, 35000, 150000, 500000, Infinity];
  var LEVELS = ['I', 'II', 'III', 'S-1', 'S-2', 'S-3', 'S-4'];
  var CODE = {
    'S-1': 'AAAABBBBCCCCDDD',
    'S-2': 'AAABBBCCCDDDEEE',
    'S-3': 'AABBCCDDEEFFGGH',
    'S-4': 'AABCCDEEFGGHJJK',
    'I':   'AABCCDEFGHJKLMN',
    'II':  'ABCDEFGHJKLMNPQ',
    'III': 'BCDEFGHJKLMNPQR'
  };

  // Table II-A: a number is Ac (Re = Ac + 1), 'v' = down arrow, '^' = up arrow.
  var AQLS = '0.010 0.015 0.025 0.040 0.065 0.10 0.15 0.25 0.40 0.65 1.0 1.5 2.5 4.0 6.5 10 15 25 40 65 100 150 250 400 650 1000'.split(' ');
  var RAW = {
    A: 'v v v v v v v v v v v v v v 0 v v 1 2 3 5 7 10 14 21 30',
    B: 'v v v v v v v v v v v v v 0 ^ v 1 2 3 5 7 10 14 21 30 44',
    C: 'v v v v v v v v v v v v 0 ^ v 1 2 3 5 7 10 14 21 30 44 ^',
    D: 'v v v v v v v v v v v 0 ^ v 1 2 3 5 7 10 14 21 30 44 ^ ^',
    E: 'v v v v v v v v v v 0 ^ v 1 2 3 5 7 10 14 21 30 44 ^ ^ ^',
    F: 'v v v v v v v v v 0 ^ v 1 2 3 5 7 10 14 21 ^ ^ ^ ^ ^ ^',
    G: 'v v v v v v v v 0 ^ v 1 2 3 5 7 10 14 21 ^ ^ ^ ^ ^ ^ ^',
    H: 'v v v v v v v 0 ^ v 1 2 3 5 7 10 14 21 ^ ^ ^ ^ ^ ^ ^ ^',
    J: 'v v v v v v 0 ^ v 1 2 3 5 7 10 14 21 ^ ^ ^ ^ ^ ^ ^ ^ ^',
    K: 'v v v v v 0 ^ v 1 2 3 5 7 10 14 21 ^ ^ ^ ^ ^ ^ ^ ^ ^ ^',
    L: 'v v v v 0 ^ v 1 2 3 5 7 10 14 21 ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^',
    M: 'v v v 0 ^ v 1 2 3 5 7 10 14 21 ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^',
    N: 'v v 0 ^ v 1 2 3 5 7 10 14 21 ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^',
    P: 'v 0 ^ v 1 2 3 5 7 10 14 21 ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^',
    Q: '0 ^ v 1 2 3 5 7 10 14 21 ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^',
    R: '^ ^ 1 2 3 5 7 10 14 21 ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^'
  };
  var TABLE = {};
  LETTERS.forEach(function (L) {
    TABLE[L] = RAW[L].split(' ').map(function (c) { return c === 'v' || c === '^' ? c : Number(c); });
  });

  var CLASSES = ['critical', 'major', 'minor'];
  var ZERO = 'zero'; // contract rule: any defect in this class fails the lot
  var NONE = 'none'; // class not checked

  function clean(s) {
    s = String(s == null ? '' : s);
    if (s.normalize) s = s.normalize('NFKC'); // full-width digits from CJK keyboards
    return s.trim();
  }

  /* Accepts 1200, "1,200", "1.200" and "1 200" (thousands separators). */
  function parseLot(input) {
    var s = clean(input);
    if (!s) return { ok: false, error: 'empty' };
    if (/^\d{1,3}(,\d{3})+$|^\d{1,3}(\.\d{3})+$|^\d{1,3}( \d{3})+$/.test(s)) s = s.replace(/[,. ]/g, '');
    if (!/^-?\d+$/.test(s)) return { ok: false, error: 'notInteger' };
    var n = Number(s);
    if (n < 2) return { ok: false, error: 'tooSmall' };
    if (n > 999999999) return { ok: false, error: 'tooLarge' };
    return { ok: true, value: n };
  }

  /* Blank is allowed (value null = not entered yet). */
  function parseCount(input) {
    var s = clean(input);
    if (!s) return { ok: true, value: null };
    if (!/^\d{1,9}$/.test(s)) return { ok: false, error: 'badCount' };
    return { ok: true, value: Number(s) };
  }

  function rangeIndex(lot) {
    if (typeof lot !== 'number' || !isFinite(lot) || Math.floor(lot) !== lot || lot < 2) return -1;
    for (var i = 0; i < LOT_MAX.length; i++) if (lot <= LOT_MAX[i]) return i;
    return -1;
  }
  function lotRange(lot) {
    var i = rangeIndex(lot);
    return i < 0 ? null : { min: i ? LOT_MAX[i - 1] + 1 : 2, max: LOT_MAX[i] === Infinity ? null : LOT_MAX[i] };
  }
  function codeLetter(lot, level) {
    var i = rangeIndex(lot);
    return i < 0 || !Object.prototype.hasOwnProperty.call(CODE, level) ? null : CODE[level].charAt(i);
  }

  /* Follow arrows from a code letter to the plan that is really used. */
  function resolveCell(letter, aql) {
    var col = AQLS.indexOf(String(aql)), row = LETTERS.indexOf(letter);
    if (col < 0 || row < 0) return null;
    var cell = TABLE[letter][col], arrow = '', step = 0, r = row;
    if (cell === 'v') { arrow = 'down'; step = 1; } else if (cell === '^') { arrow = 'up'; step = -1; }
    while (step && typeof TABLE[LETTERS[r]][col] !== 'number') {
      r += step;
      if (r < 0 || r >= LETTERS.length) return null;
    }
    var used = LETTERS[r], ac = TABLE[used][col];
    return { letter: letter, aql: String(aql), arrow: arrow, usedLetter: used, n: SAMPLE_SIZE[used], ac: ac, re: ac + 1 };
  }

  function plan(lot, level, aql) {
    var code = codeLetter(lot, level);
    if (!code) return null;
    var p = resolveCell(code, aql);
    if (!p) return null;
    p.full = p.n >= lot;            // sample size equals or exceeds lot size -> 100 % inspection
    p.inspect = p.full ? lot : p.n; // pieces to inspect
    return p;
  }

  function verdict(p, defects) { return defects >= p.re ? 'fail' : 'pass'; }

  /* o = { lot, level, aql: {critical, major, minor}, found: {critical, major, minor} }
     found values: whole number, or null when not entered yet. */
  function evaluate(o) {
    var code = codeLetter(o.lot, o.level);
    if (!code) return null;
    var out = { lot: o.lot, level: o.level, code: code, codeN: SAMPLE_SIZE[code], range: lotRange(o.lot), classes: {}, active: [] };
    var sizes = [];
    CLASSES.forEach(function (c) {
      var a = o.aql[c];
      if (a == null || a === NONE) return;
      var p = a === ZERO ? { zero: true, aql: ZERO, arrow: '', ac: 0, re: 1 } : plan(o.lot, o.level, a);
      if (!p) return;
      out.classes[c] = p;
      out.active.push(c);
      if (!p.zero) sizes.push(p.inspect);
    });
    out.inspect = sizes.length ? Math.max.apply(null, sizes) : Math.min(out.codeN, o.lot);
    out.full = out.inspect >= o.lot;
    out.differ = sizes.length > 1 && Math.min.apply(null, sizes) !== out.inspect;
    var fails = 0, missing = 0;
    out.active.forEach(function (c) {
      var p = out.classes[c], f = o.found ? o.found[c] : null;
      if (p.zero) { p.inspect = out.inspect; p.full = out.full; }
      p.found = f == null ? null : f;
      p.result = f == null ? 'pending' : verdict(p, f);
      if (p.result === 'fail') fails++;
      if (p.result === 'pending') missing++;
    });
    out.verdict = fails ? 'fail' : missing || !out.active.length ? 'pending' : 'pass';
    return out;
  }

  return {
    LETTERS: LETTERS, SAMPLE_SIZE: SAMPLE_SIZE, LEVELS: LEVELS, LOT_MAX: LOT_MAX, AQLS: AQLS, TABLE: TABLE,
    CLASSES: CLASSES, ZERO: ZERO, NONE: NONE,
    parseLot: parseLot, parseCount: parseCount, lotRange: lotRange, codeLetter: codeLetter,
    resolveCell: resolveCell, plan: plan, verdict: verdict, evaluate: evaluate
  };
});
