import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

const db = new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("../database/020_ace.sql", import.meta.url), "utf8"));
let email: string | undefined;
let response: unknown;
let calls = 0;
Object.assign(globalThis, {
  aceMocks: {
    auth: async () => ({ user: { email } }),
    getDB: async () => ({
      prepare: (sql: string) => ({ bind: (key: string) => ({ first: () => db.prepare(sql).get(key) }) }),
    }),
    getCloudflareContext: async () => ({
      env: {
        AI: {
          run(model: string, options: { messages: { content: string }[] }) {
            calls++;
            assert.match(model, /^@cf\//);
            assert.equal(options.messages[1].content, "Study topic");
            assert.ok(email && !JSON.stringify(options).includes(email));
            return { response };
          },
        },
      },
    }),
  },
});
const hooks = registerHooks({
  resolve(name, context, next) {
    if (["@/lib/auth", "@/lib/db", "@opennextjs/cloudflare"].includes(name)) {
      return {
        shortCircuit: true,
        url: "data:text/javascript,export const {auth,getDB,getCloudflareContext}=globalThis.aceMocks",
      };
    }
    return next(name === "./study" ? "./study.ts" : name, context);
  },
});
const { POST } = await import("../src/app/api/academics/ace/route.ts");
hooks.deregister();

function post(mode = "ask", prompt = "Study topic", type = "application/json") {
  return POST(
    new Request("https://example.org/api/academics/ace", {
      method: "POST",
      headers: { "Content-Type": type },
      body: JSON.stringify({ mode, prompt }),
    }),
  );
}

test("DLSU gate, validation, generation and daily quota", async () => {
  assert.equal((await post()).status, 401);
  email = "student@dlsu.edu.ph.example";
  assert.equal((await post()).status, 403);
  email = "student@dlsu.edu.ph";
  assert.equal((await post("other")).status, 400);
  assert.equal((await post("ask", "  ")).status, 400);
  assert.equal((await post("ask", "a".repeat(4001))).status, 400);
  assert.equal((await post("ask", "a".repeat(26000))).status, 400);
  assert.equal((await post("ask", "x", "text/plain")).status, 415);
  assert.equal(calls, 0);
  response = "Answer";
  const answer = await post();
  assert.match(answer.headers.get("cache-control") ?? "", /no-store/);
  assert.deepEqual(await answer.json(), { answer: response });
  const questions = Array.from({ length: 5 }, (_, i) => ({
    question: "Question " + i,
    choices: ["A", "B", "C", "D"],
    correct: i % 4,
    explanation: "Reason",
  }));
  response = { questions };
  assert.deepEqual(await (await post("quiz")).json(), { questions });
  response = JSON.stringify(response);
  assert.deepEqual(await (await post("quiz")).json(), { questions });
  for (const invalid of [
    "bad JSON",
    { questions: [] },
    ...[
      { correct: 4 },
      { choices: ["A", "a", "C", "D"] },
      { explanation: "" },
      { question: "Question 1" },
    ].map((change) => ({ questions: [{ ...questions[0], ...change }, ...questions.slice(1)] })),
  ]) {
    response = invalid;
    assert.equal((await post("quiz")).status, 503);
  }
  response = " ";
  assert.equal((await post()).status, 503);
  email = email.toUpperCase();
  assert.equal((await post()).status, 429);
  assert.equal(calls, 10);
  response = "Answer";
  db.exec("UPDATE ace_usage SET utc_day = '2000-01-01'");
  assert.equal((await post()).status, 200);
  assert.equal(db.prepare("SELECT attempts FROM ace_usage").get()?.attempts, 1);
  db.close();
});
