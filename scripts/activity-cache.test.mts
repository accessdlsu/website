import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { readActivity, refreshActivity, interval } from "../src/lib/activityCache.ts";

test("one shared refresh per slot preserves the snapshot during outages", async t => {
  const sqlite = new DatabaseSync(":memory:");
  t.after(() => sqlite.close());
  const db = {
    prepare(sql: string) {
      const query = (args: number[]) => ({
        bind: (...values: number[]) => query(values),
        run: () => sqlite.prepare(sql).run(...args),
        async first(column?: string) {
          const row = sqlite.prepare(sql).get(...args);
          return column ? row?.[column] : row;
        },
      });
      return query([]);
    },
  } as unknown as D1Database;
  t.mock.property(process, "env", { ...process.env, GITHUB_APP_ID: "", ACCESS_PUBLIC_GITHUB_TOKEN: "test" });
  let now = 0;
  t.mock.method(Date, "now", () => now);
  const requests = t.mock.method(globalThis, "fetch", (url: string) =>
    now ? new Response(null, { status: 503 }) : Response.json(url.includes("search/") ? { items: [] } : []));
  assert.equal((await readActivity(db)).projects, null);
  await Promise.all([refreshActivity(db), refreshActivity(db)]);
  const snapshot = await readActivity(db);
  assert.deepEqual(snapshot.projects?.repos, []);
  assert.equal(requests.mock.callCount(), 3);
  now += interval;
  await refreshActivity(db);
  assert.deepEqual(await readActivity(db), snapshot);
  assert.equal(requests.mock.callCount(), 6);
});
