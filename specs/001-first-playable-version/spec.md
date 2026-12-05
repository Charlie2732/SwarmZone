# Feature Specification: First Playable Version

**Feature Branch**: `001-first-playable-version`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Swarm Zone är ett överlevnadsspel i rymden för dator och mobil. Man styr en astronaut som skjuter automatiskt, överlever växande svärmar av monster, samlar kristaller och väljer en av tre uppgraderingar vid varje ny nivå. Bossar kommer med jämna mellanrum. Första versionen ska kännas som prototypen i prototype/ men med ljud och tydligare träffkänsla."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Survive a round (Priority: P1)

The player opens the game on a computer or phone, starts a round and steers an astronaut through
space. The astronaut fires by itself at the nearest monster. Monsters keep arriving from outside
the screen and chase the astronaut. The round ends when the astronaut's health runs out; the
player sees how long they survived and can start again at once.

**Why this priority**: This is the game. Without moving, shooting, surviving and restarting there
is nothing to play or judge.

**Independent Test**: Play one round on a computer with the keyboard and one on a phone with the
thumb, die, and start a new round from the result screen.

**Acceptance Scenarios**:

1. **Given** the title screen, **When** the player taps, clicks or presses Enter or space,
   **Then** a new round starts with full health at level 1 and time 00:00.
2. **Given** a running round on a computer, **When** the player holds arrow keys or WASD,
   **Then** the astronaut moves in that direction, and diagonal movement is no faster than
   straight movement.
3. **Given** a running round on a phone, **When** the player puts a thumb anywhere on the play
   area and drags, **Then** a control appears under the thumb and the astronaut moves in the drag
   direction, slower for a short drag and at full speed for a long one.
4. **Given** a monster within firing range, **When** the weapon is ready, **Then** the astronaut
   fires at the nearest monster without any input.
5. **Given** a monster touching the astronaut, **When** time passes, **Then** health drains until
   they separate.
6. **Given** health reaches zero, **When** the round ends, **Then** the result screen shows
   survival time, monsters defeated, level reached and best time on this device.
7. **Given** the result screen, **When** the player taps or presses Enter or space after a short
   delay, **Then** a new round starts.

---

### User Story 2 - Collect crystals and choose upgrades (Priority: P2)

Defeated monsters leave crystals. The astronaut collects them by coming close. Enough crystals
give a new level: the game stops and offers three upgrades, and the player picks one.

**Why this priority**: Growing stronger by own choices is what makes one round differ from the
next and makes the player want another try.

**Independent Test**: Collect crystals until a level is gained, pick an upgrade and observe its
effect when the round continues.

**Acceptance Scenarios**:

1. **Given** a defeated monster, **When** it disappears, **Then** it leaves crystals worth more
   for tougher monsters.
2. **Given** a crystal within pickup reach, **When** the astronaut is close enough, **Then** the
   crystal is drawn in and counted toward the next level.
3. **Given** enough crystals for the next level, **When** the level is gained, **Then** the game
   freezes and shows three different upgrades with name, short description and current step.
4. **Given** the upgrade choice, **When** the player taps a card or presses 1, 2 or 3,
   **Then** that upgrade takes effect and the round continues.
5. **Given** the upgrade choice has just appeared, **When** the player taps or presses a key
   within the first half second, **Then** nothing is chosen.
6. **Given** an upgrade has reached its highest step, **When** later choices are offered,
   **Then** it is not among them.

---

### User Story 3 - Hear and feel every hit (Priority: P3)

Shots, hits, kills, pickups, damage taken, level-ups and bosses are heard and seen clearly, so
the player knows what is happening without reading numbers. Sound can be turned off.

**Why this priority**: It is the one thing the first version adds over the prototype. It builds on
stories 1 and 2, which must work first.

**Independent Test**: Play a round with sound on and check each listed event for its sound and
visual reaction; turn sound off, reload, and confirm it stays off.

**Acceptance Scenarios**:

1. **Given** sound is on, **When** a shot hits a monster, **Then** a hit sound plays and the
   monster visibly reacts (flash and a small push back).
2. **Given** a monster is defeated, **When** it disappears, **Then** it bursts into particles with
   a kill sound distinct from the hit sound.
