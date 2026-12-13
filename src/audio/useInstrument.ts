import { useEffect, useRef, useState } from "react";
import { renderFluteNote } from "./fluteVoice";
import { loadBansuriSample } from "./bansuriSamples";
import { describePitch, detectPitch } from "./pitch";

export function useInstrument() {
  const [state, setState] = useState<
    "idle" | "requesting" | "listening" | "playing"
  >("idle");
  const [pitch, setPitch] = useState<ReturnType<typeof describePitch> | null>(
    null,
  );
  const [error, setError] = useState("");
  const generation = useRef(0);
  const cleanup = useRef<() => void>(() => {});
  function release() {
    generation.current++;
    cleanup.current();
    cleanup.current = () => {};
  }
  useEffect(() => release, []);
  function stop() {
    release();
    setPitch(null);
    setState("idle");
  }
  async function start() {
    stop();
    setError("");
    setState("requesting");
    const token = generation.current;
    try {
      if (!navigator.mediaDevices?.getUserMedia)
        throw new Error(
          "Open the studio on HTTPS or localhost to enable the microphone.",
        );
      const ctx = new AudioContext();
      cleanup.current = () => {
        void ctx.close();
      };
      await ctx.resume();
      if (token !== generation.current) return;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      if (token !== generation.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      let timer = 0;
      cleanup.current = () => {
        clearInterval(timer);
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close();
      };
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      timer = window.setInterval(() => {
        analyser.getFloatTimeDomainData(samples);
        const hz = detectPitch(samples, ctx.sampleRate);
        setPitch(hz ? describePitch(hz) : null);
      }, 80);
      stream.getAudioTracks()[0].onended = () => {
        if (token === generation.current) {
          stop();
          setError("Microphone disconnected. Connect it and try again.");
        }
      };
      setState("listening");
    } catch (e) {
      if (token !== generation.current) return;
      stop();
      setError(
        e instanceof DOMException && e.name === "NotAllowedError"
          ? "Microphone access is off. Allow access in your browser and try again."
          : e instanceof Error
            ? e.message
            : "Microphone unavailable. Please try again.",
      );
    }
  }
  async function play(notes: number[]) {
    stop();
    setError("");
    const token = generation.current;
    try {
      const ctx = new AudioContext();
      cleanup.current = () => {
        void ctx.close();
      };
      setState("playing");
      await ctx.resume();
      if (token !== generation.current) return;
      const voices = await Promise.all(notes.map(async (midi, i) => {
        const duration = i === notes.length - 1 ? 0.94 : 0.77;
        let buffer: AudioBuffer;
        let playbackRate = 1;
        try {
          ({ buffer, playbackRate } = await loadBansuriSample(ctx, midi));
        } catch {
          buffer = ctx.createBuffer(
            1,
            Math.ceil(ctx.sampleRate * duration),
            ctx.sampleRate,
          );
          renderFluteNote(buffer.getChannelData(0), ctx.sampleRate, midi, i);
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = playbackRate;
        const gain = ctx.createGain();
        source.connect(gain).connect(ctx.destination);
        return { source, gain, duration };
      }));
      if (token !== generation.current) return;
      const startTime = ctx.currentTime + 0.02;
      voices.forEach(({ source, gain, duration }, i) => {
        const noteStart = startTime + i * 0.79;
        gain.gain.setValueAtTime(1, noteStart);
        gain.gain.setValueAtTime(1, noteStart + duration - 0.09);
        gain.gain.linearRampToValueAtTime(0, noteStart + duration);
        source.start(noteStart);
        source.stop(noteStart + duration);
        if (i === voices.length - 1)
          source.onended = () => {
            if (token === generation.current) stop();
          };
      });
    } catch {
      if (token === generation.current) {
        stop();
        setError("Audio playback unavailable. Please try again.");
      }
    }
  }
  return { state, pitch, error, start, stop, play };
}
