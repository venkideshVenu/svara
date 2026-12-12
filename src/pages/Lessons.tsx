import { Workspace, WorkspaceSection } from "../app/Workspace";
import { mountPage, type PracticeProps } from "../app/mount";
import { LiveFlute } from "../practice/LiveFlute";
import { Tuner } from "../practice/Tuner";
import { BeginnerTip, LessonFaq } from "../lesson/BeginnerHelp";
import { usePhrase, phrase } from "../lesson/usePhrase";
import { Icon } from "../ui/Icon";
import { Metronome } from "../metronome/Metronome";
function Lessons({ audio, base }: PracticeProps) {
  const { pitch } = audio;
  const listening = audio.state === "listening";
  const { step, setStep, completed, held } = usePhrase(audio, base);
  return (
    <>
      <Workspace page="lessons">
        <WorkspaceSection id="first-sound" label="First sound">
          <article className="lesson card">
            <span className="eyebrow">FIRST SOUND</span>
            <h2>Make a clear Sa</h2>
            <ol>
              <li>
                Rest the blowing hole just below your lower lip. Let your
                shoulders relax.
              </li>
              <li>
                Cover the three finger holes nearest the blowing hole. Leave the
                other three open.
              </li>
              <li>
                Shape a small opening with your lips and blow gently across the
                far edge. If you hear air, slowly roll the flute a little toward
                or away from you.
              </li>
            </ol>
            <button className="outline" onClick={() => void audio.play([base])}>
              <Icon name="sound" /> Hear Sa
            </button>
          </article>
        </WorkspaceSection>

        <WorkspaceSection id="phrase" label="Guided practice">
          <article className="card">
            <span className="eyebrow">GUIDED PRACTICE</span>
            <h2>Sa → Re → Sa</h2>
            <p>
              For Re, lift the third finger. Cover it again to return to Sa.
              Hold each target within 20 cents for a moment to advance.
            </p>
            <div className="phrase">
              {phrase.map((n, i) => (
                <span
                  key={i}
                  className={
                    step === i
                      ? "current"
                      : step !== null && step > i
                        ? "done"
                        : ""
                  }
                >
                  {n.sa}
                </span>
              ))}
            </div>
            <p role="status">
              {step === phrase.length
                ? "Phrase complete. You played all three notes in tune."
                : step !== null
                  ? "Target: " +
                    phrase[step].sa +
                    " · " +
                    phrase[step].name +
                    (base === 60 ? 4 : 5)
                  : completed
                    ? "Previously completed on this device."
                    : "Listen once, then try the phrase."}
            </p>
            {step !== null && step < phrase.length && (
              <progress
                value={held}
                max="1"
                aria-label="Target hold duration"
              />
            )}
            <div className="actions">
              <button
                className="outline"
                onClick={() => {
                  setStep(null);
                  void audio.play(phrase.map((n) => base + n.offset));
                }}
              >
                <Icon name="sound" /> Hear phrase
              </button>
              <button
                className="primary"
                onClick={() => {
                  if (step !== null && step < phrase.length) {
                    setStep(null);
                    audio.stop();
                  } else {
                    setStep(0);
                    void audio.start();
                  }
                }}
              >
                {step !== null && step < phrase.length
                  ? "End exercise"
                  : step === phrase.length
                    ? "Try again"
                    : "Practice phrase"}
              </button>
            </div>
          </article>
        </WorkspaceSection>
        <WorkspaceSection id="heard" label="Heard notes">
          <LiveFlute
            pitch={pitch}
            base={base}
            listening={listening}
            target={
              step !== null && step < phrase.length
                ? phrase[step].sa +
                  " · " +
                  phrase[step].name +
                  (base === 60 ? 4 : 5)
                : undefined
            }
          />
        </WorkspaceSection>
        <WorkspaceSection id="tuner" label="Live tuner">
          <Tuner audio={audio} />
        </WorkspaceSection>
        <WorkspaceSection id="metronome" label="Metronome">
          <Metronome />
        </WorkspaceSection>
        <WorkspaceSection id="faq" label="Beginner questions">
          <LessonFaq />
        </WorkspaceSection>
      </Workspace>
      <BeginnerTip swara={pitch?.swara} />
    </>
  );
}
mountPage("lessons", Lessons);
