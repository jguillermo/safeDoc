# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Saferlayer is a client-side-only document watermarking tool. All image processing runs in the browser — no server, no build step, no framework.

## Commands

```bash
npm start   # serves src/ on a local port via npx serve
```

No build, no lint, no tests are configured.

## Architecture

The entire app is a single file: `src/index.html`. All CSS and JavaScript are inline.

**State model** (top of `<script>`):
- `origImg` — the loaded `HTMLImageElement`
- `actions[]` — ordered list of committed operations, each `{type:'watermark', text, seed}` or `{type:'redact', x, y, w, h}`
- `cachedCtx` — off-screen canvas snapshot after last commit, used for fast drag preview
- `tool` — current active tool (`null` or `'redact'`)
- `drag` — transient drag state while the user draws a redact rectangle

**Rendering** is purely replay-based: `redrawAll()` draws the original image then iterates `actions[]`, calling `applyAction()` on each. After committing any action, `cachedCtx` is updated to snapshot the current state.

**Watermark algorithm** (`renderWatermark`): uses a seeded XOR-shift RNG (`xorshift32`) so the same `{text, seed}` pair always produces identical placement. The seed is randomised at apply-time, stored in the action, and replayed on every `redrawAll()`.

**Redact drag preview**: during a mouse/touch drag, the canvas is repainted from `cachedCtx` plus the live rectangle each `mousemove` — avoids replaying the full action stack on every frame.

**UI flow**: two sections (`#uploadSection`, `#editorSection`) toggle visibility. No routing — `showEditor()` / `showUpload()` swap `display` styles and reset state.
