import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { registerHooks } from "node:module";
import { frameType } from "../src/lib/dpBlast.ts";

const db = new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("../database/025_dp_frames.sql", import.meta.url), "utf8"));
const migration = readFileSync(new URL("../database/027_dp_uploads.sql", import.meta.url), "utf8");
db.exec(migration);
test("all 14 original variants have working assets and captions", () => {
  const frames = db.prepare("SELECT asset, caption FROM dp_frame_library WHERE status='archive'").all();
  assert.equal(frames.length, 14);
  for (const row of frames) {
    assert.ok(String(row.caption).trim());
    const bytes = readFileSync(new URL("../public" + row.asset, import.meta.url));
    assert.equal(bytes.readUInt32BE(0), 0x89504e47);
  }
});
let officer = false;
const mock = {
  prepare(query: string) {
    const statement = db.prepare(query);
    return { bind: (...params: import("node:sqlite").SQLInputValue[]) => ({
      run: () => ({ meta: statement.run(...params) }),
      first: () => statement.get(...params),
    }) };
  },
};
Object.assign(globalThis, { frameAuth: {
  getDB: () => mock, requireOfficer: () => officer,
  requireOfficerApi: () => officer ? { ok: true, ctx: { db: mock } } : { ok: false, response: new Response(null, { status: 403 }) },
} });
registerHooks({ resolve(name, context, next) {
  if (name === "@/lib/db" || name === "@/lib/requireOfficer")
    return { url: "data:text/javascript,export const {getDB,requireOfficer,requireOfficerApi}=globalThis.frameAuth", shortCircuit: true };
  if (name === "@/lib/dpBlast") name = new URL("../src/lib/dpBlast.ts", import.meta.url).href;
  return next(name, context);
} });
const { POST } = await import("../src/app/api/officers/dp-blast/route.ts");
const { GET } = await import("../src/app/api/dp-blast/[id]/route.ts");

test("officer-only uploads, private drafts, revision conflicts and publishing", async () => {
  const data = new FormData();
  const post = () => POST(new Request("https://example.org", { method: "POST", body: data }));
  const get = () => GET(new Request("https://example.org"), { params: Promise.resolve({ id: "15" }) });
  assert.equal((await post()).status, 403);
  officer = true;
  data.set("title", "Launch");
  data.set("status", "draft");
  data.set("image", new Blob(["bad"]), "bad.png");
  assert.equal((await post()).status, 400);
  const file = readFileSync(new URL("../public/dp-blast/images/frame7.png", import.meta.url));
  const bytes = Uint8Array.from(file).buffer;
  assert.equal(frameType(bytes), "image/png");
  data.set("image", new Blob([bytes]), "photo.png");
  assert.equal((await post()).status, 200);
  officer = false;
  assert.equal((await get()).status, 404);
  officer = true;
  data.delete("image");
  const upload = db.prepare("SELECT uploaded_on, past FROM dp_frame_library WHERE id=15").get();
  assert.match(String(upload?.uploaded_on), /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(upload?.past, 0);
  data.set("id", "15");
  data.set("revision", "1");
  data.set("status", "live");
  assert.equal((await post()).status, 200);
  assert.equal((await post()).status, 409);
  assert.equal(db.prepare("SELECT uploaded_on FROM dp_frames WHERE id=15").get()?.uploaded_on, upload?.uploaded_on);
  data.set("id", "1");
  assert.equal((await post()).status, 400);
  officer = false;
  assert.equal((await get()).headers.get("content-type"), "image/png");
});

test("Manila September rollover archives published captions and preserves drafts", () => {
  for (const [time, status] of [["2026-08-31 15:59:59", "live"], ["2026-08-31 16:00:00", "archive"]]) {
    const local = new DatabaseSync(":memory:");
    local.exec(readFileSync(new URL("../database/025_dp_frames.sql", import.meta.url), "utf8"));
    local.exec(migration.replace("'now'", "'" + time + "'"));
    local.exec(`INSERT INTO dp_frames(title,caption,status,image,mime,uploaded_on)
      VALUES ('Launch','Hi [Name]','live',X'01','image/png','2025-09-01'),
             ('Private','','draft',X'02','image/png','2026-08-31')`);
    const rows = local.prepare("SELECT * FROM dp_frame_library WHERE uploaded_on IS NOT NULL ORDER BY id").all();
    assert.equal(rows[0].academic_year, "2025-2026");
    assert.equal(rows[0].status, status);
    assert.equal(rows[0].caption, "Hi [Name]");
    assert.equal(rows[1].status, "draft");
    local.close();
  }
});
