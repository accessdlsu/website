import { createHash } from "node:crypto";
import { memberProfile, type AlumniRecord } from "@/lib/alumni";
import { member } from "../actions";
import Directory from "./Directory";

export const metadata = { title: "Alumni Network | ACCESS DLSU", robots: { index: false } };

export default async function AlumniPage() {
  const { db, email } = await member();
  const { results } = await db.prepare(
    "SELECT id, name, batch, role, company, bio, linkedin_url, profile FROM alumni WHERE featured = 1 ORDER BY batch DESC, name COLLATE NOCASE",
  ).all<AlumniRecord>();
  const account = createHash("sha256").update("alumni:" + email).digest("hex").slice(0, 24);
  return <Directory people={results.map(memberProfile)} account={account} />;
}
