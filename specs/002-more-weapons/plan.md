# Implementation Plan: More Weapons

**Branch**: `002-more-weapons` | **Date**: 2026-12-05 | **Spec**: [spec.md](./spec.md)

## Summary

Weapons become a list on the round, each with a step and its own timer. Normal shots are one of
them. New behaviours live beside the existing ones in the pure rules; drawing and sound react to
new events. Two new screens: starting weapon (`arm`) and unlocking (`unlock`).

## Technical Context

Unchanged from [001](../001-first-playable-version/plan.md). No new dependencies.

## Constitution Check

| Principle | Result |
|---|---|
| I. Test-First | Pass: tests for each behaviour first |
| II. Security & Privacy | Pass: saved weapon list validated on read |
| III. Simplicity | Pass: one new rules file for the behaviours, one for definitions |
| IV. Ask Before Major Decisions | Pass: weapons, unlocking and saving it were chosen by the owner |
| VI. Original Content | Pass: drawn and synthesised in code |

## Design

- `src/game/arms.ts`: the six weapon definitions (name, texts, colour).
- `src/game/arsenal.ts`: firing and moving rockets, laser, lightning, blades and mines.
- `src/game/upgrades.ts`: a level-up choice is an upgrade id or `weapon:<id>`.
- Damage: `base × (1 + 0.3 × (step − 1)) × player.damage / 0.75`.
- Time between actions: `base × player.shotDelay / 0.7`.

| weapon | base damage | time (s) | other |
|---|---|---|---|
| shot | 0.75 | 0.7 | as before |
| rocket | 2.2 | 2.0 | speed 150, life 3 s, blast 45 + 7 per step |
| laser | 1.5 | 1.8 | length 300, half width 6 + 2 per step |
| lightning | 1.2 | 1.5 | range 240, 2 jumps + 1 per step, jump 100 |
| saw | 1.2 | 2.4 | 1, 1, 2, 2, 3 blades; out 0.6 s and back |
| mine | 2.5 | 2.2, −0.2 per step | armed after 0.4 s, blast 50 + 6 per step, at most 25 |

## Saved data (replaces the 001 contract)

```json
{ "version": 2, "bestTime": 0, "soundOn": true, "unlocked": ["shot"] }
```

Version 1 records keep best time and sound setting. Unknown names are dropped, duplicates removed
and `shot` is always included.
