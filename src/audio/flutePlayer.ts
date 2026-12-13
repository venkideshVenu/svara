import { renderFluteNote } from "./fluteVoice";
import { loadBansuriSample } from "./bansuriSamples";

// Reuse the lesson timbre, keeping the breath attack and looping a crossfaded
// portion of the sustained sound for as long as the player holds a key.
export function createFlutePlayer() {
  const ctx = new AudioContext();
  const samples = new Map<number, AudioBuffer>();
  let request = 0;
  let voice:
    { source: AudioBufferSourceNode; gain: GainNode; at: number } | undefined;
  function release(minimum = 0) {
    request++;
    if (!voice) return;
    const { source, gain, at } = voice;
    const end = Math.max(ctx.currentTime, at + minimum);
    gain.gain.setValueAtTime(1, end);
    gain.gain.linearRampToValueAtTime(0, end + 0.045);
    source.stop(end + 0.05);
    voice = undefined;
  }
  async function play(midi: number) {
    release();
    const token = request;
    const resume = ctx.state === "running" ? Promise.resolve() : ctx.resume();
    let buffer: AudioBuffer;
    let playbackRate = 1;
    try {
      ({ buffer, playbackRate } = await loadBansuriSample(ctx, midi));
    } catch {
      buffer = samples.get(midi)!;
      if (!buffer) {
        const rate = ctx.sampleRate;
        buffer = ctx.createBuffer(1, rate, rate);
        const data = buffer.getChannelData(0);
        renderFluteNote(data, rate, midi, 0);
        const blend = Math.round(0.035 * rate);
        const start = Math.round(0.32 * rate);
        const end = Math.round(0.8 * rate);
        for (let i = 0; i < blend; i++) {
          const mix = i / (blend - 1);
          data[end - blend + i] =
            data[end - blend + i] * (1 - mix) + data[start - blend + i] * mix;
        }
        samples.set(midi, buffer);
      }
      // Keep the procedural voice available if sample files cannot be fetched.
    }
    if (token !== request) return;
    const source = ctx.createBufferSource(),
      gain = ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.value = playbackRate;
    source.loop = true;
    source.loopStart = 0.22;
    source.loopEnd = Math.min(0.86, buffer.duration - 0.08);
    source.connect(gain).connect(ctx.destination);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    const at = ctx.currentTime;
    source.start(at);
    voice = { source, gain, at };
    await resume;
  }
  return {
    play,
    release,
    close() {
      release();
      void ctx.close();
    },
  };
}
