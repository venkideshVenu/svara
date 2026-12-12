# Svara Studio

A local-first practice room for a six-hole Hindustani C-natural bansuri. The live tuner identifies single notes, shows their distance from equal temperament (A4 = 440 Hz), and tracks time within 10 cents. The first lesson walks through Sa–Re–Sa with a reference phrase and a microphone-guided exercise.

## Run locally

Use Node.js 22.18 or newer and npm.

```sh
npm ci
npm run dev
```

Open the localhost address printed by Vite. Open **Live Listen** and click **Enable microphone** to start listening. For a phone or a deployed site, serve the app over HTTPS. Reference tones and finger diagrams are available without microphone permission.

In **Play Flute**, hold the on-screen notes with a mouse or finger, or use the displayed letter shortcuts. The virtual instrument follows your saved reference octave.

## Practice

1. In **Instrument**, choose the reference octave closest to your flute's Sa (C4 or C5). The floating flute faces forward so all six finger holes stay visible.
2. In **Live Listen**, enable the microphone to see the heard pitch and its suggested six-hole fingering. The recent-notes strip follows your playing. In **Studio**, compare the fingerings and reference tones for Ma and Ma♯ (tivra Ma). Hole order runs from the blowing hole toward the foot.
3. In **Lessons**, listen to the phrase, then start practice. Each target advances after about 0.7 seconds within 20 cents of the selected pitch and octave.

Audio is processed in the browser. The reference octave and phrase completion are saved in local storage. Reference notes use a locally synthesized flute voice with a breath attack, sustained harmonics, and a soft release.

## Verify and build

```sh
npm test
npm run build
npm run preview
```

Deploy `dist/` at the site root on a static HTTPS host with directory indexes enabled. Each URL has its own HTML entry. Refreshes and bookmarks work through ordinary file serving.

| Page | URL |
| --- | --- |
| Home | `/` |
| Play Flute | `/play-flute/` |
| Studio | `/studio/` |
| Live Listen | `/live-listen/` |
| Lessons | `/lessons/` |
| Instrument | `/instrument/` |

Existing bookmarks such as `/#lessons` redirect to their corresponding page. Internal links switch views inside a persistent shell. A sound-wave ripple reveals the incoming page from the flute’s position, and visible flutes arc between their two positions. Going back contracts the ripple. Reduced motion switches views immediately. Leaving a page releases its microphone and metronome. Saved preferences and lesson completion carry across visits.

Use **Arrange layout** to drag a section by its handle or move it with the arrow buttons. Choose **Done arranging** to return to practice. Each page remembers its section order on this device.

## Working on the app

- Page entry components live in `src/pages/`. The shared layout, navigation metadata, legacy bookmark mapping, and page lifecycle live in `src/app/`.
- `src/audio/` handles microphone input, pitch detection, and reference playback. `src/music/` contains swaras and fingering data. The tuner and fingering guide live in `src/practice/`.
- Lesson behavior, the flute model, and the metronome each have their own directory. Keep feature-specific state with its feature.
- To add a page, add its metadata to `src/app/routes.ts`, export its page component from `src/pages/` and register it in `src/app/client.tsx`, and provide a matching HTML entry in the URL directory. Set its title and module script using an existing page as a template. Navigation and the Vite build read the route registry.
- Run `npm test` and `npm run build` before committing. Tests cover the generated page entries, legacy links, pitch detection, fingering mappings, and reference audio.
