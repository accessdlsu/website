import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { rankings, awardsSql, type Award } from "../src/app/events/competitions/rankings.ts";

test("approved scores roll over at midnight Manila, preserve champions and break ties by award time", () => {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../database/019_challenges.sql", import.meta.url), "utf8"));
  db.exec(`INSERT INTO challenges VALUES
    (1,'A','A',NULL,50,'Gold','admin',1),(2,'B','B',NULL,50,'Silver','admin',0)`);
  const add = db.prepare(`INSERT INTO challenge_submissions
    (id,challenge_id,email,participant,evidence,status,reviewed_at)
    VALUES (?,?,?,'Private','Private',?,?)`);
  add.run("aaa11111-private",1,"A@test","approved","2026-08-31 15:59:59");
  add.run("bbb22222-private",2,"b@test","approved","2026-08-31 16:00:00");
  add.run("ccc33333-private",2,"a@test","approved","2026-08-31 16:00:01");
  add.run("ddd44444-private",1,"b@test","pending",null);
  const data = rankings(db.prepare(awardsSql).all() as Award[], "A@test", 8, Date.UTC(2026,8,1));
  assert.equal(data.year,2026);
  assert.deepEqual(data.current.map(p => [p.mine,p.rank,p.points]),[[false,1,50],[true,2,50]]);
  assert.deepEqual(data.lifetime[0].badges,["Gold","Silver"]);
  assert.equal(data.lifetime[0].points,100);
  assert.equal(data.history[0].year,2025);
  assert.equal(data.history[0].name,data.current[1].name);
  assert.doesNotMatch(JSON.stringify(data), /private|@test/i);
  db.close();
});
