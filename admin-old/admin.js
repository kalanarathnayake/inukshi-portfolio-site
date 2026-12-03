'use strict';
(() => {
// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------
const OWNER = 'kalanarathnayake';
const REPO = 'inukshi-portfolio-site';
const BRANCH = 'main';
const API = 'https://api.github.com';
const STORE_KEY = 'portfolio-admin-key-v1';
const FAILS_KEY = 'portfolio-admin-fails';
const MAX_PIN_FAILS = 5;            // after this many wrong PINs the saved key is erased
const LOCK_AFTER_MS = 20 * 60 * 1000; // auto-lock after 20 minutes without activity
const PBKDF2_ROUNDS = 600000;
const MAX_IMAGE_INPUT = 20 * 1024 * 1024;
const MAX_IMAGE_SIDE = 1600;
const SMALL_SIDE = 640;

// What can be edited, section by section. Each section is one file in /content.
const SECTIONS = [
  { file: 'profile', title: 'Profile & Contact', fields: [
    { key: 'profile', type: 'group', label: 'About you', fields: [
      { key: 'firstName', type: 'string', label: 'First name' },
      { key: 'lastName', type: 'string', label: 'Last name' },
      { key: 'heroLabel', type: 'string', label: 'Small tag above your name', hint: 'e.g. Freelance content creator • Sri Lanka' },
      { key: 'intro', type: 'text', label: 'Short intro (under your name)' },
      { key: 'about', type: 'text', label: 'About me' },
      { key: 'workLine', type: 'text', label: 'Extra line in About' },
      { key: 'heroPhoto', type: 'image', label: 'Main photo (top of page)', hint: 'Tall portrait photo' },
      { key: 'aboutPhoto', type: 'image', label: 'About photo', hint: 'Tall portrait photo. Used only if the photo stack below is empty.' },
      { key: 'aboutPhotos', type: 'images', label: 'About photo stack', hint: 'Visitors tap to shuffle through these. First photo is on top. Tall portrait photos (3:4) work best.', addLabel: 'Add photo' },
      { key: 'heroVideo', type: 'video', label: 'Background video (top of page)', hint: 'Optional. Plays silently on a loop behind your name. MP4, under 25 MB — a short 5–15 second clip works best.' },
      { key: 'heroVideoOverlay', type: 'select', label: 'Colour over the video', hint: 'Stronger = easier to read the text', options: ['medium', 'light', 'strong'] }
    ]},
    { key: 'stats', type: 'group', label: 'Social numbers', fields: [
      { key: 'instagramFollowers', type: 'string', label: 'Instagram followers', hint: 'e.g. 3.6K+' },
      { key: 'instagramReach', type: 'string', label: 'Instagram reach' },
      { key: 'tiktokFollowers', type: 'string', label: 'TikTok followers' },
      { key: 'updated', type: 'month', label: 'Numbers last checked', hint: 'Shown on the site as “Updated Nov 2026”. Update the numbers at least every few months.' }
    ]},
    { key: 'contact', type: 'group', label: 'Contact', fields: [
      { key: 'email', type: 'email', label: 'Email' },
      { key: 'instagram', type: 'handle', label: 'Instagram username', hint: 'Without the @' },
      { key: 'tiktok', type: 'handle', label: 'TikTok username', hint: 'Without the @' },
      { key: 'linkedin', type: 'url', placeholder: 'https://www.linkedin.com/in/your-name', label: 'LinkedIn profile link', hint: 'Your profile address, e.g. https://www.linkedin.com/in/your-name. Shows a LinkedIn button in the Contact section.' },
      { key: 'whatsapp', type: 'string', label: 'WhatsApp number', hint: 'With country code, e.g. 94771234567. Shows a floating WhatsApp button. Leave empty to hide it.' },
      { key: 'replyTime', type: 'string', label: 'Reply time on the postcard', hint: 'e.g. 1–2 days' },
      { key: 'emailjsService', type: 'string', label: 'EmailJS Service ID', hint: 'From emailjs.com → Email Services, looks like service_abc123. Fill all three EmailJS fields to send enquiries through EmailJS.' },
      { key: 'emailjsTemplate', type: 'string', label: 'EmailJS Template ID', hint: 'From emailjs.com → Email Templates, looks like template_abc123.' },
      { key: 'emailjsKey', type: 'string', label: 'EmailJS Public Key', hint: 'From emailjs.com → Account → API keys.' },
      { key: 'googleProfile', type: 'url', placeholder: 'https://g.page/…', label: 'Google Business Profile link', hint: 'Your profile’s share link (https://g.page/… or https://maps.app.goo.gl/…). Shows a “Google reviews” button.' },
      { key: 'mediaKit', type: 'pdf', label: 'Media kit (PDF)', hint: 'Shows a “Download media kit” button in the Contact section. Leave empty to hide it. Max 10 MB.' },
      { key: 'whatsappMessage', type: 'text', label: 'WhatsApp first message (optional)', hint: 'Text that is pre-filled when someone taps the button.' }
    ]},
    { key: 'sections', type: 'group', label: 'Sections on the site — switch each one on or off', fields: [
      { key: 'about', type: 'bool', default: true, label: 'About me' },
      { key: 'services', type: 'bool', default: true, label: 'Services (“Content that converts”)' },
      { key: 'work', type: 'bool', default: true, label: 'Work highlights (reels)' },
      { key: 'casestudies', type: 'bool', default: true, label: 'Case studies' },
      { key: 'campaign', type: 'bool', default: true, label: 'Campaign spotlight' },
      { key: 'news', type: 'bool', default: true, label: 'What’s new' },
      { key: 'photos', type: 'bool', default: true, label: 'Photography' },
      { key: 'products', type: 'bool', default: true, label: 'Product portraits row (inside Photography)' },
      { key: 'clients', type: 'bool', default: true, label: 'Brands I’ve worked with' },
      { key: 'reviews', type: 'bool', default: true, label: 'Client reviews' },
      { key: 'contact', type: 'bool', default: true, label: 'Contact postcard' }
    ]},
    { key: 'site', type: 'group', label: 'Look', fields: [
      { key: 'palette', type: 'select', label: 'Colour theme', options: ['latte', 'stone', 'olive', 'blush', 'sage', 'ocean', 'terracotta', 'lavender', 'pop', 'tropical', 'candy', 'sunset'] },
      { key: 'title', type: 'string', label: 'Browser tab title' },
      { key: 'gaId', type: 'string', label: 'Google Analytics ID', hint: 'Looks like G-XXXXXXXXXX. Leave empty to turn analytics (and the cookie banner) off.' }
    ]}
  ]},
  { file: 'services', title: 'Services', fields: [
    { key: 'niches', type: 'strings', label: 'Scrolling words', hint: 'The moving banner, e.g. Fashion, Food, Travel', addLabel: 'Add word' },
    { key: 'services', type: 'group', label: 'What I offer', fields: [
      { key: 'lede', type: 'text', label: 'Intro' },
      { key: 'items', type: 'objects', label: 'Services', itemLabel: 'Service', addLabel: 'Add service', fields: [
        { key: 'title', type: 'string', label: 'Title', max: 40 },
        { key: 'body', type: 'text', label: 'Description', max: 140 },
        { key: 'image', type: 'image', label: 'Photo (optional)', hint: 'Shown softly behind the title on the card front. A portrait photo (about 3:4) works best.' },
      ]},
      { key: 'closing', type: 'text', label: 'Closing line' }
    ]}
  ]},
  { file: 'work', title: 'Work (reels)', fields: [
    { key: 'work', type: 'objects', label: 'Reels', itemLabel: 'Reel', addLabel: 'Add reel', fields: [
      { key: 'client', type: 'string', label: 'Brand' },
      { key: 'category', type: 'string', label: 'Category', hint: 'e.g. Fashion, Food, Travel' },
      { key: 'link', type: 'url', label: 'Reel link', hint: 'Paste the Instagram or TikTok link' },
      { key: 'thumbnail', type: 'image', label: 'Cover image', hint: 'A screenshot of the reel' },
      { key: 'video', type: 'video', label: 'Preview clip (optional)', hint: 'A short 5–15 second MP4 of the reel (not the full reel). Plays silently on a loop. Keep it under 5 MB so the site stays fast.' }
    ]}
  ]},
  { file: 'casestudies', title: 'Case studies', fields: [
    { key: 'caseStudies', type: 'objects', label: 'Case studies', hint: '2–3 of your best collabs: what the brand wanted, what you made, and what happened.', itemLabel: 'Case study', addLabel: 'Add case study', fields: [
      { key: 'brand', type: 'string', label: 'Brand' },
      { key: 'category', type: 'string', label: 'Category', hint: 'e.g. Food, Beauty' },
      { key: 'image', type: 'image', label: 'Cover image' },
      { key: 'brief', type: 'text', label: 'The brief', hint: 'What the brand asked for' },
      { key: 'made', type: 'text', label: 'What I made' },
      { key: 'results', type: 'strings', label: 'Results', hint: 'Short numbers, e.g. “48K views”, “6.2% engagement”, “+300 followers for the brand”', addLabel: 'Add result' },
      { key: 'link', type: 'url', label: 'Link to the post (optional)' }
    ]}
  ]},
  { file: 'campaign', title: 'Featured campaign', fields: [
    { key: 'campaign', type: 'group', label: 'Featured campaign', fields: [
      { key: 'show', type: 'bool', label: 'Show this section on the site' },
      { key: 'brand', type: 'string', label: 'Brand name' },
      { key: 'headingEnd', type: 'string', label: 'Rest of the heading', hint: 'e.g. influencer collaboration' },
      { key: 'description', type: 'text', label: 'Description' },
      { key: 'tags', type: 'strings', label: 'Tags', addLabel: 'Add tag' },
      { key: 'reels', type: 'objects', label: 'Reels', itemLabel: 'Reel', addLabel: 'Add reel', fields: [
        { key: 'label', type: 'string', label: 'Name' },
        { key: 'link', type: 'url', label: 'Reel link', hint: 'Paste the Instagram or TikTok link' },
        { key: 'thumbnail', type: 'image', label: 'Cover image' },
        { key: 'video', type: 'video', label: 'Preview clip (optional)', hint: 'Short MP4, plays silently on a loop. Under 25 MB.' }
      ]},
      { key: 'brandColor', type: 'color', label: 'Brand name colour' }
    ]}
  ]},
  { file: 'photography', title: 'Photos', fields: [
    { key: 'photography', type: 'group', label: 'Photography', fields: [
      { key: 'show', type: 'bool', label: 'Show this section on the site' },
      { key: 'intro', type: 'text', label: 'Intro' },
      { key: 'photos', type: 'images', label: 'Photos', addLabel: 'Add photo slot', focus: true, hint: 'Click a photo to choose which part stays visible when it is cropped on the site.' },
      { key: 'featuredClient', type: 'string', label: 'Product photos — brand name' },
      { key: 'products', type: 'images', label: 'Product photos', addLabel: 'Add product slot', focus: true }
    ]}
  ]},
  { file: 'brands', title: 'Brands', fields: [
    { key: 'brands', type: 'objects', label: "Brands I've worked with", itemLabel: 'Brand', addLabel: 'Add brand', fields: [
      { key: 'name', type: 'string', label: 'Brand name' },
      { key: 'logo', type: 'image', label: 'Logo' },
      { key: 'category', type: 'string', label: 'Category', max: 20, hint: 'e.g. Fashion, Beauty, Food (optional)' },
      { key: 'link', type: 'url', label: 'Link to the collab post (optional)', hint: 'Adds a “See the collab ↗” button on the story.' }
    ]}
  ]},
  { file: 'instagram', title: 'Instagram', fields: [
    { key: 'instagram', type: 'group', label: 'Instagram preview (phone in the About section)', fields: [
      { key: 'handle', type: 'handle', label: 'Instagram username', hint: 'Without the @. Leave empty to use the one from Profile & Contact.' },
      { key: 'name', type: 'string', label: 'Name on the profile', hint: 'e.g. INUKSHI' },
      { key: 'posts', type: 'string', label: 'Posts', hint: 'Leave empty to hide' },
      { key: 'followers', type: 'string', label: 'Followers', hint: 'Leave empty to use the number from Social numbers' },
      { key: 'following', type: 'string', label: 'Following', hint: 'Leave empty to hide' },
      { key: 'bio', type: 'text', label: 'Bio' },
      { key: 'mentions', type: 'strings', label: 'Mentions in the bio', hint: 'Other accounts, e.g. @rulesofthree___', addLabel: 'Add mention' },
      { key: 'location', type: 'string', label: 'Location', hint: 'e.g. Kandy / Colombo' },
      { key: 'link', type: 'string', label: 'Link in bio', hint: 'e.g. linktr.ee/yourname' },
      { key: 'avatar', type: 'image', label: 'Profile picture', hint: 'Leave empty to use the first recent post.' },
      { key: 'showMore', type: 'bool', label: 'Show “… more” instead of the location line' },
      { key: 'threads', type: 'handle', label: 'Threads username', hint: 'Shows a Threads chip. Leave empty to hide.' },
      { key: 'ownerView', type: 'bool', label: 'Show as my own profile (Edit / Share profile, dashboard, + New)', hint: 'Untick to show Follow / Message, like a visitor sees it.' },
      { key: 'views30d', type: 'string', label: 'Views in the last 30 days', hint: 'Shown in the “Your dashboard” card (own-profile view only). Leave empty to hide.' },
      { key: 'highlights', type: 'objects', label: 'Story highlights', itemLabel: 'Highlight', addLabel: 'Add highlight', fields: [
        { key: 'label', type: 'string', label: 'Label' },
        { key: 'image', type: 'image', label: 'Cover' }
      ]},
      { key: 'grid', type: 'images', label: 'Recent posts', hint: 'Screenshots of your latest posts, newest first.', addLabel: 'Add post' }
    ]}
  ]},
  { file: 'news', title: "What's new", fields: [
    { key: 'news', type: 'group', label: "What's new section", fields: [
      { key: 'show', type: 'bool', label: 'Show this section on the site' },
      { key: 'intro', type: 'text', label: 'Short intro (optional)', max: 160 },
      { key: 'items', type: 'objects', label: 'Updates', itemLabel: 'Update', addLabel: 'Add update', requireTitle: true, hint: 'The site shows the newest date first, so the order here doesn’t matter.', fields: [
        { key: 'date', type: 'date', label: 'Date', hint: 'Pick the day it happened or will happen.' },
        { key: 'title', type: 'string', label: 'Title', hint: 'e.g. New collab with Jovees (required)', max: 80 },
        { key: 'text', type: 'text', label: 'Short description', max: 300 },
        { key: 'image', type: 'image', label: 'Photo (optional)' },
        { key: 'link', type: 'url', label: 'Link (optional)', hint: 'e.g. the reel on Instagram' }
      ]}
    ]}
  ]},
  { file: 'reviews', title: 'Reviews', fields: [
    { key: 'reviews', type: 'group', label: 'Client reviews', fields: [
      { key: 'show', type: 'bool', label: 'Show this section on the site' },
      { key: 'items', type: 'objects', label: 'Messages from brands', itemLabel: 'Message', addLabel: 'Add message', hint: 'A screenshot plus the words typed out. Upload the original screenshot from your phone.', fields: [
        { key: 'brand', type: 'string', label: 'Brand name', max: 40 },
        { key: 'handle', type: 'string', label: 'Instagram handle', max: 40, hint: 'e.g. @thebritishstore' },
        { key: 'tag', type: 'string', label: 'What you made', max: 40, hint: 'e.g. Gifted collab · Reel' },
        { key: 'quote', type: 'text', label: 'What they said', max: 220, hint: 'Type the nicest part of the message — it is shown big next to the screenshot.' },
        { key: 'screenshot', type: 'image', label: 'Chat screenshot' },
        { key: 'logo', type: 'image', label: 'Brand logo (optional)' }
      ]},
      { key: 'screenshots', type: 'images', label: 'Screenshots only (old style)', hint: 'Used only when there are no messages above.', addLabel: 'Add screenshot' }
    ]}
  ]}
];

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
const $ = id => document.getElementById(id);
const enc = new TextEncoder();
const dec = new TextDecoder();

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k in n && k !== 'list') n[k] = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid) n.append(kid);
  return n;
}

