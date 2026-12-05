# Implementation Plan: Music

No new dependencies. `src/audio/songs.ts` holds the tunes as note patterns plus the pure rules for
which tune plays and which steps are due; `src/audio/music.ts` plays them with two pulse voices, a
triangle bass and noise drums. Saved record version 2 gets the optional field `musicOn`
(default true). Constitution check: pass (test-first, original content, no dependency).

## Tasks

- [X] T001 Tests in `tests/audio/songs.test.ts`, `tests/storage/save.test.ts`, `tests/input/movement.test.ts`, `tests/render/layout.test.ts`
- [X] T002 `src/audio/songs.ts`, `src/audio/music.ts`
- [X] T003 Button, key, saving and wiring; `CREDITS.md`
- [ ] T004 Owner listens on computer and phone
