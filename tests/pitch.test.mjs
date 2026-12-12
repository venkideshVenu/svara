import test from "node:test";
import assert from "node:assert/strict";
import { detectPitch, describePitch } from "../src/pitch.ts";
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
