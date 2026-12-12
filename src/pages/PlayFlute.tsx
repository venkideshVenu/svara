import { useCallback, useEffect, useRef, useState } from "react";
import type { PracticeProps } from "../app/mount";
import { createFlutePlayer } from "../audio/flutePlayer";
import { Flute } from "../flute/Flute";
import { describeHoles, swaras } from "../music/swaras";
import { Metronome } from "../metronome/Metronome";
import { Workspace, WorkspaceSection } from "../app/Workspace";
import "./play-flute.css";

const shortcuts = [
  "a",
  "w",
  "s",
  "e",
  "d",
  "f",
  "t",
  "g",
  "y",
  "h",
  "u",
  "j",
  "k",
];
const naturals = [0, 2, 4, 5, 7, 9, 11, 12];
const raised = [
  { note: 1, column: 2 },
  { note: 3, column: 4 },
  { note: 6, column: 8 },
  { note: 8, column: 10 },
  { note: 10, column: 12 },
];

export default function PlayFlute({ base }: PracticeProps) {
  const player = useRef<ReturnType<typeof createFlutePlayer> | null>(null);
  const held = useRef(new Map<string, number>());
  const [active, setActive] = useState<number | null>(null),
    [last, setLast] = useState(0);
  const [error, setError] = useState("");
  const stop = useCallback(() => {
    held.current.clear();
    player.current?.release();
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
  const release = useCallback(
    (input: string) => {
      const keys = held.current;
      const wasLast = Array.from(keys.keys()).at(-1) === input;
      if (!keys.delete(input) || !wasLast) return;
      const previous = Array.from(keys.values()).at(-1);
      if (previous === undefined) {
        player.current?.release(0.12);
        setActive(null);
      } else sound(previous);
    },
    [sound],
  );
  useEffect(() => {
    function down(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.isComposing
      )
        return;
      if (
        event.target instanceof Element &&
        event.target.closest("input,select,textarea,[contenteditable=true]")
      )
        return;
      const key = event.key.toLowerCase(),
        note = shortcuts.indexOf(key);
      if (note < 0) return;
      event.preventDefault();
      if (!event.repeat) press(key, note);
    }
    function up(event: KeyboardEvent) {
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
  }, [press, release, stop]);
  const swara = swaras[last % 12],
    octave = Math.floor((base + last) / 12) - 1;
  function key(note: number, column: number, upper: boolean) {
    const n = swaras[note % 12];
    return (
      <button
        key={note}
        type="button"
        data-note={note}
        className={upper ? "altered" : "natural"}
        style={{ gridColumn: column + " / span 2", gridRow: upper ? 1 : 2 }}
        data-playing={active === note || undefined}
        aria-label={
          "Play " + n.sa + " · " + n.name + (Math.floor((base + note) / 12) - 1)
        }
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          press("p" + e.pointerId, note);
        }}
        onPointerMove={(e) => {
          if (!held.current.has("p" + e.pointerId)) return;
          const target = document
            .elementFromPoint(e.clientX, e.clientY)
            ?.closest<HTMLButtonElement>("button[data-note]");
          if (target && target.parentElement === e.currentTarget.parentElement)
            press("p" + e.pointerId, Number(target.dataset.note));
        }}
        onPointerUp={(e) => release("p" + e.pointerId)}
        onPointerCancel={(e) => release("p" + e.pointerId)}
        onLostPointerCapture={(e) => release("p" + e.pointerId)}
        onClick={(e) => {
          if (e.detail === 0) {
            press("activate", note);
            release("activate");
          }
        }}
      >
        <strong>{n.sa}</strong>
        <span>
          {n.name}
          {Math.floor((base + note) / 12) - 1}
        </span>
        <kbd>{shortcuts[note].toUpperCase()}</kbd>
      </button>
    );
  }
  return (
    <Workspace page="play-flute">
      <WorkspaceSection id="player" label="Virtual flute" wide>
        <section className="flute-console">
          <div className="play-stage">
            <div>
              <small>{active === null ? "Selected note" : "Playing"}</small>
              <h2>{swara.sa}</h2>
              <p>
                {swara.name}
                {octave}
              </p>
            </div>
            <Flute pattern={swara.pattern} />
          </div>
          <p className="play-holes">{describeHoles(swara.pattern)}</p>
          <div
            className="play-keys"
            role="group"
            aria-label="Playable flute notes"
          >
            {raised.map(({ note, column }) => key(note, column, true))}
            {naturals.map((n, i) => key(n, 1 + i * 2, false))}
          </div>
          {error && <p role="alert">{error}</p>}
        </section>
      </WorkspaceSection>
      <WorkspaceSection id="metronome" label="Metronome" wide>
        <Metronome />
      </WorkspaceSection>
    </Workspace>
  );
}
