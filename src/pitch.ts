const names = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const swaras = [
  "Sa",
  "komal Re",
  "Re",
  "komal Ga",
  "Ga",
  "Ma",
  "tivra Ma",
  "Pa",
  "komal Dha",
  "Dha",
  "komal Ni",
  "Ni",
];

export function describePitch(hz: number) {
  const exact = 69 + 12 * Math.log2(hz / 440);
  const midi = Math.round(exact);
  return {
    midi,
    name: names[midi % 12],
    swara: swaras[midi % 12],
    octave: Math.floor(midi / 12) - 1,
    cents: Math.round((exact - midi) * 100),
    hz,
  };
}

// YIN cumulative mean normalized difference, with sub-sample interpolation.
export function detectPitch(
  samples: Float32Array,
  rate: number,
): number | null {
  const count = Math.min(Math.floor(rate / 100), samples.length >> 1);
  let energy = 0;
  for (const x of samples) energy += x * x;
  if (energy / samples.length < 0.000025) return null;
  const diff = new Float32Array(count);
  let sum = 0;
  for (let lag = 1; lag < count; lag++) {
    let d = 0;
    for (let i = 0; i < count; i++) d += (samples[i] - samples[i + lag]) ** 2;
    sum += d;
    diff[lag] = sum ? (d * lag) / sum : 1;
    const peak = lag - 1;
    if (peak > rate / 2500 && diff[peak] < 0.12 && diff[lag] >= diff[peak]) {
      const a = diff[peak - 1],
        b = diff[peak],
        c = diff[lag];
      const curve = a + c - 2 * b;
      return rate / (peak + (curve ? (a - c) / (2 * curve) : 0));
    }
  }
  return null;
}
