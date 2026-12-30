import { createHash } from "node:crypto";
import { member } from "../actions";
import { requireOfficer } from "@/lib/requireOfficer";
import Plaza from "./Plaza";

export const metadata = { title: "ACCESS Plaza | Community", robots: { index: false } };

export default async function CommunityPage() {
  const { email } = await member();
  const account = createHash("sha256").update("plaza:" + email).digest("hex").slice(0, 24);
  return <Plaza key={account} account={account} officer={!!(await requireOfficer())}/>;
}
