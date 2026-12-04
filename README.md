# NOCELLCOVERAGE blog

Minimal Eleventy blog for `blog.nocellcoverage.xyz`.

## Posting portal (the easy way)

`/admin/` on the live site is a compose page: title, date, description, then text and image blocks in any order, with edit and delete for existing posts. It publishes by committing to this repo as you, so it needs a one-time GitHub token — the page itself walks through creating one. The token stays in that browser's localStorage.

## Writing a post (the file way)

Create a markdown file in `src/posts/`:

```
---
title: Post title
date: 2026-12-05
---

Text goes here.

![Alt text](/img/photo.jpg)

*Italic line under an image renders as a caption.*
```

Put images in `src/img/`. The filename becomes the URL (`src/posts/my-post.md` → `blog.nocellcoverage.xyz/my-post/`). The index page and RSS feed update themselves.

## Sharing

Each post's "share" button opens a dialog showing the post's preview card (the same image/title/description platforms will render) with: copy link, x, linkedin, email, and — where the browser supports it — "more", which opens the system share sheet. The photo in link previews comes from the post's meta tags, which every platform reads. Two optional front matter fields control it:

```
image: /img/photo.jpg
description: One line about the post.
```

- A post needs `image:` set for the photo to show in previews (yours and anyone else's).
- Previews only render once the site is live at its public URL — the platform has to fetch the image.
- Platforms cache previews; if you change a post's image, the card can lag.

## Running locally

```
npm install
npm run serve     # http://localhost:8080, rebuilds on save
npm run build     # writes the site to _site/
```

## Deploying (one-time setup)

1. Push this folder to a GitHub repo.
2. On Cloudflare Pages or Netlify (both free): create a project from that repo.
   - Build command: `npx @11ty/eleventy`
   - Output directory: `_site`
3. In the host's dashboard, add the custom domain `blog.nocellcoverage.xyz`.
4. Wherever the DNS for nocellcoverage.xyz lives (your registrar), add a CNAME record:
   - Name: `blog`
   - Target: the hostname the host gives you (e.g. `yourproject.pages.dev`)

The main site on Readymag is untouched — only the subdomain points at this.

After setup, posting is: add a markdown file, commit, push. The host rebuilds automatically.

## Type

Styles match the native.works reference as placeholder:

- Headings: Times New Roman, 26px, regular
- Body: Georgia 16px/24px, standing in for Items Text (Schick Toikka)
- Colors: `#0c0e11` headings, `#3a4353` body, `#e7eaf3` background

To switch to a real body typeface later: put the `.woff2` files in `src/fonts/`, uncomment the `@font-face` block at the top of `src/css/style.css`, done — "Items Text" is already first in the font stack. If you license a different face, change the family name in both places.

## Config

Site title and URLs are in `src/_data/site.json`.
