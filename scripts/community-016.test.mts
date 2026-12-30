import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { getCurrentAcademicYear } from "../src/lib/academicYear.ts";

const sql = new DatabaseSync(":memory:");
sql.exec(readFileSync("database/016_community.sql", "utf8"));
sql.exec(`INSERT INTO community_topics(kind,title,body,owner,author) VALUES
  ('room','A','B','a','A'), ('thread','A','B','a','A');
  CREATE TABLE members(email, name, academic_year, archived, status, card_edition);
  CREATE TABLE member_profiles(email, program, bio, listed);`);
sql.exec(readFileSync("database/029_plaza.sql", "utf8"));
assert.deepEqual(sql.prepare("SELECT place FROM community_topics ORDER BY id").all().map(r => r.place), ["campfire", "board"]);
sql.exec("DELETE FROM community_topics");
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
            first: () => query.includes("?1") ? stmt.get({ "?1": args[0], "?2": args[1] }) : stmt.get(...args),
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
    if (name.startsWith("@/lib/")) name = new URL("../src/" + name.slice(2) + ".ts", import.meta.url).href;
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
function call(api: Board, data: object, status?: number): Promise<{ id: number; topic: number }>;
function call(
  api: Board,
  data?: string,
  status?: number,
): Promise<{ id: number; place: string; reactions: object; myReaction: string | null; replyToAuthor: string | null; body: string; discord: string | null; attendees: number }[]>;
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
  await call(community, "?entry=" + id, 404);
  await call(tutoring, "?place=cafe", 400);
  await call(tutoring, { ...session, place: "cafe" }, 400);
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

test("plaza filters, replies, reactions, inbox and private cards", async () => {
  email = host;
  await call(community, { ...room, place: "library" }, 400);
  await call(community, "?place=unknown", 400);
  const { id, topic } = await call(community, { ...room, place: "cafe" }, 201);
  assert.equal(topic, id);
  const thread = await call(community, { ...room, kind: "thread" }, 201);
  assert.equal((await call(community)).length, 2);
  assert.equal((await call(community, "?place=board"))[0].id, thread.id);
  const cafe = await call(community, "?place=cafe");
  assert.equal(cafe.length, 1);
  assert.deepEqual(await call(community, "?entry=" + id), cafe[0]);
  email = peer;
  const post = await call(community, { action: "post", id, body: "Hello" }, 201);
  assert.equal(post.topic, id);
  const reaction = { action: "react", id: post.id, reaction: "heart" };
  await call(community, { ...reaction, reaction: "bad" }, 400);
  assert.equal((await call(community, reaction)).topic, id);
  email = host;
  assert.equal((await call(community, "?inbox=1"))[0].id, post.id);
  await call(community, reaction);
  await call(community, { ...reaction, reaction: "star" });
  const [rated] = await call(community, "?topic=" + id);
  assert.deepEqual(rated.reactions, { heart: 1, cheer: 0, star: 1 });
  assert.equal(rated.myReaction, "star");
  await call(community, { ...reaction, reaction: "" });
  const reply = { action: "post", id, body: "Hi", replyTo: post.id };
  await call(community, { ...reply, id: thread.id }, 404);
  const child = await call(community, reply, 201);
  const [answer, original] = await call(community, "?topic=" + id);
  assert.equal(answer.replyToAuthor, "Student");
  assert.equal(original.myReaction, null);
  assert.deepEqual(original.reactions, { heart: 1, cheer: 0, star: 0 });
  const card = "?card=" + post.id;
  await call(community, card, 404);
  sql.prepare("INSERT INTO members VALUES(?, 'Peer', ?, 0, 'active', NULL)").run(peer, getCurrentAcademicYear());
  sql.prepare("INSERT INTO member_profiles VALUES(?, 'ECE', 'About', 0)").run(peer);
  const profile = { name: "Peer", edition: "New Member", detail: "", bio: "" };
  assert.deepEqual(await call(community, card), profile);
  sql.exec("UPDATE member_profiles SET listed=1");
  assert.deepEqual(await call(community, card), { ...profile, detail: "ECE", bio: "About" });
  sql.exec("UPDATE members SET archived=1");
  await call(community, card, 404);
  await call(community, { action: "post", id, body: "unrelated" }, 201);
  const mention = await call(community, { action: "post", id, body: "Hello @student!" }, 201);
  email = peer;
  assert.deepEqual((await call(community, "?inbox=1")).map(p => p.id), [mention.id, child.id]);
  assert.equal((await call(community, { action: "deletePost", id: post.id })).topic, id);
  assert.equal((await call(community, "?topic=" + id)).find(p => p.id === child.id)?.replyToAuthor, null);
  assert.equal(sql.prepare("SELECT count(*) n FROM community_reactions").get()?.n, 0);
  email = host;
  assert.equal((await call(community, { action: "delete", id })).topic, id);
  await call(community, "?entry=" + id, 404);
  await call(community, { action: "delete", id: thread.id });
});
