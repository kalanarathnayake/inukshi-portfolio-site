/* =====================================================================
   Inukshi admin — SCHEMA
   ---------------------------------------------------------------------
   This is the ONLY file that knows the shape of content.json.
   admin.js builds every screen (dashboard tiles, editors, checklist,
   search) from what is described here.

   If content.json in the repo uses different key names, change the
   `path` values below — never hard-code paths inside admin.js.

   Field types
     text      single line            { max, required, placeholder }
     textarea  multi line             { max, rows }
     email     validated email
     url       validated link (https:// added automatically)
     handle    social handle, "@" stripped automatically
     color     hex colour with swatch
     select    { options: [[value, label], ...] }
     toggle    boolean
     tags      list of short strings (chips)            { max }
     image     one image path         { aspect: ['9/16','1/1'], kind: 'photo'|'logo' }
     images    list of image paths (grid, drag to reorder) { aspect, max }
     file      one uploaded file (e.g. PDF media kit)   { accept }
     list      list of objects        { fields, itemTitle, itemSub, itemImage, max }
   ===================================================================== */

window.ADMIN_CONFIG = {
  owner: 'kalanarathnayake',
  repo: 'inukshi-portfolio-site',
  branch: 'main',
  contentPath: 'content.json',
  uploadDir: 'images/uploads',
  siteUrl: 'https://inukshi.online/',
  previewUrl: '../?preview=1',
  ownerName: 'Inukshi',
  authPhotos: [],   // local photos for the unlock screen (none yet)
  idleLockMinutes: 20,
  maxPinTries: 5,
  minPinLength: 6,
  imageMax: 1600,
  imageSmall: 640,
};

const PALETTES = [['latte', 'Latte'], ['stone', 'Stone'], ['olive', 'Olive'], ['blush', 'Blush'], ['sage', 'Sage'], ['ocean', 'Ocean'],
  ['terracotta', 'Terracotta'], ['lavender', 'Lavender'], ['pop', 'Pop'], ['tropical', 'Tropical'], ['candy', 'Candy'], ['sunset', 'Sunset']];

