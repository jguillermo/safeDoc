# Saferlayer

A client-side document watermarking and redaction tool. All image processing runs in the browser — nothing is uploaded to any server.

## Features

- **Watermark** — overlay a repeating diagonal text watermark with a seeded, randomised layout
- **Redact** — draw black bars over sensitive content (click or drag)
- **Blur** — paint freehand blur over any area
- Undo support for all actions
- Load images via drag-and-drop, file picker, clipboard paste (`Ctrl+V`), or camera (mobile)
- Download the processed image as JPEG

## Getting started

```bash
npm install
npm start        # dev server at http://localhost:4200
npm run build    # production build → dist/
npm test         # unit tests via Vitest
```

## Architecture

Built with **Angular 21** using standalone components and signals.

```
src/app/
├── components/
│   ├── upload/        # initial drop-zone screen
│   └── editor/        # main canvas editor
├── core/
│   ├── editor-tool.ts         # EditorTool interface
│   └── tool-registry.service  # discovers registered tools via DI
├── models/
│   └── action.model.ts        # Action and Point types
├── services/
│   ├── image-state.service    # signal-based state (image + action list)
│   ├── canvas-renderer.service # replay-based canvas rendering + watermark
│   └── file-loader.service    # File → HTMLImageElement
└── tools/
    ├── redact.tool.ts
    └── blur.tool.ts
```

**Rendering** is replay-based: `redrawAll()` redraws the original image and iterates the `actions[]` array, applying each action in order. A cached canvas snapshot accelerates drag previews.

**Watermark algorithm** uses a seeded XOR-shift RNG (`xorshift32`) so the same `{text, seed}` pair always produces identical placement. The seed is randomised at apply-time and stored in the action.

## Adding a new tool

1. Create a class that implements `EditorTool` (`src/app/core/editor-tool.ts`)
2. Register it via the `EDITOR_TOOL` injection token in `app.config.ts`

The editor discovers and renders all registered tools automatically.
