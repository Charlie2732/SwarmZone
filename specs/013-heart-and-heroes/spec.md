# Feature Specification: A Heart per Stage and a Choice of Figure

**Created**: 2026-12-05

**Input**: "saker att plocka upp som hjärta ja. Men den ska komma en gång per bana. Sen ska man
också kunna välja gubbe, nu är jag vit, det måste finnas en tjej också rosa". Only the heart.

## Requirements

- **FR-001**: Each stage MUST bring exactly one heart, 40 seconds in, near the player.
- **FR-002**: Touching it MUST heal half of the full health. At full health it stays lying.
- **FR-003**: It stays until picked up or the stage ends; off screen, an arrow MUST point to it.
- **FR-004**: The title screen MUST offer two figures, the white astronaut ASTRO and the pink girl
  NOVA. They play alike. The choice MUST be remembered on the device.
- **FR-005**: From the game over and victory screens the player MUST be able to go back and change.
- **FR-006**: A tap elsewhere on the title still starts the game.

The saved record gains one field, `hero`; older records read as before.
