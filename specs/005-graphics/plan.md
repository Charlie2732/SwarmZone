# Implementation Plan: Nicer Graphics

No new dependencies and no image files. Figures are built in code: `src/render/pixelart.ts` (shapes,
shading, outline) and `art.ts` (the figures and frames) are pure and tested; `themes.ts` holds the
colours of each stage. `sprites.ts` turns grids into canvases once; `glow.ts` pre-renders soft light
so no costly shadow blur is used; `background.ts` draws space. Constitution check: pass; art
direction chosen by the owner.

## Tasks

- [X] T001 Tests in `tests/render/art.test.ts`
- [X] T002 `pixelart.ts`, `art.ts`, `themes.ts`
- [X] T003 `sprites.ts`, `glow.ts`, `background.ts`, `draw.ts`
- [X] T004 Browser check on screenshots and timing
- [X] T005 Owner judges on computer and phone
