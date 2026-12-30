import assert from "node:assert/strict";
import test from "node:test";
import { fillCaption } from "../src/lib/dpBlast.ts";

test("caption fields share names across delimiters and keep anonymous slots separate", () => {
  const source = "(insert name) <Insert Name> {NAME} [Course] {} [] (ACCESS)";
  const { fields, text } = fillCaption(source, new Map());
  assert.deepEqual([...fields.values()], ["name", "Course", "#1", "#2"]);
  assert.equal(text, source);
  const values = ["Jo", "CpE", "$&", "[name]"];
  const answers = new Map([...fields.keys()].map((key, i) => [key, values[i]]));
  assert.equal(fillCaption(source, answers).text, "Jo Jo Jo CpE $& [name] (ACCESS)");
  assert.equal(fillCaption("No fields (yet)", answers).fields.size, 0);
});
