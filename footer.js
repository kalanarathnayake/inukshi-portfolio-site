/* =====================================================================
   Site footer — "CTA card + columns" (design 2)
   renderFooter(content) fills <footer id="siteFooter" class="ft"></footer>
   from content.json. Everything is optional: missing data just hides
   that bit. No inline styles (CSP-safe).

   content.json keys used
     footer.ctaTitle      "Got a brand to grow?"
     footer.ctaEm         "Let’s talk."              (italic part)
     footer.ctaSub        "I reply within 24 hours · UGC, reels, brand collabs"
     footer.bio           falls back to profile.intro
     footer.availability  "Booking collabs for January"  (empty = hidden)
     footer.privacyUrl    optional
     footer.creditName    "KGRDevelopments"
     footer.creditUrl     optional link for the credit
     instagram.avatar, profile.firstName/lastName, contact.email,
     contact.instagram, contact.tiktok, contact.linkedin (profile URL or name), contact.mediaKit,
     stats.instagramFollowers, stats.tiktokFollowers, services.items[].title
   ===================================================================== */
(function () {
  'use strict';
  var ICON = {
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
    tt: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.6 2.4 4.4 5 4.6"/>',
    li: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ico(n, s) { return '<svg class="ft-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"' + (s ? ' width="' + s + '" height="' + s + '"' : '') + '>' + ICON[n] + '</svg>'; }
  function handle(h) { return String(h || '').replace(/^@+/, '').trim(); }

  // which page sections exist, in page order (only link to what is on the page and not hidden)
  var NAV = [['about', 'About'], ['services', 'Services'], ['work', 'Work'], ['campaign', 'Campaign'], ['photos', 'Photos'], ['clients', 'Brands'], ['love', 'Reviews'], ['contact', 'Contact']];

  window.renderFooter = function (d) {
    var el = document.getElementById('siteFooter');
    if (!el) return;
    d = d || {};
    var f = d.footer || {}, p = d.profile || {}, c = d.contact || {}, s = d.stats || {}, ig = d.instagram || {};
    var first = p.firstName || 'Inukshi', full = [p.firstName, p.lastName].filter(Boolean).join(' ') || first;
    var email = (c.email || '').trim();
    var igH = handle(c.instagram || ig.handle), ttH = handle(c.tiktok);
    var li = String(c.linkedin || '').trim(), liUrl = '';
    if (li) liUrl = /^https?:\/\//i.test(li) ? li : /linkedin\.com/i.test(li) ? 'https://' + li.replace(/^\/+/, '') : 'https://www.linkedin.com/in/' + encodeURIComponent(handle(li));
    var avatar = ig.avatar || p.heroPhoto || '';

    var explore = NAV.filter(function (n) { var x = document.getElementById(n[0]); return x && !x.hidden; })
      .map(function (n) { return '<a class="ft-link" href="#' + n[0] + '">' + n[1] + '</a>'; }).join('');
    var services = ((d.services && d.services.items) || []).slice(0, 4)
      .map(function (it) { return '<a class="ft-link" href="#services">' + esc(it.title) + '</a>'; }).join('');
    if (c.mediaKit) services += '<a class="ft-link" href="' + esc(c.mediaKit) + '" target="_blank" rel="noopener">Media kit (PDF)</a>';

    var soc = '';
    if (igH) soc += '<a class="ft-soc" href="https://instagram.com/' + encodeURIComponent(igH) + '" target="_blank" rel="noopener"><span class="dot">' + ico('ig') + '</span><span><b>@' + esc(igH) + '</b>' + (s.instagramFollowers ? '<small>' + esc(s.instagramFollowers) + ' followers</small>' : '') + '</span></a>';
    if (ttH) soc += '<a class="ft-soc" href="https://www.tiktok.com/@' + encodeURIComponent(ttH) + '" target="_blank" rel="noopener"><span class="dot">' + ico('tt') + '</span><span><b>TikTok</b><small>' + (s.tiktokFollowers ? esc(s.tiktokFollowers) + ' followers' : '@' + esc(ttH)) + '</small></span></a>';
    if (liUrl) soc += '<a class="ft-soc" href="' + esc(liUrl) + '" target="_blank" rel="noopener"><span class="dot">' + ico('li') + '</span><span><b>LinkedIn</b><small>' + esc(f.linkedinSub || 'Work with me') + '</small></span></a>';
    if (!soc && email) soc = '<a class="ft-soc" href="mailto:' + esc(email) + '"><span class="dot">' + ico('mail') + '</span><span><b>Email</b><small>' + esc(email) + '</small></span></a>';

    var credit = f.creditName || 'KGRDevelopments';
    var creditHtml = f.creditUrl ? '<a href="' + esc(f.creditUrl) + '" target="_blank" rel="noopener">' + esc(credit) + '</a>' : '<a href="#top">' + esc(credit) + '</a>';

    el.className = 'ft';
    el.innerHTML =
      '<div class="ft-inner">' +
        '<div class="ft-cta">' +
          '<div class="ft-who">' + (avatar ? '<img class="ft-avatar" src="' + esc(avatar) + '" alt="" loading="lazy" decoding="async">' : '') +
            '<div><h2>' + esc(f.ctaTitle || 'Got a brand to grow?') + ' <em>' + esc(f.ctaEm || 'Let’s talk.') + '</em></h2>' +
            '<p>' + esc(f.ctaSub || 'I reply within 24 hours · UGC, reels, brand collabs') + '</p></div></div>' +
          '<div class="ft-actions">' +
            '<a class="ft-btn solid" href="#contact">Start a project <span class="arr" aria-hidden="true">→</span></a>' +
            (email ? '<a class="ft-btn line" href="mailto:' + esc(email) + '">' + ico('mail', 16) + 'Email</a>' : '') +
          '</div>' +
        '</div>' +
        '<div class="ft-box">' +
          '<div class="ft-cols">' +
            '<div class="ft-col about"><span class="ft-name">' + esc(first) + '<span>.</span></span>' +
              '<p class="ft-bio">' + esc(f.bio || p.intro || '') + '</p>' +
              (f.availability ? '<span class="ft-avail"><i aria-hidden="true"></i>' + esc(f.availability) + '</span>' : '') + '</div>' +
            (explore ? '<nav class="ft-col" aria-label="Footer"><span class="ft-mono">Explore</span>' + explore + '</nav>' : '') +
            (services ? '<div class="ft-col"><span class="ft-mono">For brands</span>' + services + '</div>' : '') +
            (soc ? '<div class="ft-col follow"><span class="ft-mono">Follow along</span>' + soc + '</div>' : '') +
          '</div>' +
          '<div class="ft-bottom ft-mono">' +
            '<span>© ' + new Date().getFullYear() + ' ' + esc(full) + ' · Content creator — Sri Lanka</span>' +
            '<span class="ft-legal"><button type="button" data-cookie-settings>Cookie settings</button>' +
              (f.privacyUrl ? '<a href="' + esc(f.privacyUrl) + '">Privacy</a>' : '') + '</span>' +
            '<span class="ft-credit">Developed by ' + creditHtml + '</span>' +
          '</div>' +
        '</div>' +
      '</div>';

    // card slides up the first time the footer scrolls into view
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.classList.add('in'); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
  };

  // "Cookie settings" — calls the site's existing cookie banner if it has one
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-cookie-settings]');
    if (!b) return;
    e.preventDefault();
    if (typeof window.openCookieSettings === 'function') window.openCookieSettings();
    else document.dispatchEvent(new CustomEvent('cookie-settings:open'));
  });
})();
