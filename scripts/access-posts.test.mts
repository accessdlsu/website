import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { parsePost, postId, publicList, publicPost } from "../src/app/blog/posts.ts";

const draft = { kind: "project", title: " Title ", body: "Text", url: "https://example.org", publish: false };

test("rejects invalid content, unsafe links and ambiguous IDs", () => {
  for (const id of ["0", "-1", "1e2", ["1"], "9007199254740992"]) assert.equal(postId(id), null);
  for (const invalid of [
    { title: " " },
    { body: "x".repeat(20001) },
    { publish: "false" },
    { kind: "other" },
    { kind: "blog" },
    { url: "javascript:alert(1)" },
    { url: "https://a:b@example.org" },
    { id: 1 },
    { id: 1, version: 0 },
  ])
    assert.equal(parsePost({ ...draft, ...invalid }), null);
});

test("draft visibility, publication, stale edits and withdrawal", () => {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../database/018_posts.sql", import.meta.url), "utf8"));
  function save(input: unknown) {
    const parsed = parsePost(input);
    assert.ok(parsed);
    const { sql, values } = parsed;
    return db.prepare(sql).get(...values);
  }
  const saved = save(draft);
  assert.ok(saved);
  const { id } = saved;
  const read = (kind: string) => db.prepare(publicPost).get(kind, id);
  const list = () => db.prepare(publicList).all("project", 0);
  assert.equal(read("project"), undefined);
  assert.equal(list().length, 0);
  save({ ...draft, publish: true, id, version: 1 });
  assert.equal(read("project")?.url, "https://example.org/");
  assert.equal(read("blog"), undefined);
  assert.equal(list()[0].title, "Title");
  assert.equal(save({ ...draft, id, version: 1 }), undefined);
  assert.equal(list().length, 1);
  save({ ...draft, id, version: 2 });
  assert.equal(read("project"), undefined);
  assert.equal(list().length, 0);
  const blog = save({ ...draft, kind: "blog", publish: true, url: "" });
  assert.ok(blog);
  assert.equal(db.prepare(publicPost).get("blog", blog.id)?.body, "Text");
  db.close();
});
