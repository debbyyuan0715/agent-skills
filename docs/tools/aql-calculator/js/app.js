(function () {
  'use strict';
  var C = window.AQLCore, DICT = window.AQL_I18N, KEY = 'aql-lang';
  var $ = function (id) { return document.getElementById(id); };
  var lang = pickLang(), showAll = false, rows = {}, lastSpot = '';

  function pickLang() {
    var s = null;
    try { s = localStorage.getItem(KEY); } catch (e) { /* storage blocked */ }
    if (Object.prototype.hasOwnProperty.call(DICT, s || '')) return s;
    var n = (navigator.language || 'en').toLowerCase();
    return n.indexOf('zh') === 0 ? 'zh-TW' : /^(id|in)\b/.test(n) ? 'id' : 'en';
  }
  function t(key, v) {
    return DICT[lang][key].replace(/\{(\w+)\}/g, function (m, k) { return v && k in v ? v[k] : m; });
  }
  function num(n) { return n.toLocaleString(lang === 'id' ? 'id-ID' : lang === 'en' ? 'en-US' : 'zh-TW'); }
  function range(r) { return r.max ? num(r.min) + '–' + num(r.max) : t('over', { min: num(r.min) }); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function icon(kind) {
    var d = { pass: 'M5 13l5 5L20 7', fail: 'M6 6l12 12M18 6L6 18', pending: 'M6 12h.01M12 12h.01M18 12h.01' }[kind];
    var s = el('span', 'ico');
    s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
    return s;
  }

  /* ---- Build the parts that never change ---- */
  function fillSelect(c) {
    var s = $('aql-' + c), keep = s.value, opts = [];
    if (c === 'critical') opts.push([C.ZERO, t('optZero')]);
    C.AQLS.forEach(function (a) { opts.push([a, a]); });
    opts.push([C.NONE, t('optNone')]);
    s.textContent = '';
    var def = { critical: C.ZERO, major: '2.5', minor: '4.0' }[c];
    opts.forEach(function (o) { s.add(new Option(o[1], o[0], o[0] === def, o[0] === (keep || def))); });
  }
  function buildRow(c) {
    var r = el('div', 'row'); r.id = 'row-' + c; r.setAttribute('role', 'group');
    var name = el('div', 'name'), h = el('h3'); h.id = 'name-' + c; name.append(h, el('span', 'tag'));
    r.setAttribute('aria-labelledby', h.id);
    r.append(name);
    ['n', 'ac', 're'].forEach(function (k) {
      var d = el('div', 'stat ' + k); d.append(el('span', 'cap'), el('b')); r.append(d);
    });
    var f = el('div', 'found'), cap = el('label', 'cap'), box = el('div', 'stepper');
    var minus = el('button', '', '−'), plus = el('button', '', '+'), input = el('input');
    minus.type = plus.type = 'button';
    input.type = 'text'; input.inputMode = 'numeric'; input.autocomplete = 'off'; input.maxLength = 9;
    input.id = 'found-' + c; cap.htmlFor = input.id; input.setAttribute('aria-describedby', 'err-' + c);
    box.append(minus, input, plus); f.append(cap, box);
    var res = el('div', 'res'), err = el('p', 'err'), note = el('p', 'arrow');
    err.id = 'err-' + c; err.hidden = true; err.setAttribute('role', 'alert');
    r.append(f, res, err, note);
    function step(d) {
      var p = C.parseCount(input.value);
      input.value = Math.max(0, (p.ok && p.value || 0) + d);
      render();
    }
    minus.onclick = function () { step(-1); };
    plus.onclick = function () { step(1); };
    input.oninput = render;
    $('rows').append(r);
    rows[c] = { row: r, input: input, minus: minus, plus: plus, err: err, note: note, res: res };
  }

  /* ---- Render ---- */
  function setError(input, box, key) {
    box.hidden = !key;
    var msg = key ? t(key) : '';
    if (box.textContent !== msg) box.textContent = msg;
    if (key) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  }

  function render() {
    var lot = C.parseLot($('lot').value);
    setError($('lot'), $('lotErr'), lot.ok ? '' : lot.error);
    $('body').hidden = $('detail').hidden = !lot.ok;
    $('blank').hidden = lot.ok;
    $('blank').textContent = lot.ok ? '' : t('blank');
    if (!lot.ok) { lastSpot = ''; return; }

    var o = { lot: lot.value, level: document.querySelector('input[name=level]:checked').value, aql: {}, found: {} };
    C.CLASSES.forEach(function (c) {
      var p = C.parseCount(rows[c].input.value);
      o.aql[c] = $('aql-' + c).value;
      setError(rows[c].input, rows[c].err, p.ok || o.aql[c] === C.NONE ? '' : p.error);
      o.found[c] = p.ok ? p.value : null;
    });
    var r = C.evaluate(o);

    $('inspectLabel').textContent = t(r.full ? 'inspectAll' : 'inspect');
    $('inspectN').textContent = num(r.inspect);
    $('inspectOf').textContent = r.full ? t('ofAll') : t('of', { lot: num(r.lot) });
    $('code').textContent = r.code;
    $('range').textContent = t('range', { range: range(r.range) });
    C.CLASSES.forEach(function (c) { renderRow(c, r); });
    renderVerdict(r);
    renderNotices(r);
    renderSteps(r);
    renderTable(r);
  }

  function vars(c, p, r) {
    return { cls: t(c), aql: p.aql, L: r.code, U: p.usedLetter, n: num(p.n || p.inspect), n0: num(r.codeN), ac: p.ac, re: p.re, lot: num(r.lot) };
  }

  function renderRow(c, r) {
    var p = r.classes[c], x = rows[c], q = function (s) { return x.row.querySelector(s); };
    x.row.className = 'row ' + (p ? p.result : 'off');
    q('h3').textContent = t(c);
    q('.tag').textContent = !p ? t('offTag') : p.zero ? t('zeroTag') : t('aqlTag', { aql: p.aql });
    if (!p) { x.note.textContent = ''; return; }
    [['n', 'sample', num(p.inspect)], ['ac', 'ac', p.ac], ['re', 're', p.re]].forEach(function (s) {
      q('.' + s[0] + ' .cap').textContent = t(s[1]);
      q('.' + s[0] + ' b').textContent = s[2];
    });
    q('.found .cap').textContent = t('found');
    x.input.setAttribute('aria-label', t('foundFor', { cls: t(c) }));
    x.minus.setAttribute('aria-label', t('less', { cls: t(c) }));
    x.plus.setAttribute('aria-label', t('more', { cls: t(c) }));
    x.res.replaceChildren(icon(p.result), el('span', '', t(p.result)));
    var notes = [];
    if (p.arrow) notes.push(t(p.arrow, vars(c, p, r)));
    if (p.full && !p.zero) notes.push(t('fullTag', vars(c, p, r)));
    x.note.textContent = notes.join(' ');
  }

  function join(a) { return a.join(lang === 'zh-TW' ? '、' : ', '); }

  function renderVerdict(r) {
    var v = $('verdict'), text;
    if (r.verdict === 'pass') text = t('vPassText');
    else if (r.verdict === 'fail') {
      text = r.active.filter(function (c) { return r.classes[c].result === 'fail'; }).map(function (c) {
        return t('failReason', { cls: t(c), f: num(r.classes[c].found), re: r.classes[c].re });
      }).join(' ');
    } else if (!r.active.length) text = t('vNone');
    else text = t('vPendingText', { list: join(r.active.filter(function (c) { return r.classes[c].result === 'pending'; }).map(function (c) { return t(c); })) });
    var title = t({ pass: 'vPass', fail: 'vFail', pending: 'vPending' }[r.verdict]);
    v.className = 'verdict ' + r.verdict;
    if (v.dataset.text === title + text) return; // avoid repeating the same announcement
    v.dataset.text = title + text;
    var d = el('div'); d.append(el('strong', '', title), el('span', '', text));
    v.replaceChildren(icon(r.verdict), d);
  }

  function renderNotices(r) {
    var list = [], real = r.active.filter(function (c) { return !r.classes[c].zero; });
    if (r.differ) list.push(t('nDiffer', { n: num(r.inspect), list: join(real.map(function (c) { return t(c) + ' ' + num(r.classes[c].inspect); })) }));
    if (real.some(function (c) { return r.classes[c].full; })) list.push(t('nFull'));
    if (real.some(function (c) { return Number(r.classes[c].aql) > 10; })) list.push(t('nHigh'));
    $('notices').replaceChildren.apply($('notices'), list.map(function (s) { return el('li', '', s); }));
  }

  function renderSteps(r) {
    var s = [t('s1', { lot: num(r.lot), range: range(r.range), level: r.level, L: r.code }), t('s2', { L: r.code, n: num(r.codeN) })];
    r.active.forEach(function (c) {
      var p = r.classes[c], v = vars(c, p, r);
      s.push(p.zero ? t('sZero') : t(p.arrow === 'down' ? 'sDown' : p.arrow === 'up' ? 'sUp' : 'sPlan', v) + (p.full ? ' ' + t('sFull', v) : ''));
    });
    s.push(t('sEnd'));
    $('steps').replaceChildren.apply($('steps'), s.map(function (x) { return el('li', '', x); }));
  }

  /* Smallest window of at least `min` items around [lo, hi], with one item of margin. */
  function span(lo, hi, min, len) {
    lo = Math.max(0, lo - 1); hi = Math.min(len - 1, hi + 1);
    while (hi - lo + 1 < min) { if (lo > 0) lo--; if (hi - lo + 1 < min && hi < len - 1) hi++; }
    return [lo, hi];
  }

  function renderTable(r) {
    var codeRow = C.LETTERS.indexOf(r.code), marks = {}, tags = {}, usedRows = {}, rs = [codeRow], cs = [];
    r.active.forEach(function (c) {
      var p = r.classes[c]; if (p.zero) return;
      var col = C.AQLS.indexOf(p.aql), to = C.LETTERS.indexOf(p.usedLetter), d = to > codeRow ? 1 : -1;
      cs.push(col); rs.push(to); usedRows[to] = 1;
      (tags[col] = tags[col] || []).push(t(c));
      for (var i = codeRow; i !== to; i += d) marks[i + ',' + col] = i === codeRow ? 'start' : 'path';
      marks[to + ',' + col] = 'used';
    });
    if (!cs.length) cs.push(C.AQLS.indexOf('2.5'));
    // Rebuild only when the plan changed, so typing defect counts keeps the user's scroll position.
    var spot = JSON.stringify([lang, showAll, codeRow, marks, tags]);
    if (spot === lastSpot) return;
    lastSpot = spot;
    var nr = C.LETTERS.length, nc = C.AQLS.length;
    var R = showAll ? [0, nr - 1] : span(Math.min.apply(null, rs), Math.max.apply(null, rs), 7, nr);
    var K = showAll ? [0, nc - 1] : span(Math.min.apply(null, cs), Math.max.apply(null, cs), 11, nc);

    var table = el('table'); table.id = 'table';
    table.append(el('caption', 'vh', t('tCaption')));
    var head = el('thead'), tr = el('tr'), i, k, th;
    ['tLetter', 'tSize'].forEach(function (key, j) { th = el('th', 'fix f' + j, t(key)); th.scope = 'col'; tr.append(th); });
    for (k = K[0]; k <= K[1]; k++) {
      th = el('th', tags[k] ? 'on' : ''); th.scope = 'col';
      th.append(el('span', 'cls', tags[k] ? tags[k].join(' + ') : ''), el('span', '', C.AQLS[k]));
      tr.append(th);
    }
    head.append(tr); table.append(head);
    var body = el('tbody');
    for (i = R[0]; i <= R[1]; i++) {
      var L = C.LETTERS[i];
      tr = el('tr', i === codeRow ? 'code' : usedRows[i] ? 'target' : '');
      th = el('th', 'fix f0', L); th.scope = 'row';
      tr.append(th, el('td', 'fix f1', num(C.SAMPLE_SIZE[L])));
      for (k = K[0]; k <= K[1]; k++) {
        var v = C.TABLE[L][k], td = el('td', marks[i + ',' + k] || '');
        if (typeof v === 'number') td.textContent = v + ' / ' + (v + 1);
        else { var a = el('span', 'ar', v === 'v' ? '↓' : '↑'); a.setAttribute('role', 'img'); a.setAttribute('aria-label', t(v === 'v' ? 'tDown' : 'tUp')); td.append(a); }
        tr.append(td);
      }
      body.append(tr);
    }
    table.append(body);
    $('table').replaceWith(table);
    $('full').textContent = t(showAll ? 'showPart' : 'showAll');
    $('full').setAttribute('aria-pressed', String(showAll));

    centre();
  }
  /* Scroll the used cells into the middle of the visible part, on a column edge. */
  function centre() {
    var box = $('scroller'), u = box.querySelectorAll('td.used');
    box.scrollLeft = 0; // sticky cells report shifted offsets while scrolled
    if (!u.length) return;
    var fixed = box.querySelector('.f1'), left = fixed.offsetLeft + fixed.offsetWidth, a = Infinity, b = 0;
    u.forEach(function (e) { a = Math.min(a, e.offsetLeft); b = Math.max(b, e.offsetLeft + e.offsetWidth); });
    var w = u[0].offsetWidth, spare = Math.floor((box.clientWidth - left - (b - a)) / w / 2);
    box.scrollLeft = a - left - Math.max(0, spare) * w;
  }

  function setLang(l) {
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* storage blocked */ }
    applyLang();
  }
  function applyLang() {
    document.documentElement.lang = lang;
    document.title = t('title');
    document.querySelectorAll('[data-i18n]').forEach(function (e) { e.textContent = t(e.dataset.i18n); });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (e) { e.setAttribute('aria-label', t(e.dataset.i18nAria)); });
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    C.CLASSES.forEach(fillSelect);
    render();
  }

  C.CLASSES.forEach(buildRow);
  document.querySelectorAll('[data-lang]').forEach(function (b) { b.onclick = function () { setLang(b.dataset.lang); }; });
  $('form').addEventListener('input', render);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('form').addEventListener('reset', function () {
    C.CLASSES.forEach(function (c) { rows[c].input.value = ''; });
    setTimeout(render, 0); // after the browser restores the defaults
  });
  $('full').onclick = function () { showAll = !showAll; render(); };
  var width = innerWidth;
  addEventListener('resize', function () { if (innerWidth !== width) { width = innerWidth; if (!$('detail').hidden) centre(); } });
  applyLang();
})();
