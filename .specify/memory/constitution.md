# Swarm Zone Constitution

## Core Principles

### I. Test-First (NON-NEGOTIABLE)

- Every behavior change MUST start with an automated test that fails before the code is written
  (Red → Green → Refactor).
- Game rules (movement, damage, spawning, upgrades, scoring, state transitions, input mapping)
  MUST be separated from rendering and the DOM so they can be unit-tested without a browser.
- Randomness and time MUST be passed into the rules, so tests can repeat a run exactly.
- Bug fixes MUST include a regression test that reproduces the bug.

### II. Security & Privacy

- Secrets, API keys and credentials MUST NOT be committed or shipped in client bundles.
- All external input (player input, URL parameters, saved data, network messages) MUST be
  validated; the client MUST NOT be trusted for authoritative outcomes in any leaderboard.
- The game MUST collect no personal data beyond what a feature strictly needs, and the feature
  spec MUST state it.
- Dependencies MUST come from reputable sources, be pinned, and be free of known high-severity
  vulnerabilities.

### III. Simplicity (YAGNI)

- Build only what the current spec requires.
- Each new dependency or architectural layer MUST be justified in the plan, including the
  simpler alternative that was rejected.
- Prefer standard web APIs over libraries when they are sufficient.

### IV. Ask Before Major Decisions

- AI agents MUST ask the project owner before: choosing or changing the tech stack, adding a
  dependency, changing architecture or save formats, deleting or rewriting substantial work,
  changing game design (mechanics, rules, art direction), and anything outward-facing
  (publishing, deploying, pushing, opening PRs).
- Minor, easily reversible choices within an approved plan MAY be made, and MUST be mentioned
  in the summary.

### V. Browser-Native, Zero Install

- The game MUST run in a current browser on desktop and phone by opening a URL.
- Players MUST NOT need an account to start playing.
- The build MUST be deployable as static files unless the owner approves a server component.

### VI. Original Content Only

- Graphics, audio, music, characters and names MUST be original or licensed for this use, with
  origin recorded in `CREDITS.md`.
- The game MUST NOT imitate the names, characters, art, music or recognizable look of an
  existing game. Sharing a genre is allowed.

## Platform & Content Constraints

- **Targets**: Desktop (keyboard) and phone (touch) from the first playable version.
- **Tech stack** (approved by the owner 2026-12-05): TypeScript rendering to a 2D canvas.
  Build tool, test tool and any other dependency are approved in the first feature plan.
- **Performance**: Gameplay SHOULD hold 60 fps on a mid-range phone with the largest swarm the
  rules allow; each plan MUST state performance and load-size targets.
- **Prototype**: `prototype/index.html` is a throwaway sketch of the game feel. Production code
  is written test-first and does not copy it unreviewed.

## Development Workflow & Quality Gates

- Work follows the Spec Kit flow: `/speckit-specify` → `/speckit-clarify` (as needed) →
  `/speckit-plan` → `/speckit-tasks` → `/speckit-implement`.
- Every plan MUST pass a Constitution Check before research and after design.
- Before merging: all tests pass, no secrets, assets credited, runs in a browser without errors.
- No commit to `main` and no push until the owner has tried the change and asks for it.

## Governance

- This constitution supersedes other project guidance. Amendments are proposed via
  `/speckit-constitution` and approved by the owner.
- Versioning is semantic: MAJOR for removed or redefined principles, MINOR for additions,
  PATCH for wording.

**Version**: 1.0.0 | **Ratified**: pending owner approval | **Last Amended**: 2026-12-05
