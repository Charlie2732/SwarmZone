# Feature Specification: Ten Stages

**Feature Branch**: `004-levels`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "det ska finnas 10 levels och varje boss är svårare än den andra. efter
level ett ska en ny låt finnas, samma tema som första, likande, lägg till synthwave"

The user's "levels" are called **BANA** in the game, because **NIVÅ** already means the
astronaut's own level.

## User Scenarios & Testing

### User Story 1 - Fight through ten stages (Priority: P1)

**Acceptance Scenarios**:

1. **Given** a new round, **Then** it starts at BANA 1 of 10.
2. **Given** a stage has run for 90 seconds, **Then** its boss arrives, and no further boss comes
   while it lives.
3. **Given** a boss dies in stages 1–9, **Then** the next stage begins with a visible and audible
   announcement; weapons, upgrades and health are kept and the next boss comes 90 seconds later.
4. **Given** the boss of stage 10 dies, **Then** the round ends with a victory screen "DU VANN!"
   (after any weapon unlock), from which a new round can be started.
5. **Given** the astronaut dies, **Then** the result screen shows the stage reached and the next
   round starts at stage 1.

### User Story 2 - Each boss is harder than the one before (Priority: P1)

1. **Given** stage N+1, **Then** its boss withstands clearly more, hits harder and moves faster
   than the boss of stage N, and has its own colour.

### User Story 3 - New music after the first stage (Priority: P2)

1. **Given** stage 2 or later with no boss alive, **Then** a synthwave tune built on the theme of
   the first tune plays.
2. **Given** a boss is alive, **Then** the boss tune plays, as before.

### Edge Cases

- The astronaut dies in the same instant the boss does: the round is lost.
- The boss of stage 10 dies with locked weapons left: unlock first, then victory.

## Requirements

- **FR-001**: This replaces the every-90-seconds boss of 001 FR-008.
- **FR-002**: Ordinary monsters keep growing with play time as before.
- **FR-003**: The stage MUST be visible during play.
- **FR-004**: The new tune MUST be original.
- **FR-005**: Nothing new is saved on the device.

## Assumptions

- Boss strength: health × (1 + 0.25 per earlier stage) on top of growth with time, contact damage
  +5 % and speed +4 % per earlier stage. New boss attacks are a possible later change.
- For testing, the development server accepts `?bana=N`: start at stage N with the boss after 15
  seconds, saving nothing.