3. **Given** the astronaut takes damage, **When** health drains, **Then** a warning sound and a
   screen effect make it unmistakable, also for a player looking at the monsters rather than the
   health bar.
4. **Given** a boss is defeated, **When** it dies, **Then** the reaction is clearly bigger than for
   an ordinary monster (larger burst, screen shake, own sound).
5. **Given** dozens of hits happen in the same moment, **When** sounds play, **Then** the result
   stays pleasant and other events (damage, level-up, boss) remain audible.
6. **Given** any screen during play or pause, **When** the player uses the sound button (or the M
   key), **Then** all sound turns off or on, and the choice is remembered on that device.

---

### User Story 4 - Face bosses at regular intervals (Priority: P4)

At fixed intervals a large boss monster joins the swarm. It takes many hits, hurts more, shows its
remaining health and pays out richly when defeated.

**Why this priority**: Bosses give a round milestones, but the game is playable without them.

**Independent Test**: Survive until 01:30, fight the boss and check its health bar, its reward and
that the next one arrives at 03:00.

**Acceptance Scenarios**:

1. **Given** a running round, **When** play time reaches 01:30 and every 90 seconds after,
   **Then** a boss arrives, announced by sound and a visible warning.
2. **Given** a boss on screen, **When** it is hit, **Then** its health bar shrinks.
3. **Given** a boss is defeated, **When** it dies, **Then** it drops many valuable crystals and
   the astronaut regains part of its health.
4. **Given** an earlier boss is still alive, **When** the next boss time arrives, **Then** the new
   boss arrives as well.

### Edge Cases

- Crystals for several levels collected at once: each level gives its own choice, one at a time.
- Fewer than three upgrades still available: only those are offered. None available: no choice is
  shown and health is restored instead.
- The astronaut dies in the same moment a level is gained: the round ends.
- The game is hidden (other tab, other app, locked phone) during play: it pauses, goes silent and
  waits for the player to continue.
- The window is resized or the phone rotated: the picture and the upgrade cards adapt without
  restarting the round.
- A key or thumb is still held when a menu opens or closes: the astronaut does not keep moving on
  its own.
- A second finger touches the screen while steering: steering stays with the first finger.
- The device does not allow sound before the player has interacted: the game starts silently and
  sound begins with the first tap or key press.
- Saved best time or sound setting is missing, unreadable or cannot be stored: the game uses
  defaults and plays normally.
- A very long round: the number of monsters, crystals and particles is limited so the game stays
  smooth.
- A monster left far behind: it reappears closer to the astronaut instead of being lost.

## Requirements *(mandatory)*

### Functional Requirements

**Round and controls**

- **FR-001**: The game MUST show a title screen with the name, a short explanation of the controls
  and a way to start.
- **FR-002**: Players MUST be able to steer with arrow keys or WASD on a computer and by dragging
  a thumb anywhere on the play area on a phone.
- **FR-003**: Movement MUST be the only action needed during play; all weapons act automatically.
- **FR-004**: The play area MUST be open space without edges, with a background that shows that
  the astronaut is moving.
- **FR-005**: Players MUST be able to pause and resume (P or Escape on a computer, a pause button
  on a phone); the game MUST pause by itself when hidden.
- **FR-006**: During play the screen MUST show level, play time, monsters defeated, progress to
  the next level and health.
- **FR-007**: The result screen MUST show survival time, monsters defeated, level and best time,
  and MUST allow an immediate new round. Input during the first half second MUST be ignored.

**Monsters and combat**

- **FR-008**: The game MUST include four monster types: a basic one from the start, a fast and
  fragile one from 00:30, a slow and tough one from 01:15, and a boss every 90 seconds.
- **FR-009**: Pressure MUST grow with play time: monsters arrive more often, withstand more and,
  during the first six minutes, move faster. At most 170 ordinary monsters exist at once.
- **FR-010**: The astronaut's weapon MUST fire automatically at the nearest monster within range.
- **FR-011**: Monsters MUST chase the astronaut, keep some distance to each other, and damage the
  astronaut while touching it.
- **FR-012**: A boss MUST show its remaining health, and on defeat MUST drop a large crystal reward
  and restore part of the astronaut's health.

**Crystals and upgrades**

