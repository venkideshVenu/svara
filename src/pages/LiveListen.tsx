import { mountPage, type PracticeProps } from "../app/mount";
import { LiveFlute } from "../practice/LiveFlute";
import { Tuner } from "../practice/Tuner";
import { BeginnerTip } from "../lesson/BeginnerHelp";
import { Metronome } from "../metronome/Metronome";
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
