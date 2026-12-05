# Feature Specification: More Weapons

**Feature Branch**: `002-more-weapons`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Fler vapen i Swarm Zone. Spelaren väljer startvapen före rundan och kan få fler vapen som val vid ny nivå; vapnen skjuter samtidigt. Nya vapen: raket (långsam, söker ett monster och exploderar så flera skadas), laser (stråle rakt igenom alla i en linje), blixt (slår ett monster och hoppar vidare till de närmaste), bumerang-såg (flyger ut och vänder tillbaka) och minor (bomber som lämnas efter spelaren). Vanliga skott finns kvar."

Builds on [001-first-playable-version](../001-first-playable-version/spec.md); everything there
still applies unless changed here.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Unlock weapons by defeating bosses (Priority: P1)

A new player has only normal shots. Each defeated boss lets the player unlock one more weapon,
which can then also be chosen as starting weapon in later rounds.

**Why this priority**: It is how every new weapon reaches the player.

**Independent Test**: Defeat a boss, unlock a weapon, see it act, die, and start the next round
with it.

**Acceptance Scenarios**:

1. **Given** nothing unlocked, **When** the player starts, **Then** the round starts at once with
   SKOTT and no other weapon is offered.
2. **Given** locked weapons remain, **When** a boss is defeated, **Then** the game freezes and the
   player chooses one of the locked weapons.
3. **Given** a weapon was just unlocked and fewer than four are owned, **When** the round
   continues, **Then** the astronaut has it at step 1.
4. **Given** more than one unlocked weapon, **When** a new round is started, **Then** all six are
   shown, locked ones marked "LÅST", and the player chooses an unlocked one by tap or keys 1–6;
   Enter or space takes the last used one.
5. **Given** a weapon was unlocked, **When** the game is closed and opened again, **Then** it is
   still unlocked.
6. **Given** all weapons are unlocked, **When** a boss is defeated, **Then** no choice is shown.

---

### User Story 2 - Collect more weapons during a round (Priority: P2)

At a new level the choices can include a weapon the player does not have. Owned weapons all fire
at the same time and can be made stronger.

**Why this priority**: Combining weapons is what makes the choices during a round interesting.

**Independent Test**: Gain levels, take a second weapon and see both act; take it again and see it
grow stronger.

**Acceptance Scenarios**:

1. **Given** fewer than four weapons, **When** a level is gained, **Then** unlocked weapons not yet
   owned can be among the three choices, marked "NYTT VAPEN".
2. **Given** two or more weapons, **When** the round continues, **Then** each fires on its own
   timing.
3. **Given** an owned weapon below its highest step, **When** it is offered and chosen, **Then** it
   becomes one step stronger.
4. **Given** four weapons, **When** a level is gained, **Then** no new weapon is offered.
5. **Given** no normal shots among the weapons, **When** a level is gained, **Then** FLER SKOTT and
   GENOMSKOTT are not offered.

---

### User Story 3 - Tell the weapons apart (Priority: P3)

Each weapon looks and sounds different.

**Why this priority**: Weapons that look and sound alike do not feel like a real choice.

**Independent Test**: Play with each weapon with sound on.

**Acceptance Scenarios**:

1. **Given** any weapon, **When** it fires and hits, **Then** it has its own look and sound.
2. **Given** four weapons firing into a large swarm, **When** the player watches, **Then** the
   astronaut and nearby monsters remain visible.

### Edge Cases

- No monster in range: raket, laser, blixt and normal shots wait; mines are still laid and the saw
  is not thrown.
- A rocket's target dies on the way: the rocket takes another target, or explodes when its time
  is up.
- Blixt with only one monster nearby: it hits that one once; it never hits the same monster twice
  in one strike.
- Many mines lying around: the number is limited and the oldest disappear.
- A boss: every weapon can damage it; no weapon can hit it repeatedly within the same instant.
- Fewer than three things left to offer: only those are offered, as before.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Only SKOTT MUST be unlocked at first. Each defeated boss MUST let the player unlock
  one locked weapon. With more than one weapon unlocked, the player MUST choose the starting weapon
  before each round.
- **FR-002**: The game MUST include these weapons:

  | Name in game | Behaviour | Each step adds |
  |---|---|---|
  | SKOTT | The existing shots at the nearest monster | Damage |
  | RAKET | Slow missile that seeks a monster and explodes, damaging all close by | Bigger explosion, more damage |
  | LASER | Brief beam toward the nearest monster, damaging everything along the line | Wider beam, more damage |
  | BLIXT | Strikes a monster and jumps on to others close to it | One more jump, more damage |
  | SÅGKLINGA | Spinning blade that flies out and returns, cutting what it passes both ways | More blades, more damage |
  | MINOR | Bombs left behind that explode when a monster comes near | Bigger explosion, more often |

- **FR-003**: A player MUST be able to own at most four weapons, each with at most five steps.
- **FR-004**: Level-up choices MUST be able to include unlocked weapons and steps for owned ones, mixed
  with the existing upgrades, never offering anything that cannot be taken.
- **FR-005**: SNABBARE SKOTT MUST make all weapons act more often and STARKARE SKOTT MUST raise the
  damage of all weapons. FLER SKOTT and GENOMSKOTT apply to SKOTT only. SKÖLDRING and STÖTVÅG stay
  as upgrades and do not count as weapons.
- **FR-006**: Each weapon MUST have its own visible form and sound, following the sound limiting
  and visibility rules of the first version. LASER and BLIXT MUST NOT flash the whole screen.
- **FR-007**: The weapon choice MUST work with touch and keyboard in portrait and landscape.
- **FR-008**: All new texts MUST be in Swedish.
- **FR-009**: In addition to best time and sound setting, the list of unlocked weapons MUST be saved
  on the device; existing saved values MUST survive the change. Nothing else new is saved.

### Key Entities

- **Weapon**: name, description, behaviour, current step, time until it acts again.
- **Projectile or hazard**: rocket, beam, lightning strike, blade or mine; position, lifetime,
  damage and what it has already hit.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With any starting weapon and no upgrades, a player who keeps moving can defeat
  monsters and gain the first level within 60 seconds.
- **SC-002**: A new round, including the weapon choice, can be started within 5 seconds of the
  result screen accepting input.
- **SC-003**: With four weapons and the largest swarm, play stays smooth on the owner's computer
  and phone.
- **SC-004**: The owner can tell each weapon apart by look and by sound.
- **SC-005**: After trying all six, the owner finds none of them pointless as a starting weapon.

## Assumptions

- A weapon unlocked in a round joins that round at once. A boss defeated in the same instant the
  astronaut dies gives no unlock.
- Four weapons at most and five steps each are chosen to keep the screen readable and make the
  choice matter.
- Exact damage, timing and sizes are set in the plan and adjusted after play tests.
- The balance changes made after testing the first version (monsters hurt more, weapons do less)
  remain.
- No new monsters, coins or leaderboard in this feature.
