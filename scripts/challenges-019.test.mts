import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

const sql = new DatabaseSync(":memory:");
sql.exec(readFileSync(new URL("../database/019_challenges.sql", import.meta.url), "utf8"));
const officer = "chair@example.org";
const member = "member@example.org";
sql.exec(`CREATE TABLE officers (id, name, email, position, archived);
  INSERT INTO officers VALUES (1, 'Chair', '${officer}', 'Chair', 0)`);

let email: string | undefined;
Object.assign(globalThis, {
  challengeMocks: {
    auth: () => (email ? { user: { email } } : null),
    getDB: () => ({
      prepare(query: string) {
        const stmt = sql.prepare(query);
        return {
          bind: (...args: import("node:sqlite").SQLInputValue[]) => ({
            first: () => stmt.get(...args) ?? null,
            run: () => ({ meta: stmt.run(...args) }),
          }),
        };
      },
    }),
  },
});
registerHooks({
  resolve(name, context, next) {
    if (name === "@/lib/auth" || name === "@/lib/db")
      return {
        url: "data:text/javascript,export const {auth,getDB}=globalThis.challengeMocks",
        shortCircuit: true,
      };
    if (name.startsWith("@/lib/")) name = new URL("../src/" + name.slice(2) + ".ts", import.meta.url).href;
    if (name.endsWith("/input")) name += ".ts";
    if (name === "next/server" || name === "next/navigation") name += ".js";
    return next(name, context);
  },
});
const { POST: manage } = await import("../src/app/api/officers/challenges/route.ts");
const { POST: submit } = await import("../src/app/api/events/competitions/route.ts");
const { certificate } = await import("../src/app/events/competitions/certificate.ts");

async function check(handler: typeof manage, body: unknown, status: number) {
  const response = await handler(
    new Request("https://example.org", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
  assert.equal(response.status, status, await response.text());
}

test("only another officer can award the current evidence once", async () => {
  const project = {
    action: "create",
    kind: "project",
    title: "Build",
    instructions: "Show work",
    steps: "Plan\nBuild",
    badge: "Design",
    points: "25",
  };
  const work = { id: "1", evidence: "My work", email: officer, status: "approved" };
  const row = () => {
    assert.ok(email);
    const record = sql.prepare("SELECT * FROM challenge_submissions WHERE email = ?").get(email);
    assert.ok(record && typeof record.id === "string");
    return { id: record.id };
  };
  await check(submit, work, 401);
  email = member;
  await check(manage, project, 403);
  email = officer;
  await check(manage, { ...project, steps: "One" }, 400);
  await check(manage, { ...project, points: "1.5" }, 400);
  await check(manage, project, 201);
  await check(manage, { ...project, kind: "competition" }, 201);
  await check(submit, { ...work, id: "2" }, 200);
  await check(manage, { action: "approve", id: row().id }, 409);
  email = member;
  await check(submit, { ...work, evidence: " " }, 400);
  await check(submit, work, 200);
  await check(submit, work, 409);
  const old = row().id;
  assert.equal(await certificate(old), null);
  email = officer;
  await check(manage, { action: "return", id: old }, 200);
  email = member.toUpperCase();
  await check(submit, work, 200);
  const id = row().id;
  email = officer;
  await check(manage, { action: "approve", id: old }, 409);
  await check(manage, { action: "close", id: "1" }, 200);
  await check(manage, { action: "approve", id }, 200);
  await check(manage, { action: "approve", id }, 409);
  await check(manage, { action: "return", id }, 409);
  assert.equal(await certificate(id), null);
  await check(submit, work, 409);
  email = member;
  assert.equal((await certificate(id))?.badge, "Design");
  assert.equal(
    sql
      .prepare(
        `SELECT SUM(c.points) AS points FROM challenge_submissions s
    JOIN challenges c ON c.id = s.challenge_id WHERE s.email = ? AND s.status = 'approved'`,
      )
      .get(email)?.points,
    25,
  );
});
