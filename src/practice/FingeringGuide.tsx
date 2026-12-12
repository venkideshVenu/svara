import { useState } from "react";
import { Flute } from "../flute/Flute";
import { Icon } from "../ui/Icon";
import { BeginnerTip } from "../lesson/BeginnerHelp";
import { notes } from "./notes";
import type { PracticeProps } from "../app/mount";
export function FingeringGuide({
  audio,
  base,
}: Pick<PracticeProps, "audio" | "base">) {
  const [selected, select] = useState(() => {
    try {
      const index = Number(sessionStorage.getItem("svara-fingering"));
      return Number.isInteger(index) && notes[index] ? index : 0;
    } catch {
      return 0;
    }
  });
  const note = notes[selected];
  return (
    <>
      <article className="card finger">
        <div className="card-title">
          <span className="tile ochre">
            <Icon name="layers" />
          </span>
          <h2>Fingering guide</h2>
        </div>
        <p>
          Ma♯ is tivra Ma, the raised Ma. Hear it next to Ma and compare the top
          hole.
        </p>
        <div className="tabs" aria-label="Select a note">
          {notes.map((n, i) => (
            <button
              key={n.sa}
              aria-pressed={selected === i}
              className={selected === i ? "active" : ""}
              onClick={() => {
                audio.stop();
                select(i);
                try {
                  sessionStorage.setItem("svara-fingering", String(i));
                } catch {
                  /* Storage is optional. */
                }
              }}
            >
              {n.sa} <small>{n.name}</small>
            </button>
          ))}
        </div>
        <div className="live-model">
          <Flute pattern={note.pattern} />
        </div>
        <div className="legend">
          <span>● &nbsp;Covered</span>
          <span>◐ &nbsp;Half-covered</span>
          <span>○ &nbsp;Open</span>
        </div>
        <button
          className="outline"
          onClick={() => void audio.play([base + note.offset])}
        >
          <Icon name="sound" size={16} /> Hear {note.sa}{" "}
          <span>
            · {note.name}
            {base === 60 ? 4 : 5}
          </span>
        </button>
      </article>
      <BeginnerTip swara={note.sa} />
    </>
  );
}