function bytesToB64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
const b64ToBytes = b64 => Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0));

function showMsg(id, text, ok = false) { const m = $(id); m.textContent = text || ''; m.classList.toggle('ok', ok); }
function busy(text) { $('busyText').textContent = text || 'Working…'; $('busy').hidden = !text; }
function show(view) { for (const v of ['setupView', 'unlockView', 'appView']) $(v).hidden = v !== view; }

// The same safety rules the public site uses when it shows links/images
const SAFE_URL = /^(https?:\/\/|images\/)/i;
const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;
const HEX = /^#[0-9a-f]{3,8}$/i;

// ---------------------------------------------------------------------------
// Key storage: the GitHub key is encrypted with AES-GCM using a key derived
// from the PIN (PBKDF2-SHA256). It is only ever decrypted into memory.
// ---------------------------------------------------------------------------
async function deriveKey(pin, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: PBKDF2_ROUNDS, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function saveToken(token, pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pin, salt);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(token)));
  localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, salt: bytesToB64(salt), iv: bytesToB64(iv), ct: bytesToB64(ct) }));
}
async function loadToken(pin) {
  const s = JSON.parse(localStorage.getItem(STORE_KEY));
  const key = await deriveKey(pin, b64ToBytes(s.salt));
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(s.iv) }, key, b64ToBytes(s.ct));
  return dec.decode(pt);
}
function hasSavedToken() { try { return !!localStorage.getItem(STORE_KEY); } catch { return false; } }
function forgetDevice() { try { localStorage.removeItem(STORE_KEY); localStorage.removeItem(FAILS_KEY); } catch {} }
function fails() { try { return +localStorage.getItem(FAILS_KEY) || 0; } catch { return 0; } }
function setFails(n) { try { localStorage.setItem(FAILS_KEY, String(n)); } catch {} }

