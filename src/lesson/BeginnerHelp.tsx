import { useEffect, useRef, useState } from "react";
const topics = {
  komal: [
    "What does komal mean?",
    "Komal means lowered. Komal Re sits one small pitch step (a semitone) below Re. On your C-natural flute, Re is D and komal Re is D♭. Ga, Dha, and Ni also have komal forms.",
  ],
  tivra: [
    "What is tivra Ma?",
    "Tivra means raised. Ma♯ is one semitone above Ma. With Sa set to C, Ma is F and tivra Ma is F♯. Compare them in the fingering guide.",
  ],
  swara: [
    "What are Sa, Re, and Ga?",
    "These are swaras, or musical notes. Sa is your starting pitch. With C as Sa, the first three notes are Sa (C), Re (D), and Ga (E).",
  ],
  cents: [
    "What do cents and the octave number mean?",
    "Cents show how far your pitch is from the nearest note. Zero is centered; 100 cents make a semitone. The number in C4 or C5 identifies the octave. C5 sounds one octave higher than C4.",
  ],
  target: [
    "Why hasn't the phrase moved to the next note?",
    "Compare Target with Heard, including the octave number. Hold the target within 20 cents for about a second. If you keep hearing the right note in a different octave, compare the two reference pitches on the Instrument page.",
  ],
  beat: [
    "How should I use the metronome?",
    "Start at 60 beats per minute. Count four clicks aloud, then try Sa on the first click and hold it for the next three. Lower the tempo whenever you need more time to move your fingers.",
  ],
} as const;
type Topic = keyof typeof topics;

export function BeginnerTip({ swara }: { swara?: string }) {
  const category = swara?.startsWith("komal")
    ? "komal"
    : swara === "Ma♯"
      ? "tivra"
      : undefined;
  const [topic, setTopic] = useState<Topic | null>(null);
  const seen = useRef(new Set<Topic>());
  useEffect(() => {
    if (!category || seen.current.has(category) || topic) return;
    const timer = window.setTimeout(() => {
      seen.current.add(category);
      setTopic(category);
    }, 350);
    return () => clearTimeout(timer);
  }, [category, topic]);
  useEffect(() => {
    if (!topic) return;
    const timer = window.setTimeout(() => setTopic(null), 14000);
    return () => clearTimeout(timer);
  }, [topic]);
  return (
    topic && (
      <aside className="beginner-tip" aria-label="Practice tip">
        <div role="status">
          <strong>{topics[topic][0]}</strong>
          <p>{topics[topic][1]}</p>
        </div>
        <button className="outline" onClick={() => setTopic(null)}>
          Dismiss
        </button>
      </aside>
    )
  );
}
export function LessonFaq() {
  return (
    <section className="card lesson-faq">
      <h2>Beginner questions</h2>
      {Object.entries(topics).map(([key, [question, answer]]) => (
        <details key={key}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </section>
  );
}
