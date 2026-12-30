import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { initPreferences } from "../src/lib/init-prefs.ts";
import { languageOf, translator } from "../src/lib/locale.ts";
import { getCmsNav, getSiteNav } from "../src/components/site/navConfig.ts";

function catalog(code: string): Record<string, string> {
  return JSON.parse(readFileSync(new URL("../src/lib/locales/" + code + ".json", import.meta.url), "utf8"));
}

test("Chinese dictionaries cover the same keys and supported language values are restricted", () => {
  assert.deepEqual(Object.keys(catalog("zh-Hans")), Object.keys(catalog("zh-Hant")));
  assert.equal(languageOf("fil"), "fil");
  assert.equal(languageOf("invalid"), "en");
});

for (const code of ["zh-Hans", "zh-Hant"] as const) {
  test(code + " restores before hydration and covers public and CMS navigation", () => {
    const root = { lang: "en", dataset: {} };
    runInNewContext(`(${initPreferences.toString()})();`, {
      document: { documentElement: root },
      navigator: { languages: ["en"] },
      Event,
      localStorage: { getItem: (key: string) => (key === "access-ui-language" ? code : null) },
      window: {
        matchMedia: () => ({ matches: false, addEventListener() {} }),
        dispatchEvent() {},
        addEventListener() {},
      },
    });
    assert.equal(root.lang, code);
    const t = translator(catalog(code), languageOf(code));
    for (const entry of [...getSiteNav(code), ...getCmsNav(code)]) {
      const labels = [
        entry.label,
        ...(entry.dropdownContent ?? []).flatMap((group) => [
          group.title,
          ...group.items.map((item) => item.label),
        ]),
      ];
      for (const label of labels) assert.match(t(label), /\p{Script=Han}/u, label);
    }
    assert.equal(t("ACCESS"), "ACCESS");
    assert.equal(t("  ACCESS! "), "  ACCESS! ");
    for (const [source, translated] of Object.entries(catalog(code))) {
      if (/\bACCESS\b/.test(source)) assert.ok(translated.includes("ACCESS"), source);
    }
    assert.equal(t("  Language "), code === "zh-Hans" ? "  语言 " : "  語言 ");
    assert.equal(t("student@dlsu.edu.ph"), "student@dlsu.edu.ph");
    assert.equal(t("January 2027"), "2027年1月");
  });
}

test("browser language follows supported preferences unless explicitly set", () => {
  for (const [languages, saved, expected] of [
    [["fr", "zh-HK"], null, "zh-Hant"],
    [["zh-CN"], null, "zh-Hans"],
    [["tl-PH"], null, "fil"],
    [["fil-PH"], "en", "en"],
    [["fr"], null, "en"],
  ] as const) {
    const root = { lang: "", dataset: {} };
    runInNewContext("(" + initPreferences.toString() + ")();", {
      document: { documentElement: root },
      navigator: { languages },
      Event,
      localStorage: { getItem: (key: string) => key === "access-ui-language" ? saved : null },
      window: {
        matchMedia: () => ({ matches: false, addEventListener() {} }),
        dispatchEvent() {},
        addEventListener() {},
      },
    });
    assert.equal(root.lang, expected);
  }
});