// ---------------------------------------------------------------------------
// GitHub API
// ---------------------------------------------------------------------------
let TOKEN = null;

async function gh(path, opts = {}) {
  if (!TOKEN) throw new Error('Locked');
  const res = await fetch(`${API}/repos/${OWNER}/${REPO}${path}`, {
    ...opts,
    cache: 'no-store',
    headers: { Authorization: `Bearer ${TOKEN}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) }
  });
  if (!res.ok) {
    const e = new Error(`GitHub error ${res.status}`);
    e.status = res.status;
    throw e;
  }
  return res.status === 204 ? null : res.json();
}
const getFile = p => gh(`/contents/${p}?ref=${BRANCH}`);
const putFile = (p, b64, message, sha) => gh(`/contents/${p}`, { method: 'PUT', body: JSON.stringify({ message, content: b64, branch: BRANCH, ...(sha ? { sha } : {}) }) });

function explain(err) {
  if (err.status === 401) return 'GitHub rejected the key. It may have expired or been deleted — choose “Forgot PIN / use a different key” and sign in with a new one.';
  if (err.status === 403) return 'This key is not allowed to change the site. Check that it has “Contents: Read and write” for inukshi-portfolio-site.';
  if (err.status === 404) return 'Could not find the site files. Check that the key has access to inukshi-portfolio-site.';
  if (err.status === 409 || err.status === 422) return 'The site was changed somewhere else since you opened this page. Your unsaved edits are kept on screen — copy anything important, then reload the page.';
  if (!navigator.onLine) return 'You seem to be offline. Check your internet and try again.';
  return 'Something went wrong talking to GitHub. Please try again.';
}

// ---------------------------------------------------------------------------
// Sign in / unlock / lock
// ---------------------------------------------------------------------------
async function checkToken(token) {
  TOKEN = token;
  try { await getFile('content/profile.json'); }
  catch (e) { TOKEN = null; throw e; }
}

$('setupForm').addEventListener('submit', async e => {
  e.preventDefault();
  const token = $('tokenInput').value.trim();
  const pin = $('pinNew').value;
  if (!/^github_pat_[A-Za-z0-9_]{20,}$/.test(token)) return showMsg('setupMsg', 'Please use a fine-grained key (it starts with github_pat_). Older “classic” keys can change everything on your GitHub account, so they are not accepted.');
  if (pin.length < 6) return showMsg('setupMsg', 'The PIN must be at least 6 characters.');
  if (pin !== $('pinNew2').value) return showMsg('setupMsg', 'The two PINs don’t match.');
  showMsg('setupMsg', '');
  busy('Checking your key…');
  try {
    await checkToken(token);
    await saveToken(token, pin);
    setFails(0);
    e.target.reset();
    await openEditor();
  } catch (err) {
    showMsg('setupMsg', err.status ? explain(err) : 'Could not sign in. Please try again.');
  } finally { busy(); }
});

$('unlockForm').addEventListener('submit', async e => {
  e.preventDefault();
  const pin = $('pinInput').value;
  busy('Unlocking…');
  let token;
  try { token = await loadToken(pin); }
  catch {
    busy();
    const n = fails() + 1;
    if (n >= MAX_PIN_FAILS) {
      forgetDevice();
      showMsg('setupMsg', 'Too many wrong PINs, so the saved key was erased from this device. Please sign in again.');
      show('setupView');
      return;
    }
    setFails(n);
    return showMsg('unlockMsg', `Wrong PIN. ${MAX_PIN_FAILS - n} tries left before the saved key is erased.`);
  }
  setFails(0);
  $('pinInput').value = '';
  showMsg('unlockMsg', '');
  try {
    await checkToken(token);
    if (state.loaded) { show('appView'); armIdle(); } else await openEditor();
  } catch (err) {
    showMsg('unlockMsg', explain(err));
  } finally { busy(); }
});

$('forgetBtn').addEventListener('click', () => {
  if (!confirm('Remove the saved key from this device? You will need to paste a GitHub key again.')) return;
  forgetDevice();
  show('setupView');
});

function lock() {
  try { localStorage.removeItem(PREVIEW_KEY); } catch {}
  TOKEN = null;
  clearTimeout(idleTimer);
  show(hasSavedToken() ? 'unlockView' : 'setupView');
  if (hasSavedToken()) $('pinInput').focus();
}
$('lockBtn').addEventListener('click', lock);

let idleTimer;
function armIdle() { clearTimeout(idleTimer); if (TOKEN) idleTimer = setTimeout(lock, LOCK_AFTER_MS); }
for (const ev of ['pointerdown', 'keydown', 'scroll']) addEventListener(ev, armIdle, { passive: true });

// ---------------------------------------------------------------------------
// Editor
// ---------------------------------------------------------------------------
const state = { loaded: false, current: 0, data: {}, sha: {}, saved: {}, previews: {} };
const isDirty = f => JSON.stringify(state.data[f]) !== state.saved[f];

async function openEditor() {
  busy('Loading your content…');
  try {
    const files = await Promise.all(SECTIONS.map(s => getFile(`content/${s.file}.json`)));
    files.forEach((f, i) => {
      const name = SECTIONS[i].file;
      state.data[name] = JSON.parse(dec.decode(b64ToBytes(f.content)));
      state.sha[name] = f.sha;
      state.saved[name] = JSON.stringify(state.data[name]);
    });
    state.loaded = true;
    show('appView');
    renderTabs();
    renderSection();
    armIdle();
  } catch (err) {
    TOKEN = null;
    show(hasSavedToken() ? 'unlockView' : 'setupView');
    showMsg(hasSavedToken() ? 'unlockMsg' : 'setupMsg', err.status ? explain(err) : 'Could not read your content. Please try again.');
  } finally { busy(); }
}

function renderTabs() {
  $('tabs').replaceChildren(...SECTIONS.map((s, i) => el('button', {
    type: 'button', text: s.title, 'aria-current': i === state.current ? 'true' : 'false',
    className: isDirty(s.file) ? 'dirty' : '',
    onclick: () => { state.current = i; showMsg('appMsg', ''); renderTabs(); renderSection(); }
  })));
}

// Live preview: the site opened with ?preview=1 in this browser reads the draft from here.
const PREVIEW_KEY = 'portfolio-admin-preview';
let previewTimer;
function pushPreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    try { localStorage.setItem(PREVIEW_KEY, JSON.stringify({ data: Object.assign({}, ...Object.values(state.data)), previews: state.previews, at: Date.now() })); } catch {}
  }, 300);
}
function changed() {
  pushPreview();
  const f = SECTIONS[state.current].file;
  const d = isDirty(f);
  $('saveBtn').disabled = !d;
  $('saveState').textContent = d ? 'Unsaved changes' : '';
  renderTabs();
}

function renderSection() {
  const s = SECTIONS[state.current];
  $('sectionTitle').textContent = s.title;
  $('editor').replaceChildren(...s.fields.map(f => field(f, state.data[s.file])));
  changed();
}

// Builds the input for one field. `obj` is the object that holds the value.
function field(def, obj) {
  const hint = def.hint ? el('span', { className: 'hint', text: def.hint }) : null;
  const set = v => { obj[def.key] = v; changed(); };

  switch (def.type) {
    case 'group': {
      if (!obj[def.key] || typeof obj[def.key] !== 'object') obj[def.key] = {};
      return el('fieldset', {}, el('legend', { text: def.label }), def.fields.map(f => field(f, obj[def.key])));
    }
    case 'string': case 'url': case 'email': case 'handle': case 'color': {
      const input = el('input', { type: def.type === 'email' ? 'email' : def.type === 'url' ? 'url' : 'text', value: obj[def.key] ?? '', spellcheck: def.type === 'string', maxLength: def.max,
        placeholder: def.placeholder || (def.type === 'url' ? 'https://www.instagram.com/reel/…' : def.type === 'color' ? '#e31e24' : ''),
        oninput: e => set(def.type === 'handle' ? e.target.value.trim().replace(/^@/, '') : e.target.value) });
      return el('label', {}, def.label, hint, input);
    }
    case 'date': {
      const input = el('input', { type: 'date', value: /^\d{4}-\d{2}-\d{2}$/.test(obj[def.key] || '') ? obj[def.key] : '', min: '2020-01-01', max: '2100-12-31', oninput: e => set(e.target.value) });
      const clear = el('button', { type: 'button', className: 'link', text: 'Clear', onclick: () => { input.value = ''; set(''); } });
      return el('label', {}, def.label, hint, el('span', { style: 'display:flex;gap:8px;align-items:center' }, input, clear));
    }
    case 'month':
      return el('label', {}, def.label, hint, el('input', { type: 'month', value: obj[def.key] ?? '', oninput: e => set(e.target.value) }));
    case 'text':
      return el('label', {}, def.label, hint, el('textarea', { value: obj[def.key] ?? '', oninput: e => set(e.target.value) }));
    case 'bool':
      return el('label', { className: 'check' }, el('input', { type: 'checkbox', checked: obj[def.key] ?? def.default ?? false, onchange: e => set(e.target.checked) }), def.label);
    case 'select': {
      const sel = el('select', { onchange: e => set(e.target.value) }, def.options.map(o => el('option', { value: o, text: o, selected: o === obj[def.key] })));
      return el('label', {}, def.label, hint, sel);
    }
    case 'image':
      return el('div', { className: 'item' }, el('strong', { text: def.label }), hint, imagePicker(obj, def.key));
    case 'video':
      return el('div', { className: 'item' }, el('strong', { text: def.label }), hint, videoPicker(obj, def.key));
    case 'pdf':
      return el('div', { className: 'item' }, el('strong', { text: def.label }), hint, pdfPicker(obj, def.key));
    case 'strings': case 'images': case 'objects':
      return listField(def, obj);
  }
  return null;
}

function listField(def, obj) {
  if (!Array.isArray(obj[def.key])) obj[def.key] = [];
  const arr = obj[def.key];
  const wrap = el('div', { className: def.type === 'images' ? 'imggrid' : 'list' });
  const redraw = () => { wrap.replaceChildren(...arr.map((_, i) => listItem(def, arr, i, redraw))); changed(); };
  const blank = () => def.type === 'objects' ? Object.fromEntries(def.fields.map(f => [f.key, f.type === 'bool' ? false : ''])) : '';
  wrap.replaceChildren(...arr.map((_, i) => listItem(def, arr, i, redraw)));
  return el('fieldset', {}, el('legend', { text: def.label }), def.hint ? el('span', { className: 'hint', text: def.hint }) : null, wrap,
    el('button', { type: 'button', text: '+ ' + (def.addLabel || 'Add'), onclick: () => { arr.push(blank()); redraw(); } }));
}

function listItem(def, arr, i, redraw) {
  const move = d => { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; redraw(); };
  const tools = el('div', { className: 'tools' },
    el('button', { type: 'button', text: '↑', title: 'Move up', 'aria-label': 'Move up', disabled: i === 0, onclick: () => move(-1) }),
    el('button', { type: 'button', text: '↓', title: 'Move down', 'aria-label': 'Move down', disabled: i === arr.length - 1, onclick: () => move(1) }),
    el('button', { type: 'button', text: '✕', title: 'Remove', 'aria-label': 'Remove', className: 'danger', onclick: () => { if (confirm('Remove this item?')) { arr.splice(i, 1); redraw(); } } }));

  if (def.type === 'strings') {
    return el('div', { className: 'row' }, el('input', { type: 'text', value: arr[i] ?? '', 'aria-label': def.label, oninput: e => { arr[i] = e.target.value; changed(); } }), tools);
  }
  if (def.type === 'images') {
    return el('div', { className: 'item' }, el('div', { className: 'itembar' }, el('span', { text: `#${i + 1}` }), tools), imagePicker(arr, i, def.focus && def.key));
  }
  if (!arr[i] || typeof arr[i] !== 'object') arr[i] = {};
  return el('div', { className: 'item' },
    el('div', { className: 'itembar' }, el('strong', { text: `${def.itemLabel || 'Item'} ${i + 1}` }), tools),
    def.fields.map(f => field(f, arr[i])));
}

// Image: thumbnail + upload + remove. `holder[key]` stores the image path.
// withFocus: clicking the thumbnail sets the focal point, saved in photography.json -> focus[path]
function focusMap() {
  const d = state.data.photography;
  if (!d.focus || typeof d.focus !== 'object') d.focus = {};
  return d.focus;
}
// How the photo is cropped on the site: same tile shapes as index.html's collage / product strip.
const COLLAGE_SHAPES = [[5,8],[4,5],[3,5],[7,3],[4,6],[4,6],[4,6],[8,4],[4,4]];
function cropPreview(kind, i, src, pos) {
  let desk, phone;
  if (kind === 'photos') {
    const [w, h] = COLLAGE_SHAPES[i % COLLAGE_SHAPES.length];
    const col = 84, gap = 16;                       // ~1180px wide grid, 12 columns, 56px rows
    desk = (w * col + (w - 1) * gap) / (h * 56 + (h - 1) * gap);
    phone = i % 3 === 0 ? 320 / 180 : 154 / 180;    // phone grid: every 3rd photo is full width
  } else { desk = phone = 1; }                      // product strip tiles are square
  const box = (label, ratio) => {
    const im = el('img', { src, alt: '' });
    im.style.objectPosition = pos;
    const f = el('div', { className: 'crop' }, im);
    f.style.aspectRatio = String(ratio);
    return el('div', { className: 'cropbox' }, f, el('span', { text: label }));
  };
  return el('div', { className: 'crops', title: 'How it shows on the site' }, box('Desktop', desk), box('Phone', phone));
}
function imagePicker(holder, key, withFocus = false) {
  const thumb = el('div', { className: 'thumb' + (withFocus ? ' focusable' : '') });
  const draw = () => {
    const p = holder[key];
    const src = state.previews[p] || (p && SAFE_URL.test(p) && !/^https?:/i.test(p) ? '../' + p : '');
    if (!src) { thumb.replaceChildren(document.createTextNode('No image')); return; }
    const img = el('img', { src, alt: '' });
    if (!withFocus) { thumb.replaceChildren(img); return; }
    const pos = (state.data.photography.focus || {})[p] || '50% 50%';
    const [x, y] = pos.split(' ');
    const dot = el('span', { className: 'focus-dot' });
    dot.style.left = x; dot.style.top = y;
    const frame = el('div', { className: 'focus-frame', title: 'Click to set the focal point' }, img, dot);
    frame.addEventListener('click', e => {
      const r = img.getBoundingClientRect();
      const fx = Math.round(Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)));
      const fy = Math.round(Math.min(100, Math.max(0, (e.clientY - r.top) / r.height * 100)));
      const m = focusMap();
      if (fx === 50 && fy === 50) delete m[p]; else m[p] = `${fx}% ${fy}%`;
      dot.style.left = fx + '%'; dot.style.top = fy + '%';
      thumb.querySelectorAll('.crop img').forEach(im => { im.style.objectPosition = `${fx}% ${fy}%`; });
      changed();
    });
    thumb.replaceChildren(frame, cropPreview(withFocus, key, src, x + ' ' + y));
  };
  draw();
  const file = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', hidden: true,
    onchange: async e => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        const path = await uploadImage(f);
        holder[key] = path;
        draw();
        changed();
        showMsg('appMsg', 'Photo uploaded. Press “Save changes” to put it on the site.', true);
      } catch (err) {
        showMsg('appMsg', err.userMessage || (err.status ? explain(err) : 'Could not upload that image.'));
      }
    } });
  return el('div', { className: 'img' }, thumb,
    el('div', { className: 'tools' },
      el('button', { type: 'button', text: holder[key] ? 'Replace' : 'Upload', onclick: () => file.click() }),
      el('button', { type: 'button', text: 'Remove', className: 'danger', onclick: () => { holder[key] = ''; draw(); changed(); } })),
    file);
}

