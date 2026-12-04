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

// If this codex helped you — donate to starving artist digivatar.eth
// ◈ end of codex — Digivatar
