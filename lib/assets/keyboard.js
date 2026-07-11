
(function(){
  const panels = Array.from(document.querySelectorAll('section.panel'));
  if (!panels.length) return;
  const repoStarts = [];
  const seenGroups = new Set();
  panels.forEach((p, idx) => {
    const g = p.getAttribute('data-repo') || ('panel-' + idx);
    if (!seenGroups.has(g)) { seenGroups.add(g); repoStarts.push(idx); }
  });
  function currentPanelIndex(){
    const fudge = window.innerHeight * 0.4;
    const y = window.scrollY + fudge;
    let best = 0;
    for (let i = 0; i < panels.length; i++) {
      const top = panels[i].offsetTop;
      if (top <= y) best = i; else break;
    }
    return best;
  }
  function currentRepoStartIdx(){
    const cur = currentPanelIndex();
    let best = 0;
    for (let i = 0; i < repoStarts.length; i++) {
      if (repoStarts[i] <= cur) best = i; else break;
    }
    return best;
  }
  function jumpTo(idx){
    if (idx < 0) idx = 0;
    if (idx >= panels.length) idx = panels.length - 1;
    panels[idx].scrollIntoView({ behavior: 'instant', block: 'start' });
  }
  function nextRepo(){
    const cur = currentRepoStartIdx();
    jumpTo(repoStarts[Math.min(cur + 1, repoStarts.length - 1)]);
  }
  function prevRepo(){
    const cur = currentRepoStartIdx();
    jumpTo(repoStarts[Math.max(cur - 1, 0)]);
  }
  function nextPanel(){ jumpTo(currentPanelIndex() + 1); }
  function prevPanel(){ jumpTo(currentPanelIndex() - 1); }
  document.addEventListener('keydown', function(e){
    const tag = (e.target && e.target.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable) return;
    if (e.code === 'ArrowRight' || e.code === 'PageDown') { e.preventDefault(); nextPanel(); }
    else if (e.code === 'ArrowLeft' || e.code === 'PageUp') { e.preventDefault(); prevPanel(); }
    else if (e.code === 'ArrowDown') { e.preventDefault(); nextRepo(); }
    else if (e.code === 'ArrowUp') { e.preventDefault(); prevRepo(); }
    else if (e.code === 'Space') { e.preventDefault(); if (e.shiftKey) prevRepo(); else nextRepo(); }
    else if (e.code === 'Home') { e.preventDefault(); jumpTo(0); }
    else if (e.code === 'End') { e.preventDefault(); jumpTo(panels.length - 1); }
  });
  const hero = document.getElementById('hero');
  if (hero) {
    const hint = hero.querySelector('.hero-hint');
    if (hint) hint.textContent = '\u2190 \u2192 page  \u00b7  \u2191 \u2193 repo  \u00b7  Space next repo';
  }
})();