// Video: preview + upload + remove. Stored as-is (no re-encoding in the browser).
const MAX_VIDEO = 25 * 1024 * 1024;
// PDF (media kit): upload as-is, show the file name.
function pdfPicker(holder, key) {
  const box = el('div', { className: 'thumb wide' });
  const draw = () => {
    const p = holder[key];
    box.replaceChildren(p ? el('span', { className: 'pdfname', text: '📄 ' + p.split('/').pop().replace(/^\d+-/, '') }) : document.createTextNode('No PDF'));
  };
  draw();
  const file = el('input', { type: 'file', accept: 'application/pdf', hidden: true,
    onchange: async e => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        const head = new Uint8Array(await f.slice(0, 5).arrayBuffer());
        if (f.type !== 'application/pdf' || String.fromCharCode(...head) !== '%PDF-') throw Object.assign(new Error(), { userMessage: 'Please choose a PDF file.' });
        if (f.size > 10 * 1048576) throw Object.assign(new Error(), { userMessage: 'That PDF is over 10 MB. Please export a smaller version.' });
        busy('Uploading PDF…');
        const base = (f.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)) || 'media-kit';
        const path = `images/uploads/${Date.now()}-${base}.pdf`;
        await putFile(path, bytesToB64(new Uint8Array(await f.arrayBuffer())), `Upload ${path.split('/').pop()}`);
        holder[key] = path;
        draw();
        changed();
        showMsg('appMsg', 'PDF uploaded. Press “Save changes” to put it on the site.', true);
      } catch (err) {
        showMsg('appMsg', err.userMessage || (err.status ? explain(err) : 'Could not upload that PDF.'));
      } finally { busy(); }
    } });
  return el('div', { className: 'img' }, box,
    el('div', { className: 'tools' },
      el('button', { type: 'button', text: holder[key] ? 'Replace' : 'Upload', onclick: () => file.click() }),
      el('button', { type: 'button', text: 'Remove', className: 'danger', onclick: () => { holder[key] = ''; draw(); changed(); } })),
    file);
}

