import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import { frameFields, type Frame } from "@/lib/dpBlast";
import Editor from "./Editor";

export default async function ManageFrames() {
  const { db } = await requireOfficerOrRedirect();
  const { results } = await db.prepare("SELECT " + frameFields + " FROM dp_frame_library ORDER BY id DESC").all<Frame>();
  return <Editor frames={results} />;
}
