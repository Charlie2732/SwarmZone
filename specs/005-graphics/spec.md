# Feature Specification: Nicer Graphics

**Feature Branch**: `005-graphics`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "jag skulle dock önska snyggare grafik". Style chosen by the owner:
detailed pixel art with synthwave neon.

## User Scenarios & Testing

### User Story 1 - A richer look (Priority: P1)

1. **Given** any round, **Then** the astronaut and monsters are shaded, outlined, animated pixel
   figures, and the astronaut shows engine flames while moving.
2. **Given** weapons firing, **Then** shots, crystals, orbs, rockets, blades, mines and beams glow
   in neon colours.
3. **Given** movement, **Then** the background shows nebulas, planets and several layers of stars
   moving at different speeds.
4. **Given** a new stage, **Then** the colours of space change.
5. **Given** the title screen, **Then** it has a synthwave sun, a moving grid and a glowing title.

## Requirements

- **FR-001**: Game rules, sizes used for hits, controls and texts MUST NOT change.
- **FR-002**: The astronaut, monsters and crystals MUST stay clearly visible against the background
  and effects; no rapid full-screen flashing.
- **FR-003**: All art MUST be original.
- **FR-004**: Play MUST stay smooth with the largest swarm.

## Success Criteria

- The owner finds the game clearly better looking, on computer and phone, with no new slowdown.
