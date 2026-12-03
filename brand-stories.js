/* =====================================================================
   Brands — "Instagram story highlights" (design 7)
   renderBrandStories(content, opts) fills <div id="brandStories" class="bs"></div>
   (inside the existing #clients section, under the heading). Call it after every
   render: it also stops the previous player (timers, observer, listeners).
   opts.src(path) -> URL to load, or '' to skip the image (default: http(s) and images/… only)

   content.json  "brands": [ { "name": "Fashion Bug", "logo": "images/logos/fashion-bug.png",
                               "category": "Fashion", "link": "" }, … ]
   category and link are optional. A brand without a logo shows its initials.
   Uses instagram.handle and instagram.avatar for the story header.

   Behaviour: plays through the brands like Instagram stories (3 s each) once
   the section is on screen; tap a highlight to jump; tap the left/right of
   the phone for previous/next; hold or hover the phone to pause; ← → keys;
   viewed highlights turn grey; respects reduced motion (no autoplay).
   ===================================================================== */
(function () {
  'use strict';
  var MS = 3000;
  var SHOW = 17;          // desktop: bubbles shown before the “+N more” bubble (3 rows of 6)
  var BAR_LIMIT = 12;     // more brands than this → one continuous progress bar + counter instead of tiny segments
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ini(n) { return String(n || '?').split(/\s+/).filter(function (w) { return !/^(the|and|by|of|&)$/i.test(w); }).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || '?'; }
  var PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

  function defaultSrc(u) { u = String(u || '').trim(); return /^(https?:\/\/|images\/|\.\/)/i.test(u) ? u : ''; }
  function safeLink(u) { u = String(u || '').trim(); return /^https:\/\//i.test(u) ? u : ''; }
  var current = null;   // the live player, so the next render can stop it

  window.renderBrandStories = function (d, opts) {
    if (current) { current.destroy(); current = null; }
    var root = document.getElementById('brandStories');
    if (!root) return;
    var src = opts && typeof opts.src === 'function' ? opts.src : defaultSrc;
    var brands = ((d && d.brands) || []).filter(function (b) { return b && String(b.name || '').trim(); }).map(function (b) {
      return { name: String(b.name).trim(), logo: src(b.logo), category: String(b.category || '').trim(), link: safeLink(b.link) };
    });
    if (!brands.length) { root.innerHTML = ''; return; }
    var ig = (d && d.instagram) || {}, handle = String(ig.handle || (d.contact && d.contact.instagram) || '').replace(/^@/, '');
    var n = brands.length, a = 0, timer = null, seen = {}, hover = false, held = false, userPaused = false, visible = false, started = false;
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    root.className = 'bs';
    root.style.setProperty('--bs-ms', MS + 'ms');
    root.innerHTML =
      '<div class="bs-grid">' +
        '<div class="bs-left">' +
          '<ul class="bs-list" aria-label="Brands">' + brands.map(function (b, i) {
            var face = b.logo ? '<img src="' + esc(b.logo) + '" alt="" loading="lazy" decoding="async">' : '<span class="bs-ini">' + esc(ini(b.name)) + '</span>';
            return '<li><button type="button" class="bs-hl" data-i="' + i + '" aria-label="' + esc(b.name) + '"><span class="bs-ring"><span class="bs-face">' + face + '</span></span><span class="bs-name">' + esc(b.name) + '</span></button></li>';
          }).join('') + (n > SHOW + 1 ? '<li class="bs-more-li"><button type="button" class="bs-hl bs-more" aria-expanded="false"><span class="bs-ring"><span class="bs-face"><span class="bs-ini">+' + (n - SHOW) + '</span></span></span><span class="bs-name">See all</span></button></li>' : '') + '</ul>' +
          '<p class="bs-mono bs-note">Tap a highlight ✦ ' + n + ' brands</p>' +
        '</div>' +
        '<div class="bs-right"><div class="bs-phone"><div class="bs-screen" role="region" aria-roledescription="stories" aria-label="Brand stories">' +
          (n > BAR_LIMIT
            ? '<div class="bs-bars one" aria-hidden="true"><span class="bs-track"><i></i></span><span class="bs-count"></span></div>'
            : '<div class="bs-bars" aria-hidden="true">' + brands.map(function () { return '<span class="bs-bar"><i></i></span>'; }).join('') + '</div>') +
          '<div class="bs-top">' + (src(ig.avatar) ? '<img src="' + esc(src(ig.avatar)) + '" alt="">' : '<span class="bs-av"></span>') + esc(handle || 'inukshiiiii') + ' <span>· Brands</span>' +
            '<button type="button" class="bs-pause" aria-label="Pause">' + PAUSE + '</button></div>' +
          brands.map(function (b, i) {
            var logo = b.logo ? '<img src="' + esc(b.logo) + '" alt="' + esc(b.name) + ' logo">' : '<span class="bs-ini">' + esc(ini(b.name)) + '</span>';
            var sub = [b.category, 'Collab'].filter(Boolean).join(' · ') + ' ✦ by @' + esc(handle || 'inukshiiiii');
            return '<div class="bs-story" data-i="' + i + '" aria-hidden="true"><div class="bs-logo">' + logo + '</div><p class="bs-title">' + esc(b.name) + '</p><span class="bs-mono bs-sub">' + sub + '</span>' +
              (b.link ? '<a class="bs-link" href="' + esc(b.link) + '" target="_blank" rel="noopener" tabindex="-1">See the collab ↗</a>' : '') + '</div>';
          }).join('') +
          '<button type="button" class="bs-tap prev" aria-label="Previous brand"></button>' +
          '<button type="button" class="bs-tap next" aria-label="Next brand"></button>' +
          '<span class="bs-live bs-sr" aria-live="polite"></span>' +
        '</div></div></div>' +
      '</div>';

    if (n > SHOW + 1) root.classList.add('bs-capped');
    root.style.setProperty('--bs-show', SHOW);
    Array.prototype.forEach.call(root.querySelectorAll('.bs-list > li'), function (li, i) { if (i >= SHOW && !li.classList.contains('bs-more-li')) li.classList.add('bs-extra'); });
    var hls = root.querySelectorAll('.bs-hl:not(.bs-more)'), bars = root.querySelectorAll('.bs-bar'), stories = root.querySelectorAll('.bs-story');
    var track = root.querySelector('.bs-track i'), count = root.querySelector('.bs-count');
    var screen = root.querySelector('.bs-screen'), pauseBtn = root.querySelector('.bs-pause'), live = root.querySelector('.bs-live');

    function running() { return started && visible && !hover && !held && !userPaused && !reduce && !document.hidden; }
    function paint() {
      seen[a] = true;
      for (var i = 0; i < n; i++) {
        var on = i === a;
        hls[i].setAttribute('aria-current', on ? 'true' : 'false');
        hls[i].classList.toggle('seen', !!seen[i] && !on);
        if (bars[i]) { bars[i].classList.toggle('done', i < a); bars[i].classList.remove('on'); }
        stories[i].classList.toggle('on', on);
        stories[i].setAttribute('aria-hidden', on ? 'false' : 'true');
        var l = stories[i].querySelector('.bs-link'); if (l) l.tabIndex = on ? 0 : -1;
      }
      var list = root.querySelector('.bs-list');      // phones: keep the active bubble in view in the scrolling row
      if (list.scrollWidth > list.clientWidth + 4) {
        var li = hls[a].parentElement, x = li.offsetLeft - (list.clientWidth - li.offsetWidth) / 2;
        list.scrollTo({ left: Math.max(0, x), behavior: reduce ? 'auto' : 'smooth' });
      }
      if (bars[a]) { void bars[a].offsetWidth; bars[a].classList.add('on'); }   // restart the fill animation
      if (track) { track.style.width = ((a + 1) / n * 100) + '%'; count.textContent = (a + 1) + ' / ' + n; }
      live.textContent = brands[a].name;
    }
    function schedule() {
      clearTimeout(timer);
      root.classList.toggle('still', !running());
      if (!running()) return;
      timer = setTimeout(function () { go(a + 1); }, remaining || MS);
      remaining = 0; t0 = Date.now();
    }
    var remaining = 0, t0 = Date.now();
    function freeze() { if (running()) { /* about to pause: remember the time left */ } clearTimeout(timer); remaining = Math.max(200, MS - (Date.now() - t0)); root.classList.add('still'); }
    function go(k) {
      if (k >= n) { seen = {}; }              // loop: all rings become colourful again
      a = ((k % n) + n) % n; remaining = 0; paint(); t0 = Date.now(); schedule();
    }
    function setPaused(p) {
      userPaused = p; pauseBtn.innerHTML = p ? PLAY : PAUSE; pauseBtn.setAttribute('aria-label', p ? 'Play' : 'Pause');
      if (p) freeze(); else schedule();
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      if (b.classList.contains('bs-more')) {
        var open = root.classList.toggle('bs-open');
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
        b.querySelector('.bs-ini').textContent = open ? '–' : '+' + (n - SHOW);
        b.querySelector('.bs-name').textContent = open ? 'Show less' : 'See all';
        return;
      }
      if (b.classList.contains('bs-hl')) { go(Number(b.dataset.i)); started = true; schedule(); }
      else if (b.classList.contains('bs-tap') && Date.now() - heldAt < 400) return;
      else if (b.classList.contains('prev')) go(a - 1);
      else if (b.classList.contains('next')) go(a + 1);
      else if (b === pauseBtn) setPaused(!userPaused);
    });
    root.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(a + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(a - 1); }
    });
    // hover pause is for mice only: a tap on a phone fires mouseenter but never mouseleave
    screen.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; freeze(); } });
    screen.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hover = false; schedule(); } });
    // press-and-hold to pause (like Instagram)
    var holdT = null;
    screen.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' || e.target.closest('.bs-pause, .bs-link')) return; holdT = setTimeout(function () { held = true; freeze(); }, 250); });
    var heldAt = 0;       // releasing a hold must not also count as a tap (Instagram doesn't skip)
    function release(e) { clearTimeout(holdT); if (held) { held = false; heldAt = Date.now(); if (e && e.cancelable) e.preventDefault(); schedule(); } }
    screen.addEventListener('pointerup', release);
    screen.addEventListener('pointercancel', release);
    function onVis() { if (document.hidden) freeze(); else schedule(); }
    document.addEventListener('visibilitychange', onVis);

    var io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) started = true; if (visible) schedule(); else freeze(); }, { threshold: 0.4 });
      io.observe(root);
    } else { visible = started = true; }

    paint(); schedule();
    current = { destroy: function () { clearTimeout(timer); clearTimeout(holdT); if (io) io.disconnect(); document.removeEventListener('visibilitychange', onVis); } };
  };
})();
