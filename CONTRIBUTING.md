# Contributing to Svara

New to bansuri or open source? A precise description of a confusing lesson, a keyboard problem, or an incorrect fingering is a useful contribution. Please read the [community guidelines](CODE_OF_CONDUCT.md). Follow [SECURITY.md](SECURITY.md) for security concerns.

## Make a change

1. Search [existing issues](https://github.com/venkideshVenu/svara/issues). Discuss substantial changes to the teaching method, permissions or dependencies before starting.
2. Fork the repository, clone your fork and create a short branch from current `main`.
3. Use Node.js 24 (`nvm use` reads `.nvmrc`) and run `npm ci`, then `npm run dev`. No API key, database or microphone is required to start.
4. Keep each commit focused. Use Conventional Commits such as `fix(tuner): clear stale pitch after silence` or `docs: explain the octave selector`.
5. Run `npm run check` and `git diff --check`. Open a pull request against `main` with reproduction steps, results and any limits on your testing.

## Find the right code

| Change | Start here |
| --- | --- |
| Pitch estimation and note names | [pitch.ts](src/audio/pitch.ts) and [swaras.ts](src/music/swaras.ts) |
| Microphone lifecycle and reference phrases | [useInstrument.ts](src/audio/useInstrument.ts) |
| Playable voice and breath | [flutePlayer.ts](src/audio/flutePlayer.ts) and [PlayFlute.tsx](src/pages/PlayFlute.tsx) |
| Lesson progression | [usePhrase.ts](src/lesson/usePhrase.ts) |
| Page routing and navigation | [routes.ts](src/app/routes.ts) and [client.tsx](src/app/client.tsx) |
| Instrument visuals and rhythm | [flute](src/flute) and [metronome](src/metronome) |

To add a page, register its metadata and component, then add a matching directory with an HTML entry based on an existing page. The Vite build reads the route registry. Check direct loads, refresh, internal navigation and browser history.

## Verify your change

- `npm test` runs the Node tests in [tests](tests). Add a regression case for behavior changes. For pitch detection, cover 44.1 and 48 kHz and include silence.
- `npm run typecheck` checks TypeScript. `npm run build` checks types and builds the site. `npm run check` runs tests and the full build.
- For interface changes, check phone, tablet and desktop layouts, keyboard focus, reduced motion, overflow and console errors. Include relevant screenshots.
- For audio changes, try a short tap, held note, sliding between notes, Shift sustain and tab switching. For microphone changes, try permission denial, stop and navigation away. Confirm the browser releases the microphone.

Keep microphone processing on the device. Use generated test signals where practical. Only submit media you have permission to redistribute under the project license. Include its source and license in the pull request.

Contributions are made under [GPL-3.0-only](LICENSE).
