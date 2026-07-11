
/* Inline YouTube players (Mode A, from reaction-site-v2). On the LIVE site every video plays
   IN-PAGE and NEVER bounces to youtube.com: each .video-embed builds a youtube-nocookie iframe
   (controls off, pointer-events off) with a transparent shield on top. The first click plays WITH
   SOUND through the IFrame API; videos pause when you scroll away; the hidden "C" key hands native
   controls back. On a file:// preview only (IS_FILE), it degrades to a clickable thumbnail (Mode B). */
(function(){
  var IS_FILE = location.protocol === 'file:';
  var players = {}, controlsOn = {}, apiReady = false;
  function fid(e){ return 'ytp-' + e.getAttribute('data-idx'); }
  function src(id, o){ o = o || {};
    var p = ['rel=0','enablejsapi=1','playsinline=1','controls=' + (o.controls ? 1 : 0)];
    if (o.start) p.push('start=' + Math.round(o.start));
    if (o.autoplay) p.push('autoplay=1');
    return 'https://www.youtube-nocookie.com/embed/' + id + '?' + p.join('&');
  }
  function build(e, o){
    var id = e.getAttribute('data-id');
    var title = e.getAttribute('data-title') || 'YouTube video';
    e.innerHTML = '<iframe id="' + fid(e) + '" src="' + src(id, o) + '" title="' + title + '" ' +
      'loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>';
  }
  function wrap(e){ if (apiReady && window.YT && YT.Player){ try { players[fid(e)] = new YT.Player(fid(e), {}); } catch(x){} } }
  function shield(e){
    if (IS_FILE || !e.querySelector('iframe') || e.querySelector('.video-shield')) return;
    var s = document.createElement('div');
    s.className = 'video-shield'; s.title = 'Click or Space to play/pause';
    s.addEventListener('click', function(){ toggle(e); });
    e.appendChild(s);
  }
  function toggle(e){
    var pl = players[fid(e)];
    if (pl && pl.getPlayerState){ try { var st = pl.getPlayerState(); st === 1 ? pl.pauseVideo() : pl.playVideo(); return; } catch(x){} }
    build(e, {controls: controlsOn[fid(e)], start: 0, autoplay: true}); shield(e); wrap(e);
  }
  function buildThumb(e){
    var id = e.getAttribute('data-id');
    var start = Number(e.getAttribute('data-start') || 0);
    var title = e.getAttribute('data-title') || 'YouTube video thumbnail';
    var watch = 'https://www.youtube.com/watch?v=' + id + (start ? ('&t=' + Math.round(start) + 's') : '');
    var a = document.createElement('a');
    a.className = 'video-thumb-link'; a.href = watch; a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = '<div class="video-thumb">' +
      '<img class="video-thumb-img" alt="' + title + '" loading="eager" decoding="async" />' +
      '<div class="video-play-btn" aria-hidden="true"><svg viewBox="0 0 68 48" width="68" height="48">' +
      '<path d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79.13 34 0 34 0S12.21.13 6.9 1.55c-2.93.78-4.63 3.26-5.42 6.19C.06 13.05 0 24 0 24s.06 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 47.87 34 48 34 48s21.79-.13 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C67.94 34.95 68 24 68 24s-.06-10.95-1.48-16.26z" fill="#ff0000"/>' +
      '<path d="M45 24L27 14v20" fill="#fff"/></svg></div></div>';
    var img = a.querySelector('.video-thumb-img');
    img.onerror = function(){ this.onerror = null; this.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; };
    img.src = 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg';
    e.innerHTML = ''; e.appendChild(a);
  }
  var embeds = Array.prototype.slice.call(document.querySelectorAll('.video-embed'));
  embeds.forEach(function(e, i){
    e.setAttribute('data-idx', i);
    if (IS_FILE){ buildThumb(e); return; }
    controlsOn[fid(e)] = false;
    build(e, {controls: false, start: Number(e.getAttribute('data-start') || 0)});
    shield(e);
  });
  /* chapter jump buttons: seek the inline player on the live site; on file://
     previews the anchors fall through to their timestamped YouTube links */
  Array.prototype.slice.call(document.querySelectorAll('.vid-chap')).forEach(function(btn){
    btn.addEventListener('click', function(ev){
      if (IS_FILE) return;
      var card = btn.closest('.video-card');
      var e = card && card.querySelector('.video-embed');
      if (!e) return;
      ev.preventDefault();
      var t = Number(btn.getAttribute('data-t') || 0);
      var pl = players[fid(e)];
      if (pl && pl.seekTo){ try { pl.seekTo(t, true); pl.playVideo(); return; } catch(x){} }
      build(e, {controls: controlsOn[fid(e)], start: t, autoplay: true}); shield(e); wrap(e);
    });
  });
  if (embeds.length && !IS_FILE){
    window.onYouTubeIframeAPIReady = function(){ apiReady = true; embeds.forEach(wrap); };
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(s);
    var allPanels = Array.prototype.slice.call(document.querySelectorAll('section.panel'));
    function curIdx(){
      var f = window.innerHeight * 0.4, y = window.scrollY + f, b = 0;
      for (var i = 0; i < allPanels.length; i++){ if (allPanels[i].offsetTop <= y) b = i; else break; }
      return b;
    }
    var pt;
    window.addEventListener('scroll', function(){
      clearTimeout(pt);
      pt = setTimeout(function(){
        var idx = curIdx();
        embeds.forEach(function(e){
          var pl = players[fid(e)];
          if (pl && pl.pauseVideo && allPanels[idx] && !allPanels[idx].contains(e)){ try { pl.pauseVideo(); } catch(x){} }
        });
      }, 140);
    }, { passive: true });
    /* hidden "C" hands native controls back to the current video, resuming at the same second */
    document.addEventListener('keydown', function(ev){
      if (ev.key !== 'c' && ev.key !== 'C') return;
      var tag = (ev.target && ev.target.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || ev.target.isContentEditable) return;
      var idx = curIdx();
      embeds.forEach(function(e){
        if (allPanels[idx] && allPanels[idx].contains(e)){
          var f = fid(e), pl = players[f], t = 0;
          if (pl && pl.getCurrentTime){ try { t = pl.getCurrentTime(); } catch(x){} }
          controlsOn[f] = true; e.classList.add('vid-controls');
          build(e, {controls: true, start: t, autoplay: true}); wrap(e);
        }
      });
    });
  }
})();
