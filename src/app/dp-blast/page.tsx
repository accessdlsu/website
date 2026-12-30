import { getDB } from "@/lib/db";
import { frameFields, type Frame } from "@/lib/dpBlast";
import Maker from "./Maker";

export const metadata = { title: "DP Blast Maker | ACCESS DLSU" };
export const dynamic = "force-dynamic";

export default async function DPBlastPage() {
  const db = await getDB();
  const { results } = await db.prepare(`SELECT ${frameFields} FROM dp_frame_library
    WHERE status IN ('live','archive') ORDER BY status='live' DESC, id DESC`).all<Frame>();
  return <Maker frames={results} />;
}
