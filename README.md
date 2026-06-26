<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# HeartNote Premium

A luxury personalized apology / romantic experience website with a cinematic template and Apple-style creator dashboard.

## Quick Start

Serve the folder over HTTP (required for ES modules):

```bash
npx serve .
```

Then open:

- **Studio (create & customize):** `dashboard.html`
- **Live experience (template):** `index.html`

## HeartNote Studio — Commercial Generator

The dashboard is a full local website generator (no Node, no React):

| Feature | Description |
|---------|-------------|
| **Photo upload** | Up to 20 images → `photo1.jpg`, `photo2.jpg` … in `assets/images/` |
| **Music upload** | One MP3 → `assets/music/song.mp3` |
| **Generate Website** | Builds `output/CUSTOMER_NAME/` bundle and downloads `CUSTOMER_NAME.zip` |
| **Preview Site** | Opens the exact generated site with uploaded assets |
| **Customer History** | Saved in browser — open, duplicate, delete |
| **Export / Import** | Full project JSON with embedded media |

### Workflow

1. Open `dashboard.html`
2. Customize content and upload media
3. Click **Preview Site** to review
4. Click **Generate Website** — ZIP downloads automatically
5. Unzip and deploy `output/CUSTOMER_NAME/` to any static host

## HeartNote Studio Dashboard

The dashboard lets you customize every section of the apology site without editing code:

1. Open `dashboard.html`
2. Fill in names, letter, photos, music, colors, and more
3. Click **Preview** to see the live site (`index.html?preview=1`)
4. Click **Export** to download `config.js` for GitHub Pages deployment

Changes auto-save to your browser. Replace `config.js` with the exported file to publish a permanent site.

## Template Sections

- Cinematic loader & intro
- Hero with parallax
- Spotify-style music player
- Wax-seal envelope with typewriter letter
- Relationship time counter
- Timeline, gallery, video memories
- Flip-card reasons, gift box reveal
- Proposal ending with fireworks

## Configuration

All content lives in `config.js`. The dashboard generates this file for you, or you can edit it directly.

## Deploy to GitHub Pages

1. Customize in the dashboard
2. Export and replace `config.js`
3. Push to GitHub and enable Pages on the repo root or `/docs`
