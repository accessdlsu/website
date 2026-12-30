import { requireOfficerApi } from "@/lib/requireOfficer";
import { error, manage, readBody } from "@/lib/polls";

export async function POST(request: Request) {
  try {
    const officer = await requireOfficerApi();
    if (!officer.ok) return officer.response;
    const body = await readBody(request);
    return body ? await manage(officer.ctx.db, body) : error("Invalid request.");
  } catch {
    return error("Could not save poll. Refresh before retrying.", 500);
  }
}
