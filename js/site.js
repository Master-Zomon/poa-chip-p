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
    const apply = (n) => {
      const size = 32 * n;
      stage.style.width = size + 'px';
      stage.style.height = size + 'px';
      if (label) label.textContent = '32 × ' + n + '  =  ' + size + ' px';
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-zoom') === String(n))));
    };
    buttons.forEach((b) => b.addEventListener('click', () => apply(Number(b.getAttribute('data-zoom')))));
    apply(8);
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
        items.forEach((item) => {
          const a = document.createElement('a');
          a.className = 'masonry-item';
          a.href = item.full || item.src;
          a.target = '_blank';
          a.rel = 'noopener';
          const img = document.createElement('img');
          img.src = item.src;
          img.alt = item.alt || '';
          img.loading = 'lazy';
          img.decoding = 'async';
          if (item.width) img.width = item.width;
          if (item.height) img.height = item.height;
          a.appendChild(img);
          if (item.caption) {
            const cap = document.createElement('span');
            cap.className = 'masonry-cap';
            cap.textContent = item.caption;
            a.appendChild(cap);
          }
          grid.appendChild(a);
        });
        gallery.hidden = false;
        if (navGal) navGal.hidden = false;
        if (data && data.zip && galDl && galZip) {
          galZip.href = data.zip;
          galDl.hidden = false;
        }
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

// If this codex helped you — donate to starving artist digivatar.eth
// ◈ end of codex — Digivatar
