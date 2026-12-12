// Render one articulated breath. The jet noise peaks before the resonant tone;
// the sustained harmonics follow breath pressure and fade with the release.
export function renderFluteNote(
  samples: Float32Array,
  rate: number,
  midi: number,
  phraseIndex: number,
) {
  const hz = 440 * 2 ** ((midi - 69) / 12);
  const turn = 2 * Math.PI;
  const duration = samples.length / rate;
  let phase = 0;
  let seed = 1 + midi * 139 + phraseIndex;
  let fastNoise = 0;
  let slowNoise = 0;
  const low = 1 - Math.exp((-turn * 750) / rate);
  const high = 1 - Math.exp((-turn * 4800) / rate);
  const breathPhase = phraseIndex * 1.7;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    fastNoise += high * (noise - fastNoise);
    slowNoise += low * (noise - slowNoise);
    const air = fastNoise - slowNoise;
    const attack = 1 - Math.exp(-Math.max(0, t - 0.012) / 0.035);
    const release = Math.min(1, (duration - t) / 0.12);
    const pressure = attack * release * release;
    const vibrato = Math.min(1, Math.max(0, t - 0.23) * 3);
    const cents =
      -10 * Math.exp(-t / 0.045) +
      4 * vibrato * Math.sin(turn * 4.7 * t + breathPhase);
    phase += (turn * hz * 2 ** (cents / 1200)) / rate;
    const brightness =
      pressure * (1 + 0.12 * Math.sin(turn * 2.1 * t + breathPhase));
    const bore =
      Math.sin(phase) +
      brightness *
        (0.24 * Math.sin(2 * phase + 0.3) +
          0.13 * Math.sin(3 * phase) +
          0.045 * Math.sin(4 * phase + 0.8) +
          0.025 * Math.sin(5 * phase));
    const jet =
      (1 - Math.exp(-t / 0.008)) *
      release *
      (0.12 * Math.exp(-t / 0.075) + 0.038 * pressure) *
      air;
    samples[i] =
      0.32 *
        pressure *
        bore *
        (1 + 0.018 * Math.sin(turn * 4.7 * t + breathPhase)) +
      jet;
  }
}
