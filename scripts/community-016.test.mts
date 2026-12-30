import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

const sql = new DatabaseSync(":memory:");
sql.exec(readFileSync("database/016_community.sql", "utf8"));
sql.exec(`CREATE TABLE officers(id, name, email, position, archived);
  INSERT INTO officers VALUES(1,'Mod','mod@dlsu.edu.ph','Chair',0)`);
let email: string | null | undefined;
Object.assign(globalThis, {
  communityMocks: {
    auth: () => email && { user: { email, name: "Student" } },
    getDB: () => ({
      prepare(query: string) {
        const stmt = sql.prepare(query);
        return {
          bind: (...args: import("node:sqlite").SQLInputValue[]) => ({
            first: () => stmt.get(...args),
            all: () => ({ results: stmt.all(...args) }),
            run: () => stmt.run(...args),
          }),
        };
      },
    }),
  },
});
registerHooks({
  resolve(name, context, next) {
    if (["@/lib/auth", "@/lib/db"].includes(name))
      return {
        url: "data:text/javascript,export const {auth,getDB}=globalThis.communityMocks",
        shortCircuit: true,
      };
    if (name === "@/lib/requireOfficer") name = new URL("../src/lib/requireOfficer.ts", import.meta.url).href;
    if (name.endsWith("/handler")) name += ".ts";
    if (["next/server", "next/navigation"].includes(name)) name += ".js";
    return next(name, context);
  },
});
const community = await import("../src/app/api/members/community/route.ts");
const tutoring = await import("../src/app/api/academics/mentorship/route.ts");
const host = "host@dlsu.edu.ph",
  peer = "peer@dlsu.edu.ph";
type Board = typeof community | typeof tutoring;
function call(api: Board, data: object, status?: number): Promise<{ id: number }>;
function call(
  api: Board,
  data?: string,
  status?: number,
): Promise<{ body: string; discord: string | null; attendees: number }[]>;
async function call(api: Board, data?: string | object, status = 200): Promise<unknown> {
  const post = typeof data === "object";
  const req = new Request(
    "https://example.org/" + (post ? "" : (data ?? "")),
    post
      ? {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  const res = await api[post ? "POST" : "GET"](req);
  assert.equal(res.status, status);
  const result = await res.json();
  assert.ok(!JSON.stringify(result).includes("@dlsu.edu.ph"));
  return result;
}
const room = { action: "create", title: "Review", body: "Questions", kind: "room" };

test("both boards require DLSU sign-in for reads and writes", async () => {
  for (email of [null, "guest@other.org"]) {
    for (const api of [community, tutoring]) {
      await call(api, undefined, email ? 403 : 401);
      await call(api, room, email ? 403 : 401);
    }
  }
});

test("rooms and threads isolate posts and enforce authorship, moderation and cascades", async () => {
  email = host;
  await call(community, { ...room, owner: peer }, 400);
  await call(community, { ...room, body: " " }, 400);
  const { id } = await call(community, room, 201);
  const thread = await call(community, { ...room, kind: "thread" }, 201);
  email = peer;
  const post = await call(community, { action: "post", id, body: "Hi" }, 201);
  assert.equal((await call(community, "?topic=" + id))[0].body, "Hi");
  assert.deepEqual(await call(community, "?topic=" + thread.id), []);
  await call(community, { action: "delete", id }, 403);
  email = host;
  await call(community, { action: "deletePost", id: post.id }, 403);
  email = "mod@dlsu.edu.ph";
  await call(community, { action: "deletePost", id: post.id });
  await call(community, { action: "post", id, body: "Reply" }, 201);
  await call(community, { action: "delete", id: thread.id });
  email = host;
  await call(community, { action: "delete", id });
  assert.equal(sql.prepare("SELECT count(*) n FROM community_posts").get()?.n, 0);
});

test("Discord links are restricted to hosts and participants", async () => {
  email = host;
  const session = {
    ...room,
    kind: "session",
    starts: Math.floor(Date.now() / 1000) + 600,
    discord: "https://discord.gg/abc",
  };
  for (const discord of [
    "http://discord.gg/abc",
    "https://discord.gg.evil/a",
    "https://discord.com@evil/invite/test",
    "https://discord.gg/../x",
  ])
    await call(tutoring, { ...session, discord }, 400);
  await call(tutoring, { ...session, starts: 1 }, 400);
  const { id } = await call(tutoring, session, 201);
  assert.equal((await call(tutoring))[0].discord, session.discord);
  await call(community, { action: "delete", id }, 403);
  await call(community, { action: "post", id, body: "x" }, 404);
  email = peer;
  assert.equal((await call(tutoring))[0].discord, null);
  await call(tutoring, { action: "join", id });
  await call(tutoring, { action: "join", id }, 409);
  const [joined] = await call(tutoring);
  assert.equal(joined.discord, session.discord);
  assert.equal(joined.attendees, 1);
  await call(tutoring, { action: "leave", id });
  assert.equal((await call(tutoring))[0].discord, null);
  await call(tutoring, { action: "join", id });
  email = host;
  await call(tutoring, { action: "delete", id });
  assert.equal(sql.prepare("SELECT count(*) n FROM community_attendees").get()?.n, 0);
});
