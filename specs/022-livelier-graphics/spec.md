# Feature Specification: Livelier Graphics

**Created**: 2026-12-05

**Input**: "Kan du snygga till grafiken? jag vill att det ser mer äkta ut." The owner chose, with
"kör", shadows and movement plus light from shots and explosions, shown as before and after.

## Requirements

- **FR-001**: On planet surfaces, figures, monsters and crystals MUST cast shadows.
- **FR-002**: Monsters MUST move as living things (squash, lean toward the player); the figure MUST
  lean and bounce while running and leave dust behind. Frozen monsters stay still.
- **FR-003**: A killed monster MUST burst into pieces of its own colour and, on a planet, leave a
  mark that fades. A beaten boss bursts bigger.
- **FR-004**: Shots, rockets, boss weapons, fire, beams and explosions MUST light up what is around
  them; the screen edges are slightly darker.
- **FR-005**: The number of pieces, marks and puffs MUST be limited, so that a phone keeps up.
- **FR-006**: Rules of play MUST NOT change.

## Tasks

- [X] T001 Tests for pieces, marks and dust
- [X] T002 Drawing
- [X] T003 Before and after in a browser
- [X] T004 Owner tests, phone included
