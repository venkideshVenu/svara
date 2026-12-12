import test from "node:test";
import assert from "node:assert/strict";
import { detectPitch, describePitch } from "../src/audio/pitch.ts";
for (const rate of [44100, 48000]) {
  test("identifies pitched tones at " + rate + " Hz", () => {
    for (const hz of [196, 261.63, 523.25, 587.33, 1046.5, 1760]) {
      const data = Float32Array.from(
        { length: 2048 },
        (_, i) =>
          0.25 * Math.sin((2 * Math.PI * i * hz) / rate) +
          0.15 * Math.sin((4 * Math.PI * i * hz) / rate),
      );
      const heard = detectPitch(data, rate);
      assert.ok(heard && Math.abs(1200 * Math.log2(heard / hz)) < 5);
    }
  });
}
test("ignores silence and labels sharps and flats relative to nearest note", () => {
  assert.equal(detectPitch(new Float32Array(2048), 48000), null);
  assert.equal(describePitch(523.25).swara, "Sa");
  assert.equal(describePitch(580).cents < 0, true);
});

test("maps both reference octaves to six-hole patterns and marks raised Ma", async () => {
  const { fingeringFor } = await import("../src/music/swaras.ts");
  for (const base of [60, 72]) {
    assert.equal(fingeringFor(base - 5, base), "cccccc");
    assert.equal(fingeringFor(base + 5, base), "hooooo");
    assert.equal(fingeringFor(base + 6, base), "oooooo");
    assert.equal(fingeringFor(base + 18, base), "oooooo");
    assert.equal(fingeringFor(base + 19, base), undefined);
    const pitch = describePitch(440 * 2 ** ((base + 6 - 69) / 12));
    assert.deepEqual([pitch.swara, pitch.name], ["Ma♯", "F♯"]);
  }
});
