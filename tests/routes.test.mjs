import test from "node:test";
import assert from "node:assert/strict";
import { build } from "vite";
import { routes, legacyDestination } from "../src/app/routes.ts";

test("every page builds a standalone HTML document with its own entry script", async () => {
  const result = await build({ logLevel: "silent", build: { write: false } });
  const files = new Map(result.output.map((file) => [file.fileName, file]));
  const entries = new Set();
  for (const route of Object.values(routes)) {
    const html = files.get(route.path.slice(1) + "index.html")?.source;
    assert.equal(typeof html, "string", route.path);
    assert.ok(html.includes("<title>" + route.label + " · Svara</title>"));
    const entry = html.match(/<script\b[^>]*\bsrc="\/([^"]+)"/)?.[1];
    assert.equal(files.get(entry)?.type, "chunk");
    entries.add(entry);
  }
  assert.equal(entries.size, Object.keys(routes).length);
});
test("old bookmarks resolve only to known app pages", () => {
  for (const [id, route] of Object.entries(routes))
    assert.equal(legacyDestination("#" + id), route.path);
  for (const hash of ["", "#unknown", "#constructor", "#https://example.org"])
    assert.equal(legacyDestination(hash), null);
});
