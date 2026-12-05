# Feature Specification: Weapons Come From Crystals

**Created**: 2026-12-05

**Input**: "man ska inte kunna välja vapen i menyn, det får komma under spelet när man samlar
kristaller". Asked whether weapons should still be unlocked by bosses, the owner chose all at once.

## Requirements

- **FR-001**: Every round MUST start at once with normal shots; there is no weapon menu.
- **FR-002**: All six weapons MUST be possible level-up cards from the first round, at most four held.
- **FR-003**: There is no unlocking after bosses; their powers (feature 014) stay.
- **FR-004**: The saved list of unlocked weapons is no longer used; the rest of the save is kept.

Replaces the weapon menu and unlocking of features 003 and 012. The `?allavapen` test address goes.
