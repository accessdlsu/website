export const letters = "BINGO";
export const numbers = Array.from({ length: 75 }, (_, i) => i + 1);
export const cooldown = 600_000;
export const day = 86_400_000;
export type Game = { card: number[]; marks: number[]; history: number[]; redrawAt: number; saved: number };

export function callLabel(n: number) {
  return letters[Math.floor((n - 1) / 15)] + n;
}

export function draw(history: number[]) {
  const remaining = numbers.filter(n => !history.includes(n));
  return remaining[Math.floor(Math.random() * remaining.length)] ?? null;
}

export function newGame(now: number): Game {
  const columns = Array.from(letters, (_, i) => numbers.slice(i * 15, (i + 1) * 15));
  const card = Array.from({ length: 25 }, (_, i) => {
    if (i === 12) return 0;
    const pool = columns[i % 5];
    return pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
  });
  return { card, marks: [], history: [], redrawAt: now + cooldown, saved: now };
}

export function restoreGame(json: string | null, now: number): Game {
  try {
    const game = JSON.parse(json ?? "null") as Game;
    if (game && Number.isFinite(game.saved) && game.saved <= now && now - game.saved < day &&
        Number.isFinite(game.redrawAt) && game.redrawAt <= now + cooldown &&
        [game.card, game.marks, game.history].every(list => Array.isArray(list) && new Set(list).size === list.length) &&
        game.card.length === 25 && game.card.every((n, i) => i === 12 ? n === 0 :
          numbers.includes(n) && Math.floor((n - 1) / 15) === i % 5) &&
        game.marks.every(n => n !== 0 && game.card.includes(n)) && game.history.every(n => numbers.includes(n))) {
      if (game.redrawAt === 0) game.redrawAt = game.saved + cooldown;
      return game;
    }
  } catch { /* Ignore damaged browser storage. */ }
  return newGame(now);
}

// One full lap of the letters, then one lap of the selected row.
export function callFrames(n: number) {
  const row = Math.floor((n - 1) / 15);
  const frames: (string | number)[] = Array.from(letters + letters.slice(0, row + 1));
  for (let offset = 1; offset <= 15; offset++) {
    frames.push(row * 15 + (n - 1 + offset) % 15 + 1);
  }
  return frames;
}
