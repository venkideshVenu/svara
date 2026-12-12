import { Workspace, WorkspaceSection } from "../app/Workspace";
import { routes } from "../app/routes";
import { mountPage, type PracticeProps } from "../app/mount";
import { Icon } from "../ui/Icon";
import { Flute } from "../flute/Flute";
import { FingeringGuide } from "../practice/FingeringGuide";
import { Metronome } from "../metronome/Metronome";
function Studio({ audio, base }: PracticeProps) {
  return (
    <>
      <Workspace page="studio">
        <WorkspaceSection id="instrument" label="Flute study" wide>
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
        </WorkspaceSection>

        <WorkspaceSection id="listen" label="Live Listen">
          <article className="card">
            <span className="eyebrow">MICROPHONE PRACTICE</span>
            <h2>Live Listen</h2>
            <p>
              See the notes you play and follow their fingerings on your
              bansuri.
            </p>
            <a className="primary" href={routes["live-listen"].path}>
              <Icon name="mic" /> Open Live Listen
            </a>
          </article>
        </WorkspaceSection>
        <WorkspaceSection id="fingering" label="Fingering guide">
          <FingeringGuide audio={audio} base={base} />
        </WorkspaceSection>
        <WorkspaceSection id="metronome" label="Metronome" wide>
          <Metronome />
        </WorkspaceSection>
      </Workspace>
    </>
  );
}
mountPage("studio", Studio);
