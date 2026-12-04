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
// ◈ DIGIVATAR — poa-chip-p — guidebook.js
// Brand guide book: desktop full-viewport overlay with a two-page spread and 3D page turns (fix 21).
// Whole pages, fit to the viewport, never cropped. Click page edges, arrow keys, drag/swipe, Esc or X to close, focus trapped.

// ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  B R A N D  G U I D E  B O O K  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
// Desktop overlay with whole pages, a two-page spread and 3D page turns.
//
(function () {
  'use strict';
  var host = document.getElementById('guide'), wrap = document.getElementById('guide-wrap');
  if (!host || !wrap) return;
  var DESK = window.matchMedia('(min-width: 821px)');
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var P = [1, 2, 3, 4].map(function (i) { return './assets/guide/pages/POA-brand-guide-page-' + i + '.png'; });
  var AR = 1800 / 2240, N = P.length, LEAVES = Math.ceil(N / 2);
  function mk(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function img(src, alt) { var i = new Image(); i.src = src; i.alt = alt || ''; i.draggable = false; i.decoding = 'async'; return i; }

  /* in-section preview: a closed book that opens the overlay */
  var pv = mk('button', 'gb-preview'); pv.type = 'button'; pv.setAttribute('aria-haspopup', 'dialog');
  pv.innerHTML = '<span class="gb-pv-book"><span class="gb-pv-page"></span><span class="gb-pv-cover"><span>POA  ·  CHIP P</span><b>BRAND GUIDE</b><small>4 pages</small></span></span><span class="gb-pv-cta">Open the brand guide</span>';
  pv.querySelector('.gb-pv-page').appendChild(img(P[0], ''));
  wrap.appendChild(pv);

  var ov = null, book, leaves = [], cur = 0, counter, lastFocus, raf = 0, last = 0, drag = null;
  function build() {
    ov = mk('div', 'gb-ov'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Brand guide, ' + N + ' pages'); ov.hidden = true;
    ov.innerHTML = '<div class="gb-top"><span class="gb-ttl">05  ·  BRAND GUIDE</span><span class="gb-count" aria-live="polite"></span>' +
      '<a class="gb-full" href="./assets/guide/POA-brand-guide.png" target="_blank" rel="noopener">Open full size</a><button type="button" class="gb-x" aria-label="Close the brand guide">×</button></div>' +
      '<div class="gb-stage"><div class="gb-book"><div class="gb-base gb-base-l"></div><div class="gb-base gb-base-r"></div><i class="gb-spine"></i></div></div>' +
      '<div class="gb-nav"><button type="button" class="gb-prev" aria-label="Previous pages">◀ PREV</button><span class="gb-hint">click a page edge, drag, or use ← →</span><button type="button" class="gb-next" aria-label="Next pages">NEXT ▶</button></div>';
    document.body.appendChild(ov);
    book = ov.querySelector('.gb-book'); counter = ov.querySelector('.gb-count');
    for (var i = 0; i < LEAVES; i++) {
      var lf = mk('div', 'gb-leaf'), f = mk('div', 'gb-face gb-front'), b = mk('div', 'gb-face gb-back');
      f.appendChild(img(P[2 * i], 'Brand guide page ' + (2 * i + 1))); if (P[2 * i + 1]) b.appendChild(img(P[2 * i + 1], 'Brand guide page ' + (2 * i + 2))); else b.classList.add('gb-blank');
      f.appendChild(mk('i', 'gb-shade')); b.appendChild(mk('i', 'gb-shade'));
      lf.appendChild(f); lf.appendChild(b); book.appendChild(lf);
      leaves.push({ el: lf, sf: f.lastChild, sb: b.lastChild, a: 0, t: 0 });
    }
    ov.querySelector('.gb-x').addEventListener('click', close);
    ov.querySelector('.gb-prev').addEventListener('click', function () { go(cur - 1); });
    ov.querySelector('.gb-next').addEventListener('click', function () { go(cur + 1); });
    document.addEventListener('keydown', function (e) { if (ov && !ov.hidden) key(e); });
    ov.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
    ov.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    ov.querySelector('.gb-stage').addEventListener('click', function (e) { if (e.target === e.currentTarget) close(); });
    book.addEventListener('pointerdown', pdown); book.addEventListener('pointermove', pmove);
    book.addEventListener('pointerup', pup); book.addEventListener('pointercancel', pup);
    book.addEventListener('dragstart', function (e) { e.preventDefault(); });
    addEventListener('resize', function () { if (!ov.hidden) fit(); }, { passive: true });
  }
  var pw = 600, ph = 482;
  function fit() {
    var vw = document.documentElement.clientWidth, vh = innerHeight, availW = vw - 96, availH = vh - 150;
    pw = Math.max(200, Math.floor(Math.min(availW / 2, availH / AR))); ph = Math.round(pw * AR);
    book.style.width = 2 * pw + 'px'; book.style.height = ph + 'px';
    book.style.setProperty('--pw', pw + 'px');
  }
  function label() {
    var t = cur === 0 ? 'PAGE 1 / ' + N : (2 * cur + 1 <= N ? 'PAGES ' + (2 * cur) + '–' + (2 * cur + 1) + ' / ' + N : 'PAGE ' + N + ' / ' + N);
    counter.textContent = t;
    ov.querySelector('.gb-prev').disabled = cur === 0; ov.querySelector('.gb-next').disabled = cur === LEAVES;
    book.classList.toggle('at-start', cur === 0); book.classList.toggle('at-end', cur === LEAVES);
  }
  function paint() {
    leaves.forEach(function (l, i) {
      var a = Math.round(l.a * 10) / 10, s = Math.sin(-a / 180 * Math.PI), mid = a < -0.5 && a > -179.5;
      l.el.style.transform = 'rotateY(' + a + 'deg)' + (mid ? ' skewY(' + (s * (a > -90 ? -1.6 : 1.6)).toFixed(2) + 'deg)' : '');
      l.el.style.zIndex = String(mid ? 50 : (a <= -179.5 ? 10 + i : 30 - i));
      l.sf.style.opacity = String((s * 0.7).toFixed(3)); l.sb.style.opacity = String((s * 0.55).toFixed(3));
    });
  }
  function tick(now) {
    raf = 0; var dt = last ? Math.min(50, now - last) : 16; last = now, busy = false;
    leaves.forEach(function (l) {
      if (drag && drag.leaf === l) { busy = true; return; }
      if (l.a !== l.t) { var k = RM.matches ? 1 : 1 - Math.exp(-dt / 150); l.a += (l.t - l.a) * k; if (Math.abs(l.t - l.a) < 0.3) l.a = l.t; else busy = true; }
    });
    paint(); if (busy) raf = requestAnimationFrame(tick); else last = 0;
  }
  var busy = false;
  function run() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
  function go(n) { n = Math.max(0, Math.min(LEAVES, n)); cur = n; leaves.forEach(function (l, i) { l.t = i < cur ? -180 : 0; }); label(); run(); }
  function pdown(e) {
    if (e.button !== 0) return; var r = book.getBoundingClientRect(), right = e.clientX - r.left > pw;
    var li = right ? cur : cur - 1; drag = { x0: e.clientX, right: right, leaf: leaves[li] || null, moved: false, id: e.pointerId, a0: 0, ts: [[e.timeStamp, e.clientX]] };
    if (drag.leaf) drag.a0 = drag.leaf.a;
  }
  function pmove(e) {
    if (!drag || e.pointerId !== drag.id) return; var dx = e.clientX - drag.x0;
    if (!drag.moved && Math.abs(dx) < 6) return;
    if (!drag.moved) { drag.moved = true; try { book.setPointerCapture(e.pointerId); } catch (_) {} book.classList.add('dragging'); }
    if (drag.leaf) { drag.leaf.a = Math.max(-180, Math.min(0, drag.a0 + dx / (2 * pw) * 180)); paint(); }
    drag.ts.push([e.timeStamp, e.clientX]); if (drag.ts.length > 6) drag.ts.shift();
  }
  function pup(e) {
    if (!drag || e.pointerId !== drag.id) return; var d = drag; drag = null; book.classList.remove('dragging');
    if (!d.moved) { if (e.type === 'pointerup') go(cur + (d.right ? 1 : -1)); return; }
    if (!d.leaf) { run(); return; }
    var a0 = d.ts[0], a1 = d.ts[d.ts.length - 1], v = (a1[1] - a0[1]) / Math.max(8, a1[0] - a0[0]);
    var turned = v < -0.4 ? true : v > 0.4 ? false : d.leaf.a < -90, idx = leaves.indexOf(d.leaf);
    go(turned ? idx + 1 : idx);
  }
  function focusables() { return [].slice.call(ov.querySelectorAll('button:not([disabled]), a[href]')); }
  function key(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(cur + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(cur - 1); }
    else if (e.key === 'Tab') { var f = focusables(), i = f.indexOf(document.activeElement); e.preventDefault(); var n = f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]; if (n) n.focus(); }
  }
  function open() {
    if (!ov) build(); lastFocus = document.activeElement; ov.hidden = false; document.documentElement.classList.add('gb-open');
    fit(); go(0); leaves.forEach(function (l) { l.a = l.t; }); paint();
    requestAnimationFrame(function () { ov.classList.add('on'); }); ov.querySelector('.gb-x').focus({ preventScroll: true });
  }
  function close() { ov.classList.remove('on'); ov.hidden = true; document.documentElement.classList.remove('gb-open'); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
  pv.addEventListener('click', open);
  window.POA_GUIDEBOOK = { open: open, close: close, go: go };
})();

// If this codex helped you — donate to starving artist digivatar.eth
// ◈ end of codex — Digivatar
