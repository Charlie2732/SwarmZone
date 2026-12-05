# Implementation Plan: First Playable Version

**Branch**: `001-first-playable-version` | **Date**: 2026-12-05 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-first-playable-version/spec.md`

## Summary

Rebuild the prototype test-first in TypeScript as a static web game, adding sound and clearer hit
feel. The game rules are pure code that takes input, time and randomness, advances the round and
returns a list of events. Drawing, sound, input devices and saving sit around the rules and react to
that state and those events. See [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript 7.0.2, strict mode; Node.js 22 for development only

**Primary Dependencies**: none at run time. Development only, pinned exactly: `typescript` 7.0.2,
`vite` 8.4.1 (dev server and build), `vitest` 5.1.2 (tests). Approved by the owner 2026-12-05.

**Storage**: one versioned record in the browser's local storage, see
[contracts/saved-data.md](./contracts/saved-data.md)

**Testing**: Vitest, without a browser; manual play per [quickstart.md](./quickstart.md)

**Target Platform**: current desktop and phone browsers; verified on Windows and Android

**Project Type**: single-page static web game

**Performance Goals**: 60 fps with 170 monsters on the owner's phone; one rules step under 4 ms
on the development computer

**Constraints**: whole build under 200 KB compressed; title screen within 3 s on mobile data; no
network requests after loading

**Scale/Scope**: one player, one screen with five states, 4 monster types, 9 upgrades, 11 sounds

## Constitution Check

| Principle | Before research | After design |
|---|---|---|
| I. Test-First | Pass: rules separated from browser | Pass: time and randomness are arguments; input mapping, layout, sound limiting and save parsing are pure and tested |
| II. Security & Privacy | Pass: no personal data, no server | Pass: saved data validated on read; exact versions, lock file, `npm audit` before use |
| III. Simplicity | Pass | Pass: no game engine, no UI framework, no run-time dependency, no audio files |
| IV. Ask Before Major Decisions | Three development dependencies, layout and save format need approval | Pass: approved by the owner 2026-12-05 |
| V. Browser-Native | Pass: static files | Pass |
| VI. Original Content | Pass | Pass: sprites drawn in code, sounds synthesised in code, both listed in `CREDITS.md` |

## Project Structure

### Documentation (this feature)

```text
specs/001-first-playable-version/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── controls-and-screens.md
│   ├── game-events.md
│   └── saved-data.md
└── tasks.md             # created by /speckit-tasks
```

### Source Code (repository root)

```text
index.html
package.json
tsconfig.json
vite.config.ts
src/
├── main.ts              # wires the parts together, runs the frame loop
├── game/                # pure rules: no DOM, no clock, no Math.random
│   ├── state.ts         # types and a new round
│   ├── step.ts          # advances a round by a given time
│   ├── player.ts
│   ├── monsters.ts      # spawning, chasing, separation, damage
│   ├── weapons.ts       # shots, orbs, shock wave
│   ├── crystals.ts      # pickup and levels
│   ├── upgrades.ts
│   ├── screens.ts       # title, play, pick, pause, over
│   ├── events.ts
│   ├── random.ts        # seeded generator
│   └── tuning.ts        # all numbers in one place
├── input/               # keyboard and touch to movement and commands
├── render/              # canvas drawing, sprites, effects, layout
├── audio/               # synthesised sounds and sound limiting
└── storage/             # best time and sound setting
tests/                   # mirrors src/
prototype/               # untouched reference
```

**Structure Decision**: one project at the repository root. `src/game/` imports nothing from the
other folders; that boundary is what makes the rules testable.

## Complexity Tracking

No violations.
