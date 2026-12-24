import { test } from "node:test";
import assert from "node:assert/strict";
import { artwork } from "../../src/components/vma-showcase/art.mjs";

test("every non-WebGL slide renders an SVG including the final telemedicine slide", () => {
  for (let index = 1; index < 6; index++) {
    const scene = artwork(index, "/vma-showcase/", null);
    assert.match(scene, /^<svg /);
    assert.match(scene, /<\/svg>$/);
    assert.doesNotMatch(scene, /href="[^"]+\.(jpg|png)"/);
  }
  assert.match(artwork(5, "/vma-showcase/", null), /CLINIC QUEUE/);
});
