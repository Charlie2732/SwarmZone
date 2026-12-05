# Feature Specification: Weapons Taken From Bosses

**Created**: 2026-12-05

**Input**: "om alla 10 bossar skjuter något, då vill jag ha deras vapen om jag besegrar dom, eld ska
bränna, is ska frysa samtidigt ska jag ha kvar mina vanliga vapen". After the concern that it gets
too busy, the owner agreed to the proposal: collect all, one active at a time, built in two steps.
This is step 1: ice, fire and ground slam.

## Requirements

- **FR-001**: Beating the boss of stage 3 MUST give an ice weapon, stage 6 a ground slam and stage 8
  a fire weapon. They are collected for the rest of the round.
- **FR-002**: Exactly one collected weapon is active; the ordinary weapons keep firing besides it.
  All fire by themselves.
- **FR-003**: The stage-cleared screen MUST let the player choose the active one; a new one is
  chosen beforehand. During play a button at the bottom right, or the key E, MUST switch.
- **FR-004**: Ice shards freeze ordinary monsters, which then neither move nor hurt. Bosses are
  hurt but never frozen.
- **FR-005**: Fireballs set monsters alight; they go on burning for a while. Ice puts out fire and
  fire thaws ice.
- **FR-006**: The slam happens when a monster is near, hurts all around and throws ordinary monsters back.
- **FR-007**: The boss of stage 8 MUST take double damage from ice, that of stage 9 from fire, and a
  hit that does MUST show it.
- **FR-008**: The damage upgrade raises the damage of all three.
- **FR-009**: On the development server `?kraft=alla`, `is`, `slag` or `eld` MUST start with the
  weapons, a tough astronaut, monsters around and a boss after 15 seconds, saving nothing.

## Later (step 2)

Weapons from the other bosses, and a weakness for every boss.
