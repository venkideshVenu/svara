import { useState } from "react";
import type { PracticeProps } from "../app/mount";
import { routes } from "../app/routes";
import { Flute } from "../flute/Flute";
import { swaras } from "../music/swaras";
import { Icon } from "../ui/Icon";
import "./home.css";

const firstNotes = [0, 2, 4];
const paths = [
  {
    route: routes["play-flute"],
    title: "Play a virtual bansuri",
    description: "Touch the notes to make a melody and explore the fingerings.",
  },
  {
    route: routes.studio,
    title: "Build a practice routine",
    description:
      "Warm up with reference notes and keep time with the metronome.",
  },
  {
    route: routes["live-listen"],
    title: "Listen to your pitch",
    description:
      "Play a note to see its swara, tuning, and suggested fingering.",
  },
  {
    route: routes.instrument,
    title: "Find your finger positions",
    description:
      "Explore the six holes and match the reference octave to your flute.",
  },
];

export default function Home({ audio, base }: PracticeProps) {
  const [offset, select] = useState(0);
  const note = swaras[offset];
  return (
    <>
      <section className="home-intro">
        <div className="home-copy">
          <p className="eyebrow">C NATURAL BANSURI</p>
          <h1>
            Play your <br />
            first <em>Sa.</em>
          </h1>
          <p>
            Pick up your flute. Hear a note, see where your fingers go, and play
            it back at your own pace.
          </p>
          <a className="primary" href={routes.lessons.path}>
            Start your first lesson <Icon name="arrow" size={17} />
          </a>
        </div>
        <div
          className="home-instrument"
          aria-label="Playable bansuri reference"
        >
          <div className="home-stage">
            <Flute pattern={note.pattern} />
          </div>
          <div className="home-preview">
            <div>
              <h2>Hear the first three notes</h2>
              <p>Tap a swara to hear it and see its fingering.</p>
            </div>
            <div className="home-keys">
              {firstNotes.map((n) => (
                <button
                  key={n}
                  aria-pressed={offset === n}
                  aria-label={"Hear " + swaras[n].sa}
                  onClick={() => {
                    select(n);
                    void audio.play([base + n]);
                  }}
                >
                  <strong>{swaras[n].sa}</strong>
                  <small>
                    {swaras[n].name}
                    {Math.floor(base / 12) - 1}
                  </small>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="home-paths" aria-label="Explore the practice tools">
        {paths.map(({ route, title, description }) => (
          <a key={route.path} href={route.path}>
            <span className="home-path-name">
              <Icon name={route.icon} size={18} />
              {route.label}
            </span>
            <h2>{title}</h2>
            <p>{description}</p>
            <Icon name="arrow" size={22} />
          </a>
        ))}
      </section>
    </>
  );
}
