import { Workspace, WorkspaceSection } from "../app/Workspace";
import { mountPage, type PracticeProps } from "../app/mount";
import { LiveFlute } from "../practice/LiveFlute";
import { Tuner } from "../practice/Tuner";
import { BeginnerTip } from "../lesson/BeginnerHelp";
import { Metronome } from "../metronome/Metronome";
import "./live-listen.css";

function LiveListen({ audio, base }: PracticeProps) {
  const { pitch } = audio;
  const listening = audio.state === "listening";
  return (
    <>
      <Workspace page="live-listen" className="live-layout">
        <WorkspaceSection id="listen" label="Live tuner">
          <LiveFlute
            pitch={pitch}
            base={base}
            listening={listening}
            tuner={<Tuner audio={audio} />}
          />
        </WorkspaceSection>
        <WorkspaceSection id="metronome" label="Metronome">
          <Metronome settingsOpen />
        </WorkspaceSection>
      </Workspace>
      <BeginnerTip swara={pitch?.swara} />
    </>
  );
}
mountPage("live-listen", LiveListen);
