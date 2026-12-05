# Implementation Plan: Ten Stages

No new dependencies. The round gets `stage` and `won`; defeating a boss advances the stage in the
rules; a `won` screen is added. The new tune is another pattern in `src/audio/songs.ts` marked as
synth style, which `src/audio/music.ts` plays with detuned saw voices and echo. Constitution check:
pass.

## Tasks

- [X] T001 [US1] [US2] Tests in `tests/game/stages.test.ts`, `tests/game/boss.test.ts`
- [X] T002 [US1] [US2] Rules in `src/game/`
- [X] T003 [US3] Tests in `tests/audio/`, tune in `songs.ts`, synth voices in `music.ts`
- [X] T004 Drawing, announcement, victory screen, test address
- [ ] T005 Owner plays and listens
