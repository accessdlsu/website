import assert from "node:assert/strict";
import test from "node:test";
import { getLocalSky, SKY_STOPS } from "../src/components/site/localSky.ts";

test("local sky blends through dawn and sunset and wraps at midnight", () => {
  assert.deepEqual(getLocalSky(0).colors, SKY_STOPS.night);
  assert.deepEqual(getLocalSky(1439).colors, SKY_STOPS.night);
  assert.deepEqual(getLocalSky(8 * 60).colors, SKY_STOPS.day);
  assert.deepEqual(getLocalSky(20 * 60).colors, SKY_STOPS.night);
  for (const hour of [5.5, 7, 17.5, 19]) {
    const sky = getLocalSky(hour * 60);
    assert.equal(sky.phase, hour < 12 ? "dawn" : "sunset");
    assert.ok(sky.colors.every(color => color.endsWith(" 50%)")));
  }
});
