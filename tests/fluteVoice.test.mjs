import test from "node:test";
import assert from "node:assert/strict";
import { renderFluteNote } from "../src/audio/fluteVoice.ts";
import { detectPitch } from "../src/audio/pitch.ts";

test("flute references sustain their lesson pitch and release cleanly", () => {
  for (const rate of [44100, 48000]) {
    for (const midi of [60, 62, 72, 74, 78, 83]) {
      const signal = new Float32Array(Math.ceil(rate * 0.77));
      renderFluteNote(signal, rate, midi, 1);
      assert.equal(signal[0], 0);
      assert.ok(Math.abs(signal.at(-1)) < 0.001);
      assert.ok(signal.every((x) => Number.isFinite(x) && Math.abs(x) < 1));
      for (const time of [0.15, 0.45, 0.62]) {
        const from = Math.floor(time * rate);
        const heard = detectPitch(signal.subarray(from, from + 2048), rate);
        const target = 440 * 2 ** ((midi - 69) / 12);
        assert.ok(heard && Math.abs(1200 * Math.log2(heard / target)) < 10);
      }
    }
  }
});
