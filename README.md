# Swarm Zone

Play it in the browser: https://charlie2732.github.io/SwarmZone/

By Dutch Game Studios.

Ten stages, each in its own world and each ended by a boss.

A browser survival game in space for computer and phone. You only move; the astronaut shoots by
itself.

```powershell
npm install
npm run dev     # play at the printed address; the "Network" address works on a phone on the same Wi-Fi
npm test
npm run build   # static files in dist/
```

Sound effects and music have separate buttons (M and N).

On the development server, add `?allavapen` to the address to try every weapon, or `?bana=5` to
start at stage 5 with its boss after 15 seconds. `?kraft=alla`, `is`, `slag` or `eld` starts with boss weapons, a tough astronaut and a boss soon.
Nothing is saved then.

Specifications and plans: `specs/`. `prototype/` is the original sketch.
