import { useEffect, useRef, useState } from "react";

import { MetronomeModel } from "./MetronomeModel";

const defaults = { bpm: 60, beats: 4, volume: 35, accent: true };
function loadSettings() {
  try {
    const value = JSON.parse(localStorage.getItem("svara-metronome") ?? "{}");
    function number(key: "bpm" | "beats" | "volume", min: number, max: number) {
      return Number.isInteger(value[key]) &&
        value[key] >= min &&
        value[key] <= max
        ? Number(value[key])
        : defaults[key];
    }
    return {
      bpm: number("bpm", 30, 240),
      beats: number("beats", 1, 8),
      volume: number("volume", 0, 100),
      accent: typeof value.accent === "boolean" ? value.accent : true,
    };
  } catch {
    return defaults;
  }
}

export function Metronome({
  settingsOpen = false,
}: { settingsOpen?: boolean } = {}) {
  const [settings, setSettings] = useState(loadSettings);
  const config = useRef(settings);
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(-1);
  const [error, setError] = useState("");
  const angle = useRef<() => number>(() => 0);
  const dispose = useRef<() => void>(() => {});
  useEffect(() => {
    config.current = settings;
    try {
      localStorage.setItem("svara-metronome", JSON.stringify(settings));
    } catch {
      /* Storage is optional. */
    }
  }, [settings]);
  useEffect(() => () => dispose.current(), []);
  function stop() {
    dispose.current();
    setRunning(false);
    setBeat(-1);
  }
  async function start() {
    setError("");
    let active = true;
    try {
      const ctx = new AudioContext();
      const flashes = new Set<number>();
      let timer = 0;
      dispose.current = () => {
        active = false;
        angle.current = () => 0;
        clearInterval(timer);
        flashes.forEach((id) => clearTimeout(id));
        void ctx.close();
        dispose.current = () => {};
      };
      setRunning(true);
      await ctx.resume();
      if (!active) return;
      let next = ctx.currentTime + 0.02;
      let index = 0;
      let direction = 1;
      let swings: { at: number; duration: number; direction: number }[] = [];
      angle.current = () => {
        const now = ctx.currentTime;
        const swing =
          swings[swings.length - 1]?.at <= now
            ? swings[swings.length - 1]
            : swings[swings.length - 2];
        if (!swing) return 0;
        const progress = Math.min(1, (now - swing.at) / swing.duration);
        return swing.direction * 0.42 * Math.cos(Math.PI * progress);
      };
      function schedule() {
        if (next < ctx.currentTime) next = ctx.currentTime + 0.01;
        while (next < ctx.currentTime + 0.1) {
          const { bpm, beats, accent, volume } = config.current;
          const current = index % beats;
          if (volume) {
            const oscillator = ctx.createOscillator();
            const gain = ctx.createGain();
            oscillator.frequency.value = current === 0 && accent ? 1450 : 920;
            gain.gain.setValueAtTime(0, next);
            gain.gain.linearRampToValueAtTime(volume / 350, next + 0.002);
            gain.gain.exponentialRampToValueAtTime(0.0001, next + 0.032);
            oscillator.connect(gain).connect(ctx.destination);
            oscillator.start(next);
            oscillator.stop(next + 0.035);
          }
          const id = window.setTimeout(
            () => {
              flashes.delete(id);
              setBeat(current);
            },
            Math.max(0, (next - ctx.currentTime) * 1000),
          );
          flashes.add(id);
          swings = [
            ...swings.slice(-1),
            { at: next, duration: 60 / bpm, direction },
          ];
          direction *= -1;
          next += 60 / bpm;
          index = current + 1;
        }
      }
      schedule();
      timer = window.setInterval(schedule, 25);
    } catch {
      if (active) {
        stop();
        setError(
          "The metronome could not start. Check your audio output and try again.",
        );
      }
    }
  }
  return (
    <section className="card metro">
      <div className="metro-display">
        <MetronomeModel running={running} bpm={settings.bpm} angle={angle} />
        <div className="metro-controls">
          <div className="card-title">
            <h2>Metronome</h2>
            <strong>{settings.bpm} BPM</strong>
          </div>
          <p>
            Play one note per beat. Use headphones or set the click volume to
            zero when practicing with the microphone.
          </p>
          <div className="beats" aria-label={settings.beats + " beats per bar"}>
            {Array.from({ length: settings.beats }, (_, i) => (
              <span key={i} className={beat === i ? "pulse" : ""}>
                {i + 1}
              </span>
            ))}
          </div>
          <button className="primary" onClick={running ? stop : start}>
            {running ? "Stop metronome" : "Start metronome"}
          </button>
        </div>
      </div>
      <details open={settingsOpen}>
        <summary>Metronome settings</summary>
        <div className="metro-settings">
          <label>
            Tempo · {settings.bpm} BPM
            <input
              id="metronome-tempo"
              name="tempo"
              type="range"
              min="30"
              max="240"
              value={settings.bpm}
              onChange={(e) =>
                setSettings({ ...settings, bpm: Number(e.target.value) })
              }
            />
          </label>
          <label>
            Beats per bar
            <select
              id="metronome-beats"
              name="beats-per-bar"
              value={settings.beats}
              onChange={(e) =>
                setSettings({ ...settings, beats: Number(e.target.value) })
              }
            >
              {Array.from({ length: 8 }, (_, i) => (
                <option key={i}>{i + 1}</option>
              ))}
            </select>
          </label>
          <label>
            Click volume · {settings.volume}%
            <input
              id="metronome-volume"
              name="click-volume"
              type="range"
              min="0"
              max="100"
              value={settings.volume}
              onChange={(e) =>
                setSettings({ ...settings, volume: Number(e.target.value) })
              }
            />
          </label>
          <label>
            <input
              id="metronome-accent"
              name="accent-first-beat"
              type="checkbox"
              checked={settings.accent}
              onChange={(e) =>
                setSettings({ ...settings, accent: e.target.checked })
              }
            />{" "}
            Accent the first beat
          </label>
        </div>
      </details>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
