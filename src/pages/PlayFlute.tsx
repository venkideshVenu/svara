import { useCallback, useEffect, useRef, useState } from "react";
import type { PracticeProps } from "../app/mount";
import { createFlutePlayer } from "../audio/flutePlayer";
import { Flute } from "../flute/Flute";
import { describeHoles, swaras } from "../music/swaras";
import { Metronome } from "../metronome/Metronome";
import { Workspace, WorkspaceSection } from "../app/Workspace";
import "./play-flute.css";

const shortcuts = ["a", "w", "s", "e", "d", "f", "t", "g", "y", "h", "u", "j", "k"];
const naturalNotes = [0, 2, 4, 5, 7, 9, 11, 12];
const alteredNotes = [1, 3, 6, 8, 10];

export default function PlayFlute({ base, setBase }: PracticeProps) {
  const player = useRef<ReturnType<typeof createFlutePlayer> | null>(null);
  const held = useRef(new Map<string, number>());
  const breaths = useRef(new Set<string>());
  const [continuous, setContinuous] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [last, setLast] = useState(0);
  const [error, setError] = useState("");

  const stop = useCallback(() => {
    held.current.clear();
    breaths.current.clear();
    setContinuous(false);
    player.current?.stop();
    setActive(null);
  }, []);

  const sound = useCallback(
    (note: number) => {
      setLast(note);
      setActive(note);
      setError("");
      function failed() {
        stop();
        setError("Audio could not start. Try the note again.");
      }
      try {
        const instrument = (player.current ??= createFlutePlayer());
        void instrument.play(base + note).catch(() => {
          if (player.current === instrument) failed();
        });
      } catch {
        failed();
      }
    },
    [base, stop],
  );

  const press = useCallback(
    (input: string, note: number) => {
      if (held.current.get(input) === note) return;
      held.current.delete(input);
      held.current.set(input, note);
      sound(note);
    },
    [sound],
  );

  const endNote = useCallback(() => {
    if (held.current.size || breaths.current.size) return;
    player.current?.release();
    setActive(null);
  }, []);

  const setBreath = useCallback((input: string, on: boolean) => {
    if (on) breaths.current.add(input);
    else breaths.current.delete(input);
    setContinuous(breaths.current.size > 0);
    if (!on) endNote();
  }, [endNote]);

  const release = useCallback(
    (input: string) => {
      const keys = held.current;
      const wasLast = Array.from(keys.keys()).at(-1) === input;
      if (!keys.delete(input) || !wasLast) return;
      const previous = Array.from(keys.values()).at(-1);
      if (previous === undefined) endNote();
      else sound(previous);
    },
    [sound, endNote],
  );

  useEffect(() => {
    function down(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.isComposing ||
        (event.target instanceof Element &&
          event.target.closest("input,select,textarea,[contenteditable=true]"))
      )
        return;
      if (event.key === "Shift") {
        setBreath(event.code, true);
        return;
      }
      const key = event.key.toLowerCase();
      const note = shortcuts.indexOf(key);
      if (note < 0) return;
      event.preventDefault();
      if (!event.repeat) press(key, note);
    }

    function up(event: KeyboardEvent) {
      if (event.key === "Shift") setBreath(event.code, false);
      release(event.key.toLowerCase());
    }

    function hidden() {
      if (document.hidden) stop();
    }

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", stop);
      document.removeEventListener("visibilitychange", hidden);
      held.current.clear();
      const instrument = player.current;
      player.current = null;
      instrument?.close();
    };
  }, [press, release, setBreath, stop]);

  const selected = swaras[last % 12];
  const octave = Math.floor((base + last) / 12) - 1;

  function noteButton(note: number, altered = false) {
    const swara = swaras[note % 12];
    const noteOctave = Math.floor((base + note) / 12) - 1;
    const label = `${swara.sa} · ${swara.name}${noteOctave}`;
    return (
      <button
        key={note}
        type="button"
        data-note={note}
        data-playing={active === note || undefined}
        className={altered ? "altered" : "natural"}
        aria-label={`Play ${label}`}
        aria-pressed={active === note}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          press(`p${event.pointerId}`, note);
        }}
        onPointerMove={(event) => {
          if (!held.current.has(`p${event.pointerId}`)) return;
          const deck = event.currentTarget.closest(".play-note-deck");
          const target = document
            .elementFromPoint(event.clientX, event.clientY)
            ?.closest<HTMLButtonElement>("button[data-note]");
          if (deck && target?.closest(".play-note-deck") === deck)
            press(`p${event.pointerId}`, Number(target.dataset.note));
        }}
        onPointerUp={(event) => release(`p${event.pointerId}`)}
        onPointerCancel={(event) => release(`p${event.pointerId}`)}
        onLostPointerCapture={(event) => release(`p${event.pointerId}`)}
        onClick={(event) => {
          if (event.detail === 0) {
            press("activate", note);
            release("activate");
          }
        }}
      >
        <strong>{swara.sa}</strong>
        <span>{swara.name}{noteOctave}</span>
        <kbd>{shortcuts[note].toUpperCase()}</kbd>
      </button>
    );
  }

  return (
    <Workspace>
      <WorkspaceSection id="player" label="Virtual flute" wide>
        <section className="flute-console">
          <div className="play-stage">
            <div className="play-readout" aria-live="polite">
              <span>{active === null ? "Ready to play" : "Playing"}</span>
              <h2>{selected.sa}</h2>
              <p>{selected.name}{octave}</p>
              <label className="play-octave" htmlFor="play-octave">
                Play range
                <select
                  id="play-octave"
                  value={base}
                  onChange={(event) => {
                    stop();
                    setLast(0);
                    setBase(Number(event.target.value));
                  }}
                >
                  <option value={60}>Lower · C4</option>
                  <option value={72}>Higher · C5</option>
                </select>
              </label>
            </div>
            <div className="play-instrument">
              <Flute pattern={selected.pattern} />
            </div>
          </div>

          <div className="play-fingering">
            <div>
              <span>Fingering</span>
              <p>{describeHoles(selected.pattern)}</p>
            </div>
            <div
              className="play-hole-key"
              aria-label={`Hole positions: ${describeHoles(selected.pattern)}`}
              role="img"
            >
              {Array.from(selected.pattern, (hole, index) => (
                <span key={index} aria-hidden="true">
                  <b className={`hole-${hole}`} />
                  {index + 1}
                </span>
              ))}
            </div>
          </div>

          <div className="play-instructions">
            <div>
              <h3>Choose a swara</h3>
              <p>Hold Shift or turn on continuous breath to sustain each note until the next.</p>
            </div>
            <button
              className="play-breath"
              type="button"
              aria-pressed={continuous}
              onClick={() => {
                if (continuous) breaths.current.clear();
                setBreath("toggle", !continuous);
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M3 8h9a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3"/>
              </svg>
              Continuous breath
              <span aria-hidden="true">{continuous ? "On" : "Off"}</span>
            </button>
          </div>

          <div className="play-note-deck" role="group" aria-label="Playable swaras">
          <div className="play-natural" role="group" aria-label="Natural swaras">
              {naturalNotes.map((note) => noteButton(note))}
            </div>
          <div className="play-altered" role="group" aria-label="Altered swaras">
              {alteredNotes.map((note) => noteButton(note, true))}
            </div>
          </div>
          <p className="play-key-hint">
            Hold a key or slide across notes. Hole 1 is closest to the blowing hole.
          </p>
          {error && <p className="play-error" role="alert">{error}</p>}
        </section>
      </WorkspaceSection>
      <WorkspaceSection id="metronome" label="Metronome" wide>
        <Metronome />
      </WorkspaceSection>
    </Workspace>
  );
}
