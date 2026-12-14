<p align="center">
  <img src="public/brand/svara-mark.png" width="96" alt="">
</p>

# Svara

**Hear your note. Find your Svara.**

Svara is a free, browser-based practice studio for the six-hole C-natural bansuri. Play a note into the microphone to see its swara, pitch and suggested fingering, or try a phrase on the virtual flute with a keyboard or touchscreen.

[![CI](https://github.com/venkideshVenu/svara/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/venkideshVenu/svara/actions/workflows/ci.yml)
[Contribute](CONTRIBUTING.md) · [Report a bug](https://github.com/venkideshVenu/svara/issues/new/choose) · [Security](SECURITY.md) · [GPLv3](LICENSE)

## Run locally

Use Node.js 24 and npm. The minimum supported Node version is 22.18.0.

```sh
git clone https://github.com/venkideshVenu/svara.git
cd svara
npm ci
npm run dev
```

Open the localhost URL printed by Vite. You can explore the fingerings, reference tones, metronome and virtual flute without granting microphone access.

## Try Sa–Re–Sa

**With a keyboard**, open Play Flute and play **A → S → A**. Hold **Shift** across the three notes to connect them in one breath. Release Shift after lifting your fingers to let the last note fade. On a touchscreen, turn on **Continuous breath**, tap Sa, Re and Sa, then turn it off.

**With a bansuri**, choose the octave that matches your Sa in Instrument. Open Lessons, listen to the phrase and start practice. Hold each note within 20 cents of the target for about 0.7 seconds. If the lesson stalls, check the octave in Live Listen.

| Page | What you can do |
| --- | --- |
| Home `/` | Find a starting point for your first session. |
| Studio `/studio/` | Compare swaras, fingerings and reference tones, including Ma and tivra Ma. |
| Instrument `/instrument/` | Choose C4 or C5 and explore the six holes, numbered from the blowing hole. |
| Live Listen `/live-listen/` | See recent notes and how long you stay within 10 cents of the target. |
| Lessons `/lessons/` | Practice Sa–Re–Sa with live feedback. |
| Play Flute `/play-flute/` | Hold keys, slide across pads or play with a metronome. |

## Sound and privacy

The tuner listens for one pitch at a time. It uses equal temperament with A4 at 440 Hz. A cent is one hundredth of a semitone. Fingerings are suggestions based on pitch. The microphone cannot tell which holes your fingers cover.

Audio is processed in the browser. Svara saves the selected octave and lesson completion in local storage. Reference notes are synthesized locally. Microphone access requires localhost or HTTPS. If the tuner picks up the reference sound, try headphones.

## Development and deployment

```sh
npm run check
npm run preview
```

The check runs tests, TypeScript and the production build. Preview serves the resulting `dist/` locally. Deploy its contents at the root of an HTTPS site with directory indexes enabled. Each page has its own HTML entry, so direct links and refreshes work. Legacy bookmarks such as `/#lessons` still resolve.

See the [contributor guide](CONTRIBUTING.md) for the code map and testing instructions, the [brand guide](BRAND.md) for the logo, and the [maintainer guide](docs/maintaining.md) for releases and rollback.

## License

Copyright © 2026 Svara contributors. Svara is distributed under the [GNU General Public License version 3 only](LICENSE), without warranty.
