import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { activeMember, error, readBody, respond } from "@/lib/polls";

export async function POST(request: Request) {
  try {
    const email = (await auth())?.user?.email;
    if (!email) return error("Sign in to respond.", 401);
    const db = await getDB();
    if (!await activeMember(db, email)) return error("Active membership required.", 403);
    const body = await readBody(request);
    return body ? await respond(db, email, body) : error("Invalid request.");
  } catch {
    return error("Could not confirm submission. Refresh before retrying.", 500);
  }
}
