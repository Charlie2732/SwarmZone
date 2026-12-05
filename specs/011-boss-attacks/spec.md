# Feature Specification: Bosses With Their Own Attacks

**Created**: 2026-12-05

**Input**: The owner chose "Bossar med egna attacker", offered with the examples: the ice boss
freezes you, the lava boss leaves fire behind, the mushroom boss calls small monsters.

## Requirements

- **FR-001**: The first boss MUST stay as it is, without attacks.
- **FR-002**: Bosses 2–10 MUST attack: 2 charges; 3 throws ice that slows; 4 throws sand in a
  ring; 5 spits seeds and charges; 6 slams the ground; 7 calls small monsters and spits; 8 leaves
  fire behind, throws a ring and charges; 9 charges, throws ice and a ring; 10 does a bit of
  everything and leaves fire.
- **FR-003**: Every attack MUST be announced by a visible and audible warning long enough to get
  out of the way. A boss far outside the screen MUST NOT attack.
- **FR-004**: Attack damage MUST grow with the stage.
- **FR-005**: What a boss has thrown or lit MUST be gone when the next stage starts.
- **FR-006**: Enemy shots and fire MUST NOT look like crystals or the player's own weapons.
