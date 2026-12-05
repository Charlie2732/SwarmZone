# Contract: Game Events

Each rules step returns the events that happened. Sound and effects read them and never change
the round.

| Event | Data | Sound | Visible reaction |
|---|---|---|---|
| shot | position | shot | — |
| hit | position, kind | hit | monster flash |
| kill | position, kind | monster defeated | particle burst |
| crystal | value | crystal collected | — |
| damaged | amount | damage taken | edge glow, short shake |
| level | level | level gained | upgrade screen |
| upgrade | id | upgrade chosen | — |
| blast | position, radius | shock wave | expanding ring |
| bossArrived | position | boss arriving | "BOSS!" warning |
| bossDefeated | position | boss defeated | large burst, large shake |
| gameOver | — | game over | result screen |

Damage is continuous while touching, so `damaged` repeats every step; sound and glow are limited
by the receiver.
