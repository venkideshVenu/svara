import { useState, useRef, useEffect } from "react";
import { swaras } from "../music/swaras";
import { readStored, save } from "../app/storage";
import type { useInstrument } from "../audio/useInstrument";
export const phrase = [0, 2, 0].map((offset) => ({
  ...swaras[offset],
  offset,
}));
const holdMs = 700;
const toleranceCents = 20;
export function usePhrase(
  audio: ReturnType<typeof useInstrument>,
  base: number,
) {
  const { pitch } = audio;
  const [step, setStep] = useState<number | null>(null);
  const [completed, setCompleted] = useState(
    () => readStored("svara-phrase") === "yes",
  );
  const [held, setHeld] = useState(0);
  const since = useRef<number | null>(null);
  useEffect(() => {
    if (
      step === null ||
      step >= phrase.length ||
      !pitch ||
      pitch.midi !== base + phrase[step].offset ||
      Math.abs(pitch.cents) > toleranceCents
    ) {
      since.current = null;
      setHeld(0);
      return;
    }
    const now = performance.now();
    since.current ??= now;
    const elapsed = now - since.current;
    setHeld(Math.min(1, elapsed / holdMs));
    if (elapsed >= holdMs) {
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
  return { step, setStep, completed, held };
}
