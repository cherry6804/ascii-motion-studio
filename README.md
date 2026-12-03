# ASCII Motion Studio

Turn a photograph into an animated ASCII portrait. Everything runs in the browser: the
photo never leaves your device, and there is no backend.

Stack: React 18, TypeScript, Vite, HTML Canvas 2D, lucide-react icons.

## Setup

```bash
npm install
npm run dev        # http://localhost:5173
```

## Scripts

| Command                 | Purpose                                                                |
| ----------------------- | ---------------------------------------------------------------------- |
| `npm run dev`           | Start the dev server                                                   |
| `npm run build`         | Typecheck, then produce a production build in `dist/`                  |
| `npm run preview`       | Serve the production build                                             |
| `npm run typecheck`     | `tsc` with strict settings                                             |
| `npm run lint`          | ESLint (type-aware)                                                    |
| `npm run test`          | Unit tests (Vitest)                                                    |
| `npm run test:coverage` | Unit tests with V8 coverage                                            |
| `npm run test:e2e`      | Browser tests (Playwright; run `npx playwright install chromium` once) |
| `npm run format`        | Prettier                                                               |

## Usage

1. **Upload** a JPG, PNG or WebP photo (up to 15 MB) by dragging it onto the Source panel
   or pressing Enter on the drop zone. Replace or remove it at any time.
2. **Choose an effect**: ASCII Reveal, Particle Formation, Digital Rain, Glitch, or Static Portrait.
3. **Tune the look** under _Appearance_: font size, spacing, contrast, brightness, density,
   palette, invert, colours, and quality preset.
4. **Tune the motion** under _Motion_: speed, loop, effect-specific settings, and cursor radius
   and strength. Move the cursor over the preview to push characters or particles away.
5. **Play, pause, reset or scrub** with the bottom toolbar.
6. **Export** from the header: PNG for the current frame, or a 5, 10 or 15 second WebM clip.
   WebM depends on browser support (Chrome and Edge record VP8/VP9 WebM; the export dialog
   disables the option where it is unavailable).

## Architecture

```
src/
├── app/            App root: wires state, upload, scene and preview together
├── components/     Layout, upload, preview, controls, playback, export (presentational)
├── engine/
│   ├── image/      Decode/validate, grayscale + tone mapping, sampling into an ASCII grid
│   ├── renderer/   Canvas wrapper (DPR-aware), glyph/portrait/particle drawing, layout maths
│   ├── animations/ Single rAF engine + four effects behind one AnimationEffect interface
│   └── export/     PNG encoding, MediaRecorder WebM capture
├── hooks/          useImageUpload (photo lifecycle), useAsciiScene (memoised scene build)
├── store/          Settings reducer and initial state
├── constants/      Palettes, ranges, quality limits, defaults
├── types/          Settings, editor snapshot, particle, image types
└── utils/          Math (incl. seeded PRNG), file download, FPS counter
```

Key decisions:

- **No DOM per character.** The portrait is one canvas. The ASCII grid is recomputed only when
  the photo or appearance settings change, not on every frame.
- **Animation runs outside React.** `AnimationEngine` owns the requestAnimationFrame loop and
  uses delta time. React receives throttled snapshots (about 4 per second) for the timeline and
  FPS display. Cursor position is written straight to the engine, with no React state updates.
- **Effects are stateful objects behind one interface** (`reset`, `update`, `draw`), so adding an
  effect means one file plus one factory entry.
- **Brightness maps to density.** On the black canvas, bright pixels use the densest glyph
  (`@`, index 0) and dark areas use blank space. The _Invert tones_ option flips this.

## Known limitations

- MP4 export is not implemented. Only WebM is offered.
- Exports capture the canvas at its current size.
- The Playwright suite (`tests/e2e`) is written but was not executed as part of this release.