function videoPicker(holder, key) {
  const box = el('div', { className: 'thumb wide' });
  const draw = () => {
    const p = holder[key];
    const src = state.previews[p] || (p && /^images\/[\w./-]+\.(mp4|webm)$/i.test(p) ? '../' + p : '');
    box.replaceChildren(src ? el('video', { src, muted: true, loop: true, autoplay: true, playsInline: true }) : document.createTextNode('No video'));
  };
  draw();
  const file = el('input', { type: 'file', accept: 'video/mp4,video/webm', hidden: true,
    onchange: async e => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        if (!['video/mp4', 'video/webm'].includes(f.type)) throw Object.assign(new Error(), { userMessage: 'Please choose an MP4 or WebM video.' });
        if (f.size > MAX_VIDEO) throw Object.assign(new Error(), { userMessage: `That video is ${(f.size / 1048576).toFixed(0)} MB. Please use one under 25 MB — trim it shorter or export at 1080p.` });
        if (f.size > 6 * 1048576 && !confirm(`This video is ${(f.size / 1048576).toFixed(1)} MB — large clips make the site slow on phones. A short 5–15 second clip is best. Upload anyway?`)) return;
        busy('Uploading video… this can take a minute');
        const base = (f.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)) || 'video';
        const path = `images/uploads/${Date.now()}-${base}.${f.type === 'video/webm' ? 'webm' : 'mp4'}`;
        await putFile(path, bytesToB64(new Uint8Array(await f.arrayBuffer())), `Upload ${path.split('/').pop()}`);
        state.previews[path] = URL.createObjectURL(f);
        holder[key] = path;
        draw();
        changed();
        showMsg('appMsg', 'Video uploaded. Press “Save changes” to put it on the site.', true);
      } catch (err) {
        showMsg('appMsg', err.userMessage || (err.status ? explain(err) : 'Could not upload that video.'));
      } finally { busy(); }
    } });
  return el('div', { className: 'img' }, box,
    el('div', { className: 'tools' },
      el('button', { type: 'button', text: holder[key] ? 'Replace' : 'Upload', onclick: () => file.click() }),
      el('button', { type: 'button', text: 'Remove', className: 'danger', onclick: () => { holder[key] = ''; draw(); changed(); } })),
    file);
}

