# Svara Studio

A local-first practice room for a six-hole Hindustani C-natural bansuri. The live tuner identifies single notes, shows their distance from equal temperament (A4 = 440 Hz), and tracks time within 10 cents. The first lesson walks through Sa–Re–Sa with a reference phrase and a microphone-guided exercise.

## Run locally

Use Node.js 22.18 or newer and npm.

```sh
npm ci
npm run dev
```

Open the localhost address printed by Vite. Click **Enable microphone** to start listening. For a phone or a deployed site, serve the app over HTTPS. Reference tones and finger diagrams are available without microphone permission.

## Practice

1. In **Instrument**, choose the reference octave closest to your flute's Sa (C4 or C5). Drag the flute to rotate it, or focus the model and use the arrow keys.
2. In **Live Listen**, enable the microphone to see the heard pitch and its suggested six-hole fingering. The recent-notes strip follows your playing. In **Studio**, compare the fingerings and reference tones for Ma and Ma♯ (tivra Ma). Hole order runs from the blowing hole toward the foot.
3. In **Lessons**, listen to the phrase, then start practice. Each target advances after about 0.7 seconds within 20 cents of the selected pitch and octave.

Audio is processed in the browser. The reference octave and phrase completion are saved in local storage. Reference notes use a locally synthesized flute voice with a breath attack, sustained harmonics, and a soft release.

## Verify and build

```sh
npm test
npm run build
npm run preview
```

Deploy the generated `dist/` directory to a static HTTPS host at the site root. Hash navigation supports direct links to `/#live-listen`, `/#lessons` and `/#instrument`.
