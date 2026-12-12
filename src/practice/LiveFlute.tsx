import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Flute } from "../flute/Flute";
import { describeHoles, fingeringFor } from "../music/swaras";
import type { describePitch } from "../audio/pitch";

type Pitch = ReturnType<typeof describePitch>;
export function LiveFlute({
  pitch,
  base,
  listening,
  target,
  tuner,
}: {
  pitch: Pitch | null;
  base: number;
  listening: boolean;
  target?: string;
  tuner?: ReactNode;
}) {
  const pattern = pitch ? fingeringFor(pitch.midi, base) : undefined;
  const [recent, setRecent] = useState<{ id: number; label: string }[]>([]);
  const sequence = useRef(0);
  const candidate = useRef({ midi: -1, frames: 0 });
  const previous = useRef(-1);
  useEffect(() => {
    if (listening) setRecent([]);
    previous.current = -1;
    candidate.current = { midi: -1, frames: 0 };
  }, [listening]);
  useEffect(() => {
    if (!pitch) {
      previous.current = -1;
      candidate.current = { midi: -1, frames: 0 };
      return;
    }
    const midi = pitch.midi;
    if (candidate.current.midi !== midi)
      candidate.current = { midi, frames: 0 };
    candidate.current.frames++;
    if (candidate.current.frames < 2 || previous.current === midi) return;
    previous.current = midi;
    const entry = {
      id: sequence.current++,
      label: pitch.swara + " · " + pitch.name + pitch.octave,
    };
    setRecent((old) => [...old.slice(-7), entry]);
  }, [pitch]);
  return (
    <section className="card live-flute">
      {!tuner && (
        <>
          <div className="card-title">
            <h2>What you played</h2>
          </div>
          <div className="comparison">
            {target && (
              <div>
                <small>Target</small>
                <strong>{target}</strong>
              </div>
            )}
            <div>
              <small>Heard</small>
              <strong>
                {pitch ? pitch.swara + " · " + pitch.name + pitch.octave : "—"}
              </strong>
            </div>
          </div>
        </>
      )}
      <div className="live-model">
        <Flute pattern={pattern} />
      </div>
      {tuner}
      <div className="listen-details">
        <section className="fingering-info">
          {tuner && <h3>Fingering</h3>}
          {pattern ? (
            <>
              <div className="hole-key" aria-label={describeHoles(pattern)}>
                {Array.from(pattern, (h, i) => (
                  <span key={i} aria-hidden="true">
                    <b>{h === "c" ? "●" : h === "h" ? "◐" : "○"}</b>
                    {i + 1}
                  </span>
                ))}
              </div>
              <small>● Closed &nbsp; ◐ Half-covered &nbsp; ○ Open</small>
            </>
          ) : (
            <p>
              {pitch
                ? "This pitch is outside the mapped registers for your reference Sa."
                : listening
                  ? "Play a steady note to see its fingering."
                  : "Enable the microphone to see the fingering for the note you play."}
            </p>
          )}
          <p>
            {tuner
              ? "Hole 1 is nearest the blowing hole."
              : "Suggested fingering for the heard pitch. Hole 1 is nearest the blowing hole."}
          </p>
        </section>
        <section className="note-history">
          <h3>Recent notes</h3>
          <div className="recent">
            {recent.length ? (
              recent.map((n) => <span key={n.id}>{n.label}</span>)
            ) : (
              <small>Your notes will appear here as you play.</small>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}
