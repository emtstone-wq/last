/* Current-section highlight; independent of Quarto's module loader. */
(() => {
  'use strict';
  const toc = document.getElementById('TOC');
  const main = document.getElementById('quarto-document-content');
  if (!toc || !main) return;
  const entries = [...toc.querySelectorAll('a[data-scroll-target], a[href^="#"]')]
    .map(link => {
      const hash = link.getAttribute('data-scroll-target') || link.getAttribute('href');
      if (!hash || !hash.startsWith('#')) return null;
      try {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (!target) return null;
        const heading = target.matches('h1,h2,h3,h4,h5,h6') ? target :
          target.querySelector(':scope > h1,:scope > h2,:scope > h3,:scope > h4,:scope > h5,:scope > h6') || target;
        return {link, heading};
      } catch (_) { return null; }
    }).filter(Boolean);
  if (!entries.length) return;
  toc.dataset.topicScrollspy = 'true';
  let current = null;
  let pending = false;
  function update() {
    pending = false;
    const visible = entries.filter(e => e.heading.getClientRects().length);
    if (!visible.length) return;
    const line = Math.min(180, Math.max(70, innerHeight * 0.23));
    let selected = visible[0];
    const bottom = document.documentElement.scrollHeight - (scrollY + innerHeight) <= 2;
    if (bottom && scrollY > 0) selected = visible.at(-1);
    else {
      for (const e of visible) {
        if (e.heading.getBoundingClientRect().top <= line) selected = e;
      }
    }
    if (current === selected.link) return;
    if (current) {
      current.classList.remove('topic-reading');
      current.removeAttribute('aria-current');
    }
    current = selected.link;
    current.classList.add('topic-reading');
    current.setAttribute('aria-current','location');
    // Scroll the TOC panel itself, never the article.
    const panel = document.getElementById('quarto-margin-sidebar');
    if (panel && panel.clientHeight > 0 && panel.scrollHeight > panel.clientHeight) {
      const a = current.getBoundingClientRect(), b = panel.getBoundingClientRect();
      if (a.bottom > b.bottom - 10) panel.scrollTop += a.bottom - b.bottom + 10;
      else if (a.top < b.top + 10) panel.scrollTop -= b.top - a.top + 10;
    }
  }
  function queue() {
    if (!pending) { pending = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', queue, {passive:true});
  window.addEventListener('resize', queue, {passive:true});
  window.addEventListener('hashchange', queue);
  window.addEventListener('load', queue);
  document.addEventListener('toggle', queue, true);
  if (window.ResizeObserver) new ResizeObserver(queue).observe(main);
  if (document.fonts) document.fonts.ready.then(queue);
  queue();
})();
