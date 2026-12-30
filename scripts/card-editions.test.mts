import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { accountRoles, directoryCards, officerEdition, validEdition } from "../src/lib/cardEditions.ts";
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

test("CMS roster owns card names and membership while users control optional details", () => {
  const db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE members(name,email,academic_year,status,archived);
    CREATE TABLE officers(name,email,archived);
    INSERT INTO officers VALUES ('Officer','b',0),('Former','c',1);
    CREATE TABLE member_profiles(email,display_name,program,bio,listed);
    INSERT INTO member_profiles VALUES ('b','Alias','CpE','Public',1),('c','C','','',1),
      ('d','D','Private','Private',0),('x','Self-listed','','',1);
    INSERT INTO members VALUES ('A','a','2026-2027','active',0),('B','B','2025-2026','active',1),
      ('B','b','2026-2027','active',0),('C','c','2026-2027','inactive',0),
      ('D','d','2026-2027','active',0),('E','e','2026-2027','pending',0),
      ('F','f','2026-2027','active',1),('G','g','2025-2026','active',0);`);
  db.exec(readFileSync(new URL("../database/026_card_editions.sql", import.meta.url), "utf8"));
  db.exec("UPDATE members SET card_edition='Honorary Member' WHERE email IN ('c','d')");
  assert.equal(db.prepare("SELECT publish_card FROM officers").get()?.publish_card, 0);
  const rows = db.prepare(directoryCards).all({ "?1": "2026-2027", "?2": "B" });
  assert.deepEqual(rows.map(row => row.display_name), ["A", "B", "D"]);
  assert.deepEqual(rows.map(row => row.mine), [0, 1, 0]);
  assert.deepEqual(rows.map(row => row.bio), ["", "Public", ""]);
  assert.deepEqual(rows.map(row => row.program), ["", "CpE", ""]);
  assert.ok(rows.every(row => !("email" in row)));
  assert.deepEqual(rows.map(row => row.edition), ["New Member", "Old Member", "Honorary Member"]);
  const roles = (email: string) => db.prepare(accountRoles).get({ "?1": "2026-2027", "?2": email });
  assert.equal(roles("B")?.officer, 1);
  assert.equal(roles("B")?.member, 1);
  assert.equal(roles("c")?.officer, 0);
  for (const email of ["c", "e", "f", "g", "x"]) assert.equal(roles(email)?.member, 0);
  db.close();
});

test("HQ routes executives, committees and custom positions to the right floors", async () => {
  const { floorFor, floors, order } = await import("../src/app/members/officers/roster.ts");
  const person = (position: string) => ({ name: "Ace", position });
  for (let i = 2; i <= 10; i++) {
    for (const title of ["AVP", "Committee Officer", "Junior Officer"]) {
      assert.equal(floorFor(person(title + " for " + floors[i][1])), i);
    }
  }
  assert.equal(floorFor(person("CO for HR")), 5);
  assert.equal(floorFor(person("JO for Documentations")), 6);
  assert.equal(floorFor(person("Adviser")), 1);
  assert.equal(floorFor(person("VP for Academics")), 11);
  assert.equal(floorFor(person("EVP for Operations")), 12);
  assert.equal(floorFor(person("President")), 13);
  assert.ok(order(person("President"), person("VP for Academics")) < 0);
});
