/* Five Bears Tacti-Paws - progress: save format, v1 migration, unlock rules, achievements, settings.
 * Pure data, no DOM. The game decides where the string is stored. */
(function (root) {
  'use strict';
  var PER = 10, NEED = 6, AHEAD = 3; // levels per chapter, clears that open the next chapter, open uncleared levels in a chapter
  var DEFAULT_SET = { master: 1, bgm: 0.8, sfx: 0.9, fast: false, gfx: 'auto' };

  var CAST = ['pop', 'dot', 'mochi', 'ink', 'bao'];

  function create(LEVELS) {
    // N counts the main game only; bonus levels (chapter 6) follow it and never touch chapters, totals or trophies.
    var ALL = LEVELS.length, N = LEVELS.filter(function (l) { return !l.bonus; }).length, CH = N / PER, V1 = {}, BONUS = ALL > N ? N + 1 : 0;
    LEVELS.forEach(function (l) { if (l.v1) V1[l.v1] = l.id; });
    var D = { v: 2, t: 0, stars: {}, best: {}, clean: {}, ach: {}, stat: { undo: 0, turn: 0 }, last: 1, grant: 1, muted: false, ngu: 0, ng: false, ngs: 0, emo: {}, enc: {}, par: 0, set: Object.assign({}, DEFAULT_SET) };

    function num(v, lo, hi, d) { v = +v; return v >= lo && v <= hi ? v : d; }
    // Merging only ever adds progress, so a local and a cloud copy can both be applied in any order.
    function merge(str) {
      var d, old, k, id; try { d = JSON.parse(str || '{}') || {}; } catch (e) { return false; }
      if (typeof d !== 'object' || !(d.stars || d.set || d.last)) return false;
      old = d.v !== 2; // the 30-level release: ids moved, everything was unlocked
      function to(n) { return old ? V1[n] || 0 : +n; }
      for (k in d.stars || {}) { id = to(k); if (id >= 1 && id <= ALL) { D.stars[id] = Math.max(D.stars[id] || 0, num(d.stars[k] | 0, 1, 3, 0)); if (!D.stars[id]) delete D.stars[id]; } }
      for (k in d.best || {}) { id = to(k); if (id >= 1 && id <= ALL && d.best[k] > 0) D.best[id] = Math.min(D.best[id] || 1e9, d.best[k] | 0); }
      var top = 0; for (k in D.stars) if (+k <= N) top = Math.max(top, +k);
      if (old) { if (top) D.grant = Math.max(D.grant, Math.ceil(top / PER)); }
      else {
        for (k in d.clean || {}) if (+k >= 1 && +k <= N) D.clean[k] = 1;
        for (k in d.ach || {}) if (byId[k]) D.ach[k] = 1;
        if (d.ngu) D.ngu = 1; if (d.ngs) D.ngs = 1;
        D.stat.undo = Math.max(D.stat.undo, num(d.stat && d.stat.undo, 0, 1e9, 0)); D.stat.turn = Math.max(D.stat.turn, num(d.stat && d.stat.turn, 0, 1e9, 0)); D.grant = Math.max(D.grant, num(d.grant, 1, CH, 1) | 0);
      }
      // v2.1 secrets: absent from older saves, and ignored by older builds.
      CAST.forEach(function (q) { if (d.emo && d.emo[q]) D.emo[q] = 1; }); for (k in d.enc || {}) if (+k >= 1 && +k <= CH) D.enc[+k] = 1; D.par = Math.max(D.par, num(d.par, 0, 1e9, 0) | 0);
      // Preferences follow whichever copy was written last.
      if ((d.t || 0) >= D.t) {
        D.t = d.t || 0; D.muted = !!d.muted; id = to(d.last); if (id >= 1 && id <= ALL) D.last = id; if (typeof d.ng === 'boolean') D.ng = d.ng;
        var s = d.set || {}; ['master', 'bgm', 'sfx'].forEach(function (q) { D.set[q] = num(s[q], 0, 1, D.set[q]); }); if (typeof s.fast === 'boolean') D.set.fast = s.fast; if (['auto', 'high', 'low'].indexOf(s.gfx) >= 0) D.set.gfx = s.gfx;
      }
      ngUnlocked(); return true;
    }
    function dump(now) { D.t = Math.max(D.t + 1, now || 0); return JSON.stringify(D); }

    /* ---- progress ---- */
    function cleared(n) { return (D.stars[n] || 0) > 0; }
    function crown(n) { return D.best[n] > 0 && D.best[n] <= LEVELS[n - 1].par; }
    function chapter(c) { // c = 1..5
      var o = { id: c, stars: 0, clears: 0, crowns: 0, maxStars: PER * 3, need: NEED };
      for (var i = 1; i <= PER; i++) { var n = (c - 1) * PER + i; o.stars += D.stars[n] || 0; if (cleared(n)) o.clears++; if (crown(n)) o.crowns++; }
      o.complete = o.clears === PER; o.crown = o.crowns === PER; return o;
    }
    function chapterOpen(c) { return c <= D.grant || chapter(c - 1).clears >= NEED || chapter(c).clears > 0; }
    function open(n) {
      if (n < 1 || n > ALL) return false; if (cleared(n)) return true; if (n > N) return total().clears === N;
      var c = Math.ceil(n / PER); if (!chapterOpen(c)) return false;
      for (var i = (c - 1) * PER + 1, wait = 0; i < n; i++) if (!cleared(i)) wait++;
      return wait < AHEAD;
    }
    function total() { var o = { stars: 0, clears: 0, crowns: 0, maxStars: N * 3, levels: N }; for (var c = 1; c <= CH; c++) { var q = chapter(c); o.stars += q.stars; o.clears += q.clears; o.crowns += q.crowns; } return o; }
    // NG+ opens with the last main level, and stays open.
    function ngUnlocked() { if (!D.ngu && (cleared(N) || total().clears === N)) D.ngu = 1; return !!D.ngu; }
    // Returns what changed, for the win card.
    function win(n, moves, stars, usedHint) {
      var main = n <= N, had = crown(n), hadCh = main && chapter(Math.ceil(n / PER)).crown, hadNg = ngUnlocked(), hadBonus = BONUS && open(BONUS);
      D.stars[n] = Math.max(D.stars[n] || 0, stars); D.best[n] = Math.min(D.best[n] || 1e9, moves); if (!usedHint && main) D.clean[n] = 1; if (n < ALL && open(n + 1)) D.last = n + 1; else D.last = n;
      return { crown: crown(n), newCrown: !had && crown(n), chapterCrown: main && !hadCh && chapter(Math.ceil(n / PER)).crown, ngPlus: !hadNg && ngUnlocked(), bonus: !!BONUS && !hadBonus && open(BONUS) };
    }

    /* ---- secrets: each returns true the first time ---- */
    function emote(id) { if (CAST.indexOf(id) < 0 || D.emo[id]) return false; D.emo[id] = 1; return true; }
    function seeEncore(c) { if (!(c >= 1 && c <= CH) || D.enc[c]) return false; D.enc[c] = 1; return true; }
    function parade() { return ++D.par; }

    /* ---- achievements: id, icon, name, and progress as [have, goal] ---- */
    function best(f) { var m = 0; for (var c = 1; c <= CH; c++) m = Math.max(m, chapter(c)[f]); return m; }
    var ACH = [
      { id: 'first', icon: 'paw', name: 'First Pawprint', p: function () { return [total().clears, 1]; } },
      { id: 'turn', icon: 'rotR', name: 'Full Turn', p: function () { return [D.stat.turn, 4]; } },
      { id: 'undo', icon: 'undo', name: 'Second Thoughts', p: function () { return [D.stat.undo, 30]; } },
      { id: 'clean', icon: 'nose', name: 'Trust Your Nose', p: function () { return [Object.keys(D.clean).length, 10]; } },
      { id: 'chapter', icon: 'flag', name: 'Chapter Closed', p: function () { return [best('clears'), PER]; } },
      { id: 'team', icon: 'team', name: 'All Five Together', p: function () { return [LEVELS.some(function (l) { return !l.bonus && l.bears.length === 5 && cleared(l.id); }) ? 1 : 0, 1]; } },
      { id: 'par25', icon: 'star', name: 'Par Master', p: function () { return [total().crowns, 25]; } },
      { id: 'crown', icon: 'crown', name: 'Perfect Chapter', p: function () { return [best('crowns'), PER]; } },
      { id: 'all', icon: 'home', name: 'Everybody Home', p: function () { return [total().clears, N]; } },
      { id: 'gold', icon: 'trophy', name: 'Golden Paws', p: function () { return [total().crowns, N]; } },
      { id: 'keeper', icon: 'heartpaw', name: 'Secret Keeper', p: function () { return [Object.keys(D.emo).length, CAST.length]; } },
      { id: 'explorer', icon: 'compass', name: 'Encore Explorer', p: function () { return [Object.keys(D.enc).length, CH]; } }
    ], byId = {}; ACH.forEach(function (a) { byId[a.id] = a; });
    function check() { return ACH.filter(function (a) { var q = a.p(); if (D.ach[a.id] || q[0] < q[1]) return false; D.ach[a.id] = 1; return true; }); }
    function list() { return ACH.map(function (a) { var q = a.p(); return { id: a.id, icon: a.icon, name: a.name, have: Math.min(q[0], q[1]), goal: q[1], unlocked: !!D.ach[a.id] }; }); }

    return { data: D, merge: merge, dump: dump, cleared: cleared, crown: crown, chapter: chapter, chapterOpen: chapterOpen, open: open, total: total, win: win, check: check, list: list, PER: PER, CHAPTERS: CH, MAIN: N, BONUS: BONUS, ngUnlocked: ngUnlocked, emote: emote, seeEncore: seeEncore, parade: parade };
  }
  root.TactiMeta = { create: create, DEFAULT_SET: DEFAULT_SET };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TactiMeta;
})(typeof globalThis !== 'undefined' ? globalThis : this);
