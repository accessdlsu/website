import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

const sql = new DatabaseSync(":memory:");
sql.exec(readFileSync(new URL("../database/017_polls.sql", import.meta.url), "utf8"));
sql.exec(`CREATE TABLE members(email, academic_year, archived, status);
  CREATE TABLE officers(id, name, email, position, archived);
  INSERT INTO officers VALUES(1, 'Officer', 'officer@dlsu.edu.ph', 'Chair', 0)`);

let email: string | undefined;
const db = {
  prepare(query: string) {
    const stmt = sql.prepare(query);
    const bind = (...args: import("node:sqlite").SQLInputValue[]) => ({
      first: () => stmt.get(...args) ?? null,
      all: () => ({ results: stmt.all(...args) }),
      run: () => ({ meta: stmt.run(...args) }),
    });
    return { bind, ...bind() };
  },
} as unknown as Parameters<typeof openPolls>[0];
Object.assign(globalThis, { pollMocks: { auth: () => email && { user: { email } }, getDB: () => db } });
registerHooks({
  resolve(name, context, next) {
    if (name === "@/lib/auth" || name === "@/lib/db")
      return {
        url: "data:text/javascript,export const {auth,getDB}=globalThis.pollMocks",
        shortCircuit: true,
      };
    if (name.startsWith("@/lib/")) name = new URL("../src/" + name.slice(2) + ".ts", import.meta.url).href;
    if (name === "next/server" || name === "next/navigation") name += ".js";
    return next(name, context);
  },
});

const { POST: officer } = await import("../src/app/api/officers/polls/route.ts");
const { POST: member } = await import("../src/app/api/members/polls/route.ts");
const { openPolls, officerPolls, resultsFor } = await import("../src/lib/polls.ts");
const { getCurrentAcademicYear } = await import("../src/lib/academicYear.ts");
const admin = "officer@dlsu.edu.ph";
const voter = "member@dlsu.edu.ph";
const create = { action: "create", question: "Which day?", choices: ["Monday", "Friday"] };
const vote = { id: 1, answer: "Monday" };

async function post(handler: typeof officer, data: unknown, status: number, origin = "https://example.org") {
  const response = await handler(
    new Request("https://example.org", {
      method: "POST",
      headers: { "Content-Type": "application/json", origin },
      body: JSON.stringify(data),
    }),
  );
  assert.equal(response.status, status, await response.text());
}

test("private poll lifecycle, enrollment and one response per account", async () => {
  await post(member, vote, 401);
  await post(officer, create, 401);
  email = voter;
  await post(officer, create, 403);
  await post(member, vote, 403);
  sql.prepare("INSERT INTO members VALUES (?, ?, 0, 'active')").run(voter, getCurrentAcademicYear());
  email = admin;
  await post(officer, create, 400, "https://other.org");
  await post(officer, { ...create, choices: ["A", " a "] }, 400);
  await post(officer, create, 201);
  assert.deepEqual((await openPolls(db, voter)).results, []);
  email = voter;
  await post(member, vote, 409);
  email = admin;
  await post(officer, { action: "open", id: 1 }, 200);
  email = voter;
  await post(member, { ...vote, answer: "Sunday" }, 409);
  await post(member, { ...vote, email: admin }, 400);
  await post(member, vote, 201);
  email = voter.toUpperCase();
  await post(member, { ...vote, answer: "Friday" }, 409);
  const [visible] = (await openPolls(db, email)).results;
  assert.deepEqual(Object.keys(visible), ["id", "question", "choices", "answered"]);
  assert.equal(visible.answered, 1);
  email = admin;
  await post(officer, { action: "close", id: 1 }, 200);
  await post(officer, { action: "open", id: 1 }, 409);
  assert.deepEqual((await openPolls(db, voter)).results, []);
  assert.deepEqual(await resultsFor(db, (await officerPolls(db)).results[0], Number.MAX_SAFE_INTEGER), [
    "Monday — 1",
    "Friday — 0",
  ]);
});

test("survey feedback stays out of the member projection", async () => {
  email = admin;
  await post(officer, { action: "create", question: "Suggestions?", choices: null }, 201);
  const survey = (await officerPolls(db)).results[0];
  const { id } = survey;
  await post(officer, { action: "open", id }, 200);
  email = "survey@dlsu.edu.ph";
  sql.prepare("INSERT INTO members VALUES (?, ?, 1, 'active')").run(email, getCurrentAcademicYear());
  await post(member, { id, answer: "Private" }, 403);
  sql.prepare("UPDATE members SET archived = 0 WHERE email = ?").run(email);
  await post(member, { id, answer: "  " }, 400);
  await post(member, { id, answer: "x".repeat(2001) }, 400);
  await post(member, { id, answer: "Private" }, 201);
  assert.doesNotMatch(JSON.stringify(await openPolls(db, email)), /Private/);
  const [row] = await resultsFor(db, survey, Number.MAX_SAFE_INTEGER);
  assert.deepEqual(Object.keys(row), ["id", "answer"]);
  assert.ok(typeof row === "object");
  assert.equal(row.answer, "Private");
});
