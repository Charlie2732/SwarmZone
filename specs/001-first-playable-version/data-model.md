# Data Model: First Playable Version

Starting values come from `prototype/index.html` (FR-021).

## Round

`seed/random state`, `time` (s), `kills`, `level` (starts 1), `crystalProgress`,
`crystalsNeeded` (starts 5; next = round(previous × 1.15 + 3)), `spawnTimer`, `shotTimer`,
`blastTimer`, `orbitAngle`, `nextBossAt` (starts 90, +90), `player`, `monsters`, `shots`,
`crystals`, `upgradeSteps`, `offered` (0–3 upgrade ids).

## Player

`x`, `y`, `health` 100, `maxHealth` 100, `speed` 95, `shotDelay` 0.7, `shotsPerVolley` 1,
`damage` 0.75, `pierce` 0, `orbs` 0, `blastStep` 0, `pickupReach` 45, `facing`.
Rule: 0 ≤ health ≤ maxHealth.

## Monster

`kind`, `x`, `y`, `health`, `maxHealth`, `speed`, `radius`, `contactDamage`, `crystalValue`,
`orbCooldown`, `flash`.
Shots push ordinary monsters back: blob 4, bat 5, tank 2, boss 0.

| kind | health | speed | radius | contact | value | from |
|---|---|---|---|---|---|---|
| blob | 1.6 | 34 | 11 | 12 | 1 | 0 s |
| bat | 1 | 62 | 11 | 9 | 1 | 30 s |
| tank | 6 | 25 | 15 | 20 | 3 | 75 s |
| boss | 90 | 36 | 34 | 34 | 30 | every 90 s |

Health × (1 + time/110). Speed × (1 + min(1, time/360)). At most 170 ordinary monsters.
A defeated boss drops 15 crystals worth 2 and heals 40.
While touching, health drains by contact × 3 per second (the prototype used 1.5; raised by the
owner after testing). Damage dealt is 25 % below the prototype: shots 0.75, STARKARE SKOTT +0.5,
orbs 0.75 + damage × 0.6, shock wave 1.125 + 0.75 per step.

## Shot

`x`, `y`, `vx`, `vy` (speed 260), `timeLeft` 1.1, `pierceLeft`, `alreadyHit`. Range to fire: 260.

## Crystal

`x`, `y`, `value`, `pulled`. At most 300; the oldest are removed first.

## Upgrade

`id`, `name`, `text`, `colour`, `maxStep`, `apply(player)`. List and steps: FR-015.

## Effects (drawing only, not part of the rules)

Particles (at most 220), rings, shake, edge glow, boss warning. Created from game events.

## Screen states

| From | Cause | To |
|---|---|---|
| title | start | play |
| play | pause, or page hidden | pause |
| pause | continue | play |
| play | level gained and upgrades remain | pick |
| pick | upgrade chosen (after 0.5 s) | play, or pick again if another level is due |
| play | health 0 | over |
| over | start (after 0.5 s) | play, new round |

Death is checked before levels. Entering or leaving a menu releases held movement.

## Saved settings

See [contracts/saved-data.md](./contracts/saved-data.md).