async function uploadImage(f) {
  const fail = m => Object.assign(new Error(m), { userMessage: m });
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) throw fail('Please choose a JPG, PNG or WebP image.');
  if (f.size > MAX_IMAGE_INPUT) throw fail('That image is too large (over 20 MB).');
  busy('Uploading photo…');
  try {
    // Re-draw the image on a canvas: shrinks it and strips hidden data (e.g. GPS location).
    let bmp;
    try { bmp = await createImageBitmap(f); } catch { throw fail('That file could not be read as an image.'); }
    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bmp.width, bmp.height));
    const canvas = el('canvas', { width: Math.round(bmp.width * scale), height: Math.round(bmp.height * scale) });
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    // keep PNG only when the image really has transparent pixels (logos); everything else becomes a small JPEG
    let keepPng = false;
    if (f.type === 'image/png') { const px = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data; for (let i = 3; i < px.length; i += 4) if (px[i] < 255) { keepPng = true; break; } }
    const blob = await new Promise(r => canvas.toBlob(r, keepPng ? 'image/png' : 'image/jpeg', 0.82));
    if (!blob) throw fail('Could not process that image.');
    const base = (f.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)) || 'image';
    const rand = bytesToB64(crypto.getRandomValues(new Uint8Array(4))).replace(/[^a-z0-9]/gi, '').toLowerCase();
    const path = `images/uploads/${Date.now()}-${rand}-${base}.${keepPng ? 'png' : 'jpg'}`;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    await putFile(path, bytesToB64(bytes), `Upload ${path.split('/').pop()}`);
    // phone-sized copy (640px wide) next to it: the site loads this on small screens
    if (!keepPng && canvas.width > SMALL_SIDE) {
      busy('Making a phone-sized copy…');
      const k = SMALL_SIDE / canvas.width;
      const sm = el('canvas', { width: SMALL_SIDE, height: Math.round(canvas.height * k) });
      sm.getContext('2d').drawImage(canvas, 0, 0, sm.width, sm.height);
      const smBlob = await new Promise(r => sm.toBlob(r, 'image/jpeg', 0.8));
      const smPath = path.replace(/\.jpg$/, '-sm.jpg');
      if (smBlob) await putFile(smPath, bytesToB64(new Uint8Array(await smBlob.arrayBuffer())), `Upload ${smPath.split('/').pop()}`);
    }
    state.previews[path] = URL.createObjectURL(blob);
    return path;
  } finally { busy(); }
}

