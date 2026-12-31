import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

const sql = new DatabaseSync(":memory:");
sql.exec(readFileSync(new URL("../database/014_announcements.sql", import.meta.url), "utf8"));
sql.exec(readFileSync(new URL("../database/028_broadcasts.sql", import.meta.url), "utf8"));
sql.exec(`CREATE TABLE officers (id, name, email, position, archived);
  INSERT INTO officers VALUES (1, 'Officer', 'officer@example.org', 'Chair', 0)`);

let session: { user: { email: string } } | null | undefined;
const auth = () => session;
const getDB = () => ({
  prepare(query: string) {
    const stmt = sql.prepare(query);
    return {
      bind: (...args: import("node:sqlite").SQLInputValue[]) => ({ first: () => stmt.get(...args) ?? null }),
      all: () => ({ results: stmt.all() }),
    };
  },
});

Object.assign(globalThis, { announcementMocks: { auth, getDB } });
registerHooks({
  resolve(name, context, next) {
    if (name === "@/lib/auth" || name === "@/lib/db")
      return {
        url: "data:text/javascript,export const {auth,getDB}=globalThis.announcementMocks",
        shortCircuit: true,
      };
    if (name === "@/lib/googleDrive")
      return { url: "data:text/javascript,export const getGoogleDriveWriteToken=async()=>'mock'", shortCircuit: true };
    if (name.startsWith("@/lib/")) name = new URL("../src/" + name.slice(2) + ".ts", import.meta.url).href;
    if (name.endsWith("/handler")) name += ".ts";
    if (name === "next/server" || name === "next/navigation") name += ".js";
    return next(name, context);
  },
});

const { GET: active } = await import("../src/app/api/announcements/route.ts");
const { GET, POST } = await import("../src/app/api/officers/announcements/route.ts");
const { PATCH, DELETE } = await import("../src/app/api/officers/announcements/[id]/route.ts");
const context = (id: number | string) => ({ params: Promise.resolve({ id: String(id) }) });
const body = {
  title: "News",
  message: "Hello",
  kind: "general",
  url: "",
  popup: 0,
  published: 1,
  starts_at: 0,
  ends_at: null,
  priority: 0,
  featured: 0,
  attachment: "",
  event_at: null,
};
const request = (changes = {}) =>
  new Request("https://example.org", { method: "POST", body: JSON.stringify({ ...body, ...changes }) });
const officer = { user: { email: "officer@example.org" } };

