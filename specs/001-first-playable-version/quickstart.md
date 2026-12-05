# Quickstart: Validate the First Playable Version

## Prerequisites

Node.js 22, a current browser, a phone on the same Wi-Fi.

## Commands

```powershell
npm install
npm test          # all tests pass
npm run build     # type check and static files in dist/
npm audit         # no high or critical findings
npm run dev       # prints a local and a network address
```

Windows may ask to allow Node.js through the firewall; allow it on private networks only.

## Play checks (computer and phone)

1. Title appears; start; move with keys / thumb; diagonal is not faster.
2. Shooting is automatic; crystals are collected; an upgrade can be chosen and has effect.
3. Every sound in [contracts/game-events.md](./contracts/game-events.md) is heard and can be told
   apart. Turn sound off, reload: still off.
4. Hits push monsters back; damage is obvious; boss death is clearly bigger.
5. At 01:30 a boss arrives with warning; at 03:00 the next.
6. Pause; switch app and return; rotate the phone on the upgrade screen.
7. Die: result screen; new round; best time kept after reload.
8. Play 10 minutes: no errors, freezes or clear slowdown.
