import { getCurrentAcademicYear } from "@/lib/academicYear";
import type { getDB } from "@/lib/db";

type DB = Awaited<ReturnType<typeof getDB>>;
export type Poll = {
  id: number;
  question: string;
  choices: string | null;
  status: "draft" | "open" | "closed";
};

const membership = `SELECT 1 FROM members WHERE email = ? COLLATE NOCASE
  AND academic_year = ? AND archived = 0 AND status = 'active'`;

export function activeMember(db: DB, email: string) {
  return db.prepare(membership).bind(email, getCurrentAcademicYear()).first();
}

export function openPolls(db: DB, email: string) {
  return db.prepare(`SELECT id, question, choices,
    EXISTS(SELECT 1 FROM poll_responses WHERE poll_id = polls.id AND member_email = ?) AS answered
    FROM polls WHERE status = 'open' ORDER BY id DESC`)
    .bind(email).all<Pick<Poll, "id" | "question" | "choices"> & { answered: number }>();
}

export function error(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function readBody(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json" ||
      (request.headers.has("origin") && request.headers.get("origin") !== new URL(request.url).origin)) return null;
  const raw = await request.text();
  if (raw.length > 16000) return null;
  try {
    const value = JSON.parse(raw);
    return value && typeof value === "object" && !Array.isArray(value)
      ? value as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

export function validId(id: unknown): id is number {
  return typeof id === "number" && Number.isSafeInteger(id) && id > 0;
}

function clean(value: unknown, max: number) {
  return typeof value === "string" && value.length <= max && !value.includes("\0") ? value.trim() : "";
}

export async function respond(db: DB, email: string, body: Record<string, unknown>) {
  const answer = clean(body.answer, 2000);
  if (!validId(body.id) || !answer || Object.keys(body).length !== 2)
    return error("Choose an option or enter up to 2,000 characters.");

  // Check eligibility, status and choice in the same write as deduplication.
  const result = await db.prepare(`INSERT INTO poll_responses (poll_id, member_email, answer)
    SELECT id, ?, ? FROM polls WHERE id = ? AND status = 'open'
      AND (choices IS NULL OR EXISTS (SELECT 1 FROM json_each(choices) WHERE value = ?))
      AND EXISTS (${membership})
    ON CONFLICT(poll_id, member_email) DO NOTHING`)
    .bind(email, answer, body.id, answer, email, getCurrentAcademicYear()).run();
  return result.meta.changes ? Response.json({ ok: true }, { status: 201 })
    : error("Response unavailable or already recorded. Refresh to check.", 409);
}

export async function manage(db: DB, body: Record<string, unknown>) {
  const { action, id } = body;
  if (action === "open" || action === "close") {
    if (!validId(id) || Object.keys(body).length !== 2) return error("Invalid poll.");
    const opening = action === "open";
    const result = await db.prepare("UPDATE polls SET status = ? WHERE id = ? AND status = ?")
      .bind(opening ? "open" : "closed", id, opening ? "draft" : "open").run();
    return result.meta.changes ? Response.json({ ok: true }) : error("Poll unavailable or status changed.", 409);
  }

  const question = clean(body.question, 300);
  if (action !== "create" || !question || Object.keys(body).length !== 3)
    return error("Enter a question of up to 300 characters.");
  let choices = null;
  if (body.choices !== null) {
    if (!Array.isArray(body.choices)) return error("Invalid choices.");
    choices = body.choices.map(value => clean(value, 100));
    if (choices.length < 2 || choices.length > 10 || choices.includes("") ||
        new Set(choices.map(value => value.toLowerCase())).size !== choices.length)
      return error("Enter 2–10 distinct choices of up to 100 characters each.");
  }
  await db.prepare("INSERT INTO polls (question, choices) VALUES (?, ?)")
    .bind(question, choices && JSON.stringify(choices)).run();
  return Response.json({ ok: true }, { status: 201 });
}

export function officerPolls(db: DB) {
  return db.prepare(`SELECT polls.*, (SELECT COUNT(*) FROM poll_responses WHERE poll_id = polls.id) AS total
    FROM polls ORDER BY id DESC`).all<Poll & { total: number }>();
}

export async function resultsFor(db: DB, poll: Poll, before: number) {
  if (poll.choices) {
    const counts = await db.prepare(`SELECT answer, COUNT(*) AS votes FROM poll_responses
      WHERE poll_id = ? GROUP BY answer`).bind(poll.id).all<{ answer: string; votes: number }>();
    const totals = new Map(counts.results.map(row => [row.answer, row.votes]));
    return (JSON.parse(poll.choices) as string[]).map(choice => `${choice} — ${totals.get(choice) ?? 0}`);
  }
  const feedback = await db.prepare(`SELECT id, answer FROM poll_responses
    WHERE poll_id = ? AND id < ? ORDER BY id DESC LIMIT 26`)
    .bind(poll.id, before).all<{ id: number; answer: string }>();
  return feedback.results;
}
