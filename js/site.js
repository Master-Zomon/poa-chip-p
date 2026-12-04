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
