import { mountPage, type PracticeProps } from "../app/mount";
import { LiveFlute } from "../LiveFlute";
import { Tuner } from "../practice/Tuner";
import { BeginnerTip } from "../BeginnerHelp";
import { Metronome } from "../Metronome";
function LiveListen({ audio, base }: PracticeProps) {
  const { pitch } = audio;
  const listening = audio.state === "listening";
  return (
    <>
      <div className="live-layout">
        <LiveFlute
          pitch={pitch}
          base={base}
          listening={listening}
          tuner={<Tuner audio={audio} />}
        />
      </div>
      <Metronome />
      <BeginnerTip swara={pitch?.swara} />
    </>
  );
}
mountPage("live-listen", LiveListen);
