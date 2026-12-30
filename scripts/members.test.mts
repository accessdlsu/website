import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

const db = new DatabaseSync(":memory:");
for (const name of ["005_create_events_tables", "007_add_attendance_and_tickets", "022_member_workspace"]) {
  db.exec(readFileSync("database/" + name + ".sql", "utf8"));
}
let email: string | null = "first@dlsu.edu.ph";
Object.assign(globalThis, {
  workspaceMocks: {
    auth: () => (email ? { user: { email } } : null),
    getDB: () => ({
      prepare: (query: string) => ({
        bind: (...args: import("node:sqlite").SQLInputValue[]) => ({
          first: () => db.prepare(query).get(...args),
          run: () => ({ meta: db.prepare(query).run(...args) }),
        }),
      }),
    }),
  },
});
registerHooks({
  resolve(name, context, next) {
    const code = {
      "@/lib/auth": "export const {auth}=globalThis.workspaceMocks",
      "@/lib/db": "export const {getDB}=globalThis.workspaceMocks",
      "@/lib/googleWallet": "export const generateTicketCode=()=>crypto.randomUUID()",
      "next/navigation": "export function redirect(url){throw new Error(url)}",
      "next/cache": "export function revalidatePath(){}",
    }[name];
    if (code) return { url: "data:text/javascript," + encodeURIComponent(code), shortCircuit: true };
    return next(name === "next/server" ? name + ".js" : name, context);
  },
});

const { updateWorkspace } = await import("../src/app/members/actions.ts");
const { POST, DELETE } = await import("../src/app/api/events/[id]/register/route.ts");
async function submit(fields: Record<string, string>, result: string) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  await assert.rejects(
    updateWorkspace(data),
    (error) => error instanceof Error && error.message.includes(result),
  );
}

test("profile privacy, planner validation and owner isolation", async () => {
  await submit({ action: "profile", name: "Member" }, "saved=profile");
  assert.equal(db.prepare("SELECT listed FROM member_profiles").get()?.listed, 0);
  await submit({ action: "profile", name: "Member", listed: "on" }, "saved=profile");
  assert.equal(db.prepare("SELECT listed FROM member_profiles").get()?.listed, 1);
  const task = { action: "add", course: "TEST", title: "Review", due: "2028-02-29" };
  await submit({ ...task, due: "2027-02-29" }, "error=invalid");
  await submit(task, "saved=add");
  email = "other@dlsu.edu.ph";
  await submit({ id: "1", action: "delete" }, "error=invalid");
  email = "first@dlsu.edu.ph";
  await submit({ id: "1", action: "complete" }, "saved=complete");
  assert.equal(db.prepare("SELECT done FROM study_tasks").get()?.done, 1);
  await submit({ id: "1", action: "reopen" }, "saved=reopen");
  await submit({ id: "1", action: "delete" }, "saved=delete");
  assert.equal(db.prepare("SELECT count(*) n FROM study_tasks").get()?.n, 0);
});

test("registration requires login, respects capacity and permits cancellation", async () => {
  db.exec(
    "INSERT INTO events(slug,title,date_start,created_by,status,capacity) VALUES ('demo','Example','2099-01-01','test','published',1)",
  );
  const context = { params: Promise.resolve({ id: "1" }) };
  const { NextRequest } = await import("next/server.js");
  const url = "https://example.org/api/events/1/register";
  const register = (data = {}) =>
    POST(new NextRequest(url, { method: "POST", body: JSON.stringify(data) }), context);
  email = null;
  assert.equal((await register()).status, 401);
  email = "a@dlsu.edu.ph";
  assert.equal((await register({ notes: "a".repeat(2001) })).status, 400);
  assert.equal((await register({ course: "CpE" })).status, 201);
  assert.equal((await register()).status, 409);
  email = "b@dlsu.edu.ph";
  assert.equal((await register()).status, 409);
  email = "a@dlsu.edu.ph";
  assert.equal((await DELETE(new NextRequest(url, { method: "DELETE" }), context)).status, 200);
  email = "b@dlsu.edu.ph";
  assert.equal((await register()).status, 201);
});
