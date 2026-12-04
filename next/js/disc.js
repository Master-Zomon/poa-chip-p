/*
 * ████████████████████████████████████████████████████████████████████
 * ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
 * ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
 * ██████╗ ██╗ ██████╗ ██╗██╗   ██╗ █████╗ ████████╗ █████╗ ██████╗
 * ██╔══██╗██║██╔════╝ ██║██║   ██║██╔══██╗╚══██╔══╝██╔══██╗██╔══██╗
 * ██║  ██║██║██║  ███╗██║██║   ██║███████║   ██║   ███████║██████╔╝
 * ██║  ██║██║██║   ██║██║╚██╗ ██╔╝██╔══██║   ██║   ██╔══██║██╔══██╗
 * ██████╔╝██║╚██████╔╝██║ ╚████╔╝ ██║  ██║   ██║   ██║  ██║██║  ██║
 * ╚═════╝ ╚═╝ ╚═════╝ ╚═╝  ╚═══╝  ╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝
 * ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
 * ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
 * ████████████████████████████████████████████████████████████████████
 *
 *  ◈ Another master codex from Digivatar
 *  ◈ Avant-garde digital visual world-building and music artist
 *  ◈ github.com/Master-Zomon  |  digivatar.com
 * ─────────────────────────────────────────────────────────────────── */
// ◈ DIGIVATAR — poa-chip-p — disc.js
// Circuit disc as a pure dot matrix (fix 14b): every lit cell sits on the even grid, so every pixel has a
// one-cell gap on all sides. The disc turns in grid-snapped steps; signals fly out one dot per step and fade

// ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  C I R C U I T  D I S C  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
// Dot-matrix disc: every lit cell on the even grid, signals step one dot at a time.
//
(function () {
  'use strict';
  var C = 22, RIM = '#FF2BB0', RIM2 = '#9C1C78', DIE = '#0B170B', TR = '#139A24', P1 = '#39FF14', P2 = '#C4FFB0';
  var FADE = [P2, P1, P1, TR, TR, '#0E3A14'];      // signal colours from centre outwards
  var PULSE = [TR, P1, P2, P1];
  var D8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  var traces = [];                                 // in half-units (1 = 2 cells)
  for (var i = 0; i < 8; i++) {
    var d = D8[i], e = D8[(i + 1) % 8], path = [], s;
    for (s = 1; s <= 4; s++) path.push([s * d[0], s * d[1]]);
    for (s = 1; s <= 3; s++) path.push([4 * d[0] + s * e[0], 4 * d[1] + s * e[1]]);
    traces.push(path);
  }
  var still = [];                                  // rim + die dots (rotation-invariant enough to keep fixed)
  for (var y = -11; y <= 11; y++) for (var x = -11; x <= 11; x++) {
    var r = Math.sqrt(x * x + y * y) * 2;
    if (r > 22.4) continue;
    still.push({ x: x, y: y, col: r >= 20.4 ? RIM : r >= 18.6 ? RIM2 : DIE, side: x < 0 ? -1 : x > 0 ? 1 : 0 });
  }
  function snap(hx, hy, th) { var c = Math.cos(th), s = Math.sin(th); return [Math.round(hx * c - hy * s), Math.round(hx * s + hy * c)]; }
  /* ctx: 2d context; ox, oy: top-left of the 45-cell box; R(ctx,x,y,w,h) integer fill; o: {th, step, build, slide, still} */
  window.POA_DISC = function (ctx, R, ox, oy, U, o) {
    var th = o.th || 0, step = o.step || 0, build = o.build == null ? 1 : o.build, slide = o.slide || 0, occ = {};
    function dot(hx, hy, col, side) {
      var k = hx + ',' + hy; occ[k] = col;
      ctx.fillStyle = col; R(ctx, ox + (C + 2 * hx) * U + (side || 0) * slide, oy + (C + 2 * hy) * U, U, U);
    }
    var sideOf = function (hx) { return hx < 0 ? -1 : hx > 0 ? 1 : 0; };
    for (var i = 0; i < still.length; i++) {
      var q = still[i], thr = ((q.x * 7 + q.y * 13) & 15) / 17; if (build < thr) continue;
      if (q.col === DIE && occ[q.x + ',' + q.y]) continue; dot(q.x, q.y, q.col, sideOf(q.x));
    }
    if (build < 0.9) return;
    var t, p, cells = [];
    for (t = 0; t < traces.length; t++) {
      var row = [], seen = {};
      for (p = 0; p < traces[t].length; p++) { var sc = snap(traces[t][p][0], traces[t][p][1], th), k = sc[0] + ',' + sc[1]; if (seen[k] || Math.sqrt(sc[0] * sc[0] + sc[1] * sc[1]) * 2 > 18.4) continue; seen[k] = 1; row.push(sc); dot(sc[0], sc[1], TR, sideOf(sc[0])); }
      cells.push(row);
    }
    if (!o.still) for (t = 0; t < cells.length; t++) {
      var L = cells[t].length, cyc = L + 4;
      for (var g = 0; g < 2; g++) {
        var pos = (step + t * 3 + g * Math.ceil(cyc / 2)) % cyc; if (pos >= L) continue;
        var cc = cells[t][pos], f = FADE[Math.min(FADE.length - 1, Math.floor(pos / L * FADE.length))]; dot(cc[0], cc[1], f, sideOf(cc[0]));
      }
    }
    ctx.fillStyle = o.still ? P1 : PULSE[step % PULSE.length]; R(ctx, ox + C * U, oy + C * U, U, U);
  };
  window.POA_DISC_CELLS = 45;
})();

// ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  S T A T I C  D I S C  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
// Reduced motion: the same disc, still, with a lit centre, in the downloads section.
//
(function () {
  if (document.documentElement.classList.contains('js-motion') || !window.POA_DISC) return;
  var host = document.querySelector('#downloads .wrap'); if (!host) return;
  var U = 4, n = window.POA_DISC_CELLS, dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1)), cv = document.createElement('canvas');
  cv.className = 'disc-static'; cv.setAttribute('aria-hidden', 'true'); cv.width = n * U * dpr; cv.height = n * U * dpr; cv.style.width = n * U + 'px'; cv.style.height = n * U + 'px';
  var c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
  var R = function (ctx, x, y, w, h) { ctx.fillRect(Math.round(x * dpr), Math.round(y * dpr), Math.round(w * dpr), Math.round(h * dpr)); };
  window.POA_DISC(c, R, 0, 0, U, { still: true });
  host.insertBefore(cv, host.firstChild);
})();

// If this codex helped you — donate to starving artist digivatar.eth
// ◈ end of codex — Digivatar
