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
// ◈ DIGIVATAR — poa-chip-p — scroll.js
// Scroll-driven cinematic reveal. Vanilla JS, requestAnimationFrame + IntersectionObserver, no libraries.
// Pixel art is only ever drawn at whole-number cell sizes (canvas fillRect on integer device pixels) or shown
// with image-rendering: pixelated. Animated CSS properties: transform and opacity (plus the SVG trace dashoffset).
// Uses the locked colour mark and the approved wordmark only.

(function () {
  'use strict';
  var D = window.POA_CHIP;
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // Download pins: light up when the link scrolls into view (and stay lit). Works in every mode.
  var pinIO = null;
  function litAll(on) { $$('.dl a').forEach(function (a) { if (on) a.classList.add('lit'); }); }
  if (!root.classList.contains('js-motion') || !D || !('IntersectionObserver' in window)) { litAll(true); return; }

  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var easeOut = function (t) { return 1 - (1 - t) * (1 - t); };
  var easeIn = function (t) { return t * t; };
  var easeInOut = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var easeOutBack = function (t, s) { s = s || 1.70158; var u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  function hs(a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var DPR = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  var PAL = D.pal, ROWS = D.rows, WORD = D.word;
  var vw = innerWidth, vh = innerHeight;
  // stable viewport height: the CSS --vh (100svh) measured once per layout, so URL-bar show/hide never shifts progress
  var vhProbe = document.createElement('div'); vhProbe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none';
  document.body.appendChild(vhProbe);
  // freeze --vh in px: pinned heights are computed once from a stable viewport and only redone on a real resize
  function measureVh() { var h = vhProbe.offsetHeight || innerHeight; document.documentElement.style.setProperty('--vh', h + 'px'); return h; }
  // absolute document top from the layout tree (ignores transforms, so no need to clear them)
  function absTop(el) { var t = 0; while (el) { t += el.offsetTop || 0; el = el.offsetParent; } return t; }
  var sy = scrollY, lastT = 0;   // smoothed scroll position

  // ---- cell lists from the locked map and the wordmark ----
  var chipCells = [], wordCells = [];
  ROWS.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (r[x] !== '.') chipCells.push({ x: x, y: y, ch: r[x] }); });
  WORD.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (r[x] !== '.') wordCells.push({ x: x, y: y, ch: r[x] }); });
  var rn = rng(3628);
  chipCells.forEach(function (c) { c.land = 0.04 + ((31 - c.y) / 31) * 0.74 + rn() * 0.16; c.sy = -(24 + rn() * 520); });
  wordCells.forEach(function (c) { c.land = 0.02 + (c.x / 167) * 0.66 + rn() * 0.16; c.sy = -(16 + rn() * 420); });

  // integer-edge rect in device pixels so neighbouring cells always tile with no seams
  function R(ctx, x, y, w, h) {
    var x0 = Math.round(x * DPR), y0 = Math.round(y * DPR);
    ctx.fillRect(x0, y0, Math.round((x + w) * DPR) - x0, Math.round((y + h) * DPR) - y0);
  }
  function sizeCanvas(c) {
    var w = c.clientWidth, h = c.clientHeight, W = Math.round(w * DPR), H = Math.round(h * DPR);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    return [w, h];
  }
  function cacheSec(el) { el._t = absTop(el); el._h = el.offsetHeight; }
  function secProgress(el) { return clamp((sy - el._t) / Math.max(1, el._h - vh), 0, 1); }

  // ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  H E R O  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
  // Live block mining.
  //
  var stage = $('#stage'), stageCanvas = $('#stage-canvas'), sctx = stageCanvas.getContext('2d');
  var found = $('#stage-found'), flash = $('#stage-flash'), copy = $('#stage-copy');
  var hudSpans = $$('#stage-hud span'), bar = $('#stage-bar');
  var H = {}; var hashCache = {};
  var MONO = 'ui-monospace, "DejaVu Sans Mono", "Liberation Mono", Consolas, monospace';
  function layoutHero() {
    var s = sizeCanvas(stageCanvas); H.W = s[0]; H.H = s[1];
    H.S = clamp(Math.floor((H.W - 40) / 244), 1, 4);
    H.K = Math.max(clamp(Math.floor(Math.min(H.W, H.H) * 0.7 / 32), 4, 8), 2 * H.S);
    H.cx = Math.round(H.W / 2); H.cy = Math.round(H.H * 0.46);
    H.ly = Math.round(H.H * (H.W < 600 ? 0.26 : 0.28));
    H.lockL = H.cx - Math.round(122 * H.S);
    H.fcx = H.lockL + 32 * H.S; H.fcy = H.ly;
    H.cols = H.W >= 900 ? 2 : 1;
    H.hexLen = H.W >= 900 ? 48 : H.W >= 520 ? 24 : 14;
    found.style.top = (H.cy + 16 * H.K + 28) + 'px';
    H.navH = parseInt(getComputedStyle(root).getPropertyValue('--nav-h')) || 72;
  }
  function hashLine(i) {
    var c = hashCache[i]; if (c) return c;
    var r = rng(i * 7919 + 17), hex = '', k;
    for (k = 0; k < 64; k++) hex += '0123458649abcdef'[(r() * 16) | 0];
    var ok = i % 53 === 0;
    if (ok) hex = '0000' + hex.slice(4);
    c = { id: ('00000' + (i + 7000).toString(16)).slice(-6), nonce: ('000000000' + ((r() * 4e9) | 0)).slice(-9), hex: hex, ok: ok };
    hashCache[i] = c; return c;
  }
  function drawTerminal(p, alphaMul) {
    var ctx = sctx, W = H.W, Hh = H.H, lh = 15;
    ctx.font = (11 * DPR) + 'px ' + MONO; ctx.textBaseline = 'alphabetic';
    var ps = easeOut(clamp(p / 0.6, 0, 1)) * 640 + p * 40;
    // the log lives below the sticky nav and the miner command lines: never drawn behind them
    var topClip = (H.navH || 72) + 18 + 2 * 17 + 22, RXL = Math.max(20, window.POA_RAILX || 0);
    var vis = Math.ceil(Hh / lh) + 2, i0 = Math.floor(ps) - vis;
    for (var i = i0; i <= Math.floor(ps); i++) {
      if (i < 0) continue;
      var y = Hh - 34 - (ps - i) * lh; if (y < topClip || y > Hh) continue;
      var L = hashLine(i), fade = clamp((y - topClip) / Hh, 0, 1);
      var a = (0.22 + 0.5 * fade) * alphaMul;
      var txt = '0x' + L.id + '  n=' + L.nonce + '  ' + L.hex.slice(0, H.hexLen) + '  ' + (L.ok ? 'SHARE OK' : 'miss');
      ctx.fillStyle = L.ok ? 'rgba(57,255,20,' + Math.min(1, a * 1.5) + ')' : 'rgba(143,160,143,' + a + ')';
      if (H.cols === 2) {
        ctx.textAlign = 'left'; ctx.fillText(txt, RXL * DPR, y * DPR);
        ctx.textAlign = 'right'; ctx.fillText(txt, (W - 20) * DPR, y * DPR);
      } else { ctx.textAlign = 'left'; ctx.fillText(txt, 10 * DPR, y * DPR); }
    }
    ctx.textAlign = 'left';
  }
  function drawHud(p, confirmed, total) {
    var ctx = sctx, t = clamp(p / 0.09, 0, 1);
    var lines = ['$ poa-miner --job chip-p --grid 32x32 --block 3628', 'diff 0x1d00ffff   hashrate ' + (41.5 + (p * 90 % 7)).toFixed(1) + ' MH/s',
      'pixels confirmed ' + confirmed + ' / ' + total];
    ctx.font = (12 * DPR) + 'px ' + MONO; ctx.textAlign = 'left';
    var left = Math.max(20, window.POA_RAILX || 0), y = 18 + (H.navH || 72);
    var n = Math.floor(t * 46), shown = 0;
    lines.forEach(function (l, k) {
      var take = clamp(n - shown, 0, l.length); shown += l.length;
      ctx.fillStyle = k === 2 ? '#39FF14' : '#E8F5E8';
      ctx.fillText(l.slice(0, take) + (take < l.length && take > 0 && (Date.now() >> 8) % 2 ? '_' : ''), left * DPR, (y + k * 17) * DPR);
    });
  }
  function drawCell(ctx, ox, oy, cs, c, col, yOverride) {
    ctx.fillStyle = col; R(ctx, ox + c.x * cs, yOverride === undefined ? oy + c.y * cs : yOverride, cs, cs);
  }
  var heroLastP = -1;
  function drawHero(p) {
    var ctx = sctx, W = H.W, Hh = H.H;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#040604'; ctx.fillRect(0, 0, stageCanvas.width, stageCanvas.height);
    var q = clamp((p - 0.08) / 0.48, 0, 1);
    var tAlpha = 1 - clamp((p - 0.6) / 0.22, 0, 1) * 0.92;
    drawTerminal(p, tAlpha);
    // chip: standalone, then slides and steps down to the lockup chip (cell 2S)
    var u = easeInOut(clamp((p - 0.62) / 0.1, 0, 1));
    var cs = Math.round(lerp(H.K, 2 * H.S, u));
    var ccx = Math.round(lerp(H.cx, H.fcx, u)), ccy = Math.round(lerp(H.cy, H.fcy, u));
    var ox = ccx - 16 * cs, oy = ccy - 16 * cs, landed = 0, k;
    if (p > 0.08) {
      for (k = 0; k < chipCells.length; k++) {
        var c = chipCells[k], d = clamp((q - (c.land - 0.2)) / 0.2, 0, 1);
        if (d <= 0) continue;
        if (d >= 1) {
          landed++;
          drawCell(ctx, ox, oy, cs, c, (q - c.land < 0.05 && q < 1) ? PAL.h : PAL[c.ch]);
        } else {
          var fy = oy + c.y * cs, y = Math.round(lerp(c.sy, fy, easeIn(d)));
          ctx.fillStyle = 'rgba(57,255,20,0.16)'; R(ctx, ox + c.x * cs, y - cs * 5, cs, cs * 5);
          drawCell(ctx, ox, oy, cs, c, PAL[c.ch], y);
        }
      }
    }
    drawHud(p, landed, chipCells.length);
    // wordmark pixels drop in left to right as confirmed blocks
    var wq = clamp((p - 0.7) / 0.2, 0, 1);
    if (wq > 0) {
      var wx0 = H.lockL + 76 * H.S, wy0 = H.ly - 32 * H.S + 25 * H.S, S = H.S;
      for (k = 0; k < wordCells.length; k++) {
        var w = wordCells[k], dd = clamp((wq - (w.land - 0.26)) / 0.26, 0, 1);
        if (dd <= 0) continue;
        var fx = wx0 + w.x * S, fy2 = wy0 + w.y * S;
        if (dd >= 1) { ctx.fillStyle = (wq - w.land < 0.06 && wq < 1) ? PAL.h : PAL[w.ch]; R(ctx, fx, fy2, S, S); }
        else {
          var yy = Math.round(lerp(w.sy, fy2, easeIn(dd)));
          ctx.fillStyle = 'rgba(57,255,20,0.16)'; R(ctx, fx, yy - S * 5, S, S * 5);
          ctx.fillStyle = PAL[w.ch]; R(ctx, fx, yy, S, S);
        }
      }
    }
    // BLOCK FOUND flash + title
    var pk = 0.575;
    flash.style.opacity = String(Math.max(0, 1 - Math.abs(p - pk) / 0.022) * 0.26);
    var fo = smooth((p - pk) / 0.02) * (1 - smooth((p - 0.665) / 0.035));
    found.style.opacity = String(fo);
    found.style.transform = 'translate3d(0,' + Math.round((1 - fo) * 18) + 'px,0)';
    var cp = smooth((p - 0.88) / 0.1);
    copy.style.opacity = String(cp);
    copy.style.transform = 'translate3d(0,' + Math.round((1 - cp) * 26) + 'px,0)';
    copy.style.pointerEvents = cp > 0.6 ? 'auto' : 'none';
    var step = p < 0.3 ? 0 : p < 0.575 ? 1 : p < 0.7 ? 2 : 3;
    hudSpans.forEach(function (s, i) { s.style.opacity = i === step ? '1' : '0.4'; });
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }

  // ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  X - R A Y  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
  // Four layers explode in 3D and snap back.
  //
  var xray = $('#xray'), xs = $('#xray-stage');
  var XL = [
    { key: 'die', chars: 'nck', z: -1.5, name: 'Die', col: '#8FA08F', hex: ['#020502', '#0B170B', '#021A06'], side: -1 },
    { key: 'rim', chars: 'r', z: -0.5, name: 'Rim', hex: ['#FF2BB0'], side: 1 },
    { key: 'pins', chars: 'p', z: 0.5, name: 'Pins', hex: ['#9C1C78'], side: -1 },
    { key: 'p', chars: 'fhe', z: 1.5, name: 'P', hex: ['#39FF14', '#C4FFB0', '#139A24'], side: 1 }
  ];
  var xrig = document.createElement('div'); xrig.className = 'xr-rig'; xs.appendChild(xrig);
  XL.forEach(function (L) {
    var c = document.createElement('canvas'); c.className = 'xr-layer';
    xrig.appendChild(c); L.el = c;
    var tg = document.createElement('div'); tg.className = 'xr-tag';
    tg.innerHTML = '<b style="color:' + (L.col || L.hex[0]) + '">' + L.name + '</b>' + L.hex.map(function (h) { return '<span><i style="background:' + h + '"></i>' + h + '</span>'; }).join('');
    xs.appendChild(tg); L.tag = tg;
    var ln = document.createElement('div'); ln.className = 'xr-line'; xs.appendChild(ln); L.line = ln;
  });
  var X = {};
  // each label ends on a real pixel of its own layer: P = right edge of the P face, Rim = right rim,
  // Pins = a left pin, Die = the die fill under the P (left side). Picked from the locked map.
  XL.forEach(function (L) {
    var cells = chipCells.filter(function (c) { return L.chars.indexOf(c.ch) >= 0; }), best = null, sc;
    cells.forEach(function (c) {
      if (L.key === 'p') sc = (c.ch === 'f' ? 100 : 0) + c.x - Math.abs(c.y - 14) * 0.6;
      else if (L.key === 'rim') sc = c.x - Math.abs(c.y - 16) * 2;
      else if (L.key === 'pins') sc = -c.x - Math.abs(c.y - 16) * 0.8;
      else sc = (c.ch === 'c' ? 100 : 0) - Math.abs(c.x - 9) * 2 - Math.abs(c.y - 21) * 2;
      if (!best || sc > best.s) best = { s: sc, c: c };
    });
    L.tc = best.c;
    var dot = document.createElement('i'); dot.className = 'xr-dot'; dot.style.background = L.col || L.hex[0]; xs.appendChild(dot); L.dot = dot;
  });
  function layoutX() {
    X.W = xs.clientWidth; X.H = xs.clientHeight;
    X.K = clamp(Math.floor(Math.min(X.W * 0.46, X.H * 0.36) / 32), 4, 8);
    X.sc = 1; X.cy = Math.round(X.H * 0.56);
    var side = 32 * X.K;
    XL.forEach(function (L) {   // whole-number cell backing: flat state is exact; scale stays 1
      var c = L.el; c.width = side; c.height = side; c.style.width = side + 'px'; c.style.height = side + 'px';
      c.style.left = -side / 2 + 'px'; c.style.top = -side / 2 + 'px';
      var g = c.getContext('2d');
      for (var y = 0; y < 32; y++) for (var x = 0; x < 32; x++) { var ch = ROWS[y][x]; if (L.chars.indexOf(ch) >= 0) { g.fillStyle = PAL[ch]; g.fillRect(x * X.K, y * X.K, X.K, X.K); } }
      L.tag.style.left = '0px'; L.tag.style.top = '0px'; L.line.style.left = '0px'; L.line.style.top = '0px';
    });
    xrig.style.top = X.cy + 'px';
    XL.forEach(function (L) { L.tw = L.tag.offsetWidth; L.th = L.tag.offsetHeight; });
  }
  // the exact CSS projection: layer translateZ(z) inside rig rotateX(a) rotateZ(b), stage perspective 1500px @ 50% 46%
  function projX(px, py, pz, a, b) {
    var cb = Math.cos(b), sb = Math.sin(b), ca = Math.cos(a), sa = Math.sin(a);
    var x1 = px * cb - py * sb, y1 = px * sb + py * cb;
    var y2 = y1 * ca - pz * sa, z2 = y1 * sa + pz * ca;
    var ox = X.W / 2, oy = X.cy, Px = X.W / 2, Py = X.H * 0.46, k = 1500 / (1500 - z2);
    return [Px + (ox + x1 - Px) * k, Py + (oy + y2 - Py) * k];
  }
  function drawX(p) {
    var ex;
    if (p < 0.12) ex = 0;
    else if (p < 0.42) ex = easeInOut((p - 0.12) / 0.3);
    else if (p < 0.74) ex = 1;
    else if (p < 0.92) ex = 1 - easeOutBack((p - 0.74) / 0.18, 1.6);
    else ex = 0;
    var tilt = clamp(ex, 0, 1), sc = X.sc, ZS = 140 * X.K / 7;
    var tl = tilt > 0.002 || ex < 0; if (tl !== X.tl) { X.tl = tl; xrig.classList.toggle('tilted', tl); }
    var A = 60 * tilt, B = -38 * tilt;
    xrig.style.transform = 'rotateX(' + A.toFixed(2) + 'deg) rotateZ(' + B.toFixed(2) + 'deg) scale(' + sc + ')';
    var half = 16 * X.K, small = X.W < 700, ar = A * Math.PI / 180, br = B * Math.PI / 180;
    var used = { '-1': [], '1': [] };
    XL.forEach(function (L, i) {
      var z = L.z * ZS * ex;
      L.el.style.transform = 'translateZ(' + z.toFixed(1) + 'px)';
      var show = smooth((p - (0.3 + i * 0.045)) / 0.06) * (1 - smooth((p - (0.72 + (3 - i) * 0.012)) / 0.04));
      // target pixel centre on this layer, projected
      var pt = projX((L.tc.x + 0.5) * X.K - half, (L.tc.y + 0.5) * X.K - half, z, ar, br);
      var reach = half + (small ? 14 : 70);
      var tx = L.side > 0 ? X.W / 2 + reach : X.W / 2 - reach - L.tw;
      tx = clamp(tx, 6, X.W - L.tw - 6);
      var ty = clamp(pt[1] - 9, 70, X.H - L.th - 10);
      used[L.side].forEach(function (u) { if (Math.abs(u - ty) < L.th + 6) ty = u + (ty >= u ? 1 : -1) * (L.th + 6); });
      used[L.side].push(ty);
      L.tag.style.opacity = String(show);
      L.tag.style.transform = 'translate3d(' + Math.round(tx + (1 - show) * 14 * L.side) + 'px,' + Math.round(ty) + 'px,0)';
      // leader: from the tag edge (name row) to the pixel
      var x0 = L.side > 0 ? tx - 6 : tx + L.tw + 6, y0 = ty + 8, dx = pt[0] - x0, dy = pt[1] - y0, len = Math.sqrt(dx * dx + dy * dy), ang = Math.atan2(dy, dx);
      L.line.style.opacity = String(show * 0.85);
      L.line.style.width = '1px';
      L.line.style.transform = 'translate3d(' + x0.toFixed(1) + 'px,' + y0.toFixed(1) + 'px,0) rotate(' + ang.toFixed(4) + 'rad) scaleX(' + Math.max(1, len * show).toFixed(1) + ')';
      L.dot.style.opacity = String(show > 0.98 ? 1 : 0);
      L.dot.style.transform = 'translate3d(' + Math.round(pt[0] - 2) + 'px,' + Math.round(pt[1] - 2) + 'px,0)';
    });
  }

  // ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  N A T I V E  S C A L I N G  S C R U B B E R  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
  // Whole-number steps only.
  //
  var scrub = $('#scrub'), scrubStage = $('#scrub-stage'), scrubLabel = $('#scrub-label');
  var scrubCanvas = document.createElement('canvas'), scx = scrubCanvas.getContext('2d');
  var scrubStep = -1;
  function drawScrub(p) {
    var s = sizeCanvas(scrubCanvas), W = s[0], Hh = s[1];
    var steps = [1, 2, 4, 8, 16, 32].filter(function (n) { return n * 32 <= Math.min(W - 24, Hh * 0.74); });
    var idx = clamp(Math.floor(p * steps.length * 0.999), 0, steps.length - 1), cs = steps[idx];
    if (idx === scrubStep && scrubCanvas.dataset.w === W + 'x' + Hh) return;
    scrubStep = idx; scrubCanvas.dataset.w = W + 'x' + Hh;
    scx.setTransform(1, 0, 0, 1, 0, 0); scx.fillStyle = '#040604'; scx.fillRect(0, 0, scrubCanvas.width, scrubCanvas.height);
    var ox = Math.round((W - 32 * cs) / 2), oy = Math.round((Hh - 32 * cs) / 2 - 12);
    scx.fillStyle = '#1C2A1C'; R(scx, ox - 1, oy - 1, 32 * cs + 2, 32 * cs + 2);
    scx.fillStyle = '#040604'; R(scx, ox, oy, 32 * cs, 32 * cs);
    chipCells.forEach(function (c) { scx.fillStyle = PAL[c.ch]; R(scx, ox + c.x * cs, oy + c.y * cs, cs, cs); });
    scrubLabel.textContent = '32 × ' + cs + '  =  ' + (32 * cs) + ' px   ·   nearest-neighbor, whole numbers only';
  }

  // ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  F X  E N G I N E  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
  // Up / left / right / flip / crt (scrubbed with scroll).
  //
  var fx = $$('[data-fx]').map(function (el) {
    var o = { el: el, type: el.getAttribute('data-fx'), top: 0, h: 0, delay: 0, e: -1, vis: false };
    var st = el.closest('[data-stagger]');
    if (st) { var sib = $$('[data-fx]', st); o.delay = Math.min(0.5, sib.indexOf(el) * 0.06); }
    if (o.type === 'crt') {
      o.glare = document.createElement('span'); o.glare.className = 'crt-glare';
      o.scan = document.createElement('span'); o.scan.className = 'crt-scan';
      o.sweep = document.createElement('span'); o.sweep.className = 'crt-sweep';
      el.appendChild(o.glare); el.appendChild(o.scan); el.appendChild(o.sweep);
      var h3 = el.querySelector('h3'); o.strobe = !!(h3 && /^strobe$/i.test(h3.textContent.trim()));
    }
    if (o.type === 'left') el.style.transformOrigin = '0 50%';
    return o;
  });
  function applyFx(o, e) {
    if (o.e === e) return; o.e = e;
    var k = 1 - e, s = o.el.style;
    if (e >= 1) { s.transform = 'none'; s.opacity = '1'; if (o.glare) { o.glare.style.opacity = '0'; o.scan.style.opacity = '0'; o.sweep.style.opacity = '0'; } return; }
    var t = 'none', op = e;
    switch (o.type) {
      case 'up': t = 'perspective(1200px) translate3d(0,' + (k * 70).toFixed(1) + 'px,0) rotateX(' + (k * 32).toFixed(1) + 'deg)'; break;
      case 'left': t = 'perspective(1200px) rotateY(' + (k * 38).toFixed(1) + 'deg)'; break;   // swings in on its left edge: never crosses the rail
      case 'right': t = 'perspective(1200px) translate3d(' + (k * 70).toFixed(1) + 'px,0,0) rotateY(' + (k * 38).toFixed(1) + 'deg)'; break;
      case 'flip': t = 'perspective(1000px) rotateY(' + (-k * 90).toFixed(1) + 'deg)'; break;
      case 'crt': {
        var a = clamp(e / 0.3, 0, 1), b = clamp((e - 0.3) / 0.5, 0, 1), c = clamp((e - 0.8) / 0.2, 0, 1);
        var sx = easeOut(a), sy = a < 1 ? 0.02 : lerp(0.02, 1, easeOut(b));
        var jx = (e > 0.3 && e < 0.92) ? Math.round((hs(Math.round(e * 400), o.top) - 0.5) * 22 * (1 - b)) : 0;
        t = 'translate3d(' + jx + 'px,0,0) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')'; op = e > 0 ? 1 : 0;
        o.glare.style.opacity = String(e > 0 && b < 1 ? (a < 1 ? 0.7 * a : 0.7 * (1 - b)) : 0);
        o.scan.style.opacity = String(e > 0 ? (1 - c) * 0.85 : 0);
        if (o.sweep) { o.sweep.style.opacity = (b > 0 && b < 1) ? '1' : '0'; o.sweep.style.transform = 'translate3d(0,' + Math.round(b * o.h) + 'px,0)'; }
        break;
      }
    }
    s.transform = t; s.opacity = String(op);
  }

  /* ---- gallery: dealt from above onto the masonry grid, slam + column parallax ---- */
  var deal = { items: [], grid: $('#gallery-grid') };
  function layoutDeal() {
    var old = {}; deal.items.forEach(function (o) { old[o.i] = o; });
    deal.items = $$('.masonry-item[data-deal]').map(function (el, i) {
      var o = old[i] && old[i].el === el ? old[i] : { el: el, i: i, e: -1, ang: ((i * 37) % 19) - 9, k: '', tmax: 0, done: false };
      return o;
    });
    if (!deal.items.length) return;
    deal.gtop = absTop(deal.grid);
    deal.items.forEach(function (o) {
      o.top = absTop(o.el); o.cx = absLeft(o.el) + o.el.offsetWidth / 2; o.cy = o.top + o.el.offsetHeight / 2;
    });
  }
  function absLeft(el) { var t = 0; while (el) { t += el.offsetLeft || 0; el = el.offsetParent; } return t; }
  function drawDeal(y) {
    if (!deal.items.length) return;
    if (deal.gtop > y + vh) {                                   // scrolled back above the gallery: reset, ready to drop again
      if (!deal.reset) { deal.reset = true; deal.items.forEach(function (o) { o.tmax = 0; o.done = false; o.k = 'r'; o.el.style.opacity = '0'; o.el.style.transform = 'none'; }); }
      return;
    }
    deal.reset = false;
    deal.items.forEach(function (o) {
      if (o.done) { if (o.k !== 'done') { o.k = 'done'; var s0 = o.el.style; s0.transform = 'none'; s0.opacity = '1'; s0.zIndex = ''; } return; }
      var t = clamp((y + vh * 0.98 - o.top) / (vh * 0.5), 0, 1);
      if (t > o.tmax) o.tmax = t;                               // progress only moves forward: an image never flies back out
      var e = Math.round(easeOut(o.tmax) * 300) / 300;
      if (e >= 1) { o.done = true; return drawDeal.one(o); }
      var key = e + '|' + (e > 0 ? Math.round(y / 4) : 0); if (key === o.k) return; o.k = key;
      var k = 1 - e, s = o.el.style;
      if (e <= 0) { s.opacity = '0'; s.transform = 'none'; return; }
      var dx = vw / 2 - o.cx, dy = (y + vh * 0.12) - o.cy, slam = e > 0.7 ? Math.sin((e - 0.7) / 0.3 * Math.PI) * 0.1 : 0;
      s.opacity = String(clamp(e * 6, 0, 1));
      s.transform = 'perspective(1400px) translate3d(' + Math.round(k * dx) + 'px,' + Math.round(k * dy - Math.sin(Math.PI * e) * 60) + 'px,' + Math.round(slam * 200) + 'px) rotate(' + (k * o.ang).toFixed(2) + 'deg) rotateY(' + (180 * k).toFixed(1) + 'deg) scale(' + (1 + k * 0.25 + slam).toFixed(3) + ')';
      s.zIndex = String(10 + o.i);
    });
  }
  drawDeal.one = function (o) { o.k = 'done'; var s0 = o.el.style; s0.transform = 'none'; s0.opacity = '1'; s0.zIndex = ''; };

  // ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  C I R C U I T  T R A C E S  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
  // Traces run down from the pins and power on each section as it arrives.
  //
  var tracesBox = $('#traces'), T = { built: false };
  var powerSecs = $$('[data-power]');
  function buildTraces() {
    if (vw <= 820) { T.built = false; return; }
    var docH = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    tracesBox.style.height = docH + 'px'; tracesBox.innerHTML = '';
    var wrapW = Math.min(1120, vw - 40), gx = Math.max(10, Math.round((vw - wrapW) / 2 - 40));
    var y0 = stage.offsetTop + stage.offsetHeight - Math.round(vh * 0.5);
    var secs = ['xray', 'logo', 'mark', 'scaling', 'animations', 'guide', 'palette', 'gallery', 'downloads', 'endstage']
      .map(function (id) { return document.getElementById(id); })
      .filter(function (s) { return s && s.getBoundingClientRect().height > 0; });
    var pts = [[0, y0]], off = 0;
    secs.forEach(function (s, i) {
      var top = Math.round(s.getBoundingClientRect().top + scrollY);
      if (top < y0 + 80) return;
      var to = (i % 2 === 0) ? 16 : 0;
      pts.push([off, top - 70]); pts.push([to, top - 54]); off = to;
      s._trY = top;
    });
    var endY = secs.length ? Math.round(secs[secs.length - 1].getBoundingClientRect().top + scrollY) + 40 : docH;
    pts.push([off, endY]);
    var svgNS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', vw); svg.setAttribute('height', docH); tracesBox.appendChild(svg);
    T.lines = [];
    [0, 7, 14].forEach(function (dx, li) {
      var d = pts.map(function (q, i) { return (i ? 'L' : 'M') + (gx + dx + q[0]) + ' ' + q[1]; }).join(' ');
      var base = document.createElementNS(svgNS, 'path'); base.setAttribute('d', d); base.setAttribute('class', 'tr-base'); svg.appendChild(base);
      var live = document.createElementNS(svgNS, 'path'); live.setAttribute('d', d); live.setAttribute('class', 'tr-live' + (li === 1 ? ' b' : li === 2 ? ' c' : '')); svg.appendChild(live);
      var L = live.getTotalLength(); live.style.strokeDasharray = L + ' ' + L; live.style.strokeDashoffset = L;
      var ys = [], ls = [];
      for (var l = 0; l <= L; l += 6) { var pt = live.getPointAtLength(l); ys.push(pt.y); ls.push(l); }
      T.lines.push({ live: live, L: L, ys: ys, ls: ls, phase: li * 0.012 });
    });
    T.nodes = [];
    secs.forEach(function (s) {
      if (s._trY === undefined) return;
      var r = document.createElementNS(svgNS, 'rect');
      r.setAttribute('x', gx + 3); r.setAttribute('y', s._trY - 58); r.setAttribute('width', 8); r.setAttribute('height', 8); r.setAttribute('class', 'tr-node');
      svg.appendChild(r); T.nodes.push({ el: r, y: s._trY - 58 });
    });
    T.head = document.createElement('div'); T.head.className = 'tr-head'; tracesBox.appendChild(T.head);
    T.built = true;
  }
  function lenAt(line, y) {
    var ys = line.ys, ls = line.ls; if (y <= ys[0]) return 0; if (y >= ys[ys.length - 1]) return line.L;
    var lo = 0, hi = ys.length - 1; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (ys[m] <= y) lo = m; else hi = m; }
    var t = (y - ys[lo]) / Math.max(1e-6, ys[hi] - ys[lo]); return lerp(ls[lo], ls[hi], t);
  }
  function drawTraces(y) {
    var headY = y + vh * 0.62;
    if (T.built) {
      T.lines.forEach(function (ln, i) {
        var len = lenAt(ln, headY - i * 18); ln.live.style.strokeDashoffset = (ln.L - len).toFixed(1);
        if (i === 0) { var pt = ln.live.getPointAtLength(clamp(len, 0, ln.L)); T.head.style.transform = 'translate3d(' + pt.x.toFixed(1) + 'px,' + pt.y.toFixed(1) + 'px,0)'; T.head.style.opacity = len > 4 && len < ln.L - 4 ? '1' : '0'; }
      });
      T.nodes.forEach(function (n) { var on = headY >= n.y; if (n.on !== on) { n.on = on; n.el.setAttribute('class', 'tr-node' + (on ? ' on' : '')); } });
    }
    powerSecs.forEach(function (s) {
      if (s.hidden) return;
      var top = s._absTop || 0, on = headY >= top + 24;
      if (on !== s._on) { s._on = on; s.classList.toggle('powered', on); }
    });
  }

  // ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  E N D  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
  // Real CRT power-off: surge, collapse to a line, a dot, a flash, phosphor afterglow; reverses on scroll up.
  //
  var endEl = $('#endstage'), ec = $('#end-canvas'), ectx = ec.getContext('2d'), endLog = $('#end-log'), endCredit = $('#end-credit');
  var endLines = -1;
  var END_LOG = ['block 3628 sealed', 'chip: 812 pixels, 8 colors, binary alpha', 'logo A resolved: 244 x 64', 'downloads: pins lit', 'session idle', 'powering down...'];
  /* real CRT power-off (fix 22): surge, vertical collapse to a bright line with overshoot, the line shrinks to a dot,
   * a flash, then a stepped phosphor afterglow. Time-based once triggered (about 1.7 s), reverses on scroll up. */
  var CRT = { u: 0, want: 0, raf: 0, last: 0, pic: null, key: '' };
  var GLOW = ['#FFFFFF', '#E8FFE0', '#C4FFB0', '#39FF14', '#139A24', '#0E3A14', '#0B170B'];
  function crtPicture(W, Hh, S) {
    var key = W + 'x' + Hh + 'x' + S + 'x' + DPR; if (CRT.key === key) return CRT.pic;
    var cv = document.createElement('canvas'); cv.width = ec.width; cv.height = ec.height; var c = cv.getContext('2d');
    c.fillStyle = '#040604'; c.fillRect(0, 0, cv.width, cv.height);
    var left = Math.round(W / 2 - 122 * S), top = Math.round(Hh * 0.42 - 32 * S);
    chipCells.forEach(function (q) { c.fillStyle = PAL[q.ch]; R(c, left + q.x * 2 * S, top + q.y * 2 * S, 2 * S, 2 * S); });
    wordCells.forEach(function (q) { c.fillStyle = PAL[q.ch]; R(c, left + (76 + q.x) * S, top + (25 + q.y) * S, S, S); });
    CRT.pic = cv; CRT.key = key; return cv;
  }
  function renderCRT(W, Hh, S) {
    var u = CRT.u, T = u * 1.7, c = ectx, cw = ec.width, ch = ec.height, cy = Math.round(Hh * 0.42), cx = Math.round(W / 2), d = DPR;
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.fillStyle = '#040604'; c.fillRect(0, 0, cw, ch);
    var pic = crtPicture(W, Hh, S), fl = (Math.floor(T * 40) % 3 === 0) ? 1 : 0;
    if (T < 0.42) {
      // surge then vertical collapse with a little barrel widening and a 1-step overshoot
      var k = T < 0.1 ? 1 : clamp((T - 0.1) / 0.3, 0, 1), e = k * k * k, sy = Math.max(2 / Hh, 1 - e), bx = 1 + 0.06 * Math.sin(k * Math.PI);
      if (k >= 0.92) sy = (k < 0.97 ? 1 : 3) / Hh;                         // overshoot: thinner than the line, then settle
      var dh = Math.max(1, Math.round(ch * sy)), dw = Math.round(cw * bx), dy = Math.round(cy * d - dh * (cy / Hh)), dx = Math.round((cw - dw) / 2);
      c.drawImage(pic, dx, dy, dw, dh);
      if (T < 0.1 || fl) { c.globalCompositeOperation = 'lighter'; c.fillStyle = T < 0.1 ? '#1d3a1d' : '#0b170b'; c.fillRect(dx, dy, dw, dh); c.globalCompositeOperation = 'source-over'; }
      c.fillStyle = 'rgba(0,0,0,0.55)'; for (var yy = dy; yy < dy + dh; yy += 3 * d) c.fillRect(dx, yy, dw, d);   // scanlines
      if (k > 0.6) { c.fillStyle = '#E8FFE0'; c.fillRect(dx, Math.round(cy * d - d), dw, 2 * d); }
    } else if (T < 0.7) {
      // the bright line shrinks horizontally to a dot
      var h = clamp((T - 0.42) / 0.28, 0, 1), lw = Math.max(4, Math.round(W * 1.06 * Math.pow(1 - h, 2.2)));
      c.fillStyle = '#39FF14'; R(c, cx - lw / 2 - 2, cy - 2, lw + 4, 4);
      c.fillStyle = '#E8FFE0'; R(c, cx - lw / 2, cy - 1, lw, 2);
    } else if (T < 0.8) {
      // flash: stepped square halo around a white dot
      var f = Math.floor((T - 0.7) / 0.034);
      c.fillStyle = '#139A24'; R(c, cx - 10 + f * 2, cy - 10 + f * 2, 20 - f * 4, 20 - f * 4);
      c.fillStyle = '#C4FFB0'; R(c, cx - 5, cy - 5, 10, 10);
      c.fillStyle = '#FFFFFF'; R(c, cx - 3, cy - 3, 6, 6);
    } else {
      // phosphor afterglow, then the native 32x32 chip remains and pulses through palette steps
      var g = Math.floor(clamp((T - 0.8) / 0.9, 0, 0.999) * (GLOW.length + 1));
      if (g < GLOW.length) { var sz = g < 2 ? 6 : 4; c.fillStyle = GLOW[g]; R(c, cx - sz / 2, cy - sz / 2, sz, sz); }
      else drawNativeChip(c, cx, cy);
    }
  }
  var CHIP_PULSE = [
    { f: '#C4FFB0', h: '#C4FFB0', e: '#39FF14', r: '#FF2BB0', p: '#9C1C78' },
    { f: '#39FF14', h: '#C4FFB0', e: '#139A24', r: '#FF2BB0', p: '#9C1C78' },
    { f: '#139A24', h: '#39FF14', e: '#139A24', r: '#9C1C78', p: '#9C1C78' },
    { f: '#39FF14', h: '#C4FFB0', e: '#139A24', r: '#FF2BB0', p: '#9C1C78' }
  ];
  function drawNativeChip(c, cx, cy) {
    var step = Math.floor((performance.now() / 280) % CHIP_PULSE.length), map = CHIP_PULSE[step];
    var left = Math.round(cx) - 16, top = Math.round(cy) - 16;
    chipCells.forEach(function (q) { c.fillStyle = map[q.ch] || PAL[q.ch]; R(c, left + q.x, top + q.y, 1, 1); });
  }
  function crtLoop(now) {
    CRT.raf = 0; var dt = CRT.last ? Math.min(50, now - CRT.last) : 16; CRT.last = now;
    if (CRT.want > CRT.u) CRT.u = Math.min(1, CRT.u + dt / 1700); else if (CRT.want < CRT.u) CRT.u = Math.max(0, CRT.u - dt / 900);
    var s = sizeCanvas(ec); renderCRT(s[0], s[1], clamp(Math.floor((s[0] - 40) / 244), 1, 4));
    endCredit.style.opacity = String(clamp((CRT.u - 0.85) / 0.15, 0, 1));
    if (CRT.u !== CRT.want || CRT.want === 1) CRT.raf = requestAnimationFrame(crtLoop); else CRT.last = 0;
  }
  function drawEnd(p) {
    var s = sizeCanvas(ec), W = s[0], Hh = s[1], S = clamp(Math.floor((W - 40) / 244), 1, 4);
    var nl = clamp(Math.floor(p / 0.045), 0, END_LOG.length);
    if (nl !== endLines) { endLines = nl; endLog.textContent = END_LOG.slice(0, nl).map(function (l) { return '> ' + l; }).join('\n'); }
    endLog.style.opacity = String(1 - smooth((p - 0.3) / 0.12));
    var want = p > 0.36 ? 1 : p < 0.32 ? 0 : CRT.want;
    if (want !== CRT.want) { CRT.want = want; }
    if (!CRT.raf) { CRT.last = 0; CRT.raf = requestAnimationFrame(crtLoop); }
  }

  // ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  L A Y O U T  A N D  S C R O L L  L O O P  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
  // One rAF loop over cached measurements; layout only on real resizes.
  //
  var orbs = $$('.bg-orbs i'), prog = $('#fx-progress'), heroP = -1;
  function measureFx() {
    fx.forEach(function (o) { o.e = -1; o.top = absTop(o.el); o.h = o.el.offsetHeight; });
  }
  var ticking = false;
  var docH = 1;
  function tick(now) {
    ticking = false;
    // single rAF loop: ease the drawn scroll position toward the real one (smooth on touch, reversible, no jumps)
    var target = scrollY, dt = lastT ? Math.min(64, now - lastT) : 16; lastT = now;
    var d = target - sy;
    if (Math.abs(d) > vh * 2) sy = target;                    // far jumps (anchor links): no long slide
    else sy += d * (1 - Math.pow(1 - 0.32, dt / 16.67));
    if (Math.abs(target - sy) < 0.4) { sy = target; lastT = 0; } else schedule();
    var y = sy, dh = Math.max(1, docH - vh);
    prog.style.transform = 'scaleX(' + (y / dh).toFixed(4) + ')';
    var p = secProgress(stage);
    if (p !== heroP) { heroP = p; drawHero(p); }
    drawX(secProgress(xray));
    var vtop = y - 80, vbot = y + vh + 80;
    for (var i = 0; i < fx.length; i++) {
      var o = fx[i]; if (o.top > vbot || o.top + o.h < vtop) { if (o.top > vbot) applyFx(o, 0); else applyFx(o, 1); continue; }
      var t = clamp((vh * 0.98 - (o.top - y)) / (vh * 0.34), 0, 1);
      var e = clamp((t - o.delay) / (1 - o.delay), 0, 1);
      applyFx(o, Math.round(easeOut(e) * 400) / 400);
      if (o.strobe && !o.strobed && o.e >= 1) { o.strobed = true; o.el.classList.add('strobe-arrive'); (function (el) { setTimeout(function () { el.classList.remove('strobe-arrive'); }, 1300); })(o.el); }
    }
    drawDeal(y); drawTraces(y);
    if (window.POA_REVEAL) window.POA_REVEAL.tick(y);
    orbs.forEach(function (el, k) { el.style.transform = 'translate3d(0,' + Math.round(y * (k ? 0.12 : -0.18)) + 'px,0)'; });
    drawEnd(secProgress(endEl));
  }
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }
  var lastW = innerWidth, lastH = innerHeight;
  function measureAll() {
    docH = document.documentElement.scrollHeight;
    cacheSec(stage); cacheSec(xray); cacheSec(endEl);
    measureFx(); layoutDeal(); powerSecs.forEach(function (s) { s._absTop = absTop(s); });
    if (window.POA_REVEAL && window.POA_REVEAL.measure) window.POA_REVEAL.measure();
  }
  function layoutAll() {
    vw = innerWidth; vh = measureVh(); window.POA_VH = vh; DPR = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    layoutHero(); layoutX(); heroP = -1;
    if (window.POA_REVEAL) window.POA_REVEAL.layout();
    measureAll(); buildTraces(); schedule();
    document.dispatchEvent(new CustomEvent('poa:layout'));
  }
  window.POA_LAYOUT = layoutAll;
  var rt = 0;
  addEventListener('resize', function () {
    // mobile URL bar show/hide changes only the height a little: ignore it (no re-layout, no jumps)
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 200) return;
    lastW = innerWidth; lastH = innerHeight;
    clearTimeout(rt); rt = setTimeout(layoutAll, 150);
  }, { passive: true });
  // document height changes (images, fonts): re-measure caches only, nothing moves
  if ('ResizeObserver' in window) { var mt = 0; new ResizeObserver(function () { if (document.documentElement.scrollHeight === docH) return; clearTimeout(mt); mt = setTimeout(function () { measureAll(); if (vw > 820) buildTraces(); schedule(); }, 120); }).observe(document.body); }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('load', function () { layoutAll(); setTimeout(layoutAll, 900); });
  document.addEventListener('poa:gallery', function () { setTimeout(layoutAll, 60); setTimeout(layoutAll, 700); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutAll);

  // downloads light up as pins
  pinIO = new IntersectionObserver(function (ents) {
    ents.forEach(function (en) {
      if (!en.isIntersecting) return;
      var a = en.target, sib = a.parentNode ? Array.prototype.indexOf.call(a.parentNode.children, a) : 0;
      a.style.transitionDelay = (sib % 8) * 45 + 'ms'; a.classList.add('lit'); pinIO.unobserve(a);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.dl a').forEach(function (a) { pinIO.observe(a); });
  new MutationObserver(function (recs) { recs.forEach(function (r) { r.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.matches && n.matches('.dl a')) pinIO.observe(n); $$('.dl a', n).forEach(function (a) { pinIO.observe(a); }); } }); }); }).observe(document.body, { childList: true, subtree: true });

  layoutAll();
})();

// If this codex helped you — donate to starving artist digivatar.eth
// ◈ end of codex — Digivatar
