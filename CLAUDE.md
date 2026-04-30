# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Purpose

This is a **deployment repository** — it contains the compiled static export of the Saferlayer Next.js application, not the original source code. The `src/` directory holds the full built output ready for static hosting.

**Saferlayer** is a browser-based document watermarking tool by Bytelantic, Inc. that processes files entirely client-side (no file uploads to a server). It applies AI-resistant watermarks (random waveforms, isolines, deformations) to images.

## Directory Structure

```
src/                    # Full Next.js static export (deployment root)
  _next/static/         # Hashed JS chunks, CSS, fonts, media
  _next/chunks/         # Additional JS chunks
  cdn-cgi/scripts/      # Cloudflare Pages integration scripts
  legal/                # Static HTML legal pages (ToS, Privacy, Cookies, etc.)
  opencv/opencv.js      # OpenCV.js for client-side image processing
  fonts/silka/          # Silka font family (woff, woff2)
  index.html            # Main app entry (home/watermarking page)
  enterprise.html       # Enterprise landing page
  manifest.webmanifest  # PWA manifest
```

## Local Preview

To serve the static site locally for testing:

```bash
cd src
npx serve .          # or: python3 -m http.server 8080
```

The app requires a real HTTP server (not `file://`) because it loads OpenCV.js and JS chunks dynamically.

## Deployment

The `src/` directory is the deployment root for Cloudflare Pages (evidenced by `cdn-cgi/scripts/`). Deploying means publishing the contents of `src/` as the site root.

## Updating Built Files

When the upstream Next.js source is rebuilt, replace the contents of `src/` with the new export output. The build hash in `_next/static/<hash>/` will change with each build — update any references accordingly.

## Key Runtime Dependencies

- **OpenCV.js** (`src/opencv/opencv.js`) — loaded at runtime for image processing; large file (~8 MB), do not minify or replace without rebuilding the app.
- **Cloudflare** — `cdn-cgi/scripts/` is injected by Cloudflare Pages and should not be manually edited.