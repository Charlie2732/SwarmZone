# Research: First Playable Version

## Build and development server

- **Decision**: Vite.
- **Rationale**: Runs TypeScript directly while developing, serves the game to a phone on the same
  network and produces static files.
- **Alternatives considered**: `tsc` alone with a hand-written server (more own code, no reload);
  esbuild (needs own serving and page handling).

## Tests

- **Decision**: Vitest, in Node.
- **Rationale**: Understands the same TypeScript setup as Vite; the rules need no browser.
- **Alternatives considered**: Node's built-in test runner (needs extra handling of TypeScript
  imports); Playwright browser tests (not needed yet, manual play covers the screen).

## Game engine

- **Decision**: none; 2D canvas as in the prototype.
- **Rationale**: The prototype shows it is enough, and an engine would change the feel.
- **Alternatives considered**: Phaser, PixiJS.

## Sound

- **Decision**: synthesise all effects with the browser's Web Audio.
- **Rationale**: Original by construction, nothing to download, no delay from loading files.
- **Alternatives considered**: recorded or downloaded sound files (licences, size).
- **Limiting**: each sound has a shortest repeat interval and a highest number of simultaneous
  copies; damage, level-up and boss sounds are never refused because of frequent ones.
- **Unlocking**: audio is created or resumed on the first tap or key press.

## Time and randomness

- **Decision**: the rules receive the time step; the frame loop passes the real frame time, at most
  0.05 s, as the prototype does. Randomness comes from a seeded generator stored with the round.
- **Rationale**: Tests pass a fixed step and a seed and get the same round every time, and movement
  stays smooth on 60, 90 and 120 Hz screens.
- **Alternatives considered**: fixed 1/60 s step (uneven movement on 90 Hz screens unless drawing
  also interpolates).

## Hit feel

- **Decision**: flash; push back of ordinary monsters along the shot (bosses are not pushed);
  particles; a red glow at the screen edges and a short shake on damage; a larger shake and burst
  when a boss dies. Shake moves the world only, never the bars or buttons.
- **Rationale**: Meets FR-017 without full-screen flashing (FR-020).
- **Alternatives considered**: freezing the game briefly on hits (would stutter with many hits);
  floating damage numbers (clutter).

## Testing on the phone

- **Decision**: the development server is opened to the home network; the phone opens the
  computer's address on the same Wi-Fi.
- **Rationale**: Lets the owner test before anything is committed or published.
- **Alternatives considered**: publishing first (conflicts with testing before commit and push).
