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
// ◈ DIGIVATAR — poa-chip-p — site.js

(function () {
  const stage = document.getElementById('zoom-img');
  const buttons = document.querySelectorAll('[data-zoom]');
  const label = document.getElementById('zoom-label');
  if (stage && buttons.length) {
    const S16 = './assets/marks/POA-round-16.png', S32 = './assets/marks/POA-round-32.png';
    const apply = (z) => {
      const nat = z === 'native', n = nat ? 1 : Number(z), size = nat ? 16 : 32 * n, src = nat ? S16 : S32;
      if (stage.getAttribute('src') !== src) { stage.setAttribute('src', src); stage.width = nat ? 16 : 32; stage.height = nat ? 16 : 32; }
      stage.style.width = size + 'px';
      stage.style.height = size + 'px';
      if (label) label.textContent = nat ? '16 × 1  =  16 px  ·  hand-built native 16' : '32 × ' + n + '  =  ' + size + ' px';
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-zoom') === String(z))));
    };
    buttons.forEach((b) => b.addEventListener('click', () => {
      apply(b.getAttribute('data-zoom'));
      const zp = document.getElementById('zoom-prompt'); if (zp) zp.classList.add('tapped');
    }));
    apply('native');
  }

  // Download links (static or generated) open in a new window
  const markDownload = (a) => {
    const href = a.getAttribute('href') || '';
    if (/\.(png|svg|gif|jpe?g|webp|pdf|txt|zip)([?#]|$)/i.test(href)) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    }
  };
  // Masonry gallery: hidden until gallery.json lists real images. No placeholders.
  const gallery = document.getElementById('gallery');
  const grid = document.getElementById('gallery-grid');
  const navGal = document.querySelector('.nav-links a[href="#gallery"]');
  const galDl = document.getElementById('gallery-dl');
  const galZip = document.getElementById('gallery-zip');
  if (gallery && grid) {
    fetch('./assets/gallery/gallery.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const items = (data && (data.images || (Array.isArray(data) ? data : []))) || [];
        if (!items.length) return;
        const files = document.getElementById('gallery-files');
        items.forEach((item, i) => {
          const a = document.createElement('a');
          a.className = 'masonry-item';
          a.href = item.full || item.src;
          a.target = '_blank';
          a.rel = 'noopener';
          a.setAttribute('data-deal', String(i));
          const face = document.createElement('span');
          face.className = 'face';
          const img = document.createElement('img');
          img.src = item.src;
          img.alt = item.alt || item.caption || '';
          img.loading = 'lazy';
          img.decoding = 'async';
          if (item.width) img.width = item.width;
          if (item.height) img.height = item.height;
          face.appendChild(img);
          if (item.caption) {
            const cap = document.createElement('span');
            cap.className = 'masonry-cap';
            cap.textContent = item.caption;
            face.appendChild(cap);
          }
          a.appendChild(face);
          const back = document.createElement('span');
          back.className = 'card-back';
          back.setAttribute('aria-hidden', 'true');
          const chip = document.createElement('img');
          chip.src = './assets/marks/POA-round-32.png';
          chip.width = 32; chip.height = 32; chip.alt = '';
          chip.style.width = '96px'; chip.style.height = '96px';
          back.appendChild(chip);
          a.appendChild(back);
          grid.appendChild(a);
          // standing download rule: every size, PNG and WebP, as single files
          if (files) {
            (item.sizes || []).forEach((sz) => {
              [['png', 'PNG lossless'], ['webp', 'WebP lossless']].forEach(([ext, label]) => {
                const href = sz[ext];
                if (!href) return;
                const dl = document.createElement('a');
                dl.href = href;
                dl.target = '_blank';
                dl.rel = 'noopener';
                dl.appendChild(document.createTextNode(href.split('/').pop() + ' '));
                const small = document.createElement('small');
                small.textContent = (item.caption || '') + '  ·  ' + sz.label + '  ·  ' + label;
                dl.appendChild(small);
                files.appendChild(dl);
              });
            });
          }
        });
        gallery.hidden = false;
        if (navGal) navGal.hidden = false;
        if (data && data.zip && galDl && galZip) {
          galZip.href = data.zip;
          galZip.hidden = false;
        }
        if (galDl) galDl.hidden = false;
        document.dispatchEvent(new CustomEvent('poa:gallery'));
      })
      .catch(() => {});
  }

  document.querySelectorAll('a[href]').forEach(markDownload);
  const mo = new MutationObserver((recs) => {
    recs.forEach((r) => r.addedNodes.forEach((n) => {
      if (n.nodeType !== 1) return;
      if (n.matches && n.matches('a[href]')) markDownload(n);
      if (n.querySelectorAll) n.querySelectorAll('a[href]').forEach(markDownload);
    }));
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
})();

// ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  I N T E R F A C E  L A Y E R  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
// Prompt, ticker, accordions, lightbox and mobile sizing; runs in every mode, motion only when allowed.
//
(function () {
  'use strict';
  var root = document.documentElement, motion = root.classList.contains('js-motion');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var mobile = function () { return innerWidth <= 820; };

  // ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  R A I L  C L E A R A N C E  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
  // Keeps every piece of content at least 10px right of the moving trace lines, measured from the real lines.
  //
  function rails() {
    /* measure the real rail lines and the real wrap box: the wrap centres inside clientWidth (scrollbar excluded) */
    var vw = innerWidth, pad = 0, rx = 0;
    if (motion && vw > 820) {
      var wrapW = Math.min(1120, vw - 40), gx = Math.max(10, Math.round((vw - wrapW) / 2 - 40));
      var lineRight = gx + 16 + 14 + 1;               // formula used by the trace drawer (third line at +14, 2px stroke)
      var ps = document.querySelectorAll('.traces path, .traces line, .traces polyline');
      for (var i = 0; i < ps.length; i++) { var br = ps[i].getBoundingClientRect(); if (br.width < 60 && br.height > 40) lineRight = Math.max(lineRight, br.right + 1 + scrollX); }
      var w = document.querySelector('main .wrap'), wrapLeft = w ? w.getBoundingClientRect().left + scrollX : (document.documentElement.clientWidth - wrapW) / 2;
      rx = Math.ceil(lineRight + 12); pad = Math.max(0, Math.ceil(rx - wrapLeft));
    }
    root.style.setProperty('--rail-pad', pad + 'px'); root.style.setProperty('--rail-x', rx + 'px'); window.POA_RAILX = rx;
  }

  // ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  S C R O L L  P R O M P T  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
  // Large centred prompt on landing that flies to the rail once scrolling starts and returns at the top.
  //
  var prompt = document.createElement('div'); prompt.className = 'scroll-prompt'; prompt.id = 'scroll-prompt'; prompt.setAttribute('aria-hidden', 'true');
  prompt.innerHTML = '<span class="sp-text">KEEP SCROLLING</span><i class="sp-arrow"></i>';
  document.body.appendChild(prompt);
  var hero = document.createElement('div'); hero.className = 'sp-hero'; hero.id = 'scroll-hero'; hero.setAttribute('aria-hidden', 'true');
  hero.innerHTML = '<span class="sph-text">Scroll to initiate HoOman</span><i class="sph-arrow"></i>';
  document.body.appendChild(hero);
  var spText = $('.sp-text', prompt), endEl = document.getElementById('endstage'), lbOpen = false, away = null, MOT = document.documentElement.classList.contains('js-motion');
  function placeHero() {
    var vw = document.documentElement.clientWidth, vh = window.POA_VH || innerHeight, hw = hero.offsetWidth, hh = hero.offsetHeight, top;
    if (MOT) top = Math.round(vh * 0.5 - hh / 2);
    else { /* static page: sit under the hero copy so the lockup stays readable */
      var cta = document.querySelector('.hero-actions') || document.querySelector('.hero');
      var b = cta ? cta.getBoundingClientRect().bottom + scrollY : vh * 0.6; top = Math.round(Math.min(b + 28, vh - hh - 16));
      if (top < vh * 0.4) top = Math.round(vh - hh - 16); }
    var left = Math.round((vw - hw) / 2);
    hero.style.left = left + 'px'; hero.style.top = top + 'px';
    var r = prompt.getBoundingClientRect(), rcx = r.left + r.width / 2, rcy = r.top + r.height / 2;
    var dx = Math.round(rcx - (left + hw / 2)), dy = Math.round(rcy - (top + hh / 2)), sc = Math.max(0.12, Math.min(1, (r.height || 200) / Math.max(1, hw)));
    hero.style.setProperty('--to', 'translate3d(' + dx + 'px,' + dy + 'px,0) rotate(90deg) scale(' + sc.toFixed(3) + ')');
  }
  function promptTick() {
    var y = scrollY;
    if (away === null) away = y > 12; else if (!away && y > 12) away = true; else if (away && y <= 4) away = false;
    hero.classList.toggle('away', away || lbOpen);
    prompt.classList.toggle('go', away);
    prompt.classList.toggle('gone', !away || atEnd || lbOpen);
  }
  var atEnd = false;
  if (endEl && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { var e = es[0]; atEnd = e.isIntersecting || e.boundingClientRect.top < 0; promptTick(); }, { rootMargin: '0px 0px -45% 0px' }).observe(endEl);
  var pt = false; addEventListener('scroll', function () { if (!pt) { pt = true; requestAnimationFrame(function () { pt = false; promptTick(); }); } }, { passive: true });
  var lastW = 0; function onRz() { var w = document.documentElement.clientWidth; if (w !== lastW || !hero.style.top) { lastW = w; placeHero(); } }
  addEventListener('resize', onRz, { passive: true }); document.addEventListener('poa:layout', placeHero);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeHero);
  placeHero(); promptTick();
  requestAnimationFrame(function () { hero.classList.add('ready'); });

  // ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  I N  U S E  T I C K E R  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
  // Integer-pixel drift with pointer drag, fling and inertia; a plain scrollable row without JS.
  //
  var view = $('#tk-view'), track = $('#tk-track');
  if (view && track) {
    $$('.tk-tile', track).forEach(function (t) { var c = t.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.classList.add('clone'); track.appendChild(c); });
    view.classList.add('run', 'grab');
    var DRIFT = motion ? 0.045 : 0, TAU = 700;          // px/ms auto-drift, friction time constant
    var x = 0, v = DRIFT, half = 0, last = 0, hover = false, visible = false, raf = 0;
    var drag = null, moved = false, samples = [];
    var measure = function () { half = track.scrollWidth / 2; };
    var wrapX = function () { if (half) { while (x >= half) x -= half; while (x < 0) x += half; } };
    var paint = function () { track.style.transform = 'translate3d(' + (-Math.round(x)) + 'px,0,0)'; };
    var step = function (now) {
      raf = 0; if (!visible && !drag) return;
      var dt = last ? Math.min(50, now - last) : 16; last = now;
      if (!drag) { var target = hover ? 0 : DRIFT; v = target + (v - target) * Math.exp(-dt / TAU); if (Math.abs(v - target) < 0.002) v = target; x += v * dt; }
      wrapX(); paint();
      if (drag || v !== 0 || DRIFT && !hover) raf = requestAnimationFrame(step); else last = 0;
    };
    var start = function () { if (!raf) { last = 0; raf = requestAnimationFrame(step); } };
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { measure(); start(); } }, { rootMargin: '100px' }).observe(view);
    view.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; start(); } });
    view.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hover = false; start(); } });
    view.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, px: e.clientX, py: e.clientY, x0: x, cap: false }; moved = false; samples = [[e.timeStamp, e.clientX]]; v = 0; start();
    });
    view.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.px, dy = e.clientY - drag.py;
      if (!drag.cap) {
        if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
        if (e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }   // vertical: let the page scroll
        drag.cap = true; moved = true; view.classList.add('grabbing'); try { view.setPointerCapture(e.pointerId); } catch (_) {}
      }
      x = drag.x0 - dx; wrapX(); paint();
      samples.push([e.timeStamp, e.clientX]); while (samples.length > 2 && e.timeStamp - samples[0][0] > 90) samples.shift();
    });
    var end = function (e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      if (drag.cap && samples.length > 1) {
        var a0 = samples[0], a1 = samples[samples.length - 1], dt = Math.max(8, a1[0] - a0[0]);
        if (e && e.timeStamp - a1[0] > 80) v = 0; else v = Math.max(-4, Math.min(4, -(a1[1] - a0[1]) / dt));
      } else if (!drag.cap) v = hover ? 0 : DRIFT;
      drag = null; view.classList.remove('grabbing'); start();
    };
    view.addEventListener('pointerup', end); view.addEventListener('pointercancel', function (e) { if (drag && e.pointerId === drag.id) { drag = null; view.classList.remove('grabbing'); v = hover ? 0 : DRIFT; start(); } });
    view.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    view.addEventListener('dragstart', function (e) { e.preventDefault(); });
    addEventListener('load', measure); document.addEventListener('poa:layout', measure);
  }

  // ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  D O W N L O A D  A C C O R D I O N S  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
  // Zip buttons stay visible; single files sit in a collapsed accordion with the links kept in the DOM.
  //
  var accN = 0;
  function accordion(sec) {
    if (sec.querySelector('.dl-acc')) return;
    var parts = $$(':scope > .dl, :scope > .dl-sub, :scope > .anim-dl', sec); if (!parts.length) return;
    var id = 'dl-acc-' + (++accN), box = document.createElement('div'); box.className = 'dl-acc';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'dl-acc-btn'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', id);
    var panel = document.createElement('div'); panel.className = 'dl-acc-panel'; panel.id = id; panel.hidden = true;
    parts[0].parentNode.insertBefore(box, parts[0]); box.appendChild(btn); box.appendChild(panel);
    parts.forEach(function (p) { panel.appendChild(p); });
    var label = function () { var n = $$('a[href]', panel).length; btn.innerHTML = '<i class="dl-acc-ic" aria-hidden="true"></i><span class="dl-acc-t"><span class="dl-acc-h">Download individual assets <small>' + n + ' file' + (n === 1 ? '' : 's') + '</small></span><span class="dl-acc-sub">Expand for all individual downloadable files</span></span>'; };
    label(); box._label = label;
    btn.addEventListener('click', function () { var open = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', String(open)); panel.hidden = !open; });
  }
  function accAll() { $$('.section-dl').forEach(accordion); $$('.dl-acc').forEach(function (b) { if (b._label) b._label(); }); }
  accAll(); document.addEventListener('poa:gallery', accAll);

  // ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  G A L L E R Y  L I G H T B O X  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
  // In-page lossless viewer with swipe, arrows, keys and close; no new tab.
  //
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

  // ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  T A P  T O  Z O O M  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
  // Mobile size buttons animate the mark between whole-number sizes with no scroll-jacking.
  //
  var zimg = document.getElementById('zoom-img'), zcur = 16, zraf = 0;
  if (zimg) {
    var zset = function (sc) { zimg.style.transform = 'translate3d(-50%,-50%,0) scale(' + sc.toFixed(4) + ')'; };
    if (mobile()) zset(1);
    $$('[data-zoom]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!mobile()) return;
        var to = Number(b.getAttribute('data-px')), from = zcur; zcur = to; if (from === to) return;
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

  // ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  M O B I L E  L O O P S  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
  // One loop per row at the largest whole-number multiple of 32 that fits.
  //
  function loops() {
    $$('.anim-card img').forEach(function (im) {
      if (innerWidth > 700) { im.style.width = ''; im.style.height = ''; return; }
      var card = im.closest('.anim-card'), inner = card.clientWidth - 32, k = Math.max(1, Math.floor(inner / 32));
      im.style.width = (32 * k) + 'px'; im.style.height = (32 * k) + 'px';
    });
  }

  function layout() { var o = window.POA_RAILX; rails(); loops(); if (o !== window.POA_RAILX && window.POA_REVEAL && window.POA_REVEAL.layout) window.POA_REVEAL.layout(); }
  layout(); addEventListener('load', layout); document.addEventListener('poa:layout', layout);
  var lw = innerWidth; addEventListener('resize', function () { if (innerWidth !== lw) { lw = innerWidth; layout(); } }, { passive: true });
})();

// If this codex helped you — donate to starving artist digivatar.eth
// ◈ end of codex — Digivatar
