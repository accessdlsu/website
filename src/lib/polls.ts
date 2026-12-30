import { getCurrentAcademicYear } from "@/lib/academicYear";
import type { getDB } from "@/lib/db";

type DB = Awaited<ReturnType<typeof getDB>>;
export type Poll = {
  id: number;
  question: string;
  choices: string | null;
  closes_at?: number | null;
  share_results?: number;
  status: "draft" | "open" | "closed";
};

const membership = `SELECT 1 FROM members WHERE email = ? COLLATE NOCASE
  AND academic_year = ? AND archived = 0 AND status = 'active'`;

export function activeMember(db: DB, email: string) {
  return db.prepare(membership).bind(email, getCurrentAcademicYear()).first();
}

export async function hasPollSettings(db: DB) {
  return !!(await db.prepare("SELECT 1 FROM pragma_table_info('polls') WHERE name='share_results'").first());
}

export type Ballot = Pick<Poll, "id" | "question"> & {
  options: string[] | null;
  closed: boolean;
  answered: boolean;
  deadline: number | null;
  total: number;
  votes: number[] | null;
};

const effectiveStatus = "CASE WHEN status = 'open' AND closes_at <= unixepoch() THEN 'closed' ELSE status END AS status";

export async function memberBallots(db: DB, email: string): Promise<Ballot[]> {
  const settings = await hasPollSettings(db);
  const { results } = await db.prepare(`SELECT id, question, choices, ${settings ? effectiveStatus : "status"},
    ${settings ? "closes_at, share_results" : "NULL AS closes_at, 0 AS share_results"},
    EXISTS(SELECT 1 FROM poll_responses WHERE poll_id = polls.id AND member_email = ?) AS answered,
    (SELECT COUNT(*) FROM poll_responses WHERE poll_id = polls.id) AS total
    FROM polls WHERE status IN ('open','closed') ORDER BY id DESC`).bind(email)
    .all<Poll & { answered: number; total: number; closes_at: number | null; share_results: number }>();
  const counts = new Map<number, Map<string, number>>();
  if (results.some(row => row.share_results && row.answered && row.choices)) {
    const rows = await db.prepare(`SELECT poll_id, answer, COUNT(*) AS votes
      FROM poll_responses JOIN polls ON polls.id = poll_id
      WHERE choices IS NOT NULL AND share_results = 1 AND status <> 'draft'
      AND EXISTS (SELECT 1 FROM poll_responses mine WHERE mine.poll_id = polls.id AND mine.member_email = ?)
      GROUP BY poll_id, answer`).bind(email).all<{ poll_id: number; answer: string; votes: number }>();
    for (const row of rows.results) {
      if (!counts.has(row.poll_id)) counts.set(row.poll_id, new Map());
      counts.get(row.poll_id)!.set(row.answer, row.votes);
    }
  }
  return results.map(row => {
    const options: string[] | null = row.choices ? JSON.parse(row.choices) : null;
    const tally = counts.get(row.id);
    return {
      id: row.id, question: row.question, options, answered: !!row.answered,
      closed: row.status === "closed", deadline: row.closes_at, total: row.total,
      votes: options && tally ? options.map(option => tally.get(option) ?? 0) : null,
    };
  });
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
  const settings = await hasPollSettings(db);
  const result = await db.prepare(`INSERT INTO poll_responses (poll_id, member_email, answer)
    SELECT id, ?, ? FROM polls WHERE id = ? AND status = 'open'
      ${settings ? 'AND (closes_at IS NULL OR closes_at > unixepoch())' : ''}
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
    const guard = opening && await hasPollSettings(db) ? " AND (closes_at IS NULL OR closes_at > unixepoch())" : "";
    const result = await db.prepare("UPDATE polls SET status = ? WHERE id = ? AND status = ?" + guard)
      .bind(opening ? "open" : "closed", id, opening ? "draft" : "open").run();
    return result.meta.changes ? Response.json({ ok: true }) : error("Poll unavailable or status changed.", 409);
  }

  const question = clean(body.question, 300);
  if (action !== "create" || !question || Object.keys(body).some(key => !["action", "question", "choices", "deadline", "share"].includes(key)))
    return error("Enter a question of up to 300 characters.");
  let choices = null;
  if (body.choices !== null) {
    if (!Array.isArray(body.choices)) return error("Invalid choices.");
    choices = body.choices.map(value => clean(value, 100));
    if (choices.length < 2 || choices.length > 10 || choices.includes("") ||
        new Set(choices.map(value => value.toLowerCase())).size !== choices.length)
      return error("Enter 2–10 distinct choices of up to 100 characters each.");
  }
  if (body.deadline != null || body.share != null) {
    const { deadline, share } = body;
    if (deadline != null && (typeof deadline !== "number" || !Number.isSafeInteger(deadline) ||
        deadline <= Date.now() / 1000 || deadline > 253402300799)) return error("Choose a future deadline.");
    if (share != null && (typeof share !== "boolean" || (share && !choices))) return error("Invalid poll.");
    if (!await hasPollSettings(db)) return error("Poll settings are unavailable.", 409);
    await db.prepare("INSERT INTO polls (question, choices, closes_at, share_results) VALUES (?, ?, ?, ?)")
      .bind(question, choices && JSON.stringify(choices), deadline ?? null, Number(!!share)).run();
  } else await db.prepare("INSERT INTO polls (question, choices) VALUES (?, ?)")
    .bind(question, choices && JSON.stringify(choices)).run();
  return Response.json({ ok: true }, { status: 201 });
}

export async function officerPolls(db: DB) {
  const columns = await hasPollSettings(db) ? effectiveStatus + ", closes_at, share_results" : "status";
  return db.prepare(`SELECT id, question, choices, ${columns}, (SELECT COUNT(*) FROM poll_responses WHERE poll_id = polls.id) AS total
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
