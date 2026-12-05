# Tasks: First Playable Version

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: required (constitution I). Write each test, see it fail, then write the code.

**Commits**: none until the owner has tested and asked.

## Phase 1: Setup

- [X] T001 Create `package.json` (exact versions from plan.md), `tsconfig.json`, `vite.config.ts`, `index.html`; install and run `npm audit`

## Phase 2: Foundational

- [X] T002 [P] Test in `tests/game/random.test.ts`, then seeded generator in `src/game/random.ts`
- [X] T003 Types, tuning numbers and new round in `src/game/tuning.ts`, `src/game/events.ts`, `src/game/state.ts`, tested in `tests/game/state.test.ts` (data-model.md `Round.crystalsNeeded`, `Player.health`)

## Phase 3: User Story 1 - Survive a round (P1)

**Independent test**: play, die and restart with keyboard and with thumb.

- [X] T004 [P] [US1] Tests: movement in `tests/game/player.test.ts`
- [X] T005 [P] [US1] Tests: spawning, entry times, cap, chasing, separation, contact damage in `tests/game/monsters.test.ts` (data-model.md `Monster.kind`, `Monster.health`)
- [X] T006 [P] [US1] Tests: aiming, firing, hits, kills in `tests/game/weapons.test.ts` (data-model.md `Shot.timeLeft`)
- [X] T007 [P] [US1] Tests: screen changes, input delay, death, best time in `tests/game/screens.test.ts`
- [X] T008 [P] [US1] Tests: keyboard and thumb mapping in `tests/input/movement.test.ts`
- [X] T009 [US1] Implement `src/game/player.ts`, `monsters.ts`, `weapons.ts`, `step.ts`, `screens.ts`
- [X] T010 [US1] Implement `src/input/movement.ts`, `src/input/controls.ts`
- [X] T011 [US1] Test layout in `tests/render/layout.test.ts`; implement `src/render/layout.ts`, `sprites.ts`, `draw.ts`
- [X] T012 [US1] Wire frame loop (fixed step), resize and hidden-page pause in `src/main.ts`

## Phase 4: User Story 2 - Crystals and upgrades (P2)

**Independent test**: gain a level, choose, see the effect.

- [X] T013 [P] [US2] Tests: pickup, levels, several levels at once, crystal cap in `tests/game/crystals.test.ts` (data-model.md `Crystal.value`, `Round.crystalsNeeded`)
- [X] T014 [P] [US2] Tests: offers, highest steps, effects, none left in `tests/game/upgrades.test.ts` (data-model.md `Upgrade.maxStep`)
- [X] T015 [P] [US2] Tests: pierce, orbs, shock wave in `tests/game/weapons.test.ts`
- [X] T016 [US2] Implement `src/game/crystals.ts`, `upgrades.ts`, extend `weapons.ts`, `screens.ts`
- [X] T017 [US2] Upgrade cards, crystals, orbs and ring in `src/render/draw.ts`; card input in `src/input/controls.ts`

## Phase 5: User Story 3 - Hear and feel every hit (P3)

**Independent test**: every event heard and seen; mute survives reload.

- [X] T018 [P] [US3] Tests: push back and events in `tests/game/events.test.ts`
- [X] T019 [P] [US3] Tests: sound limiting in `tests/audio/limiter.test.ts`
- [X] T020 [P] [US3] Tests: shake, glow, particle cap in `tests/render/effects.test.ts`
- [X] T021 [P] [US3] Tests: saved record, bad and throwing storage in `tests/storage/save.test.ts` (data-model.md "Saved settings", contracts/saved-data.md)
- [X] T022 [US3] Implement `src/audio/limiter.ts`, `src/audio/sounds.ts`
- [X] T023 [US3] Implement `src/render/effects.ts`, `src/storage/save.ts`
- [X] T024 [US3] Sound button, M key and audio unlocking in `src/input/controls.ts`, `src/main.ts`

## Phase 6: User Story 4 - Bosses (P4)

**Independent test**: boss at 01:30 with warning, health bar, reward; next at 03:00.

- [X] T025 [US4] Tests: timing, reward, healing, no push, overlap in `tests/game/boss.test.ts`
- [X] T026 [US4] Implement in `src/game/monsters.ts`; warning and health bar in `src/render/draw.ts`

## Phase 7: Polish

- [X] T027 [P] Whole-round repeatability and performance check in `tests/game/round.test.ts`
- [X] T028 [P] Update `CREDITS.md`, add `README.md`
- [X] T029 Run `npm test`, `npm run build`, `npm audit`; check size; try in a browser
- [ ] T030 Owner plays quickstart.md on computer and phone

## Dependencies

Phase 1 → 2 → US1 → US2 → US3 → US4 (US4 needs only US1 and the crystals from US2) → Polish.
Test tasks marked [P] within a story can be written side by side.

## Strategy

User Story 1 is the smallest playable game. All four stories are built before the owner tests.
