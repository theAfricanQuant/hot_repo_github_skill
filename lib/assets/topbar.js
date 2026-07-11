
/*INJECT_GROUPS*/
(function(){
  var bar = document.getElementById('topbar');
  if (!bar) return;
  var rankEl = bar.querySelector('.tb-rank');
  var nameEl = bar.querySelector('.tb-name');
  var dotsEl = bar.querySelector('.tb-dots');
  var panels = Array.prototype.slice.call(document.querySelectorAll('section.panel'));
  var curGroup = null;
  function esc(s){ var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function render(group, activeId){
    var g = window.__GROUPS__[group];
    if (!g){ bar.setAttribute('aria-hidden','true'); curGroup = null; return; }
    bar.removeAttribute('aria-hidden');
    if (group !== curGroup){
      curGroup = group;
      rankEl.textContent = g.rank;
      // Rank hover-nav (github-website skill): numbers only, active = current repo;
      // hidden entirely on honorable mentions (no rank number, no dropdown).
      var nav = rankEl.parentNode;
      var chip = group === 'sponsor' ? 'SP' : (group.indexOf('r-') === 0 ? group.slice(2) : null);
      nav.classList.toggle('no-dd', !chip);
      var items = nav.querySelectorAll('.rank-item');
      for (var j = 0; j < items.length; j++){ items[j].classList.toggle('active', items[j].textContent === chip); }
      nameEl.href = g.url;
      nameEl.innerHTML = '<span class="owner">'+esc(g.owner)+'</span><span class="slash">/</span><span class="name">'+esc(g.repo)+'</span>';
      dotsEl.innerHTML = g.dots.map(function(d){ return '<a href="#'+d[1]+'" data-pid="'+d[1]+'">'+esc(d[0])+'</a>'; }).join('');
    }
    var links = dotsEl.children;
    for (var i=0;i<links.length;i++){ links[i].classList.toggle('active', links[i].getAttribute('data-pid') === activeId); }
  }
  function currentPanel(){
    var y = window.scrollY + window.innerHeight*0.4, best = panels[0];
    for (var i=0;i<panels.length;i++){ if (panels[i].offsetTop <= y) best = panels[i]; else break; }
    return best;
  }
  function update(){ var p = currentPanel(); if (p) render(p.getAttribute('data-repo') || '', p.id); }
  update();
  window.addEventListener('scroll', function(){ window.requestAnimationFrame(update); }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
})();
