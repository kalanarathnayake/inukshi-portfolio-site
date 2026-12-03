/* =====================================================================
   Client love — "Spotlight deck"
   renderClientLove(content, opts) fills  <div id="clientLove" class="cl"></div>
   inside the #love section, under the heading. Call it after every render:
   it also stops the previous deck (timer, observers, listeners).

   content.json
     "reviews": {
       "show": true,
       "items": [
         { "brand": "Yatraa", "handle": "@yatraa.ldn", "tag": "Product video · Giveaway",
           "quote": "We absolutely loved the video…", "screenshot": "images/uploads/….jpg", "logo": "" }
       ],
       "screenshots": [ … ]     // old format still works: screenshots without quotes
     }
   opts (optional)
     src(path)   -> URL to load, or '' to skip the image (default: only http(s) and images/… paths)
     small(path) -> URL of a smaller copy for the cards, or ''
   renderClientLove.items(content, opts) -> the messages that will be shown (to decide if the section exists)

   Behaviour: moves on every 5 s (pauses on hover / keyboard focus / when off-screen /
   tab hidden / reduced motion), arrows, dots, ← → keys, swipe on phones, click a
   back card to bring it forward, click the front card to zoom (Esc closes).
   ===================================================================== */
(function () {
  'use strict';
  var AUTO_MS = 5000;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function initials(n) { return String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function defaultSrc(u) { u = String(u || '').trim(); return /^(https?:\/\/|images\/|\.\/)/i.test(u) ? u : ''; }
  function noSmall() { return ''; }
  var ARROW_L = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>';
  var ARROW_R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
  var CARD_SIZES = '(max-width:560px) 210px, (max-width:980px) 250px, 290px';

  // where each card sits, by distance from the front one: 0 = front, 1 = right, 2 = left, 3 = behind
  var SLOTS = [
    { t: 'translate(0px, 0px) rotate(0deg)', z: 5, f: 'none', o: 1 },
    { t: 'translate(150px, 30px) rotate(7deg) scale(.88)', z: 4, f: 'brightness(.85)', o: 1 },
    { t: 'translate(-150px, 30px) rotate(-7deg) scale(.88)', z: 3, f: 'brightness(.85)', o: 1 },
    { t: 'translate(0px, 60px) rotate(0deg) scale(.78)', z: 2, f: 'brightness(.7)', o: 1 },
  ];
  var HIDDEN = { t: 'translate(0px, 70px) scale(.7)', z: 1, f: 'brightness(.6)', o: 0 };

  function options(opts) {
    opts = opts || {};
    return { src: typeof opts.src === 'function' ? opts.src : defaultSrc, small: typeof opts.small === 'function' ? opts.small : noSmall };
  }
  function itemsFrom(d, o) {
    var r = (d && d.reviews) || {};
    var ok = function (x) { return x && x.screenshot && o.src(x.screenshot); };
    var items = Array.isArray(r.items) ? r.items.filter(ok) : [];
    if (!items.length && Array.isArray(r.screenshots)) items = r.screenshots.map(function (s) { return { screenshot: s }; }).filter(ok);
    return items;
  }

  var current = null;   // the live deck, so the next render can stop it

  window.renderClientLove = function (d, opts) {
    var keep = current;
    if (current) { current.destroy(); current = null; }
    var root = document.getElementById('clientLove');
    if (!root) return;
    var o = options(opts);
    var items = itemsFrom(d, o);
    var section = root.closest('section');
    var show = !(d && d.reviews && d.reviews.show === false) && items.length > 0;
    if (section) section.hidden = !show;
    if (!show) { root.innerHTML = ''; return; }

    var n = items.length, a = keep && keep.n === n ? keep.a : 0, timer = null, visible = false;
    var hover = false, focused = false, zoomed = false;
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var brandOf = function (it) { return it.brand || 'a brand'; };

    root.className = 'cl';
    root.setAttribute('aria-roledescription', 'carousel');
    root.setAttribute('aria-label', 'Messages from brands');
    root.innerHTML =
      '<div class="cl-grid">' +
        '<div class="cl-left">' +
          '<div class="cl-quotes" aria-live="off">' + items.map(function (it, i) {
            var q = it.quote ? '<p class="cl-text' + (it.quote.length < 60 ? ' short' : '') + '">' + esc(it.quote) + '</p>' : '<p class="cl-text short">Real words from real brands.</p>';
            var logo = it.logo && o.src(it.logo);
            var meta = [it.handle, it.tag].filter(Boolean).join(' · ');
            var who = it.brand ? '<div class="cl-who"><span class="cl-ini" aria-hidden="true">' + (logo ? '<img src="' + esc(logo) + '" alt="" loading="lazy" decoding="async">' : esc(initials(it.brand))) + '</span>' +
              '<span><b>' + esc(it.brand) + '</b>' + (meta ? '<span class="cl-meta">' + esc(meta) + '</span>' : '') + '</span></div>' : '';
            return '<figure class="cl-quote" data-i="' + i + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' of ' + n + '"><span class="cl-mark" aria-hidden="true">“</span><blockquote>' + q + '</blockquote>' + who + '</figure>';
          }).join('') + '</div>' +
          (n > 1 ? '<div class="cl-controls">' +
            '<button type="button" class="cl-arrow" data-go="-1" aria-label="Previous message">' + ARROW_L + '</button>' +
            '<button type="button" class="cl-arrow" data-go="1" aria-label="Next message">' + ARROW_R + '</button>' +
            '<div class="cl-dots">' + items.map(function (it, i) { return '<button type="button" class="cl-dot" data-to="' + i + '" aria-label="Message ' + (i + 1) + (it.brand ? ' — ' + esc(it.brand) : '') + '"></button>'; }).join('') + '</div>' +
            '<span class="cl-mono cl-count" aria-hidden="true"></span>' +
          '</div>' : '') +
          '<p class="cl-mono cl-note">Real messages from brands · received on Instagram</p>' +
        '</div>' +
        '<div class="cl-right"><div class="cl-deck">' + items.map(function (it, i) {
          var full = o.src(it.screenshot), sm = o.small(it.screenshot);
          var set = sm ? ' srcset="' + esc(sm) + ' 640w, ' + esc(full) + ' 1600w" sizes="' + CARD_SIZES + '"' : '';
          return '<button type="button" class="cl-card" data-i="' + i + '"><img src="' + esc(full) + '"' + set + ' alt="Instagram message from ' + esc(brandOf(it)) + '" loading="lazy" decoding="async"></button>';
        }).join('') + '</div></div>' +
      '</div>';

    var deck = root.querySelector('.cl-deck'), live = root.querySelector('.cl-quotes');
    var quotes = root.querySelectorAll('.cl-quote'), cards = root.querySelectorAll('.cl-card'), dots = root.querySelectorAll('.cl-dot'), count = root.querySelector('.cl-count');

    function paint() {
      var off = Math.round(Math.min(150, deck.clientWidth * 0.26));
      for (var i = 0; i < n; i++) {
        var r = (i - a + n) % n, s = SLOTS[r] || HIDDEN, c = cards[i];
        c.style.transform = s.t.replace(/150px/g, off + 'px'); c.style.zIndex = s.z; c.style.filter = s.f; c.style.opacity = s.o;
        c.classList.toggle('front', r === 0);
        c.tabIndex = SLOTS[r] ? 0 : -1;
        c.setAttribute('aria-label', (r === 0 ? 'Open full size: message from ' : 'Show message from ') + brandOf(items[i]));
        quotes[i].classList.toggle('on', i === a);
        quotes[i].setAttribute('aria-hidden', i === a ? 'false' : 'true');
        if (dots[i]) dots[i].setAttribute('aria-current', i === a ? 'true' : 'false');
      }
      if (count) count.textContent = String(a + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
    }
    // screen readers hear the new quote when the visitor changes it, not every 5 s
    function go(k, user) { a = ((k % n) + n) % n; live.setAttribute('aria-live', user ? 'polite' : 'off'); paint(); if (user) restart(); }
    function tick() { if (!hover && !focused && !zoomed && visible && !document.hidden) go(a + 1); }
    function restart() { clearInterval(timer); timer = null; if (!reduce && n > 1) timer = setInterval(tick, AUTO_MS); }

    var closeZoom = null;
    function zoom(i) {
      var it = items[i], alt = 'Instagram message from ' + brandOf(it);
      var z = document.createElement('div');
      z.className = 'cl-zoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true'); z.setAttribute('aria-label', alt);
      z.innerHTML = '<img src="' + esc(o.src(it.screenshot)) + '" alt="' + esc(alt) + '"><button type="button" aria-label="Close">×</button>';
      var prev = document.activeElement, btn = z.querySelector('button'), overflow = document.body.style.overflow;
      function onKey(e) {
        if (e.key === 'Escape') { e.preventDefault(); closeZoom(); }
        else if (e.key === 'Tab') { e.preventDefault(); btn.focus(); }   // the close button is the only control
      }
      closeZoom = function () {
        z.remove(); document.removeEventListener('keydown', onKey);
        document.body.style.overflow = overflow; zoomed = false; closeZoom = null;
        if (prev && prev.isConnected && prev.focus) prev.focus({ preventScroll: true });
      };
      z.addEventListener('click', function (e) { if (e.target === z || e.target.closest('button')) closeZoom(); });
      document.addEventListener('keydown', onKey);
      document.body.appendChild(z); document.body.style.overflow = 'hidden'; zoomed = true;
      requestAnimationFrame(function () { z.classList.add('on'); btn.focus(); });
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      if (b.dataset.go) go(a + Number(b.dataset.go), true);
      else if (b.dataset.to) go(Number(b.dataset.to), true);
      else if (b.classList.contains('cl-card')) {
        var i = Number(b.dataset.i);
        if (i === a) zoom(i);
        else go(i, true);
      }
    });
    root.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(a + 1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(a - 1, true); }
    });
    // hover pause is for mice only: a tap on a phone fires mouseenter but never mouseleave
    root.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    root.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hover = false; });
    root.addEventListener('focusin', function (e) { focused = !!(e.target.matches && e.target.matches(':focus-visible')); });
    root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) focused = false; });

    // swipe
    var sx = 0, sy = 0;
    deck.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    deck.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(a + (dx < 0 ? 1 : -1), true);
    }, { passive: true });

    var io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.25 });
      io.observe(root);
    } else visible = true;

    paint(); restart();
    var onResize = function () { paint(); }; window.addEventListener('resize', onResize);
    current = {
      n: n, get a() { return a; },
      destroy: function () { clearInterval(timer); if (io) io.disconnect(); window.removeEventListener('resize', onResize); if (closeZoom) closeZoom(); }
    };
  };
  window.renderClientLove.items = function (d, opts) { return itemsFrom(d, options(opts)); };
})();
