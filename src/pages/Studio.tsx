import { routes } from "../app/routes";
import { mountPage, type PracticeProps } from "../app/mount";
import { Icon } from "../ui/Icon";
import { Flute } from "../flute/Flute";
import { FingeringGuide } from "../practice/FingeringGuide";
import { Metronome } from "../metronome/Metronome";
function Studio({ audio, base }: PracticeProps) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <i /> BEGINNER LESSON
          </span>
          <h2>
            Find your first <em>Sa.</em>
          </h2>
          <p>
            Learn the fingering, hear the note, and play along
            <br className="desktop" /> with your C natural bansuri.
          </p>
          <a className="light-button" href={routes.lessons.path}>
            <Icon name="play" size={14} /> Start lesson{" "}
            <Icon name="arrow" size={16} />
          </a>
        </div>
        <Flute />
      </section>

      <div className="section-title">
        <h2>Practice tools</h2>
        <span className="section-line" />
      </div>
      <div className="cards">
        <article className="card">
          <span className="eyebrow">MICROPHONE PRACTICE</span>
          <h2>Live Listen</h2>
          <p>
            See the notes you play and follow their fingerings on your bansuri.
          </p>
          <a className="primary" href={routes["live-listen"].path}>
            <Icon name="mic" /> Open Live Listen
          </a>
        </article>
        <FingeringGuide audio={audio} base={base} />
      </div>
      <Metronome />
    </>
  );
}
mountPage("studio", Studio);
