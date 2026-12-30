import assert from "node:assert/strict";
import { initPreferences } from "../src/lib/init-prefs.ts";
import { runInNewContext } from "node:vm";
import test from "node:test";

test("restore supported preferences and reset across tabs", () => {
  const dataset = {};
  const saved = new Map([
    ["access-ui-theme", "dark"],
    ["access-ui-contrast", "high"],
    ["access-ui-language", "fil"],
    ["access-ui-motion", "reduce"],
    ["access-ui-textSize", "150"],
  ]);
  let storage: ((event: { key: string | null }) => void) | undefined;
  const window = {
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener: (name: string, listener: typeof storage) => {
      if (name === "storage") storage = listener;
    },
    dispatchEvent() {},
  };
  runInNewContext(`(${initPreferences.toString()})();`, {
    window,
    navigator: { languages: ["en-US"] },
    document: { documentElement: { dataset } },
    Event,
    localStorage: { getItem: (key: string) => saved.get(key) },
  });
  assert.deepEqual(dataset, {
    browserLanguage: "en",
    systemTheme: "dark",
    theme: "dark",
    contrast: "high",
    language: "fil",
    motion: "reduce",
    textSize: "150",
  });
  saved.clear();
  saved.set("access-ui-textSize", "9999");
  assert.ok(storage);
  storage({ key: null });
  assert.deepEqual(dataset, { systemTheme: "dark", browserLanguage: "en" });
});