test("broadcast migration preserves legacy records and revisions", () => {
  const legacy = new DatabaseSync(":memory:");
  legacy.exec(readFileSync(new URL("../database/014_announcements.sql", import.meta.url), "utf8"));
  legacy.prepare(
    "INSERT INTO announcements (title, message, kind, url, popup, published, starts_at, ends_at, revision) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).run("Legacy", "Draft", "general", "", 0, 0, 10, null, 4);
  legacy.exec(readFileSync(new URL("../database/028_broadcasts.sql", import.meta.url), "utf8"));
  assert.deepEqual({ ...legacy.prepare("SELECT id, title, published, revision, priority, featured, attachment, event_at FROM announcements").get() }, {
    id: 1,
    title: "Legacy",
    published: 0,
    revision: 4,
    priority: 0,
    featured: 0,
    attachment: "",
    event_at: null,
  });
});

test("all officer endpoints enforce authentication and membership", async () => {
  for (const [user, status] of [
    [null, 401],
    [{ user: { email: "other@example.org" } }, 403],
  ] as const) {
    session = user;
    for (const route of [GET, POST, PATCH, DELETE]) {
      const response = await route(request(), context(1));
      assert.equal(response.status, status);
      assert.equal(typeof ((await response.json()) as { error: string }).error, "string");
    }
  }
});

test("reject invalid fields and server-managed values", async () => {
  session = officer;
  for (const change of [
    { url: "//host" },
    { url: "http://host" },
    { url: "/" + "x".repeat(2048) },
    { title: " " },
    { title: "x".repeat(101) },
    { message: "x".repeat(2001) },
    { kind: "other" },
    { kind: "invalid" },
    { popup: true },
    { published: 2 },
    { priority: 2 },
    { featured: -1 },
    { attachment: "http://host" },
    { attachment: "//host" },
    { starts_at: 1.5 },
    { ends_at: 0 },
    { event_at: 1.5 },
    Object.fromEntries([...Object.entries(body).filter(([key]) => key !== "event_at"), ["unexpected", 1]]),
    { revision: 1 },
    { starts_at: 253402300800 },
    { ends_at: 253402300800 },
    { id: 1 },
    { url: undefined },
  ]) {
    assert.equal((await POST(request(change))).status, 400);
  }
  assert.equal((await DELETE(request(), context("1x"))).status, 400);
});

test("CRUD, revision and public visibility", async () => {
  session = officer;
  const now = Math.floor(Date.now() / 1000);
  for (const change of [
    { published: 0 },
    { starts_at: 253402300799 },
    { url: "/expired", ends_at: now },
    { url: "/info", ends_at: 253402300799 },
    { kind: "event" },
  ]) {
    assert.equal((await POST(request(change))).status, 201);
  }
  const list = async (route: () => Promise<Response>) =>
    ((await (await route()).json()) as { announcements: { id: number; url: string; revision: number }[] })
      .announcements;
  assert.equal((await list(GET)).length, 5);
  session = null;
  assert.equal((await active()).headers.get("cache-control"), "no-store");
  const rows = await list(active);
  assert.deepEqual(
    rows.map((row) => row.url),
    ["/events", "/info"],
  );
  assert.equal(rows[0].revision, 1);
  const archive = await list(() => active(new Request("https://example.org/api/announcements?archive=1")));
  assert.deepEqual(archive.map((row) => row.url), ["/expired"]);
  session = officer;
  const target = context(rows[0].id);
  const edited = await PATCH(request({ published: 0, url: "https://example.org" }), target);
  assert.equal(((await edited.json()) as { announcement: { revision: number } }).announcement.revision, 2);
  assert.equal((await list(active)).length, 1);
  assert.equal((await DELETE(request(), target)).status, 200);
  assert.equal((await list(GET)).length, 4);
  assert.equal((await DELETE(request(), target)).status, 404);
  assert.equal((await PATCH(request(), target)).status, 404);

  const featured = await POST(request({
    kind: "achievement",
    priority: 1,
    featured: 1,
    attachment: "https://example.org/file.pdf",
    event_at: now + 3600,
  }));
  assert.equal(featured.status, 201);
  const created = (await featured.json()) as { announcement: {
    kind: string; priority: number; featured: number; attachment: string; event_at: number;
  } };
  assert.deepEqual({
    kind: created.announcement.kind,
    priority: created.announcement.priority,
    featured: created.announcement.featured,
    attachment: created.announcement.attachment,
    event_at: created.announcement.event_at,
  }, {
    kind: "achievement",
    priority: 1,
    featured: 1,
    attachment: "https://example.org/file.pdf",
    event_at: now + 3600,
  });
  assert.equal((await list(active))[0].url, "");
});

test("attachments require officer uploads, a saved post and a tagged Drive file", async t => {
  const { POST: upload } = await import("../src/app/api/officers/announcements/upload/route.ts");
  const { GET: download } = await import("../src/app/api/announcements/attachments/[id]/route.ts");
  const send = (content: string) => {
    const data = new FormData();
    data.set("file", new Blob([content], { type: "application/pdf" }), "test.pdf");
    return upload(new Request("https://example.org", { method: "POST", body: data }));
  };
  const read = () => download(new Request("https://example.org"), context("sample"));
  const folder = process.env.GOOGLE_DRIVE_FOLDER_ID;
  process.env.GOOGLE_DRIVE_FOLDER_ID = "mock";
  t.after(() => {
    if (folder === undefined) Reflect.deleteProperty(process.env, "GOOGLE_DRIVE_FOLDER_ID");
    else process.env.GOOGLE_DRIVE_FOLDER_ID = folder;
  });
  let tagged = false;
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    if (init.method === "POST") {
      assert.match(await (init.body as Blob).text(), /access-announcement/);
      return Response.json({ id: "sample" });
    }
    if (url.includes("alt=media")) return new Response("%PDF-test");
    return Response.json({ mimeType: "application/pdf", appProperties: { purpose: tagged ? "access-announcement" : "other" } });
  });
  session = null;
  assert.equal((await send("%PDF-test")).status, 401);
  session = officer;
  assert.equal((await send("<script>")).status, 400);
  const response = await send("%PDF-test");
  assert.equal(response.status, 201);
  const attachment = "/api/announcements/attachments/sample";
  assert.deepEqual(await response.json(), { url: attachment });
  assert.equal((await read()).status, 404);
  assert.equal((await POST(request({ attachment, published: 0 }))).status, 201);
  assert.equal((await read()).status, 404);
  tagged = true;
  assert.equal((await read()).status, 200);
  session = null;
  assert.equal((await read()).status, 404);
  sql.prepare("UPDATE announcements SET published=1 WHERE attachment=?").run(attachment);
  assert.equal(await (await read()).text(), "%PDF-test");
});