// ---------------------------------------------------------------------------
// Version history: every save is a GitHub commit, so any earlier version can be loaded back.
// ---------------------------------------------------------------------------
async function openHistory() {
  const s = SECTIONS[state.current];
  const panel = $('history');
  panel.hidden = false;
  panel.replaceChildren(el('p', { className: 'muted', text: 'Loading earlier versions…' }));
  try {
    const commits = await gh(`/commits?path=${encodeURIComponent(`content/${s.file}.json`)}&sha=${BRANCH}&per_page=15`);
    const when = iso => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
    const rows = commits.map((c, i) => el('li', {},
      el('span', { text: when(c.commit.committer.date) + (i === 0 ? ' — current' : '') }),
      i === 0 ? null : el('button', { type: 'button', text: 'Restore', onclick: () => restore(s, c.sha, when(c.commit.committer.date)) })));
    panel.replaceChildren(
      el('div', { className: 'histhead' }, el('strong', { text: `Earlier versions of “${s.title}”` }), el('button', { type: 'button', text: 'Close', onclick: () => { panel.hidden = true; } })),
      el('p', { className: 'hint', text: 'Restore loads that version into the editor. Nothing changes on the site until you press “Save changes”. Photos are not deleted, so old versions still show them.' }),
      rows.length ? el('ol', { className: 'histlist' }, rows) : el('p', { text: 'No earlier versions yet.' }));
  } catch (err) { panel.replaceChildren(el('p', { className: 'msg', text: explain(err) })); }
}
async function restore(s, sha, label) {
  if (isDirty(s.file) && !confirm('You have unsaved changes in this section. Replace them with the older version?')) return;
  busy('Loading that version…');
  try {
    const f = await gh(`/contents/content/${s.file}.json?ref=${sha}`);
    state.data[s.file] = JSON.parse(dec.decode(b64ToBytes(f.content)));
    $('history').hidden = true;
    renderSection();
    showMsg('appMsg', `Loaded the version from ${label}. Check it, then press “Save changes” to put it back on the site.`, true);
  } catch (err) { showMsg('appMsg', err.status ? explain(err) : 'Could not read that version.'); }
  finally { busy(); }
}
$('historyBtn').addEventListener('click', openHistory);