- **FR-013**: Defeated monsters MUST leave crystals that are collected by coming close, and each
  new level MUST require more than the one before.
- **FR-014**: Each new level MUST pause the game and offer up to three different upgrades chosen at
  random among those not yet at their highest step.
- **FR-015**: The game MUST include these upgrades:

  | Name in game | Effect | Highest step |
  |---|---|---|
  | SNABBARE SKOTT | Fires more often | 6 |
  | FLER SKOTT | One more shot per volley | 5 |
  | STARKARE SKOTT | More damage | 6 |
  | GENOMSKOTT | Shots pass through more monsters | 4 |
  | SKÖLDRING | One more orb circling the astronaut, damaging monsters | 6 |
  | STÖTVÅG | Recurring blast around the astronaut, stronger and more frequent per step | 4 |
  | RAKETSKOR | Faster movement | 4 |
  | MAGNET | Crystals are drawn in from farther away | 4 |
  | EXTRA LIV | Higher maximum health and fully healed | 5 |

**Sound and hit feel**

- **FR-016**: The game MUST have distinct sounds for: shot, hit, monster defeated, crystal
  collected, damage taken, level gained, upgrade chosen, shock wave, boss arriving, boss defeated
  and game over.
- **FR-017**: Hits, kills, damage taken, shock waves and boss events MUST have visible reactions as
  described in User Story 3.
- **FR-018**: Frequent sounds MUST be limited so that many simultaneous events neither distort nor
  drown out rarer, more important sounds.
- **FR-019**: Players MUST be able to turn all sound off and on from the title and pause screens
  and during play.
- **FR-020**: Visual effects MUST NOT hide monsters, crystals or the astronaut for more than an
  instant, and MUST NOT include rapid full-screen flashing.

**Feel, platforms and data**

- **FR-021**: Movement, pacing, monster strength, upgrade effects and visual style MUST match
  `prototype/index.html`, which is the reference for all values not stated here. Agreed
  differences: touching monsters drain health twice as fast as in the prototype, and the
  astronaut's weapons do 25 % less damage.
- **FR-022**: The game MUST run in a current browser on computer and phone by opening a web
  address, in portrait and landscape, with no installation or account.
- **FR-023**: All text shown to players MUST be in Swedish.
- **FR-024**: The game MUST store only the best survival time and the sound setting, on the
  player's own device. It MUST NOT collect or send any personal data.
- **FR-025**: All graphics and sounds MUST be original or licensed for this use and recorded in
  `CREDITS.md`.

### Key Entities

- **Round**: one attempt; play time, monsters defeated, level, crystal progress and chosen upgrades.
- **Astronaut**: the player's figure; position, health, speed, pickup reach and weapon strengths.
- **Monster**: type, position, health, speed, contact damage and crystal value.
- **Crystal**: position and value toward the next level.
- **Upgrade**: name, description, effect, current step and highest step.
- **Saved settings**: best survival time and sound on/off, kept on the device.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new player can start a round and move the astronaut within 10 seconds of the game
  appearing, with no other instructions than the title screen.
- **SC-002**: Gameplay appears smooth (60 pictures per second) on the owner's computer and Android
  phone, including with the largest swarm.
- **SC-003**: The title screen appears within 3 seconds of opening the address on a phone with an
  ordinary mobile connection.
- **SC-004**: Sounds are perceived as happening at the same moment as the event they belong to.
- **SC-005**: Every event listed in FR-016 can be told apart by a player in a test round.
- **SC-006**: The owner, after playing on both computer and phone, judges that the game feels at
  least as good as the prototype and that hits are clearly more satisfying.
- **SC-007**: A 10-minute round can be played on both devices without errors, freezes or
  noticeable slowdown.

## Assumptions

- "Sound" means sound effects. Background music is not part of this version.
- No new weapons, monster types or upgrades beyond those in the prototype. Those, coins and
  permanent upgrades between rounds, and a shared online leaderboard are later features.
- Boss interval (90 seconds), monster entry times and upgrade list are taken from the prototype.
- The game is single player; apart from loading it, it needs no server.
- Verified devices are the owner's Windows computer and Android phone. iPhone should work but is
  untested and does not block this version.
- Publishing the game at a public address is decided and requested separately by the owner.
- A connected game controller is not supported in this version.
