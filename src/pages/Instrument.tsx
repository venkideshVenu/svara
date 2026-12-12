import { Workspace, WorkspaceSection } from "../app/Workspace";
import { mountPage, type PracticeProps } from "../app/mount";
import { Icon } from "../ui/Icon";
import { Flute } from "../flute/Flute";
import { FingeringGuide } from "../practice/FingeringGuide";
function Instrument({ audio, base, setBase }: PracticeProps) {
  return (
    <>
      <Workspace page="instrument">
        <WorkspaceSection id="instrument" label="Flute study" wide>
          <section className="hero">
            <div className="hero-copy">
              <span className="eyebrow">
                <i /> INSTRUMENT STUDY
              </span>
              <h2>
                C natural <em>bansuri.</em>
              </h2>
              <p>
                Six finger holes, counted from the blowing hole. This guide uses
                Hindustani fingering.
              </p>
            </div>
            <Flute />
          </section>
        </WorkspaceSection>

        <WorkspaceSection id="fingering" label="Fingering guide">
          <FingeringGuide audio={audio} base={base} />
        </WorkspaceSection>
        <WorkspaceSection id="octave" label="Reference octave">
          <article className="card">
            <h2>Reference octave</h2>
            <p>
              Match the reference to the Sa on your flute. Try both and choose
              the one closest to your comfortable playing pitch.
            </p>
            <label htmlFor="octave">Reference Sa</label>
            <select
              id="octave"
              value={base}
              onChange={(e) => {
                audio.stop();
                setBase(Number(e.target.value));
              }}
            >
              <option value={60}>C4 · Lower</option>
              <option value={72}>C5 · Higher</option>
            </select>
            <button className="outline" onClick={() => void audio.play([base])}>
              <Icon name="sound" /> Hear reference Sa
            </button>
          </article>
        </WorkspaceSection>
      </Workspace>
    </>
  );
}
mountPage("instrument", Instrument);
