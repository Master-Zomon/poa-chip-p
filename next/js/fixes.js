/*
 * ◈ DIGIVATAR — poa-chip-p — fixes.js
 * Scroll prompt, in-use ticker, download accordions, gallery lightbox, mobile tap zoom, mobile loop sizing, rail clearance.
 * Vanilla JS. Pixel art only at whole-number sizes. Transform/opacity only for motion.
 */
(function () {
  'use strict';
  var root = document.documentElement, motion = root.classList.contains('js-motion');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var mobile = function () { return innerWidth <= 820; };

  /* ---- rail clearance: >= 10px between the left trace lines and any content (desktop, where the lines run) ---- */
  function rails() {
    var vw = innerWidth, pad = 0, rx = 0;
    if (motion && vw > 820) {
      var wrapW = Math.min(1120, vw - 40), wrapLeft = (vw - wrapW) / 2, gx = Math.max(10, Math.round(wrapLeft - 40));
      var lineRight = gx + 16 + 14 + 1;               // rightmost trace (offset 16, third line at +14, 2px stroke)
      rx = lineRight + 12; pad = Math.max(0, Math.ceil(rx - wrapLeft));
    }
    root.style.setProperty('--rail-pad', pad + 'px'); root.style.setProperty('--rail-x', rx + 'px');
  }

  /* ---- persistent scroll prompt ---- */
  var prompt = document.createElement('div'); prompt.className = 'scroll-prompt'; prompt.id = 'scroll-prompt'; prompt.setAttribute('aria-hidden', 'true');
  prompt.innerHTML = '<span class="sp-text">Scroll to initiate HoOman</span><i class="sp-arrow"></i>';
  document.body.appendChild(prompt);
  var spText = $('.sp-text', prompt), started = false, endEl = document.getElementById('endstage'), lbOpen = false;
  function promptTick() {
    var y = scrollY;
    if (!started && y > 12) { started = true; spText.textContent = 'KEEP SCROLLING'; prompt.classList.add('go'); }
    prompt.classList.toggle('gone', atEnd || lbOpen);
  }
  var atEnd = false;
  if (endEl && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { var e = es[0]; atEnd = e.isIntersecting || e.boundingClientRect.top < 0; promptTick(); }, { rootMargin: '0px 0px -45% 0px' }).observe(endEl);
  var pt = false; addEventListener('scroll', function () { if (!pt) { pt = true; requestAnimationFrame(function () { pt = false; promptTick(); }); } }, { passive: true });
  promptTick();

  /* ---- in-use ticker: integer-pixel marquee, pauses on hover/touch; static row when motion is off ---- */
  var view = $('#tk-view'), track = $('#tk-track');
  if (view && track && motion) {
    $$('.tk-tile', track).forEach(function (t) { var c = t.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.classList.add('clone'); track.appendChild(c); });
    view.classList.add('run');
    var x = 0, half = 0, last = 0, paused = false, visible = false, raf = 0, resume = 0;
    var measure = function () { half = track.scrollWidth / 2; };
    var step = function (now) {
      raf = 0; if (!visible) return;
      var dt = last ? Math.min(50, now - last) : 16; last = now;
      if (!paused) { x += dt * 0.045; if (half && x >= half) x -= half; track.style.transform = 'translate3d(' + (-Math.round(x)) + 'px,0,0)'; }
      raf = requestAnimationFrame(step);
    };
    var start = function () { if (!raf && visible) { last = 0; raf = requestAnimationFrame(step); } };
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { measure(); start(); } }, { rootMargin: '100px' }).observe(view);
    view.addEventListener('mouseenter', function () { paused = true; });
    view.addEventListener('mouseleave', function () { paused = false; });
    view.addEventListener('touchstart', function () { paused = true; clearTimeout(resume); }, { passive: true });
    view.addEventListener('touchend', function () { clearTimeout(resume); resume = setTimeout(function () { paused = false; }, 1400); }, { passive: true });
    addEventListener('load', measure); document.addEventListener('poa:layout', measure);
  }

  /* ---- download areas: zip buttons stay; single files go in a collapsed accordion (links stay in the DOM) ---- */
  var accN = 0;
  function accordion(sec) {
    if (sec.querySelector('.dl-acc')) return;
    var parts = $$(':scope > .dl, :scope > .dl-sub, :scope > .anim-dl', sec); if (!parts.length) return;
    var id = 'dl-acc-' + (++accN), box = document.createElement('div'); box.className = 'dl-acc';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'dl-acc-btn'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', id);
    var panel = document.createElement('div'); panel.className = 'dl-acc-panel'; panel.id = id; panel.hidden = true;
    parts[0].parentNode.insertBefore(box, parts[0]); box.appendChild(btn); box.appendChild(panel);
    parts.forEach(function (p) { panel.appendChild(p); });
    var label = function () { var n = $$('a[href]', panel).length; btn.innerHTML = '<i class="dl-acc-ic" aria-hidden="true"></i>Download individual assets <small>' + n + ' file' + (n === 1 ? '' : 's') + '</small>'; };
    label(); box._label = label;
    btn.addEventListener('click', function () { var open = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', String(open)); panel.hidden = !open; });
  }
  function accAll() { $$('.section-dl').forEach(accordion); $$('.dl-acc').forEach(function (b) { if (b._label) b._label(); }); }
  accAll(); document.addEventListener('poa:gallery', accAll);

  /* ---- gallery lightbox ---- */
  var lb = null, lbItems = [], lbI = 0;
  function buildLB() {
    lb = document.createElement('div'); lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Gallery image'); lb.hidden = true;
    lb.innerHTML = '<div class="lb-stage"><img class="lb-img" alt=""><p class="lb-cap"></p></div>' +
      '<button type="button" class="lb-btn lb-prev" aria-label="Previous image">&lt;</button><button type="button" class="lb-btn lb-next" aria-label="Next image">&gt;</button>' +
      '<button type="button" class="lb-btn lb-close" aria-label="Close">×</button><p class="lb-count"></p>';
    document.body.appendChild(lb);
    $('.lb-prev', lb).addEventListener('click', function (e) { e.stopPropagation(); go(-1); });
    $('.lb-next', lb).addEventListener('click', function (e) { e.stopPropagation(); go(1); });
    $('.lb-close', lb).addEventListener('click', function (e) { e.stopPropagation(); close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-stage')) close(); });
    var sx = 0, sy0 = 0;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy0 = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy0; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1); }, { passive: true });
    lb.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
    lb.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
  }
  function show(i) {
    lbI = (i + lbItems.length) % lbItems.length; var it = lbItems[lbI], img = $('.lb-img', lb);
    img.src = it.png; img.alt = it.alt; img.width = it.w; img.height = it.h;
    $('.lb-cap', lb).textContent = it.cap; $('.lb-count', lb).textContent = (lbI + 1) + ' / ' + lbItems.length;
    var nx = lbItems[(lbI + 1) % lbItems.length]; (new Image()).src = nx.png;
  }
  function go(d) { show(lbI + d); }
  var lastFocus = null;
  function open(i) { if (!lb) buildLB(); lastFocus = document.activeElement; lb.hidden = false; lbOpen = true; promptTick(); show(i); requestAnimationFrame(function () { lb.classList.add('on'); }); $('.lb-close', lb).focus({ preventScroll: true }); }
  function close() { lb.classList.remove('on'); lb.hidden = true; lbOpen = false; promptTick(); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
  document.addEventListener('keydown', function (e) { if (!lb || lb.hidden) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); });
  function wireGallery() {
    var els = $$('#gallery-grid .masonry-item'); if (!els.length) return;
    lbItems = els.map(function (a) { var im = $('img', a), cap = $('.masonry-cap', a), href = a.getAttribute('href') || im.getAttribute('src'); return { png: href.replace(/\.webp$/i, '.png'), alt: im.alt, cap: cap ? cap.textContent : im.alt, w: im.width, h: im.height }; });
    els.forEach(function (a, i) { if (a._lb) return; a._lb = true; a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(i); }); });
  }
  wireGallery(); document.addEventListener('poa:gallery', wireGallery);

  /* ---- mobile: tap-to-zoom (no scroll-jacking), animated in and out, whole-number rests ---- */
  var zimg = document.getElementById('zoom-img'), zcur = 8, zraf = 0;
  if (zimg) {
    var zset = function (sc) { zimg.style.transform = 'translate3d(-50%,-50%,0) scale(' + sc.toFixed(4) + ')'; };
    if (mobile()) zset(1);
    $$('[data-zoom]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!mobile()) return;
        var to = Number(b.getAttribute('data-zoom')), from = zcur; zcur = to; if (from === to) return;
        // site.js already set the final whole-number size; animate the scale from the old size to it
        var t0 = 0; cancelAnimationFrame(zraf);
        var run = function (now) {
          if (!t0) t0 = now; var t = Math.min(1, (now - t0) / 650), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          var s = Math.exp(Math.log(from / to) * (1 - e));
          zset(t >= 1 ? 1 : s); if (t < 1) zraf = requestAnimationFrame(run);
        };
        zraf = requestAnimationFrame(run);
      });
    });
  }

  /* ---- mobile loops: one per row, full width, 1:1, largest whole-number multiple of 32 ---- */
  function loops() {
    $$('.anim-card img').forEach(function (im) {
      if (innerWidth > 700) { im.style.width = ''; im.style.height = ''; return; }
      var card = im.closest('.anim-card'), inner = card.clientWidth - 32, k = Math.max(1, Math.floor(inner / 32));
      im.style.width = (32 * k) + 'px'; im.style.height = (32 * k) + 'px';
    });
  }

  function layout() { rails(); loops(); }
  layout(); addEventListener('load', layout); document.addEventListener('poa:layout', layout);
  var lw = innerWidth; addEventListener('resize', function () { if (innerWidth !== lw) { lw = innerWidth; layout(); } }, { passive: true });
})();
