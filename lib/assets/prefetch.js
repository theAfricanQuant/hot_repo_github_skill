
(function(){
  const prefetched = new Set();
  function prefetch(url) {
    if (!url || prefetched.has(url)) return;
    if (url.startsWith('#') || url.startsWith('javascript:')) return;
    prefetched.add(url);
    const link = document.createElement('link');
    link.rel = 'prefetch'; link.href = url; link.as = 'document';
    link.referrerPolicy = 'no-referrer-when-downgrade';
    document.head.appendChild(link);
  }
  function harvest(e) {
    const a = e.target && e.target.closest && e.target.closest('a');
    if (!a) return;
    if (a.target === '_blank') prefetch(a.href);
  }
  document.addEventListener('mouseover', harvest, { passive: true });
  document.addEventListener('touchstart', harvest, { passive: true });
})();
