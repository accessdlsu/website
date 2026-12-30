import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

const sql = new DatabaseSync(":memory:");
sql.exec(readFileSync(new URL("../database/021_contributions.sql", import.meta.url), "utf8"));
let email: string | undefined;
Object.assign(globalThis, {
  contributionMocks: {
    auth: () => ({ user: { email } }),
    getDB: () => ({
      prepare: (query: string) => ({
        bind: (...args: import("node:sqlite").SQLInputValue[]) => ({
          run: () => sql.prepare(query).run(...args),
        }),
      }),
    }),
  },
});
registerHooks({
  resolve(name, context, next) {
    if (name === "@/lib/auth" || name === "@/lib/db")
      return {
        url: "data:text/javascript,export const {auth,getDB}=globalThis.contributionMocks",
        shortCircuit: true,
      };
    if (name === "@/lib/contributions") name = new URL("../src/lib/contributions.ts", import.meta.url).href;
    return next(name, context);
  },
});
const route = await import("../src/app/api/members/contributions/route.ts");
const url = "https://github.com/org/project/pull/7";
async function send(value: unknown, method: "POST" | "DELETE" = "POST") {
  return (
    await route[method](
      new Request("https://example.org/api/members/contributions", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: value }),
      }),
    )
  ).status;
}

test("private tracking validates before fetching and preserves the last verified snapshot", async (t) => {
  const pr = { html_url: url, title: "Test", number: 7, merged: false, state: "open" };
  let status = 200;
  const fetchMock = t.mock.method(globalThis, "fetch", () => Response.json(pr, { status }));
  assert.equal(await send(url), 401);
  email = "one@dlsu.edu.ph.invalid";
  assert.equal(await send(url), 401);
  email = "ONE@dlsu.edu.ph";
  for (const invalid of [
    null,
    [url],
    url + "?x",
    url + "#x",
    url + "/files",
    url.replace("org", ".."),
    url.replace("github.com", "github.com@evil.test"),
    url.replace("7", "0"),
    url.replace("org", "%2f"),
  ])
    assert.equal(await send(invalid), 400);
  assert.equal(fetchMock.mock.callCount(), 0);
  assert.equal(await send(url), 204);
  const [endpoint, options] = fetchMock.mock.calls[0].arguments;
  assert.equal(endpoint, "https://api.github.com/repos/org/project/pulls/7");
  assert.equal(options?.redirect, "manual");
  pr.state = "closed";
  pr.merged = true;
  assert.equal(await send(url.toUpperCase() + "/"), 204);
  email = "two@dlsu.edu.ph";
  pr.merged = false;
  assert.equal(await send(url), 204);
  pr.html_url += "9";
  assert.equal(await send(url), 502);
  status = 301;
  assert.equal(await send(url), 404);
  status = 403;
  assert.equal(await send(url), 429);
  const rows = () =>
    sql
      .prepare("SELECT email, state FROM contributions ORDER BY email")
      .all()
      .map((row) => [row.email, row.state]);
  assert.deepEqual(rows(), [
    ["one@dlsu.edu.ph", "merged"],
    [email, "closed"],
  ]);
  assert.equal(await send(url, "DELETE"), 204);
  assert.deepEqual(rows(), [["one@dlsu.edu.ph", "merged"]]);
});
