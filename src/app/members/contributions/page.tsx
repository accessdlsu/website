import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { contributionEmail, type Contribution } from "@/lib/contributions";
import { getDB } from "@/lib/db";
import Tracker from "./Tracker";
import pixel from "@/components/site/PixelControls.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import s from "./tracker.module.css";

export const metadata = { title: "Open Source Contributions | ACCESS DLSU" };

export default async function ContributionsPage() {
  const email = await contributionEmail();
  if (!email) redirect("/");
  const db = await getDB();
  const { results } = await db.prepare(`
    SELECT url, title, state, checked_at FROM contributions
    WHERE email = ? ORDER BY checked_at DESC, url
  `).bind(email).all<Contribution>();

  return (
    <main className={s.page}>
      <div className="mx-auto max-w-3xl space-y-8">
        <PageHeader centered={false} title="Open Source Contributions"
          description="Your private tracker for public GitHub pull requests. Tracking a PR does not verify authorship." />
        <Link href="/members" className={pixel.secondary}><QuestIcon href="/cms" />My dashboard</Link>
        <Tracker items={results} />
      </div>
    </main>
  );
}
