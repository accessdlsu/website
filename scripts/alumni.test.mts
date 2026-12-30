import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { linkedIn, memberProfile, parseProfile, type AlumniRecord } from "../src/lib/alumni.ts";

test("migration keeps existing alumni links and optional profile fields private", () => {
  const db = new DatabaseSync(":memory:");
  const sql = (name: string) => readFileSync(new URL("../database/" + name + ".sql", import.meta.url), "utf8");
  db.exec(sql("006_create_cms_directory_and_resources"));
  db.exec("INSERT INTO alumni (name,email,linkedin_url,featured) VALUES ('Graduate','hidden@example.org','https://linkedin.com/in/graduate',1)");
  db.exec(sql("024_alumni_profiles"));
  const row = db.prepare("SELECT * FROM alumni WHERE featured = 1").get() as AlumniRecord;
  assert.equal(memberProfile(row).linkedin, null);
  const details = { skills: "Private, Private, Python", career: "Private", industry: "Private", photo: "https://example.org/private.png" };
  const hidden = memberProfile({ ...row, profile: JSON.stringify(details) });
  assert.doesNotMatch(JSON.stringify(hidden), /private|hidden@|linkedin.com/i);
  const shared = memberProfile({ ...row, profile: JSON.stringify({ ...details, professional: true, showLinkedIn: true }) });
  assert.deepEqual(shared.skills, ["Private", "Python"]);
  assert.equal(shared.linkedin, row.linkedin_url);
  assert.equal(shared.photo, "");
  db.close();
});

test("sharing requires explicit flags, HTTPS images and genuine LinkedIn profile links", () => {
  assert.equal(parseProfile({ showPhoto: "false" }), null);
  assert.equal(parseProfile({ photo: "javascript:alert(1)" }), null);
  assert.equal(linkedIn("https://linkedin.com.invalid/in/graduate"), null);
  assert.equal(linkedIn("https://www.linkedin.com/in/graduate/?tracking=1"), "https://www.linkedin.com/in/graduate/");
});
