# Admin panel — what we have today (brief for redesign)

## What it is
A small, private content editor for the portfolio site **inukshi.online** (a freelance content creator in Sri Lanka). It lives at `/admin/` on the same static site (GitHub Pages). There is **no server and no database**: every "Save" writes a JSON file straight into the GitHub repo through the GitHub API, which makes the live site rebuild in about 1–2 minutes.

**Who uses it:** one non-technical person (the site owner). Often on a phone or iPad, also on a Mac. Everything must be obvious, forgiving and hard to break.

## Hard technical constraints (any new design must respect these)
- Static files only: `admin/index.html`, `admin/admin.css`, `admin/admin.js` (vanilla JS, no framework, no build step).
- Strict Content-Security-Policy: scripts and styles only from its own files (no inline scripts/styles, no CDNs, no web fonts from other sites). Images only from itself, `data:` and `blob:`. Network only to `https://api.github.com`.
- Must work offline-first for the UI shell; all data comes from / goes to GitHub.
- Must stay responsive: phone (≈390px), iPad, desktop.
- Accessible: keyboard use, visible focus, labels on every input.

## Screens and flows
1. **First sign-in (new device):** paste a GitHub access key + choose a PIN (6+ chars, typed twice). Includes a collapsible "How do I get a GitHub access key?" help (5 steps).
2. **Unlock:** PIN only. Wrong PIN shows tries left; after 5 wrong tries the saved key is erased. "Forgot PIN / use a different key" link. Auto-locks after 20 minutes idle. (The key is stored encrypted with the PIN, never in plain text.)
3. **Editor shell:**
   - Top bar: title, **section tabs** (a tab shows a dot when it has unsaved changes), "Preview changes ↗" (opens the real site showing unsaved edits live), "View site ↗", "Lock".
   - Section header: section title, "Unsaved changes" text, **History** button, **Save changes** button (disabled until something changed).
   - Message line for errors/success ("Saved! The live site updates in about 1–2 minutes.").
   - Form area for the section's fields.
   - Full-screen "Working…" overlay while loading/saving/uploading.
4. **History panel:** lists earlier saved versions of the current section (from Git commits) with a **Restore** action (asks before replacing unsaved changes).
5. Before saving, **validation** runs and lists problems in one message ("Please fix: …"). Leaving the page with unsaved changes triggers the browser warning.

## Sections (tabs) and their fields
**Profile & Contact**
- About you: first name, last name, small tag above name, short intro, about me, extra line in About, main photo, about photo, about photo stack (many images, reorder), background video, colour over the video (medium/light/strong).
- Social numbers: Instagram followers, Instagram reach, TikTok followers, "numbers last checked" (month picker).
- Contact: email, Instagram username, TikTok username, LinkedIn link, WhatsApp number, reply time, EmailJS service ID / template ID / public key, Google Business Profile link, media kit PDF, WhatsApp first message.
- **Sections on the site — on/off switches** for: About, Services, Work highlights, Case studies, Campaign spotlight, What's new, Photography, Product portraits row, Brands, Client reviews, Contact postcard (all default on).
- Look: colour theme (dropdown of ~10 palettes), browser tab title, Google Analytics ID.

**Services:** scrolling words (list of short words); intro; list of services (title ≤40, description ≤140, optional photo); closing line.
**Work (reels):** list of reels — brand, category, reel link, cover image, optional preview clip (video).
**Case studies:** list — brand, category, cover image, the brief, what I made, results (list of strings), optional link.
**Featured campaign:** show on/off, brand name, rest of heading, description, tags (list), reels (name, link, cover, preview clip), brand-name colour (hex).
**Photos:** show on/off, intro, photo list and product photo list (both support **choosing a focal point** by clicking the thumbnail), product brand name.
**Brands:** list — brand name, logo, category and collab link (shown as Instagram story highlights).
**Instagram (phone mock in About):** username, profile name, posts/followers/following, bio, mentions, location, link in bio, profile picture, "… more" toggle, Threads username, "own profile" toggle, views in last 30 days, story highlights (label + cover), recent posts (images).
**What's new:** show on/off, intro (≤160), updates list — date (calendar), title (required, ≤80), description (≤300), optional photo, optional link. Site sorts newest first.
**Reviews:** show on/off, messages from brands (brand, Instagram handle, what was made, quote, chat screenshot, optional logo), plus the old screenshots-only list as a fallback.

## Field types the UI must support
- Text input, long text (textarea), email, URL (must be https), handle (username without @), colour (hex), month picker, date picker (with Clear), dropdown, checkbox/switch.
- **Image picker:** thumbnail, upload (resizes to max 1600px and also makes a 640px copy for phones), remove; optional **focal-point picker** (click on thumbnail to set which part stays visible when cropped).
- **Video picker** (MP4, size limits), **PDF picker** (max 10 MB).
- **List of strings** (add / remove / reorder).
- **List of images** (grid, add / remove / reorder).
- **List of objects** (cards with ↑ ↓ ✕ buttons, "Add …" button, item labels like "Update 1").
- Group (fieldset with legend), hints under labels, character limits, per-field validation messages.

## Current look
Plain, utility style: warm off-white background (`#f8f3ec`), white cards with thin borders, dark brown ink (`#2e2823`), dark sticky top bar with pill tabs, single narrow editor column (max 820px). System font. No icons, no illustrations, no empty states, no onboarding.

## Known pain points / what we'd like better
- All sections look the same; hard to know where things are (Profile & Contact is one very long page).
- No visual preview inside the admin itself (only "Preview changes" in a new tab).
- Long forms with small hints; lots of scrolling on a phone.
- On/off switches for sections are buried inside Profile & Contact (and a few sections also have their own "Show this section" tick).
- Image/list management is functional but not friendly (no drag-and-drop ordering, no crop preview of how it appears on the site).
- Save is per section (one section at a time); unsaved dots are the only feedback.
- No dashboard / overview, no search, no checklist of what's missing (e.g. "no case studies yet", "no media kit").

## Ideas for the new design (not decided)
- Left sidebar (desktop) / bottom tab bar or menu (phone) with icons per section; a dashboard home with status cards (what's live, what's hidden, what's empty).
- Section on/off as clear switches in the sidebar or on each section header.
- Split view: form on the left, live site preview on the right (desktop).
- Drag-and-drop for lists and images, bigger image upload areas, crop/focal preview showing the real card shape.
- Sticky save bar with change count, undo, and a clear "Saved ✓ — live in ~1–2 min" state.
- Friendly empty states and gentle validation (inline errors under fields).
- Keep it simple: one person, a handful of edits at a time.

## Data model reference (files in `/content`)
`profile.json`, `services.json`, `work.json`, `casestudies.json`, `campaign.json`, `photography.json`, `brands.json`, `instagram.json`, `news.json`, `reviews.json`. Each tab edits exactly one file.
