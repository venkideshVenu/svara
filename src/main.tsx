import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Flute } from "./Flute";
import { Icon } from "./Icon";
import { useInstrument } from "./audio";
import "./style.css";
import { BeginnerTip, LessonFaq } from "./BeginnerHelp";
import { Metronome } from "./Metronome";
import { LiveFlute } from "./LiveFlute";
import { swaras, describeHoles } from "./swaras";

const notes = [0, 2, 4, 5, 6, 7, 9, 11].map((offset) => ({
  ...swaras[offset],
  offset,
}));
const phrase = [0, 1, 0];
const pages = ["Studio", "Live Listen", "Lessons", "Instrument"] as const;
const slug = (page: string) => page.toLowerCase().replaceAll(" ", "-");
type Page = (typeof pages)[number];
function readPage(): Page {
  return pages.find((p) => slug(p) === location.hash.slice(1)) || "Studio";
}
function readStored(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Practice also works without storage. */
  }
}
function App() {
  const [page, setPage] = useState<Page>(readPage);
  const audio = useInstrument();
  const [selected, select] = useState(0);
  const [base, setBase] = useState(
    readStored("svara-octave") === "4" ? 60 : 72,
  );
  const [step, setStep] = useState<number | null>(null);
  const [completed, setCompleted] = useState(
    readStored("svara-phrase") === "yes",
  );
  const [held, setHeld] = useState(0);
  const steadyStart = useRef<{ midi: number; at: number } | null>(null);
  const [steadySeconds, setSteadySeconds] = useState(0);
  const since = useRef<number | null>(null);
  const note = notes[selected];
  const { pitch, state } = audio;
  const listening = state === "listening";
  useEffect(() => {
    function onHash() {
      audio.stop();
      setStep(null);
      setPage(readPage());
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    if (
      step === null ||
      step >= phrase.length ||
      !pitch ||
      pitch.midi !== base + notes[phrase[step]].offset ||
      Math.abs(pitch.cents) > 20
    ) {
      since.current = null;
      setHeld(0);
      return;
    }
    const now = performance.now();
    since.current ??= now;
    const elapsed = now - since.current;
    setHeld(Math.min(1, elapsed / 700));
    if (elapsed >= 700) {
      since.current = null;
      setHeld(0);
      setStep(step + 1);
      if (step + 1 === phrase.length) {
        audio.stop();
        setCompleted(true);
        save("svara-phrase", "yes");
      }
    }
  }, [pitch, step, base]);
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
  const intro = (
    <section className="hero">
      <div className="hero-copy">
        <span className="eyebrow">
          <i /> BEGINNER LESSON
        </span>
        <h2>
          Find your first <em>Sa.</em>
        </h2>
        <p>
          Learn the fingering, hear the note, and play along
          <br className="desktop" /> with your C natural bansuri.
        </p>
        <a className="light-button" href="#lessons">
          <Icon name="play" size={14} /> Start lesson{" "}
          <Icon name="arrow" size={16} />
        </a>
      </div>
      <Flute />
    </section>
  );
  const chart = (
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
            }}
          >
            {n.sa} <small>{n.name}</small>
          </button>
        ))}
      </div>
      <div
        className="fingerboard"
        role="img"
        aria-label={note.sa + " · " + describeHoles(note.pattern)}
      >
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className={
              note.pattern[i] === "c"
                ? "covered"
                : note.pattern[i] === "h"
                  ? "half"
                  : ""
            }
          />
        ))}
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
  );
  const tuner = (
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
  return (
    <>
      <header>
        <div className="topbar">
          <a className="brand" href="#studio">
            <span className="brandmark">
              <Icon name="wave" size={24} />
            </span>
            Svara<span className="branddot">.</span>
          </a>
          <nav aria-label="Main navigation">
            {pages.map((p, i) => (
              <a
                href={"#" + slug(p)}
                key={p}
                aria-current={page === p ? "page" : undefined}
              >
                <Icon
                  name={(["grid", "wave", "book", "music"] as const)[i]}
                  size={16}
                />
                {p}
              </a>
            ))}
          </nav>
          <span className="keybadge">
            <i /> C natural
          </span>
        </div>
      </header>
      <main>
        <div className="heading">
          <span className="eyebrow">
            <span className="rule" /> BANSURI STUDIO
          </span>
          <h1>
            {page === "Studio"
              ? "Practice room"
              : page === "Lessons"
                ? "Your first lesson"
                : page === "Live Listen"
                  ? "Live Listen"
                  : "Your instrument"}
          </h1>
          <p>
            {page === "Studio"
              ? "Tune in, explore your flute, and build a little practice each day."
              : page === "Lessons"
                ? "Take your time. A single clear note is a good place to begin."
                : page === "Live Listen"
                  ? "Play one note at a time to see its swara, pitch accuracy, and fingering."
                  : "Explore the shape, sound, and fingerings of your bansuri."}
          </p>
        </div>
        {audio.error && (
          <div role="alert" className="alert">
            {audio.error}
          </div>
        )}
        {page === "Studio" && (
          <>
            {intro}
            <div className="section-title">
              <h2>Practice tools</h2>
              <span className="section-line" />
            </div>
            <div className="cards">
              <article className="card">
                <span className="eyebrow">MICROPHONE PRACTICE</span>
                <h2>Live Listen</h2>
                <p>
                  See the notes you play and follow their fingerings on your
                  bansuri.
                </p>
                <a className="primary" href="#live-listen">
                  <Icon name="mic" /> Open Live Listen
                </a>
              </article>
              {chart}
            </div>
          </>
        )}
        {page === "Live Listen" && (
          <div className="live-layout">
            <LiveFlute
              pitch={pitch}
              base={base}
              listening={listening}
              tuner={tuner}
            />
          </div>
        )}
        {page === "Instrument" && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <span className="eyebrow">
                  <i /> INSTRUMENT STUDY
                </span>
                <h2>
                  C natural <em>bansuri.</em>
                </h2>
                <p>
                  Six finger holes, counted from the blowing hole. This guide
                  uses Hindustani fingering.
                </p>
              </div>
              <Flute />
            </section>
            <div className="cards below">
              {chart}
              <article className="card">
                <h2>Reference octave</h2>
                <p>
                  Match the reference to the Sa on your flute. Try both and
                  choose the one closest to your comfortable playing pitch.
                </p>
                <label htmlFor="octave">Reference Sa</label>
                <select
                  id="octave"
                  value={base}
                  onChange={(e) => {
                    audio.stop();
                    setBase(Number(e.target.value));
                    save("svara-octave", e.target.value === "60" ? "4" : "5");
                  }}
                >
                  <option value={60}>C4 · Lower</option>
                  <option value={72}>C5 · Higher</option>
                </select>
                <button
                  className="outline"
                  onClick={() => void audio.play([base])}
                >
                  <Icon name="sound" /> Hear reference Sa
                </button>
              </article>
            </div>
          </>
        )}
        {page === "Lessons" && (
          <>
            <article className="lesson card">
              <span className="eyebrow">FIRST SOUND</span>
              <h2>Make a clear Sa</h2>
              <ol>
                <li>
                  Rest the blowing hole just below your lower lip. Let your
                  shoulders relax.
                </li>
                <li>
                  Cover the three finger holes nearest the blowing hole. Leave
                  the other three open.
                </li>
                <li>
                  Shape a small opening with your lips and blow gently across
                  the far edge. If you hear air, slowly roll the flute a little
                  toward or away from you.
                </li>
              </ol>
              <button
                className="outline"
                onClick={() => void audio.play([base])}
              >
                <Icon name="sound" /> Hear Sa
              </button>
            </article>
            <div className="cards below">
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
                      {notes[n].sa}
                    </span>
                  ))}
                </div>
                <p role="status">
                  {step === 3
                    ? "Phrase complete. You played all three notes in tune."
                    : step !== null
                      ? "Target: " +
                        notes[phrase[step]].sa +
                        " · " +
                        notes[phrase[step]].name +
                        (base === 60 ? 4 : 5)
                      : completed
                        ? "Previously completed on this device."
                        : "Listen once, then try the phrase."}
                </p>
                {step !== null && step < 3 && (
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
                      void audio.play(
                        phrase.map((n) => base + notes[n].offset),
                      );
                    }}
                  >
                    <Icon name="sound" /> Hear phrase
                  </button>
                  <button
                    className="primary"
                    onClick={() => {
                      if (step !== null && step < 3) {
                        setStep(null);
                        audio.stop();
                      } else {
                        setStep(0);
                        void audio.start();
                      }
                    }}
                  >
                    {step !== null && step < 3
                      ? "End exercise"
                      : step === 3
                        ? "Try again"
                        : "Practice phrase"}
                  </button>
                </div>
              </article>
              <LiveFlute
                pitch={pitch}
                base={base}
                listening={listening}
                target={
                  step !== null && step < phrase.length
                    ? notes[phrase[step]].sa +
                      " · " +
                      notes[phrase[step]].name +
                      (base === 60 ? 4 : 5)
                    : undefined
                }
              />
              {tuner}
            </div>
          </>
        )}
        {page !== "Instrument" && <Metronome key={page} />}
        {page === "Lessons" && <LessonFaq />}
        <BeginnerTip
          swara={
            page === "Studio" || page === "Instrument" ? note.sa : pitch?.swara
          }
        />
        <footer>
          <span>Svara · Bansuri practice studio</span>
          <span>
            <i /> Audio stays on your device
          </span>
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
