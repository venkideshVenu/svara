const samples = [
  { midi: 72, cents: -4, url: "/audio/bansuri/sa-c5.mp3" },
  { midi: 74, cents: 3, url: "/audio/bansuri/re-d5.mp3" },
  { midi: 76, cents: -11, url: "/audio/bansuri/ga-e5.mp3" },
  { midi: 77, cents: -9, url: "/audio/bansuri/ma-f5.mp3" },
  { midi: 78, cents: -29, url: "/audio/bansuri/tivra-ma-fs5.mp3" },
  { midi: 79, cents: -6, url: "/audio/bansuri/pa-g5.mp3" },
  { midi: 81, cents: -13, url: "/audio/bansuri/dha-a5.mp3" },
  { midi: 83, cents: -7, url: "/audio/bansuri/ni-b5.mp3" },
  { midi: 84, cents: -8, url: "/audio/bansuri/sa-c6.mp3" },
] as const;

const decoded = new WeakMap<AudioContext, Map<string, Promise<AudioBuffer>>>();

function makeLoopable(context: AudioContext, source: AudioBuffer) {
  const buffer = context.createBuffer(1, source.length, source.sampleRate);
  const input = source.getChannelData(0);
  const output = buffer.getChannelData(0);
  output.set(input);
  const start = Math.round(0.22 * source.sampleRate);
  const end = Math.min(Math.round(0.86 * source.sampleRate), source.length - 1);
  const blend = Math.min(Math.round(0.045 * source.sampleRate), (end - start) >> 2);
  for (let i = 0; i < blend; i++) {
    const mix = i / (blend - 1);
    const tail = end - blend + i;
    output[tail] = output[tail] * (1 - mix) + output[start + i] * mix;
  }
  return buffer;
}

export async function loadBansuriSample(context: AudioContext, midi: number) {
  const sample = samples.reduce((closest, candidate) =>
    Math.abs(candidate.midi - midi) < Math.abs(closest.midi - midi)
      ? candidate
      : closest,
  );
  let cache = decoded.get(context);
  if (!cache) {
    cache = new Map();
    decoded.set(context, cache);
  }
  let pending = cache.get(sample.url);
  if (!pending) {
    pending = fetch(sample.url)
      .then((response) => {
        if (!response.ok) throw new Error(`Could not load ${sample.url}`);
        return response.arrayBuffer();
      })
      .then((bytes) => context.decodeAudioData(bytes))
      .then((buffer) => makeLoopable(context, buffer));
    cache.set(sample.url, pending);
  }
  return {
    buffer: await pending,
    playbackRate:
      2 ** ((midi - sample.midi) / 12 - sample.cents / 1200),
  };
}
