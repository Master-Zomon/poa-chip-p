/*
 * ◈ DIGIVATAR — poa-chip-p — reveal.js
 * Signature entrances for every section after the hero and the X-ray. Vanilla JS, no libraries.
 * Pixel art is drawn on integer device-pixel cells (canvas) or shown with image-rendering: pixelated.
 * Animated CSS properties: transform and opacity only. Reduced motion / no-JS: this file does nothing.
 */
(function () {
  'use strict';
  var D = window.POA_CHIP, root = document.documentElement;
  if (!D || !root.classList.contains('js-motion')) return;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var easeOut = function (t) { return 1 - (1 - t) * (1 - t); };
  var easeIn = function (t) { return t * t; };
  var easeInOut = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var easeOutBack = function (t, s) { s = s || 1.70158; var u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var hs = function (a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var DPR = Math.max(1, window.devicePixelRatio || 1), vw = innerWidth, vh = innerHeight;
  var PAL = D.pal, ROWS = D.rows, WORD = D.word;
  var MONO = 'ui-monospace, "DejaVu Sans Mono", "Liberation Mono", Consolas, monospace';
  var bayer = (function () { function up(m) { var n = m.length, o = [], q = [[0, 2], [3, 1]]; for (var y = 0; y < 2 * n; y++) { o[y] = []; for (var x = 0; x < 2 * n; x++) o[y][x] = 4 * m[y % n][x % n] + q[Math.floor(y / n)][Math.floor(x / n)]; } return o; } return up(up([[0, 2], [3, 1]])); })();

  function R(ctx, x, y, w, h) { var x0 = Math.round(x * DPR), y0 = Math.round(y * DPR); ctx.fillRect(x0, y0, Math.round((x + w) * DPR) - x0, Math.round((y + h) * DPR) - y0); }
  function sizeCanvas(c) { var w = c.clientWidth, h = c.clientHeight, W = Math.round(w * DPR), H = Math.round(h * DPR); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } return [w, h]; }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }

  // ---- pixel data: locked 32 from the map; the 16 and mono marks decoded from the shipped PNGs ----
  var M32 = { w: 32, h: 32, cells: [] };
  ROWS.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (r[x] !== '.') M32.cells.push({ x: x, y: y, ch: r[x], col: PAL[r[x]] }); });
  var cellCache = {}, cellWait = {};
  function loadCells(url, cb) {
    if (cellCache[url]) { cb(cellCache[url]); return; }
    (cellWait[url] = cellWait[url] || []).push(cb); if (cellWait[url].length > 1) return;
    var im = new Image();
    im.onload = function () {
      var c = document.createElement('canvas'); c.width = im.width; c.height = im.height; var g = c.getContext('2d'); g.drawImage(im, 0, 0);
      var d = g.getImageData(0, 0, c.width, c.height).data, cells = [];
      for (var y = 0; y < c.height; y++) for (var x = 0; x < c.width; x++) { var i = (y * c.width + x) * 4; if (d[i + 3] > 0) cells.push({ x: x, y: y, col: 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')' }); }
      cellCache[url] = { w: c.width, h: c.height, cells: cells }; cellWait[url].forEach(function (f) { f(cellCache[url]); });
    };
    im.src = url;
  }
  var wordCells = [], letters = [];
  (function () {
    var cols = [], x, y; for (x = 0; x < 168; x++) { cols[x] = false; for (y = 0; y < WORD.length; y++) if (WORD[y][x] !== '.') cols[x] = true; }
    var s = -1; for (x = 0; x < 168; x++) { if (cols[x]) { if (s < 0) s = x; } else if (s >= 0) { letters.push([s, x - 1]); s = -1; } } if (s >= 0) letters.push([s, 167]);
    WORD.forEach(function (r, yy) { for (var xx = 0; xx < r.length; xx++) if (r[xx] !== '.') { var li = 0; for (var k = 0; k < letters.length; k++) if (xx >= letters[k][0] && xx <= letters[k][1]) li = k; wordCells.push({ x: xx, y: yy, ch: r[xx], col: PAL[r[xx]], li: li }); } });
  })();

  // ---- stage framework: pinned, scroll-scrubbed ----
  var ST = [], SEAMS = [];
  function makeStage(hostId, id, n, html) {
    var host = document.getElementById(hostId); if (!host) return null;
    var sec = mk('div', 'sig'); sec.id = 'sig-' + id; sec.style.setProperty('--n', n);
    var pin = mk('div', 'sig-pin sig-' + id, html || ''); sec.appendChild(pin);
    host.insertBefore(sec, host.firstChild);
    var o = { id: id, sec: sec, pin: pin, lp: -1, le: -1, draw: null, layout: null, n: n };
    o.title = $('.sig-title', pin); if (o.title) { o.h2 = $('h2', o.title); o.full = o.h2.getAttribute('data-full'); o.tn = -1; }
    ST.push(o); return o;
  }
  function canvasFor(o) { var c = mk('canvas', 'sig-canvas'); c.setAttribute('aria-hidden', 'true'); o.pin.insertBefore(c, o.pin.firstChild); o.cv = c; o.cx = c.getContext('2d'); return c; }
  function titleHTML(k, h, sub) { return '<div class="sig-title"><p class="kicker">' + k + '</p><h2 data-full="' + h + '">' + h + '</h2>' + (sub ? '<p class="sig-sub">' + sub + '</p>' : '') + '</div>'; }
  function setTitle(o, u) {
    if (!o.title) return; var n = Math.round(clamp(u, 0, 1) * o.full.length);
    if (n !== o.tn) { o.tn = n; o.h2.textContent = o.full.slice(0, n) + (n < o.full.length && n > 0 ? '_' : ''); }
    o.title.style.opacity = String(clamp(u * 5, 0, 1));
  }
  function clearCv(o, col) { var c = o.cx; c.setTransform(1, 0, 0, 1, 0, 0); if (col) { c.fillStyle = col; c.fillRect(0, 0, o.cv.width, o.cv.height); } else c.clearRect(0, 0, o.cv.width, o.cv.height); }
  function dither(c, W, H, prog, cell, lit, flash) {
    var gx, gy, nx = Math.ceil(W / cell), ny = Math.ceil(H / cell);
    for (gy = 0; gy < ny; gy++) for (gx = 0; gx < nx; gx++) {
      var thr = (bayer[gy % 8][gx % 8] + hs(gx, gy) * 14) / 78, d = prog - thr;
      if (d < 0) continue; c.fillStyle = d < 0.1 ? flash : lit; R(c, gx * cell, gy * cell, cell, cell);
    }
  }

  /* ===== 01 THE LOGO: scanline press, letters slam in ===== */
  var LG = makeStage('logo', 'logo', 2.3, titleHTML('01', 'THE LOGO') + '<p class="sig-cap" id="lg-cap">Full logo A  ·  chip ×2 + wordmark ×1  ·  244 × 64 native</p>');
  if (LG) {
    canvasFor(LG);
    LG.draw = function (p) {
      var s = sizeCanvas(LG.cv), W = s[0], H = s[1], c = LG.cx, S = clamp(Math.floor((W - 40) / 244), 1, 4);
      var left = Math.round(W / 2 - 122 * S), top = Math.round(H * 0.5 - 32 * S), T0 = 0.3, DT = 0.034, k;
      clearCv(LG, '#040604');
      var shx = 0, shy = 0; for (k = 0; k < letters.length; k++) { var tl = T0 + k * DT + 0.07; if (p > tl && p < tl + 0.018) { shy = (k % 2 ? 1 : -1) * S; shx = (k % 3 - 1) * S; } }
      c.setTransform(1, 0, 0, 1, Math.round(shx * DPR), Math.round(shy * DPR));
      var sx = easeInOut(clamp(p / 0.28, 0, 1)), lim = sx * 32, g = 1 - clamp((p - 0.08) / 0.24, 0, 1);
      M32.cells.forEach(function (q) {
        if (q.x + 0.5 > lim) return;
        var dx = g > 0 ? Math.round((hs(q.y, Math.floor(p * 90)) - 0.5) * 7 * g) : 0;
        c.fillStyle = q.col; R(c, left + (q.x + dx) * 2 * S, top + q.y * 2 * S, 2 * S, 2 * S);
      });
      if (p < 0.3 && p > 0.005) { var bx = left + lim * 2 * S; c.globalAlpha = 0.3; c.fillStyle = '#39FF14'; R(c, bx - 10 * S, top - 4 * S, 10 * S, 72 * S); c.globalAlpha = 1; c.fillStyle = '#C4FFB0'; R(c, bx, top - 4 * S, 2 * S, 72 * S); }
      var band = lerp(-20, 200, clamp((p - 0.82) / 0.16, 0, 1));
      wordCells.forEach(function (q) {
        var ti = T0 + q.li * DT, u = clamp((p - ti) / 0.07, 0, 1); if (u <= 0) return;
        var wx = left + (76 + q.x) * S, wy = top + (25 + q.y) * S, col = q.col;
        if (u < 1) { wy += Math.round(-(1 - easeIn(u)) * H * 0.45); c.fillStyle = 'rgba(57,255,20,.16)'; R(c, wx, wy - 5 * S, S, 5 * S); }
        else { var b = clamp((p - ti - 0.07) / 0.05, 0, 1); if (b < 1) wy -= Math.round(Math.sin(b * Math.PI) * 3) * S; if (p - ti - 0.07 < 0.035) col = PAL.h; }
        if (p > 0.82 && p < 0.99 && Math.abs(q.x + q.y * 2 - band) < 4 && (q.ch === 'f' || q.ch === 'e')) col = PAL.h;
        c.fillStyle = col; R(c, wx, wy, S, S);
      });
      c.setTransform(1, 0, 0, 1, 0, 0);
      setTitle(LG, (p - 0.02) / 0.18); $('#lg-cap', LG.pin).style.opacity = String(smooth((p - 0.8) / 0.15));
    };
  }

  /* ===== 02 THE MARK: dither wipe, then 32 and 16 assemble from scattered pixels ===== */
  var MK = makeStage('mark', 'mark', 3.2, titleHTML('02', 'THE MARK') + '<p class="sig-cap mk-l1">32 × 32  ·  primary</p><p class="sig-cap mk-l2">16 × 16  ·  native companion, not a downscale</p>');
  if (MK) {
    canvasFor(MK); var rm = rng(32016);
    function dust(m) { m.cells.forEach(function (c) { c.lt = rm(); c.sx = rm(); c.sy = rm(); c.wb = rm() - 0.5; }); }
    dust(M32); var M16 = null; loadCells('./assets/marks/POA-round-16.png', function (m) { M16 = m; dust(m); if (MK.lp !== -1) MK.lp = -1; });
    MK.geom = function (W, H) { var small = W < 700; var K = clamp(Math.floor(Math.min(H * 0.46, small ? (W - 56) / 2 : W * 0.3) / 32), 2, 9); var gap = small ? 20 : 90; var tot = 64 * K + gap; return { K: K, x1: Math.round(W / 2 - tot / 2), x2: Math.round(W / 2 - tot / 2 + 32 * K + gap), y: Math.round(H * 0.52 - 16 * K) }; };
    function flyCells(c, m, cs, ox, oy, W, H, p, t0, spread, dur) {
      var done = 0, nowT = p - t0;
      m.cells.forEach(function (q) {
        var e = clamp((nowT - q.lt * spread) / dur, 0, 1), tx = ox + q.x * cs, ty = oy + q.y * cs;
        if (e <= 0) { if (p > 0.12) { c.globalAlpha = 0.18 + 0.2 * Math.abs(Math.sin(p * 40 + q.lt * 9)); c.fillStyle = q.col; R(c, q.sx * (W - cs), q.sy * (H - cs), cs, cs); c.globalAlpha = 1; } return; }
        var ee = easeOut(e), x = lerp(q.sx * (W - cs), tx, ee) + Math.sin(e * Math.PI) * q.wb * 260, y = lerp(q.sy * (H - cs), ty, ee) + Math.sin(e * Math.PI) * q.wb * 160;
        if (e >= 1) { done++; c.fillStyle = (nowT - q.lt * spread - dur < 0.03) ? PAL.h : q.col; } else c.fillStyle = q.col;
        R(c, e >= 1 ? tx : x, e >= 1 ? ty : y, cs, cs);
      });
      return done;
    }
    MK.draw = function (p, en) {
      var s = sizeCanvas(MK.cv), W = s[0], H = s[1], c = MK.cx, g = MK.geom(W, H);
      clearCv(MK, '#040604');
      dither(c, W, H, clamp(en * 0.55 + p * 3.2, 0, 1.15), 16, '#081208', '#FF2BB0');
      flyCells(c, M32, g.K, g.x1, g.y, W, H, p, 0.16, 0.36, 0.22);
      if (M16) flyCells(c, M16, g.K * 2, g.x2, g.y, W, H, p, 0.36, 0.3, 0.2);
      var lk = smooth((p - 0.8) / 0.1);
      if (lk > 0) { c.globalAlpha = lk * 0.9; c.fillStyle = '#FF2BB0'; [[g.x1, g.K], [g.x2, g.K]].forEach(function (b) { var sz = 32 * g.K; R(c, b[0] - 8, g.y - 8, sz + 16, 2); R(c, b[0] - 8, g.y + sz + 6, sz + 16, 2); R(c, b[0] - 8, g.y - 8, 2, sz + 16); R(c, b[0] + sz + 6, g.y - 8, 2, sz + 16); }); c.globalAlpha = 1; }
      setTitle(MK, (p - 0.08) / 0.16);
      var l1 = $('.mk-l1', MK.pin), l2 = $('.mk-l2', MK.pin), sz = 32 * g.K;
      [[l1, g.x1], [l2, g.x2]].forEach(function (a) { a[0].style.opacity = String(lk); a[0].style.transform = 'translate3d(' + a[1] + 'px,' + (g.y + sz + 22) + 'px,0)'; a[0].style.width = sz + 'px'; });
    };
  }

  /* ===== 03 NATIVE SCALING: fly into a pixel, emerge one whole size up ===== */
  var ZM = makeStage('scaling', 'zoom', 6, '<p class="sig-cap zm-lab" id="zm-lab">32 × 1  =  32 px</p><p class="sig-cap zm-hint">Scroll  ·  fly into a pixel  ·  whole-number steps only</p>' + titleHTML('03', 'NATIVE SCALING'));
  if (ZM) {
    canvasFor(ZM); ZM.steps = [1, 2, 4, 8, 16]; ZM.tg = []; ZM.lab = '';
    var rz = rng(3203), pick = ['h', 'r', 'f', 'p', 'e', 'h'];
    ZM.layout = function () {
      var W = ZM.pin.clientWidth, H = ZM.pin.clientHeight;
      ZM.steps = [1, 2, 4, 8, 16, 32].filter(function (n) { return n * 32 <= Math.min(W - 24, H * 0.72); });
      if (ZM.steps.length < 2) ZM.steps = [1, 2];
      ZM.sec.style.setProperty('--n', ((ZM.steps.length - 1) * 1.15 + 1.1).toFixed(2));
      ZM.tg = ZM.steps.map(function (_, k) { var pool = M32.cells.filter(function (q) { return q.ch === pick[k % pick.length] && q.x > 6 && q.x < 26 && q.y > 6 && q.y < 26; }); if (!pool.length) pool = M32.cells; return pool[Math.floor(rz() * pool.length)]; });
    };
    ZM.draw = function (p) {
      var s = sizeCanvas(ZM.cv), W = s[0], H = s[1], c = ZM.cx, T = ZM.steps.length - 1;
      clearCv(ZM, '#040604');
      var u = clamp(p * (T + 0.45) - 0.2, 0, T), k = Math.min(T - 1, Math.floor(u)), tau = u >= T ? 1 : u - k;
      var a = 0.22, b = 0.58, cs0 = ZM.steps[k], cs1 = ZM.steps[k + 1], sc, fx = 16, fy = 16, tg = ZM.tg[k], tx = tg.x + 0.5, ty = tg.y + 0.5, phase = 0, t;
      var Smax = Math.max(W, H) * 1.7;
      if (u >= T) { sc = ZM.steps[T]; }
      else if (tau < a) sc = cs0;
      else if (tau < b) { phase = 1; t = easeInOut((tau - a) / (b - a)); sc = Math.exp(lerp(Math.log(cs0), Math.log(Smax), t)); fx = lerp(16, tx, t); fy = lerp(16, ty, t); }
      else { phase = 2; t = easeInOut((tau - b) / (1 - b)); sc = Math.exp(lerp(Math.log(Smax), Math.log(cs1), t)); fx = lerp(tx, 16, t); fy = lerp(ty, 16, t); }
      var cx = Math.round(W / 2), cy = Math.round(H * 0.47), i, q;
      if (phase === 0) { c.fillStyle = '#1C2A1C'; R(c, cx - 16 * sc - 1, cy - 16 * sc - 1, 32 * sc + 2, 32 * sc + 2); c.fillStyle = '#050805'; R(c, cx - 16 * sc, cy - 16 * sc, 32 * sc, 32 * sc); }
      else { c.fillStyle = '#050805'; c.fillRect(0, 0, ZM.cv.width, ZM.cv.height); }
      for (i = 0; i < M32.cells.length; i++) {
        q = M32.cells[i]; var x = cx + (q.x - fx) * sc, y = cy + (q.y - fy) * sc;
        if (x > W || y > H || x + sc < 0 || y + sc < 0) continue;
        c.fillStyle = q.col; R(c, x, y, sc, sc);
      }
      if (phase === 1 && t < 0.92 || phase === 2 && t > 0.1 && false) { var rx = cx + (tx - 0.5 - fx) * sc, ry = cy + (ty - 0.5 - fy) * sc, rs = Math.max(sc, 6), pad = Math.round(6 + 10 * (1 - t)); c.fillStyle = '#FF2BB0'; R(c, rx - pad, ry - pad, rs + 2 * pad, 2); R(c, rx - pad, ry + rs + pad - 2, rs + 2 * pad, 2); R(c, rx - pad, ry - pad, 2, rs + 2 * pad); R(c, rx + rs + pad - 2, ry - pad, 2, rs + 2 * pad); }
      var cur = phase === 2 ? cs1 : (u >= T ? ZM.steps[T] : cs0), lab = '32 × ' + cur + '  =  ' + (32 * cur) + ' px   ·   nearest-neighbor, whole numbers only';
      if (phase === 1) lab = 'flying into pixel (' + tg.x + ', ' + tg.y + ')   ×' + cs0 + ' → ×' + cs1;
      if (lab !== ZM.lab) { ZM.lab = lab; $('#zm-lab', ZM.pin).textContent = lab; }
      setTitle(ZM, (p - 0.0) / 0.05 + 0.4); if (phase) ZM.title.style.opacity = '0';
    };
  }

  /* ===== 04 ANIMATIONS: a wall of CRT monitors powers on ===== */
  var CW = makeStage('animations', 'crt', 3.4, titleHTML('04', 'ANIMATIONS', 'Eight loops on the locked 32 grid  ·  hard edges  ·  eight colors'));
  if (CW) {
    canvasFor(CW); CW.pics = []; CW.variants = [{ u: null }, { u: './assets/mono/POA-chip-p-mono-32-white.png' }, { u: './assets/mono/POA-chip-p-mono-32-green.png' }, { u: './assets/marks/POA-round-16.png', k: 2 }, { u: './assets/mono/POA-chip-p-mono-32-pink.png' }, { u: null }];
    CW.cells = CW.variants.map(function (v, i) { var m = v.u ? null : M32; if (v.u) loadCells(v.u, function (mm) { CW.cells[i] = mm; CW.built = false; CW.lp = -1; }); return m; });
    CW.build = function () {
      var W = CW.mw, Hh = CW.mh, b = CW.b;
      CW.sw = Math.max(8, Math.round(W - 2 * b)); CW.sh = Math.max(8, Math.round(Hh - b * 2 - CW.chin));
      CW.pics = CW.variants.map(function (v, i) {
        var m = CW.cells[i] || M32, cv = document.createElement('canvas'), pw = Math.round(CW.sw * DPR), ph = Math.round(CW.sh * DPR); cv.width = pw; cv.height = ph;
        var g = cv.getContext('2d'), cell = Math.max(1, Math.floor(Math.min(pw, ph * 0.94) / (m.w + 2))), ox = Math.round((pw - m.w * cell) / 2), oy = Math.round((ph - m.h * cell) / 2);
        g.fillStyle = '#020502'; g.fillRect(0, 0, pw, ph); m.cells.forEach(function (q) { g.fillStyle = q.col; g.fillRect(ox + q.x * cell, oy + q.y * cell, cell, cell); });
        g.fillStyle = 'rgba(0,0,0,.28)'; for (var y = 0; y < ph; y += Math.max(2, Math.round(2 * DPR))) g.fillRect(0, y, pw, Math.max(1, Math.round(DPR * 0.8)));
        return cv;
      }); CW.built = true;
    };
    CW.layout = function () {
      var W = CW.pin.clientWidth, H = CW.pin.clientHeight, cols = clamp(Math.floor(W / 190), 3, 6), rows = W < 700 ? 5 : 3;
      var top = (W < 700 ? 170 : 220), mw = Math.floor(Math.min((W - 28) / cols - 10, ((H - top - 30) / rows - 10) / 0.88));
      CW.cols = cols; CW.rows = rows; CW.mw = mw; CW.mh = Math.round(mw * 0.88); CW.b = Math.max(4, Math.round(mw * 0.07)); CW.chin = Math.round(mw * 0.08);
      CW.gx = Math.round((W - cols * (mw + 10) + 10) / 2); CW.gy = top; CW.built = false;
    };
    CW.draw = function (p) {
      var s = sizeCanvas(CW.cv), W = s[0], H = s[1], c = CW.cx; if (!CW.built) CW.build();
      clearCv(CW, '#030503'); var r, q, n = CW.cols + CW.rows - 2, mw = CW.mw, mh = CW.mh, b = CW.b;
      for (r = 0; r < CW.rows; r++) for (q = 0; q < CW.cols; q++) {
        var i = r * CW.cols + q, x = CW.gx + q * (mw + 10), y = CW.gy + r * (mh + 10), d = ((q + r) / n) * 0.45 + hs(q, r) * 0.05, u = clamp((p - 0.04 - d) / 0.24, 0, 1);
        c.fillStyle = '#16231A'; R(c, x, y, mw, mh); c.fillStyle = '#2A3E2F'; R(c, x, y, mw, 2); c.fillStyle = '#080C09'; R(c, x + 2, y + mh - 2, mw - 2, 2);
        var sx = x + b, sy = y + b, sw = CW.sw, sh = CW.sh; c.fillStyle = '#010201'; R(c, sx, sy, sw, sh);
        c.fillStyle = u >= 0.12 ? '#39FF14' : ((Math.floor(p * 18 + i) % 2) ? '#FF2BB0' : '#3a0b2c'); R(c, x + mw - b - 8, y + mh - Math.round(CW.chin / 2) - 3 - 1, 5, 4);
        if (u <= 0.12) continue;
        var pic = CW.pics[i % CW.pics.length], dw = sw, dh = sh, dx = sx, dy = sy, flash = 0;
        if (u < 0.42) { var e1 = (u - 0.12) / 0.3; dw = Math.max(2, sw * easeOut(e1)); dh = 2; dx = sx + (sw - dw) / 2; dy = sy + (sh - 2) / 2; c.fillStyle = '#E8FFE8'; R(c, dx, dy, dw, dh); continue; }
        if (u < 0.78) { var e2 = (u - 0.42) / 0.36; dh = Math.max(2, sh * easeOut(e2)); dy = sy + (sh - dh) / 2; flash = 1 - e2; }
        c.imageSmoothingEnabled = false; var X0 = Math.round(dx * DPR), Y0 = Math.round(dy * DPR);
        c.drawImage(pic, 0, 0, pic.width, pic.height, X0, Y0, Math.round(dw * DPR), Math.round(dh * DPR));
        if (flash > 0) { c.globalAlpha = flash * 0.85; c.fillStyle = '#E8FFE8'; R(c, dx, dy, dw, dh); c.globalAlpha = 1; }
        var tear = hs(i, Math.floor(p * 36)); if ((u < 0.95 && tear > 0.55) || tear > 0.965) {
          var by = Math.floor(hs(i, 9 + Math.floor(p * 36)) * (pic.height - 24)), bh = Math.round(8 + hs(i, 3) * 18), off = Math.round((hs(i, Math.floor(p * 36) + 5) - 0.5) * 22 * DPR);
          c.drawImage(pic, 0, by, pic.width, bh, Math.round(sx * DPR) + off, Math.round(sy * DPR) + by, pic.width, bh);
          c.fillStyle = 'rgba(255,43,176,.35)'; c.fillRect(Math.round(sx * DPR) + off, Math.round(sy * DPR) + by, pic.width, Math.max(1, Math.round(DPR)));
        }
      }
      var sw0 = clamp((p - 0.5) / 0.4, 0, 1);
      if (sw0 > 0 && sw0 < 1) { var yy = lerp(CW.gy - 20, CW.gy + CW.rows * (mh + 10), sw0); c.globalAlpha = 0.16; c.fillStyle = '#C4FFB0'; R(c, 0, yy - 40, W, 40); c.globalAlpha = 0.85; R(c, 0, yy, W, 2); c.globalAlpha = 1; }
      c.fillStyle = 'rgba(0,0,0,.14)'; for (var ly = 0; ly < H; ly += 3) R(c, 0, ly, W, 1);
      setTitle(CW, (p - 0.01) / 0.18);
    };
  }

  /* ===== 05 BRAND GUIDE: a booklet that turns its pages ===== */
  var BK = makeStage('guide', 'book', 4.4, '<div class="bk-scene" id="bk-scene"></div><div class="bk-bar"><span class="bk-ttl">05  ·  BRAND GUIDE</span><span class="bk-count" id="bk-count">PAGE 1 / 4</span><a class="zip-btn" href="./assets/guide/POA-brand-guide.png" target="_blank" rel="noopener">Open full size</a></div>');
  if (BK) {
    BK.leaves = []; var scene = $('#bk-scene', BK.pin), GU = './assets/guide/POA-brand-guide.png';
    for (var li = 0; li < 4; li++) {
      var lf = mk('div', 'lf'), fr = mk('div', 'lf-f'), bkf = mk('div', 'lf-b', '<span>PAGE ' + (li + 1) + '</span>'), sh = mk('i', 'lf-sh');
      fr.appendChild(sh); lf.appendChild(fr); lf.appendChild(bkf); scene.appendChild(lf); BK.leaves.push({ el: lf, fr: fr, sh: sh, a: -1 });
    }
    BK.layout = function () {
      var W = BK.pin.clientWidth, H = BK.pin.clientHeight, avail = Math.min(1200, W - 24), n, Wd = 300;
      [2, 3, 4, 5, 6, 8].some(function (k) { Wd = 2400 / k; return Wd <= avail; });
      var T = Math.round(Wd * 5864 / 2400), st = [0, 1, 2, 3, 4].map(function (k) { return Math.round(T * k / 4); }), hmax = st[1] - st[0];
      BK.Wd = Wd; BK.top = Math.round(Math.max(vh * 0.12, (H - hmax) / 2 - 8)); scene.style.width = Wd + 'px'; scene.style.height = hmax + 'px'; scene.style.top = BK.top + 'px'; scene.style.marginLeft = -Wd / 2 + 'px';
      BK.leaves.forEach(function (l, i) { var h = st[i + 1] - st[i]; l.el.style.width = Wd + 'px'; l.el.style.height = h + 'px'; l.fr.style.backgroundImage = 'url(' + GU + ')'; l.fr.style.backgroundSize = Wd + 'px auto'; l.fr.style.backgroundPosition = '0 ' + (-st[i]) + 'px'; l.a = -1; });
    };
    BK.draw = function (p, en) {
      var ei = easeOut(clamp(p / 0.1, 0, 1)), pg = 1;
      scene.style.transform = 'translate3d(0,' + Math.round((1 - ei) * vh * 0.4) + 'px,0) rotateX(' + ((1 - ei) * 38).toFixed(2) + 'deg)'; scene.style.opacity = String(clamp(en * 3 * 0 + 0.2 + ei, 0, 1));
      BK.leaves.forEach(function (l, i) {
        var f = i < 3 ? easeInOut(clamp((p - (0.12 + i * 0.23)) / 0.2, 0, 1)) : 0, ang = Math.round(f * 1800) / 10;
        if (f > 0.5) pg = Math.max(pg, i + 2);
        if (ang !== l.a) { l.a = ang; l.el.style.transform = 'rotateX(' + ang + 'deg)'; l.el.style.zIndex = String(f > 0.5 ? 10 + i : 20 - i); l.sh.style.opacity = String(Math.sin(f * Math.PI) * 0.7); }
      });
      var t = 'PAGE ' + Math.min(4, pg) + ' / 4'; if (BK.ct !== t) { BK.ct = t; $('#bk-count', BK.pin).textContent = t; }
    };
  }

  /* ===== 06 PALETTE: memory cards slot into a board, liquid pours in, hex types out ===== */
  var PL = makeStage('palette', 'pal', 3.4, '<div class="pal-board" id="pal-board"></div><div class="pal-prog"><i id="pal-prog"></i></div>');
  if (PL) {
    var psec = $('#palette'), phead = $('.sec-head', psec), pgrid = $('.swatches', psec), board = $('#pal-board', PL.pin);
    phead.removeAttribute('data-fx'); board.appendChild(phead); board.appendChild(pgrid); PL.sw = [];
    $$('.swatch', pgrid).forEach(function (el) {
      el.removeAttribute('data-fx'); var chip = $('.chip', el), col = chip.style.background || chip.style.backgroundColor, code = $('code', el), slot = mk('div', 'slot'), pour = mk('i', 'pour');
      pour.style.background = col; chip.style.background = '#050805'; chip.appendChild(pour); el.parentNode.insertBefore(slot, el); slot.appendChild(el);
      PL.sw.push({ el: el, pour: pour, code: code, full: code.textContent, span: $('span', el), tn: -1, a: -1 });
    });
    PL.draw = function (p) {
      $('#pal-prog', PL.pin).style.transform = 'scaleX(' + p.toFixed(3) + ')';
      PL.sw.forEach(function (o, i) {
        var u = clamp((p - 0.04 - i * 0.075) / 0.3, 0, 1), ins = easeOutBack(clamp(u / 0.5, 0, 1), 1.3), pf = easeOut(clamp((u - 0.45) / 0.4, 0, 1)), tf = clamp((u - 0.78) / 0.22, 0, 1);
        var key = [Math.round(ins * 200), Math.round(pf * 100), Math.round(tf * 20)].join();
        if (key === o.k) return; o.k = key;
        o.el.style.transform = u >= 1 ? 'none' : 'perspective(900px) translate3d(0,' + ((1 - ins) * -vh * 0.7).toFixed(1) + 'px,0) rotateX(' + ((1 - ins) * 55).toFixed(1) + 'deg)';
        o.el.style.opacity = String(clamp(u * 8, 0, 1)); o.pour.style.transform = 'scaleY(' + pf.toFixed(3) + ')';
        var n = Math.round(tf * o.full.length); if (n !== o.tn) { o.tn = n; o.code.textContent = o.full.slice(0, n) + (n < o.full.length && n > 0 ? '_' : ''); } o.span.style.opacity = String(tf);
      });
    };
  }

  /* ===== 07 GALLERY: a fanned 3D deck spreads, flips and slams ===== */
  var DK = null;
  function buildDeck() {
    if (DK || !$('#gallery-grid .masonry-item')) return;
    var all = $$('#gallery-grid .masonry-item img'), imgs = [], nn = Math.min(7, all.length), q; for (q = 0; q < nn; q++) imgs.push(all[Math.round(q * (all.length - 1) / Math.max(1, nn - 1))]);
    DK = makeStage('gallery', 'deck', 3.4, titleHTML('07', 'GALLERY', 'Photographs and renders of Chip P') + '<div class="dk-flash" id="dk-flash"></div>');
    DK.cards = imgs.map(function (im, i) { var c = mk('div', 'dk-card', '<div class="dk-face"><img alt="" src="' + im.getAttribute('src') + '"></div><div class="dk-back"><img class="pix" alt="" src="./assets/marks/POA-round-32.png" width="32" height="32"></div>'); DK.pin.appendChild(c); return { el: c, k: '' }; });
    DK.draw = function (p) {
      var n = DK.cards.length, mid = (n - 1) / 2, small = vw < 700, spreadX = small ? 40 : Math.min(150, (vw - 300) / (n + 1)), ang = small ? 9 : 12;
      var enter = easeOut(clamp(p / 0.16, 0, 1)), sp = easeInOut(clamp((p - 0.16) / 0.3, 0, 1)), sl = clamp((p - 0.84) / 0.16, 0, 1), shake = (p > 0.94 && p < 0.985) ? Math.round((hs(Math.floor(p * 300), 2) - 0.5) * 14) : 0;
      DK.cards.forEach(function (o, i) {
        var d = i - mid, f = easeInOut(clamp((p - 0.46 - i * 0.045) / 0.2, 0, 1)), stackA = ((i % 2) ? 1 : -1) * (1 + i * 0.7);
        var a = lerp(stackA, d * ang, sp), x = lerp(i * 2 - 6, d * spreadX, sp), y = lerp(0, Math.abs(d) * Math.abs(d) * 9, sp) + (1 - enter) * vh * 0.9 + easeIn(sl) * vh * 0.8;
        var z = Math.sin(f * Math.PI) * 90 + sl * 120, sc = lerp(0.8, 1, enter) * (1 + sl * 0.18), ry = 180 * (1 - f);
        var key = [Math.round(a * 4), Math.round(x), Math.round(y), Math.round(z), Math.round(ry), Math.round(sc * 100), shake].join(); if (key === o.k) return; o.k = key;
        o.el.style.transform = 'translate3d(' + (x + shake) + 'px,' + (y + shake) + 'px,' + z + 'px) rotateZ(' + a.toFixed(2) + 'deg) rotateY(' + ry.toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')';
        o.el.style.opacity = String(1 - smooth((sl - 0.8) / 0.2)); o.el.style.zIndex = String(10 + (f > 0.5 ? n - i : i));
      });
      $('#dk-flash', DK.pin).style.opacity = String(Math.max(0, 1 - Math.abs(p - 0.945) / 0.02) * 0.3);
      setTitle(DK, (p - 0.04) / 0.2);
    };
    layoutAll();
  }
  document.addEventListener('poa:gallery', buildDeck);
  if ($('#gallery-grid .masonry-item')) buildDeck();

  /* ===== 08 DOWNLOADS: a vault door opens, pins light the links in a cascade ===== */
  var VT = makeStage('downloads', 'vault', 3.4, '<div class="vault-core" id="vault-core"><p class="kicker">08</p><h2>Downloads</h2><p>Every file on this page, one click away.</p><a class="zip-btn" href="./assets/downloads/POA-chip-p-all.zip" target="_blank" rel="noopener">Download everything  ·  zip</a></div><p class="sig-cap vt-lab" id="vt-lab">VAULT  ·  LOCKED</p>');
  if (VT) {
    canvasFor(VT); VT.door = []; VT.cascaded = false;
    VT.layout = function () {
      var W = VT.pin.clientWidth, H = VT.pin.clientHeight, U = clamp(Math.floor(Math.min(W * 0.92, H * 0.62) / 46), 4, 14); VT.U = U; VT.cxp = Math.round(W / 2); VT.cyp = Math.round(H * 0.47); VT.door = [];
      for (var gy = 0; gy < 46; gy++) for (var gx = 0; gx < 46; gx++) { var dx = gx + 0.5 - 23, dy = gy + 0.5 - 23, r = Math.sqrt(dx * dx + dy * dy); if (r > 22.5) continue; var col = r >= 21.2 ? '#FF2BB0' : r >= 19.6 ? '#9C1C78' : (r >= 15.2 && r < 16.6) ? '#139A24' : '#0B170B'; VT.door.push({ x: gx, y: gy, col: col, side: gx < 23 ? -1 : 1 }); }
      var core = $('#vault-core', VT.pin); core.style.width = 44 * U + 'px'; core.style.height = 44 * U + 'px'; core.style.left = VT.cxp - 22 * U + 'px'; core.style.top = VT.cyp - 22 * U + 'px';
    };
    VT.draw = function (p) {
      var s = sizeCanvas(VT.cv), W = s[0], H = s[1], c = VT.cx, U = VT.U, cx = VT.cxp, cy = VT.cyp, i, ox = cx - 23 * U, oy = cy - 23 * U; clearCv(VT);
      var build = clamp(p / 0.12, 0, 1), open = easeInOut(clamp((p - 0.52) / 0.3, 0, 1)), slide = Math.round(open * (W / 2 + 4 * U));
      var jit = (p > 0.12 && p < 0.5) ? Math.round((hs(Math.floor(p * 70), 1) - 0.5) * U * 0.7) : 0;
      // pins and traces into the core
      var np = 10, pinsOn = clamp((p - 0.6) / 0.32, 0, 1), side, k;
      for (side = -1; side <= 1; side += 2) for (k = 0; k < np; k++) {
        var py = H * 0.1 + k * (H * 0.8 / (np - 1)), on = pinsOn * (np + 3) - k * 1; var lit = clamp(on, 0, 1), px = side < 0 ? 0 : W - 4 * U;
        c.fillStyle = lit > 0 ? '#39FF14' : '#9C1C78'; R(c, px, py, 4 * U, U);
        var tx0 = side < 0 ? 4 * U : cx + 17 * U, tx1 = side < 0 ? cx - 17 * U : W - 4 * U, len = (tx1 - tx0) * clamp(lit - 0.1, 0, 1);
        c.fillStyle = lit > 0.1 ? '#39FF14' : '#1C2A1C'; var ly = Math.round(py / U) * U; if (side < 0) R(c, tx0, ly, Math.max(U * 0.5, (tx1 - tx0) * (lit > 0.1 ? clamp(lit - 0.1, 0, 1) : 0) || 0), Math.max(1, Math.floor(U / 3)) + 0); else R(c, tx1 - len, ly, len, Math.max(1, Math.floor(U / 3)));
      }
      // door
      var dimBolt = [];
      for (i = 0; i < VT.door.length; i++) {
        var q = VT.door[i], thr = (bayer[q.y % 8][q.x % 8] + hs(q.x, q.y) * 14) / 78; if (build - thr < 0) continue;
        var xx = ox + q.x * U + q.side * slide + jit; c.fillStyle = (build - thr < 0.08) ? '#C4FFB0' : q.col; R(c, xx, oy + q.y * U, U, U);
      }
      if (build > 0.95) {
        for (var j = 0; j < 12; j++) {
          var ang = j / 12 * Math.PI * 2 + 0.26, bf = clamp((p - 0.2 - j * 0.018) / 0.12, 0, 1), rr = 18.2 - 6 * easeOut(bf), bx = 23 + rr * Math.cos(ang) - 1.5, by = 23 + rr * Math.sin(ang) - 1.5, sd = Math.cos(ang) < 0 ? -1 : 1;
          var bxx = ox + Math.round(bx) * U + sd * slide + jit, byy = oy + Math.round(by) * U;
          c.fillStyle = bf >= 1 ? '#139A24' : '#39FF14'; R(c, bxx, byy, 3 * U, 3 * U); c.fillStyle = bf >= 1 ? '#0B170B' : '#C4FFB0'; R(c, bxx, byy, U, U);
        }
        if (open < 0.05) {
          var th = easeInOut(clamp((p - 0.12) / 0.38, 0, 1)) * Math.PI * 2.5, kk, rr2;
          for (kk = 0; kk < 4; kk++) { var a2 = th + kk * Math.PI / 2; for (rr2 = 1.5; rr2 <= 12.5; rr2 += 0.4) { var wx = Math.floor(23 + rr2 * Math.cos(a2)), wy = Math.floor(23 + rr2 * Math.sin(a2)); c.fillStyle = '#39FF14'; R(c, ox + wx * U + jit, oy + wy * U, 2 * U, 2 * U); }
            var kx = Math.floor(23 + 13.5 * Math.cos(a2)) - 1, ky = Math.floor(23 + 13.5 * Math.sin(a2)) - 1; c.fillStyle = '#C4FFB0'; R(c, ox + kx * U + jit, oy + ky * U, 3 * U, 3 * U); }
          c.fillStyle = '#C4FFB0'; R(c, ox + 20 * U + jit, oy + 20 * U, 6 * U, 6 * U); c.fillStyle = '#021A06'; R(c, ox + 22 * U + jit, oy + 22 * U, 2 * U, 2 * U);
        }
      }
      var core = $('#vault-core', VT.pin), ce = smooth((open - 0.15) / 0.6); core.style.opacity = String(ce); core.style.transform = 'scale(' + (0.92 + 0.08 * ce).toFixed(3) + ')'; core.style.pointerEvents = ce > 0.8 ? 'auto' : 'none';
      var lab = p < 0.12 ? 'VAULT  ·  BUILDING' : p < 0.5 ? 'VAULT  ·  UNLOCKING BOLTS' : p < 0.85 ? 'VAULT  ·  OPENING' : 'VAULT  ·  OPEN  ·  PINS ONLINE'; if (lab !== VT.lab) { VT.lab = lab; $('#vt-lab', VT.pin).textContent = lab; }
      if (p > 0.82 && !VT.cascaded) { VT.cascaded = true; $$('#downloads .dl a, #downloads .zip-btn').forEach(function (a, n) { a.style.transitionDelay = Math.min(n * 40, 1600) + 'ms'; a.classList.add('lit'); }); }
    };
  }

  /* ===== seams between sections ===== */
  var SEAM_KINDS = ['scan', 'dither', 'tear', 'trace', 'scan', 'dither', 'tear', 'trace'];
  [['logo', '01  ·  THE LOGO'], ['mark', '02  ·  THE MARK'], ['scaling', '03  ·  NATIVE SCALING'], ['animations', '04  ·  ANIMATIONS'], ['guide', '05  ·  BRAND GUIDE'], ['palette', '06  ·  PALETTE'], ['gallery', '07  ·  GALLERY'], ['downloads', '08  ·  DOWNLOADS']].forEach(function (a, i) {
    var sec = document.getElementById(a[0]); if (!sec || sec.hidden) return;
    var sm = mk('div', 'seam'), cv = mk('canvas', 'seam-cv'), lab = mk('p', 'seam-lab'); cv.setAttribute('aria-hidden', 'true'); sm.setAttribute('aria-hidden', 'true'); sm.appendChild(cv); sm.appendChild(lab);
    sec.parentNode.insertBefore(sm, sec); SEAMS.push({ el: sm, cv: cv, cx: cv.getContext('2d'), lab: lab, text: '// ' + a[1], kind: SEAM_KINDS[i], seed: i + 3, lp: -1, tn: -1 });
  });
  function drawSeam(o, t) {
    var s = sizeCanvas(o.cv), W = s[0], H = s[1], c = o.cx, k, x, y; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, o.cv.width, o.cv.height);
    if (o.kind === 'scan') {
      var yy = lerp(-10, H, t); c.fillStyle = 'rgba(57,255,20,.12)'; R(c, 0, yy - 50, W, 50); c.fillStyle = '#39FF14'; R(c, 0, yy, W, 3); c.fillStyle = '#FF2BB0'; R(c, 0, yy + 3, W, 1);
      c.fillStyle = 'rgba(255,255,255,.05)'; for (y = 0; y < H; y += 4) R(c, 0, y, W, 1);
    } else if (o.kind === 'dither') {
      var cell = 6, nx = Math.ceil(W / cell), ny = Math.ceil(H / cell), band = t * 1.5 - 0.25;
      for (y = 0; y < ny; y++) for (x = 0; x < nx; x++) { var th = (bayer[y % 8][x % 8] / 64) * 0.5 + (x / nx) * 0.5, d = band - th; if (d > 0 && d < 0.5) { c.fillStyle = d < 0.12 ? '#FF2BB0' : d < 0.3 ? '#39FF14' : '#0B170B'; R(c, x * cell, y * cell, cell, cell); } }
    } else if (o.kind === 'tear') {
      var f = Math.floor(t * 14), amp = Math.sin(t * Math.PI);
      for (k = 0; k < 9; k++) { var by = Math.floor(hs(k, o.seed) * (H - 12)), bh = 4 + Math.floor(hs(k, f) * 14), off = (hs(k, f + 7) - 0.5) * W * 0.5 * amp, w = W * (0.2 + hs(k, 4) * 0.5), x0 = hs(k, 8) * (W - w) + off;
        c.fillStyle = k % 3 === 0 ? '#FF2BB0' : k % 3 === 1 ? '#39FF14' : '#C4FFB0'; c.globalAlpha = 0.25 + 0.6 * amp; R(c, x0, by, w, bh); c.globalAlpha = 1; c.fillStyle = 'rgba(0,0,0,.6)'; R(c, x0 + w, by, 6, bh); }
    } else {
      var hx = t * W, ym = Math.round(H / 2 / 4) * 4, step = Math.floor(W / 7); c.fillStyle = '#1C2A1C'; R(c, 0, ym, W, 3);
      c.fillStyle = '#39FF14'; var cur = 0, cy0 = ym; for (k = 0; k < 8; k++) { var nxp = Math.min(hx, (k + 1) * step), ny2 = ym + ((k % 2) ? -1 : 1) * (k % 3 === 0 ? 0 : 22); if (nxp > cur) R(c, cur, cy0, nxp - cur, 3); if (hx > (k + 1) * step) { R(c, (k + 1) * step, Math.min(cy0, ny2), 3, Math.abs(ny2 - cy0) + 3); cur = (k + 1) * step; cy0 = ny2; c.fillStyle = '#C4FFB0'; R(c, cur - 4, cy0 - 3, 11, 9); c.fillStyle = '#39FF14'; } }
      c.fillStyle = '#FF2BB0'; R(c, hx - 5, cy0 - 3, 10, 9);
    }
    var n = Math.round(clamp((t - 0.15) / 0.5, 0, 1) * o.text.length); if (n !== o.tn) { o.tn = n; o.lab.textContent = o.text.slice(0, n) + (n < o.text.length ? '_' : ''); }
  }

  /* ===== layout + tick (driven by scroll.js) ===== */
  function layoutAll() {
    vw = innerWidth; vh = innerHeight; DPR = Math.max(1, window.devicePixelRatio || 1);
    ST.forEach(function (o) { if (o.layout) o.layout(); o.lp = -1; });
    SEAMS.forEach(function (o) { o.lp = -1; });
  }
  function tick() {
    var i, o, r;
    for (i = 0; i < ST.length; i++) {
      o = ST[i]; r = o.sec.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) continue;
      var p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1), en = clamp((vh - r.top) / vh, 0, 1), key = p.toFixed(4) + '|' + en.toFixed(3);
      if (key === o.lk && o.lp !== -1) continue; o.lk = key; o.lp = p; if (o.draw) o.draw(p, en);
    }
    for (i = 0; i < SEAMS.length; i++) {
      o = SEAMS[i]; r = o.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue;
      var t = clamp((vh - r.top) / (vh + r.height), 0, 1), kk = t.toFixed(3); if (kk === o.lk) continue; o.lk = kk; drawSeam(o, t);
    }
  }
  window.POA_REVEAL = { layout: layoutAll, tick: tick };
  layoutAll();
})();
