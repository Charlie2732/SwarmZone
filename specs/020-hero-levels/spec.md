# Feature Specification: Levels That Stay With Each Figure

**Created**: 2026-12-05

**Input**: "man kan levla" and "ja bygg" to the proposal of levels for Dutch and Ripley that are
kept between rounds, with rewards that come by themselves; no shop and no coins.

## Requirements

- **FR-001**: A round that ends MUST give the figure played one point of experience per monster and
  50 per beaten boss. Levels go from 1 to 10 and never fall: level L takes 20·L·(L−1) points.
- **FR-002**: Level 2 gives +5 health; level 3 a new suit colour (Dutch gold, Ripley turquoise);
  level 5 one free upgrade card at the start of each round; level 7 +5 % speed; level 10 a strength
  of its own.
- **FR-003**: Dutch's strength: when hit and ready, 4 seconds of being untouchable, again after 35.
- **FR-004**: Ripley's strength: when hit and ready, 4 seconds of rushing, 70 % faster, shocking
  monsters close by; again after 35.
- **FR-005**: The title cards MUST show each figure's level and the way to the next; the result
  screens the experience gained and any new reward.
- **FR-006**: On the development server `?niva=N` MUST play both at level N, saving nothing.

The saved record gains one field, `xp`; older records read as before.

## Tasks

- [X] T001 Tests
- [X] T002 Rules, saving, drawing, sound
- [X] T003 Browser check
- [X] T004 Owner tests
