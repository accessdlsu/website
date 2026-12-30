import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

const sql = new DatabaseSync(":memory:");
function migrate(name: string) {
  sql.exec(readFileSync(new URL("../database/" + name + ".sql", import.meta.url), "utf8"));
}
migrate("012_pixel_board");
migrate("013_expand_pixel_board");
sql.exec("INSERT INTO place_pixels VALUES (2999,1999,1)");
migrate("015_place_changes");

let session: { user: { email: string } } | undefined;
Object.assign(globalThis, {
  placeMocks: {
    auth: () => session,
    getDB: () => ({
      prepare: (query: string) => ({
        bind: (...args: import("node:sqlite").SQLInputValue[]) => ({
          all: () => ({ results: sql.prepare(query).all(...args) }),
          first: (key: string) => sql.prepare(query).get(...args)?.[key] ?? null,
        }),
      }),
    }),
  },
});
registerHooks({
  resolve(name, context, next) {
    if (name === "@/lib/auth" || name === "@/lib/db")
      return {
        url: "data:text/javascript,export const {auth,getDB}=globalThis.placeMocks",
        shortCircuit: true,
      };
    if (name === "@/lib/place") name = new URL("../src/lib/place.ts", import.meta.url).href;
    return next(name, context);
  },
});
const { GET } = await import("../src/app/api/place/route.ts");
const read = (query: string) => GET(new Request("https://example.org/api/place?" + query));
const sync = async (cursor: number) =>
  (await read("since=" + cursor)).json() as Promise<{
    pixels: { x: number; y: number; color: number }[];
    cursor: number;
    more: boolean;
    remaining: number;
  }>;

test("public sync includes seeded offscreen pixels, replacements and clears", async () => {
  const viewport = await read("x=0&y=0&width=1&height=1");
  assert.deepEqual(await viewport.json(), { pixels: [], remaining: 0 });
  const initial = await sync(0);
  assert.deepEqual(initial.pixels, [{ x: 2999, y: 1999, color: 1 }]);
  sql.exec(`INSERT OR REPLACE INTO place_pixels VALUES (2999,1999,2);
    UPDATE place_pixels SET color=3;`);
  const changed = await sync(initial.cursor);
  assert.deepEqual(changed.pixels, [{ x: 2999, y: 1999, color: 3 }]);
  sql.exec("DELETE FROM place_pixels");
  const cleared = await sync(changed.cursor);
  assert.deepEqual(cleared.pixels, [{ x: 2999, y: 1999, color: 0 }]);
  assert.deepEqual(await sync(cleared.cursor), {
    pixels: [],
    cursor: cleared.cursor,
    more: false,
    remaining: 0,
  });
});

test("pagination resumes after the last delivered row", async () => {
  sql.exec("DELETE FROM place_pixels; DELETE FROM place_changes;");
  sql.exec(`WITH RECURSIVE n(i) AS (SELECT 0 UNION ALL SELECT i+1 FROM n WHERE i<10000)
    INSERT INTO place_pixels SELECT i%1000,i/1000,1 FROM n ORDER BY i`);
  const first = await sync(0);
  assert.equal(first.pixels.length, 10000);
  assert.equal(first.more, true);
  const last = await sync(first.cursor);
  assert.equal(last.more, false);
  assert.ok(last.cursor > first.cursor);
  const keys = [...first.pixels, ...last.pixels].map(({ x, y }) => y * 3000 + x);
  assert.equal(keys.length, 10001);
  assert.equal(new Set(keys).size, keys.length);
});

test("rejects invalid cursors and returns only the current user's cooldown", async () => {
  for (const value of ["", "-1", "1.2", "9007199254740992", "0&since=1"])
    assert.equal((await read("since=" + value)).status, 400);
  sql.exec("INSERT INTO place_cooldowns VALUES ('a@example.org',unixepoch('subsec')+30,'private')");
  session = { user: { email: "A@example.org" } };
  const result = await sync(99999);
  assert.ok(result.remaining > 0 && result.remaining <= 30);
  assert.deepEqual(Object.keys(result).sort(), ["cursor", "more", "pixels", "remaining"]);
});