// Check the section before saving so nothing broken goes live.
function validate(sectionFile) {
  const problems = [];
  const walk = (defs, obj, where) => {
    for (const d of defs) {
      const v = obj?.[d.key];
      const name = where ? `${where} → ${d.label}` : d.label;
      if (d.type === 'group') walk(d.fields, v, name);
      else if (d.type === 'objects') (v || []).forEach((it, i) => {
        const label = `${d.itemLabel || 'Item'} ${i + 1}`;
        if (d.requireTitle && !String(it?.title || '').trim() && Object.values(it || {}).some(x => String(x || '').trim())) problems.push(`${label}: add a title (or remove the update)`);
        walk(d.fields, it, label);
      });
      else if (typeof v === 'string' && d.max && v.length > d.max) problems.push(`${name}: keep it under ${d.max} characters (now ${v.length})`);
      else if (d.type === 'date' && v && (!/^\d{4}-\d{2}-\d{2}$/.test(v) || isNaN(Date.parse(v)))) problems.push(`${name}: pick a date from the calendar`);
      else if (d.type === 'month' && v && !/^\d{4}-\d{2}$/.test(v)) problems.push(`${name}: pick a month`);
      else if (d.key === 'emailjsService' && v && !/^service_\w+$/.test(v.trim())) problems.push(`${name}: should look like service_abc123`);
      else if (d.key === 'emailjsTemplate' && v && !/^template_\w+$/.test(v.trim())) problems.push(`${name}: should look like template_abc123`);
      else if (d.type === 'url' && v && !/^https:\/\//i.test(v.trim())) problems.push(`${name}: links must start with https://`);
      else if (d.type === 'email' && v && !EMAIL.test(v.trim())) problems.push(`${name}: that doesn’t look like an email address`);
      else if (d.type === 'color' && v && !HEX.test(v.trim())) problems.push(`${name}: use a colour code like #e31e24`);
      else if (d.type === 'handle' && v && !/^[A-Za-z0-9._]{1,30}$/.test(v)) problems.push(`${name}: usernames can only contain letters, numbers, dots and underscores`);
    }
  };
  walk(SECTIONS.find(s => s.file === sectionFile).fields, state.data[sectionFile], '');
  return problems;
}

$('saveBtn').addEventListener('click', async () => {
  const s = SECTIONS[state.current];
  const problems = validate(s.file);
  if (problems.length) return showMsg('appMsg', 'Please fix: ' + problems.join(' • '));
  busy('Saving…');
  try {
    if (s.file === 'photography') {
      const ph = state.data.photography, used = new Set([...(ph.photography?.photos || []), ...(ph.photography?.products || [])]);
      for (const k of Object.keys(ph.focus || {})) if (!used.has(k)) delete ph.focus[k];
    }
    const json = JSON.stringify(state.data[s.file], null, 2) + '\n';
    const res = await putFile(`content/${s.file}.json`, bytesToB64(enc.encode(json)), `Update ${s.title}`, state.sha[s.file]);
    state.sha[s.file] = res.content.sha;
    state.saved[s.file] = JSON.stringify(state.data[s.file]);
    changed();
    showMsg('appMsg', 'Saved! The live site updates in about 1–2 minutes.', true);
  } catch (err) {
    showMsg('appMsg', explain(err));
  } finally { busy(); }
});

addEventListener('beforeunload', e => {
  if (state.loaded && SECTIONS.some(s => isDirty(s.file))) { e.preventDefault(); e.returnValue = ''; }
});

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
if (!window.crypto?.subtle) {
  document.body.textContent = 'This page needs a secure (https) connection and a modern browser.';
} else {
  show(hasSavedToken() ? 'unlockView' : 'setupView');
}
})();
