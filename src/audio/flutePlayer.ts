import { renderFluteNote } from "./fluteVoice";

// Reuse the lesson timbre, keeping the breath attack and looping a crossfaded
// portion of the sustained sound for as long as the player holds a key.
export function createFlutePlayer() {
  const ctx = new AudioContext();
  const samples = new Map<number, AudioBuffer>();
  const crossfade = 0.035;
  let voice: {
    source: AudioBufferSourceNode;
    gain: GainNode;
    at: number;
    attack: number;
    fadeLevel: number;
    fadeStart: number;
    fadeEnd: number;
  } | undefined;

  // Keep the tail available so the next key can shorten it without a gain jump.
  function fade(now: number, start: number, duration: number) {
    if (!voice || now >= voice.fadeEnd) return;
    const { source, gain, at, attack, fadeStart, fadeEnd } = voice;
    const level = now < fadeStart
      ? (attack ? Math.min(1, (now - at) / attack) : 1)
      : voice.fadeLevel * (fadeEnd - now) / (fadeEnd - fadeStart);
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(level, now);
    if (start > now) gain.gain.linearRampToValueAtTime(1, start);
    voice.fadeLevel = start > now ? 1 : level;
    voice.fadeStart = start;
    voice.fadeEnd = start + duration;
    gain.gain.linearRampToValueAtTime(0, voice.fadeEnd);
    source.stop(voice.fadeEnd);
  }

  function release() {
    if (!voice || voice.fadeEnd !== Infinity) return;
    const now = ctx.currentTime;
    fade(now, Math.max(now, voice.at + 0.09), 0.25);
  }

  function play(midi: number) {
    let buffer = samples.get(midi);
    if (!buffer) {
      const rate = ctx.sampleRate;
      buffer = ctx.createBuffer(1, rate, rate);
      const data = buffer.getChannelData(0);
      renderFluteNote(data, rate, midi, 0);
      const blend = Math.round(0.035 * rate),
        start = Math.round(0.32 * rate),
        end = Math.round(0.8 * rate);
      for (let i = 0; i < blend; i++) {
        const mix = i / (blend - 1);
        data[end - blend + i] =
          data[end - blend + i] * (1 - mix) + data[start - blend + i] * mix;
      }
      samples.set(midi, buffer);
    }
    const source = ctx.createBufferSource(),
      gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = 0.32;
    source.loopEnd = 0.8;
    source.connect(gain).connect(ctx.destination);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    const at = ctx.currentTime;
    const connected = voice && at < voice.fadeStart + 0.09;
    const attack = connected ? crossfade : 0;
    if (voice && at < voice.fadeEnd) {
      fade(at, at, Math.min(connected ? crossfade : 0.065, voice.fadeEnd - at));
    }
    if (connected) {
      // A fingering change starts inside the sustained tone, skipping the puff of air.
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(1, at + attack);
    }
    source.start(at, connected ? source.loopStart : 0);
    voice = { source, gain, at, attack, fadeLevel: 1, fadeStart: Infinity, fadeEnd: Infinity };
    return ctx.state === "running" ? Promise.resolve() : ctx.resume();
  }
  return {
    play,
    release,
    stop() {
      const now = ctx.currentTime;
      fade(now, now, 0.02);
    },
    close() {
      release();
      void ctx.close();
    },
  };
}
