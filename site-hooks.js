/* =====================================================================
   site-hooks.js — tiny helper the PUBLIC site loads (before its own script).
   It does three things:
   1. Preview mode (?preview=1 inside the admin's iframe): reads the
      editor's unsaved draft from sessionStorage instead of content.json,
      swaps not-yet-uploaded photos for their local blob: URLs, restores
      scroll position and tells the admin "ready" so it can swap frames.
   2. Focus points: applies content.focus["images/…jpg"] = "54% 38%" as
      object-position on every <img> with that src (also on the live site).
   3. Section switches: hides sections switched off in the admin
      (content.visibility.<id> === false) and their menu links, and adds
      html.hide-<id> so site CSS can hide anything else.
   Usage in the site's script:
       SiteHooks.load().then(d => { render(d); SiteHooks.afterRender(d); })
   ===================================================================== */
(function () {
  'use strict';
  var KEY = 'inukshi.preview';
  // admin section id -> element id on the page. null = handled by CSS (html.hide-<id>)
  // The site hides its own sections from content.sections / <section>.show, so nothing is needed here.
  var SECTION_IDS = {};

  var inFrame = false;
  try { inFrame = window.parent !== window && window.parent.location.origin === location.origin; } catch (e) { inFrame = false; }
  var wantPreview = /[?&]preview=1\b/.test(location.search) && inFrame;
  var draft = null;
  if (wantPreview) { try { draft = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { draft = null; } }
  var preview = !!(draft && draft.content);
  var images = (preview && draft.images) || {};
  var focus = {};

  function fixImg(img) {
    var src = img.getAttribute('src');
    if (!src) return;
    var key = src.replace(/^\.?\//, '');
    if (images[key] && img.src !== images[key]) { img.removeAttribute('srcset'); img.removeAttribute('sizes'); img.src = images[key]; }
    if (focus[key]) img.style.objectPosition = focus[key];
  }
  function fixAll(root) {
    var list = (root || document).querySelectorAll ? (root || document).querySelectorAll('img') : [];
    for (var i = 0; i < list.length; i++) fixImg(list[i]);
  }
  var observer = null;
  function watch() {
    if (observer || !('MutationObserver' in window)) return;
    observer = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.type === 'attributes' && m.target.tagName === 'IMG') fixImg(m.target);
        m.addedNodes && m.addedNodes.forEach(function (n) { if (n.nodeType !== 1) return; if (n.tagName === 'IMG') fixImg(n); else fixAll(n); });
      });
    });
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  }

  function applyVisibility(d) {
    var vis = (d && d.visibility) || {};
    Object.keys(SECTION_IDS).forEach(function (id) {
      var off = vis[id] === false;
      document.documentElement.classList.toggle('hide-' + id, off);
      var elId = SECTION_IDS[id];
      if (!elId) return;
      var el = document.getElementById(elId);
      if (el) el.hidden = off;
      var links = document.querySelectorAll('a[href="#' + elId + '"]');
      for (var i = 0; i < links.length; i++) { var li = links[i].closest('li') || links[i]; li.hidden = off; }
    });
  }

  function previewExtras() {
    // links must not navigate the preview away
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (a && a.getAttribute('href').charAt(0) !== '#') e.preventDefault();
    }, true);
    var t = 0;
    window.addEventListener('scroll', function () {
      clearTimeout(t);
      t = setTimeout(function () { window.parent.postMessage({ type: 'inukshi-preview-scroll', y: window.scrollY }, location.origin); }, 120);
    }, { passive: true });
    window.addEventListener('message', function (e) {
      if (e.origin !== location.origin || !e.data || e.data.type !== 'inukshi-preview-goto') return;
      var el = document.getElementById(e.data.anchor);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); else window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.documentElement.classList.add('is-preview');
  }

  window.SiteHooks = {
    preview: preview,
    images: images,
    load: function () {
      if (preview) return Promise.resolve(draft.content);
      return fetch('content.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    },
    afterRender: function (d) {
      focus = (d && d.focus) || {};
      applyVisibility(d);
      fixAll(document);
      watch();
      if (!preview) return;
      previewExtras();
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          var html = document.documentElement, prev = html.style.scrollBehavior;
          html.style.scrollBehavior = 'auto';
          if (draft.anchor) { var el = document.getElementById(draft.anchor); if (el) el.scrollIntoView({ block: 'start' }); }
          else if (draft.scroll) window.scrollTo(0, draft.scroll);
          html.style.scrollBehavior = prev;
          window.parent.postMessage({ type: 'inukshi-preview-ready' }, location.origin);
        });
      });
    },
  };
})();
