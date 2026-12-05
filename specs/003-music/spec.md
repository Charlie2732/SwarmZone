# Feature Specification: Music

**Feature Branch**: `002-more-weapons`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "music on off, musiken ska vara som megaman 2 nintendo 8 bitars samt
batman nintendo 8 bitars"

## User Scenarios & Testing

### User Story 1 - Play with 8-bit music (Priority: P1)

The game has music in the style of 8-bit console action games, which can be turned off on its own.

**Acceptance Scenarios**:

1. **Given** music is on, **When** the player has tapped or pressed a key, **Then** a fast, bright
   tune plays on the title screen and during the round.
2. **Given** a boss is alive, **When** the round runs, **Then** a darker, harder tune plays instead.
3. **Given** the game is paused, hidden or over, **Then** the music is silent.
4. **Given** the title, play or pause screen, **When** the player uses the music button (or N),
   **Then** music turns off or on without changing the sound effects, and the choice is remembered.

## Requirements

- **FR-001**: Two original looping tunes. No melody from an existing game may be copied or closely
  imitated (constitution VI); only the 8-bit style is shared.
- **FR-002**: Music MUST be quieter than the sound effects.
- **FR-003**: The music button controls music only; the sound button controls effects only. This
  replaces "all sound" in 001 FR-019.
- **FR-004**: The music setting is saved on the device beside the sound setting; older records mean
  music on.

## Success Criteria

- The owner finds the music fitting and not tiring over a whole round.

## Assumptions

- Music is synthesised in code; no audio files.
