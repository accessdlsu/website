import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { directoryCards, officerEdition, validEdition } from "../src/lib/cardEditions.ts";
import { parseProfile } from "../src/lib/alumni.ts";

test("officer cards map full positions and archive abbreviations without promoting custom roles", () => {
  for (const title of ["Junior Officer", "Committee Officer", "Assistant Vice President", "Vice President", "Executive Vice President", "President"]) {
    assert.equal(officerEdition(title + " for Academics"), title);
  }
  assert.equal(officerEdition("EVP for Internals"), "Executive Vice President");
  assert.equal(officerEdition("AVP for Finance"), "Assistant Vice President");
  assert.equal(officerEdition("VP for Academics"), "Vice President");
  assert.equal(officerEdition("Adviser"), "Officer");
  assert.equal(validEdition("President"), false);
  assert.equal(validEdition("Honorary Member"), true);
  assert.equal(parseProfile({})?.honorary, false);
  assert.equal(parseProfile({ honorary: true })?.honorary, true);
});

test("listed cards honor officer choices, membership history and profile visibility", () => {
  const db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE members(email,academic_year,status,archived);
    CREATE TABLE officers(name);
    INSERT INTO officers VALUES ('Unlisted');
    CREATE TABLE member_profiles(email,display_name,program,bio,listed);
    INSERT INTO member_profiles VALUES ('a','A','','',1),('b','B','','',1),('c','C','','',1),('d','D','','',0);
    INSERT INTO members VALUES ('A','2026-2027','active',0),('b','2025-2026','active',1),
      ('b','2026-2027','active',0),('c','2026-2027','inactive',0),('d','2026-2027','active',0);`);
  db.exec(readFileSync(new URL("../database/026_card_editions.sql", import.meta.url), "utf8"));
  db.exec("UPDATE members SET card_edition='Honorary Member' WHERE email IN ('c','d')");
  assert.equal(db.prepare("SELECT publish_card FROM officers").get()?.publish_card, 0);
  assert.deepEqual(db.prepare(directoryCards).all({ "?1": "2026-2027" }).map(row => row.edition),
    ["New Member", "Old Member", "Honorary Member"]);
  db.close();
});
