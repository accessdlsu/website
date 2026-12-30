import assert from "node:assert/strict";
import test from "node:test";
import { callFrames, callLabel, cooldown, day, draw, newGame, restoreGame } from "../src/lib/bingo.ts";

test("Bingo deals valid columns, free center and 75 distinct calls", () => {
  const { card } = newGame(0);
  assert.equal(new Set(card).size, 25);
  assert.equal(card[12], 0);
  card.forEach((n, i) => {
    if (i !== 12) assert.equal(callLabel(n), "BINGO"[i % 5] + n);
  });
  const history: number[] = [];
  for (let i = 0; i < 75; i++) history.push(draw(history)!);
  assert.equal(new Set(history).size, 75);
  assert.equal(draw(history), null);
});

test("Bingo restores valid progress and drops stale or corrupt sessions", () => {
  const game = newGame(1);
  game.marks.push(game.card[0]);
  assert.deepEqual(restoreGame(JSON.stringify(game), 5), game);
  assert.deepEqual(restoreGame(JSON.stringify(game), day + 1).marks, []);
  game.history = [3, 3];
  assert.deepEqual(restoreGame(JSON.stringify(game), 5).history, []);
  assert.equal(restoreGame("{", 5).card.length, 25);
});

test("First deal starts the cooldown and saving marks preserves its deadline", () => {
  const game = newGame(100);
  assert.equal(game.redrawAt, 100 + cooldown);
  const legacy = restoreGame(JSON.stringify({ ...game, redrawAt: 0 }), 200);
  assert.deepEqual(legacy, game);
  const marked = { ...legacy, saved: 300, marks: [game.card[0]] };
  assert.deepEqual(restoreGame(JSON.stringify(marked), 400), marked);
  assert.deepEqual(restoreGame(JSON.stringify(marked), cooldown + 101), marked);
});

test("Caller scrolls letters then visits every number in the winning row", () => {
  for (let n = 1; n <= 75; n++) {
    const frames = callFrames(n);
    assert.equal(frames.slice(0, 5).join(""), "BINGO");
    assert.equal(frames.at(-16), callLabel(n)[0]);
    const row = frames.slice(-15);
    assert.equal(new Set(row).size, 15);
    assert.ok(row.every(value => typeof value === "number" && callLabel(value)[0] === callLabel(n)[0]));
    assert.equal(row.at(-1), n);
  }
});

test("Cached caller board restores call order and latest call until reset", () => {
  const board = { ...newGame(1), history: [75, 2, 44] };
  const restored = restoreGame(JSON.stringify(board), 500);
  assert.deepEqual(restored.history, board.history);
  assert.equal(restored.history.at(-1), 44);
  assert.deepEqual(restoreGame(JSON.stringify({ ...restored, history: [] }), 600).history, []);
});
