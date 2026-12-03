# Inukshi Senarathne — Portfolio

A one-page portfolio that runs on **GitHub Pages**. All text, numbers, brands and images come from `the files in content/`, so updating the site never needs code.

```
index.html      the website (reads the files in content/)
the files in content/    everything you can edit
.pages.yml      settings for the Pages CMS editor
images/logos/   brand logos
images/photos/  your photos (uploads land in images/)
```

## 1. Put it on GitHub Pages

1. Create a new **public** repository on GitHub (e.g. `inukshi-portfolio`).
2. Upload everything in this folder, including the hidden files `.nojekyll` and `.pages.yml`. (On github.com: **Add file → Upload files**, drag the folder contents in, **Commit**.)
3. Go to **Settings → Pages**. Under *Build and deployment* choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. After about a minute the site is live at `https://<your-username>.github.io/inukshi-portfolio/`.

## 2. Edit content with Pages CMS (no code)

1. Go to **https://pagescms.org** and sign in with GitHub.
2. Pick the repository. You'll see **Portfolio content** with forms for every section.
3. Change text, upload photos/logos, then **Save**. Each save is a commit, and GitHub Pages updates the live site in about a minute.

You can also edit `the files in content/` directly on github.com (open it → pencil icon → **Commit changes**).

## 3. Things to fill in

- `contact.email`, `contact.instagram`, `contact.tiktok` — the contact buttons only appear once these are set.
- `profile.heroPhoto` and `profile.aboutPhoto`.
- `work[].link` — paste the Instagram/TikTok URL of each reel; `thumbnail` is its cover image. Tiles become clickable once a link is added.
- `campaign.reels` — same, for the Fashion Bug reels/story.
- `photography.photos` / `products` — replace the empty slots with images. Remove slots you don't need.
- `reviews.items` — one per message from a brand (`brand`, `handle`, `tag`, `quote`, `screenshot`, optional `logo`) — and set `reviews.show` to `true` to turn on **Client love**. The old `reviews.screenshots` list still works (screenshots only, no quotes).

Empty image slots show a neutral placeholder tile.

## Tips

- **Videos:** don't upload video files to the repo. Link to the reel on Instagram/TikTok and use a screenshot as the thumbnail.
- **Image sizes:** keep photos under ~500 KB each (export at 1200–1600 px wide).
- **Colours:** set `site.palette` to `latte`, `stone`, `olive`, `blush`, `sage`, `ocean`, `terracotta`, `lavender`, `pop`, `tropical`, `candy` or `sunset`.
- **Custom domain:** Settings → Pages → *Custom domain*, then add the DNS records GitHub shows. HTTPS is free.
- **Preview locally:** run `python3 -m http.server` in this folder and open http://localhost:8000 (opening `index.html` directly won't load `the files in content/`).
