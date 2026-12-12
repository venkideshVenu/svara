import { useEffect, useRef, useState } from "react";
import { Icon } from "../ui/Icon";
import type { useInstrument } from "../audio/useInstrument";
export function Tuner({ audio }: { audio: ReturnType<typeof useInstrument> }) {
  const { pitch, state } = audio;
  const listening = state === "listening";
  const steadyStart = useRef<{ midi: number; at: number } | null>(null);
  const [steadySeconds, setSteadySeconds] = useState(0);
  useEffect(() => {
    if (!pitch || Math.abs(pitch.cents) > 10) {
      steadyStart.current = null;
      setSteadySeconds(0);
      return;
    }
    const now = performance.now();
    if (steadyStart.current?.midi !== pitch.midi)
      steadyStart.current = { midi: pitch.midi, at: now };
    setSteadySeconds(Math.floor((now - steadyStart.current.at) / 1000));
  }, [pitch]);
  const micButton = (
    <button
      className="primary"
      onClick={() =>
        state === "requesting" || listening ? audio.stop() : void audio.start()
      }
    >
      <Icon name="mic" size={16} />
      {listening
        ? "Stop listening"
        : state === "requesting"
          ? "Cancel microphone request"
          : "Enable microphone"}
    </button>
  );
  return (
    <article className="card tuner">
      <div className="card-title">
        <span className="tile">
          <Icon name="wave" />
        </span>
        <h2>Live tuner</h2>
        <span className={"status " + (listening ? "on" : "")}>
          <i />
          {listening ? "Listening" : "Mic off"}
        </span>
      </div>
      <p>Play a note to check your pitch in real time.</p>
      <div className="meter">
        <div className="readout">
          {pitch ? (
            <>
              <b>{pitch.swara}</b>
              <small>
                {pitch.name}
                {pitch.octave} · {pitch.cents > 0 ? "+" : ""}
                {pitch.cents} cents
                {steadySeconds > 0 && " · In tune for " + steadySeconds + "s"}
              </small>
            </>
          ) : (
            <>
              <b>—</b>
              <small>
                {listening ? "Play one steady note" : "Waiting for microphone"}
              </small>
            </>
          )}
        </div>
        <div className="scale">
          <i style={{ left: 50 + (pitch?.cents ?? 0) + "%" }} />
        </div>
        <div className="scale-label">
          <span>Flat</span>
          <strong>
            {pitch
              ? Math.abs(pitch.cents) <= 10
                ? "In tune"
                : pitch.cents < 0
                  ? "A little low"
                  : "A little high"
              : "In tune"}
          </strong>
          <span>Sharp</span>
        </div>
      </div>
      {micButton}
    </article>
  );
}
