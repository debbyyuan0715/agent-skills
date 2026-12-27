/* Five Bears Tacti-Paws - gamepad polling. Every action fires once per press: buttons are
 * edge-triggered and a stick or trigger has to be released before it fires again. */
(function (root) {
  'use strict';
  var MAP = { 0: 'a', 1: 'b', 2: 'x', 3: 'y', 4: 'lb', 5: 'rb', 6: 'lt', 7: 'rt', 8: 'select', 9: 'start', 12: 'U', 13: 'D', 14: 'L', 15: 'R' };
  var held = {}, seen = false;
  function pads() { try { return root.navigator.getGamepads ? root.navigator.getGamepads() || [] : []; } catch (e) { return []; } }
  // Calls fn(action) for each fresh press. Returns true while a controller is connected.
  function poll(fn) {
    var list = pads(), any = false;
    for (var i = 0; i < list.length; i++) {
      var p = list[i]; if (!p || p.connected === false) { delete held[i]; continue; }
      any = true; var fresh = !held[i], h = held[i] || (held[i] = {}), k, now, b, ax = p.axes || [];
      for (k in MAP) { b = p.buttons[k]; now = !!b && (b.pressed || b.value > (h[k] ? 0.25 : 0.55)); if (now && !h[k] && !fresh) fire(fn, MAP[k]); h[k] = now; }
      // Left stick: one step per push, whichever axis dominates.
      var x = ax[0] || 0, y = ax[1] || 0, m = Math.max(Math.abs(x), Math.abs(y));
      if (m < 0.35) h.stick = 0; else if (m > 0.6 && !h.stick) { h.stick = 1; if (!fresh) fire(fn, Math.abs(x) > Math.abs(y) ? (x > 0 ? 'R' : 'L') : (y > 0 ? 'D' : 'U')); }
    }
    return any;
  }
  function fire(fn, a) { seen = true; fn(a); }
  root.TactiPad = { poll: poll, used: function () { return seen; } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