window.ADMIN_SCHEMA = {
  sections: [
    {
      id: 'profile', label: 'Profile & contact', icon: 'user', anchor: 'about', showPath: 'sections.about',
      blurb: 'Your name, intro, photos, numbers and how brands reach you.',
      groups: [
        { label: 'About you', fields: [
          { path: 'profile.firstName', type: 'text', label: 'First name', max: 30, required: true },
          { path: 'profile.lastName', type: 'text', label: 'Last name', max: 30 },
          { path: 'site.logo', type: 'image', kind: 'logo', label: 'Round logo in the top bar', aspect: ['1/1'], hint: 'The small round picture next to your name at the top of every page. A square image works best. Remove it to use the default logo.' },
          { path: 'profile.headerName', type: 'text', label: 'Name in the top bar', max: 24, hint: 'The name next to your logo at the top of every page. Leave empty to use your first name.' },
          { path: 'profile.heroLabel', type: 'text', label: 'Small label above your name', max: 60, hint: 'e.g. Freelance content creator • Sri Lanka' },
          { path: 'profile.intro', type: 'textarea', label: 'Short intro', max: 300, required: true },
          { path: 'profile.about', type: 'textarea', label: 'About me', max: 500, rows: 4 },
          { path: 'profile.workLine', type: 'textarea', label: 'Extra line in About', max: 300 },
        ]},
        { label: 'Photos & video', fields: [
          { path: 'profile.heroPhoto', type: 'image', label: 'Main photo', aspect: ['4/5', '1/1'], hint: 'The big photo at the top of the site.' },
          { path: 'profile.aboutPhoto', type: 'image', label: 'About photo', aspect: ['3/4'], hint: 'Used only if the photo stack below is empty.' },
          { path: 'profile.aboutPhotos', type: 'images', label: 'About photo stack', aspect: ['3/4'], max: 8, hint: 'Visitors tap to shuffle. Drag to change the order.' },
          { path: 'profile.heroVideo', type: 'file', accept: 'video/mp4', maxMB: 25, maxMBPath: 'site.videoMaxMB', label: 'Background video (optional)', hint: 'Plays silently behind your name. MP4, a short 5–15 second clip.' },
          { path: 'profile.heroVideoFocus', type: 'videoview', shape: 'desktop', videoPath: 'profile.heroVideo', label: 'Video view — computer', hint: 'Choose which part of the video stays in view on a computer or tablet.' },
          { path: 'profile.heroVideoFocusMobile', type: 'videoview', shape: 'mobile', videoPath: 'profile.heroVideo', label: 'Video view — phone', hint: 'On a phone the screen is tall, so only a slice of the video shows. Choose which slice.' },
          { path: 'profile.heroVideoOverlay', type: 'select', label: 'Colour over the video', options: [['medium', 'Medium'], ['light', 'Light'], ['strong', 'Strong']], hint: 'Stronger = easier to read the text.' },
        ]},
        { label: 'Numbers', fields: [
          { path: 'stats.instagramFollowers', type: 'text', label: 'Instagram followers', max: 12, hint: 'e.g. 3.7K+' },
          { path: 'stats.instagramReach', type: 'text', label: 'Instagram reach', max: 12 },
          { path: 'stats.tiktokFollowers', type: 'text', label: 'TikTok followers', max: 12 },
          { path: 'stats.updated', type: 'month', label: 'Numbers last checked', hint: 'Shown on the site as “Updated Dec 2026”. Filled in for you when you change a number.' },
        ]},
        { label: 'Contact', fields: [
          { path: 'contact.email', type: 'email', label: 'Business email', required: true },
          { path: 'contact.instagram', type: 'handle', label: 'Instagram' },
          { path: 'contact.tiktok', type: 'handle', label: 'TikTok' },
          { path: 'contact.linkedin', type: 'url', label: 'LinkedIn link', hint: 'Shows a LinkedIn button in Contact.' },
          { path: 'contact.googleProfile', type: 'url', label: 'Google Business Profile link', hint: 'Shows a “Google reviews” button.' },
          { path: 'contact.whatsapp', type: 'text', label: 'WhatsApp number', max: 20, hint: 'With country code, e.g. 94771234567. Leave empty to hide the button.' },
          { path: 'contact.whatsappMessage', type: 'textarea', label: 'WhatsApp first message', max: 200, hint: 'Pre-filled when someone taps the button.' },
          { path: 'contact.replyTime', type: 'text', label: 'Reply time on the postcard', max: 30, hint: 'e.g. 1–2 days' },
          { path: 'contact.mediaKit', type: 'file', accept: 'application/pdf', label: 'Media kit (PDF)', hint: 'Brands can download it from the contact section.' },
        ]},
        { label: 'Email form (EmailJS)', fields: [
          { path: 'contact.emailjsService', type: 'text', label: 'Service ID', max: 40, hint: 'Looks like service_abc123.' },
          { path: 'contact.emailjsTemplate', type: 'text', label: 'Template ID', max: 40, hint: 'Looks like template_abc123.' },
          { path: 'contact.emailjsKey', type: 'text', label: 'Public key', max: 60, hint: 'From emailjs.com → Account → API keys. Fill all three to send enquiries through EmailJS.' },
        ]},
        { label: 'Extra sections', fields: [
          { path: 'sections.products', type: 'toggle', label: 'Product portraits row (inside Photos)' },
          { path: 'sections.contact', type: 'toggle', label: 'Contact postcard' },
        ]},
      ],
    },
    {
      id: 'services', label: 'Services', icon: 'spark', anchor: 'services', showPath: 'sections.services', number: '02', title: 'What I offer',
      blurb: 'The scrolling words and the services you offer brands.',
      groups: [
        { fields: [
          { path: 'niches', type: 'tags', label: 'Scrolling words', max: 12, hint: 'Shown in the moving band under the hero.' },
          { path: 'services.lede', type: 'textarea', label: 'Intro', max: 160 },
          { path: 'services.items', type: 'list', label: 'Services', max: 8, itemTitle: 'title', itemSub: 'body', itemImage: 'image',
            fields: [
              { path: 'title', type: 'text', label: 'Title', max: 40, required: true },
              { path: 'body', type: 'textarea', label: 'Description', max: 140 },
              { path: 'image', type: 'image', label: 'Card photo (optional)', aspect: ['3/4'] },
            ] },
          { path: 'services.closing', type: 'textarea', label: 'Closing line', max: 180 },
        ]},
      ],
    },
    {
      id: 'work', label: 'Work reels', icon: 'film', anchor: 'work', showPath: 'sections.work', number: '03', title: 'Work reels',
      blurb: 'Reels you made for brands.', layout: 'cards',
      groups: [
        { fields: [
          { path: 'work', type: 'list', label: 'Reels', max: 24, itemTitle: 'client', itemSub: 'category', itemImage: 'thumbnail', cards: true,
            fields: [
              { path: 'client', type: 'text', label: 'Brand', max: 40, required: true },
              { path: 'category', type: 'text', label: 'Category', max: 30, hint: 'e.g. Fashion — used for the filter buttons' },
              { path: 'link', type: 'url', label: 'Instagram / TikTok link' },
              { path: 'thumbnail', type: 'image', label: 'Cover image', aspect: ['9/16', '1/1', '16/9'] },
              { path: 'video', type: 'file', accept: 'video/mp4', maxMB: 10, maxMBPath: 'site.clipMaxMB', label: 'Preview clip (optional)', hint: 'A short 5–15 second MP4. Smaller files keep the site fast. You can change the size limit in Look & settings.' },
            ] },
        ]},
      ],
    },
    {
      id: 'cases', label: 'Case studies', icon: 'book', anchor: 'cases', showPath: 'sections.casestudies',
      blurb: 'Longer stories: the brief, what you made, the results.',
      groups: [
        { fields: [
          { path: 'caseStudies', type: 'list', label: 'Case studies', max: 8, itemTitle: 'brand', itemSub: 'category', itemImage: 'image',
            fields: [
              { path: 'brand', type: 'text', label: 'Brand', max: 40, required: true },
              { path: 'category', type: 'text', label: 'Category', max: 30, hint: 'e.g. Food, Beauty' },
              { path: 'image', type: 'image', label: 'Cover image', aspect: ['4/5', '16/9'] },
              { path: 'brief', type: 'textarea', label: 'The brief', max: 300, hint: 'What the brand asked for' },
              { path: 'made', type: 'textarea', label: 'What I made', max: 300 },
              { path: 'results', type: 'tags', label: 'Results', max: 6, hint: 'Short numbers, e.g. “48K views”, “6.2% engagement”.' },
              { path: 'link', type: 'url', label: 'Link to the post (optional)' },
            ] },
        ]},
      ],
    },
    {
      id: 'campaign', label: 'Featured campaign', icon: 'star', anchor: 'campaign', showPath: 'campaign.show',
      blurb: 'One collaboration shown big, with its reels.',
      groups: [
        { fields: [
          { path: 'campaign.brand', type: 'text', label: 'Brand name', max: 40, required: true },
          { path: 'campaign.brandColor', type: 'color', label: 'Brand name colour' },
          { path: 'campaign.headingEnd', type: 'text', label: 'Rest of the heading', max: 50, hint: 'e.g. influencer collaboration' },
          { path: 'campaign.description', type: 'textarea', label: 'Description', max: 300 },
          { path: 'campaign.tags', type: 'tags', label: 'Tags', max: 6 },
          { path: 'campaign.reels', type: 'list', label: 'Reels', max: 6, itemTitle: 'label', itemImage: 'thumbnail', cards: true,
            fields: [
              { path: 'label', type: 'text', label: 'Name', max: 24 },
              { path: 'link', type: 'url', label: 'Instagram / TikTok link' },
              { path: 'thumbnail', type: 'image', label: 'Cover image', aspect: ['9/16'] },
              { path: 'video', type: 'file', accept: 'video/mp4', maxMB: 25, maxMBPath: 'site.videoMaxMB', label: 'Preview clip (optional)', hint: 'Short MP4, plays silently on a loop.' },
            ] },
        ]},
      ],
    },
    {
      id: 'photos', label: 'Photos', icon: 'image', anchor: 'photos', showPath: 'photography.show',
      blurb: 'Your photography grid and product portraits.',
      groups: [
        { fields: [
          { path: 'photography.intro', type: 'textarea', label: 'Intro', max: 160 },
          { path: 'photography.photos', type: 'images', label: 'Photos', aspect: ['3/4', '1/1'], max: 24, hint: 'Tap a photo to choose which part stays visible when it is cropped.' },
        ]},
        { label: 'Product portraits', fields: [
          { path: 'photography.featuredClient', type: 'text', label: 'Product photos — brand name', max: 40 },
          { path: 'photography.products', type: 'images', label: 'Product photos', aspect: ['4/5'], max: 24 },
        ]},
      ],
    },
    {
      id: 'brands', label: 'Brands', icon: 'tag', anchor: 'clients', showPath: 'sections.clients',
      blurb: 'Brands you have created for — shown as Instagram story highlights.',
      groups: [
        { fields: [
          { path: 'brands', type: 'list', label: 'Brands', max: 40, itemTitle: 'name', itemSub: 'category', itemImage: 'logo', cards: true, logo: true,
            hint: 'Drag to change the order — the stories play in this order.',
            fields: [
              { path: 'name', type: 'text', label: 'Brand name', max: 40, required: true },
              { path: 'logo', type: 'image', label: 'Logo', kind: 'logo', aspect: ['3/2'], hint: 'PNG with a transparent or white background works best. No logo? The initials are shown.' },
              { path: 'category', type: 'text', label: 'Category', max: 20, hint: 'e.g. Fashion, Beauty, Food (optional)' },
              { path: 'link', type: 'url', label: 'Link to the collab post (optional)', hint: 'Adds a “See the collab ↗” button on the story.' },
            ] },
        ]},
      ],
    },
    {
      id: 'instagram', label: 'Instagram phone', icon: 'phone', anchor: 'about',
      blurb: 'The Instagram profile shown inside the phone.',
      groups: [
        { label: 'Profile', fields: [
          { path: 'instagram.handle', type: 'handle', label: 'Username', hint: 'Leave empty to use the one from Profile & contact.' },
          { path: 'instagram.name', type: 'text', label: 'Display name', max: 30 },
          { path: 'instagram.avatar', type: 'image', label: 'Profile photo', aspect: ['1/1'], hint: 'Leave empty to use the first recent post.' },
          { path: 'instagram.bio', type: 'textarea', label: 'Bio', max: 150 },
          { path: 'instagram.mentions', type: 'tags', label: '@ mentions', max: 4 },
          { path: 'instagram.location', type: 'text', label: 'Location', max: 40 },
          { path: 'instagram.link', type: 'text', label: 'Link in bio', max: 60, hint: 'e.g. linktr.ee/inukshiiiii' },
          { path: 'instagram.threads', type: 'handle', label: 'Threads username' },
        ]},
        { label: 'Numbers', fields: [
          { path: 'instagram.posts', type: 'text', label: 'Posts', max: 10 },
          { path: 'instagram.followers', type: 'text', label: 'Followers', max: 10 },
          { path: 'instagram.following', type: 'text', label: 'Following', max: 10 },
          { path: 'instagram.views30d', type: 'text', label: 'Views in last 30 days', max: 10 },
          { path: 'instagram.ownerView', type: 'toggle', label: 'Show as my own profile (Edit / Share profile buttons)' },
          { path: 'instagram.showMore', type: 'toggle', label: 'Show “… more” instead of the location line' },
        ]},
        { label: 'Highlights & posts', fields: [
          { path: 'instagram.highlights', type: 'list', label: 'Highlights', max: 8, itemTitle: 'label', itemImage: 'image', cards: true,
            fields: [
              { path: 'label', type: 'text', label: 'Label', max: 16 },
              { path: 'image', type: 'image', label: 'Cover', aspect: ['1/1'] },
            ] },
          { path: 'instagram.grid', type: 'images', label: 'Recent posts', aspect: ['3/4'], max: 9, hint: 'Screenshots of your latest posts, newest first.' },
        ]},
      ],
    },
    {
      id: 'news', label: 'What’s new', icon: 'news', anchor: 'news', showPath: 'news.show',
      blurb: 'Short updates: a new collab, an award, a launch.',
      groups: [
        { fields: [
          { path: 'news.intro', type: 'textarea', label: 'Short intro (optional)', max: 160 },
          { path: 'news.items', type: 'list', label: 'Updates', max: 10, itemTitle: 'title', itemSub: 'date', itemImage: 'image',
            fields: [
              { path: 'date', type: 'date', label: 'Date', hint: 'The site shows the newest date first.' },
              { path: 'title', type: 'text', label: 'Title', max: 80, required: true },
              { path: 'text', type: 'textarea', label: 'Short description', max: 300 },
              { path: 'image', type: 'image', label: 'Photo (optional)', aspect: ['4/3', '1/1'] },
              { path: 'link', type: 'url', label: 'Link (optional)' },
            ] },
        ]},
      ],
    },
    {
      id: 'reviews', label: 'Reviews', icon: 'heart', anchor: 'love', showPath: 'reviews.show',
      blurb: 'Messages from brands — a screenshot plus the words typed out.',
      groups: [
        { fields: [
          { path: 'reviews.items', type: 'list', label: 'Messages', max: 12, itemTitle: 'brand', itemSub: 'quote', itemImage: 'screenshot', cards: true,
            hint: 'Upload the original screenshot from your phone. Drag to change the order.',
            fields: [
              { path: 'brand', type: 'text', label: 'Brand name', max: 40, required: true },
              { path: 'handle', type: 'text', label: 'Instagram handle', max: 40, hint: 'e.g. @thebritishstore' },
              { path: 'tag', type: 'text', label: 'What you made', max: 40, hint: 'e.g. Gifted collab · Reel' },
              { path: 'quote', type: 'textarea', label: 'What they said', max: 220, hint: 'Type the nicest part of the message — it is shown big next to the screenshot.' },
              { path: 'screenshot', type: 'image', label: 'Chat screenshot', aspect: ['9/16'], required: true },
              { path: 'logo', type: 'image', label: 'Brand logo (optional)', kind: 'logo', aspect: ['1/1'] },
            ] },
        ]},
      ],
    },
    {
      id: 'footer', label: 'Footer', icon: 'heart', anchor: 'siteFooter',
      blurb: 'The pink “Let’s talk” card and the bottom of every page.',
      groups: [
        { fields: [
          { path: 'footer.ctaTitle', type: 'text', label: 'Card heading', max: 40, hint: 'e.g. Got a brand to grow?' },
          { path: 'footer.ctaEm', type: 'text', label: 'Heading — italic ending', max: 24, hint: 'e.g. Let’s talk.' },
          { path: 'footer.ctaSub', type: 'text', label: 'Small line under the heading', max: 80 },
          { path: 'footer.bio', type: 'textarea', label: 'Short bio', max: 160, hint: 'Leave empty to use your intro.' },
          { path: 'footer.availability', type: 'text', label: 'Availability', max: 40, hint: 'e.g. Booking collabs for January — leave empty to hide the green dot.' },
          { path: 'footer.linkedinSub', type: 'text', label: 'LinkedIn button small text', max: 24, hint: 'e.g. Work with me' },
          { path: 'footer.privacyUrl', type: 'url', label: 'Privacy page link (optional)' },
          { path: 'footer.creditName', type: 'text', label: 'Developer credit', max: 40 },
          { path: 'footer.creditUrl', type: 'url', label: 'Developer link (optional)' },
        ]},
      ],
    },
    {
      id: 'settings', label: 'Look & settings', icon: 'gear', anchor: 'top',
      blurb: 'Colours, browser tab title and analytics.',
      groups: [
        { fields: [
          { path: 'site.title', type: 'text', label: 'Browser tab title', max: 70 },
          { path: 'site.palette', type: 'select', label: 'Colour theme', options: PALETTES },
          { path: 'site.clipMaxMB', type: 'select', label: 'Work reel clip size limit', options: [['5', '5 MB'], ['7', '7 MB'], ['10', '10 MB'], ['15', '15 MB'], ['20', '20 MB'], ['25', '25 MB'], ['30', '30 MB'], ['40', '40 MB'], ['50', '50 MB']], hint: 'The biggest preview clip you can upload in Work reels. Bigger clips make the site slower to load.' },
          { path: 'site.videoMaxMB', type: 'select', label: 'Background & campaign video size limit', options: [['5', '5 MB'], ['7', '7 MB'], ['10', '10 MB'], ['15', '15 MB'], ['20', '20 MB'], ['25', '25 MB'], ['30', '30 MB'], ['40', '40 MB'], ['50', '50 MB']], hint: 'The biggest file you can upload for the top-of-page video and campaign reels.' },
          { path: 'site.gaId', type: 'text', label: 'Google Analytics ID', max: 20, hint: 'Looks like G-XXXXXXXXXX. Leave empty to turn analytics (and the cookie banner) off.' },
        ]},
      ],
    },
  ],

  todos: [
    { label: 'Add your business email', section: 'profile', test: d => !!(d.contact && d.contact.email) },
    { label: 'Upload a media kit PDF', section: 'profile', test: d => !!(d.contact && d.contact.mediaKit) },
    { label: 'Add your first case study', section: 'cases', test: d => (d.caseStudies || []).length > 0 },
    { label: 'Add covers to all work reels', section: 'work', count: d => (d.work || []).filter(w => !w.thumbnail).length, test: d => (d.work || []).every(w => w.thumbnail) },
    { label: 'Add links to all work reels', section: 'work', count: d => (d.work || []).filter(w => !w.link).length, test: d => (d.work || []).every(w => w.link) },
    { label: 'Fill the photo grid', section: 'photos', test: d => ((d.photography && d.photography.photos) || []).filter(Boolean).length >= 6 },
    { label: 'Add messages from brands, then switch Reviews on', section: 'reviews', test: d => !!(d.reviews && d.reviews.show && (d.reviews.items || []).length) },
    { label: 'Update your social numbers (older than 30 days)', section: 'profile', test: d => {
        const t = d.stats && Date.parse(d.stats.updated || '');
        return !!t && (Date.now() - t) < 30 * 864e5;
      } },
  ],

  stampOnChange: { paths: ['stats.instagramFollowers', 'stats.instagramReach', 'stats.tiktokFollowers', 'instagram.followers'], target: 'stats.updated', length: 7 },

  stats: [
    { label: 'Instagram', value: d => (d.instagram && d.instagram.followers) || (d.stats && d.stats.instagramFollowers) || '—', sub: d => 'followers · ' + ((d.stats && d.stats.instagramReach) || '—') + ' reach' },
  ],
};
