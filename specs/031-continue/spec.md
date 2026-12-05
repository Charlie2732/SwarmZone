# Feature: Continue a round, and keep progress stage by stage

**Status**: built, waiting for the owner's test. **Date**: 2026-12-05

A tester reported that the game does not save.

- FR-001: The round is saved as it stands, continually and when the page is hidden or closed: figure, position,
  health, monsters, boss, enemy shots, fires, crystals, hearts, bombs, timers, weapons, upgrades, offered cards.
  The player's own shots, rockets, blades and mines in the air are let go.
- FR-002: With a saved round the title offers to continue it or to start a new one; tapping elsewhere does
  nothing. A continued round opens paused, or on the cards that were waiting.
- FR-003: Death or victory removes the saved round. Closing the page must not give anything back (owner: no
  cheating). Starting a new round instead drops the old one, after giving the figure what it had earned.
- FR-004: The figure's experience and the monsters counted towards awards are given at every cleared stage,
  and only the rest when the round ends. The result screen still shows what the whole round gave.
- FR-005: A saved round that cannot be trusted is dropped; older saves load unchanged.
- FR-006: The guide explains it, and now also the upgrades, the monsters, more about weapons, winning and
  every award.
