import cms from "../OfficerCms.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import EventsCmsClient from "./EventsCmsClient";
import s from "./EventsCms.module.css";

export default async function OfficerEventsPage() {
  await requireOfficerOrRedirect();

  return (
    <main className={`${s.stage} ${cms.console}`}>
      <div className={s.inner}>
        <header className={s.tapeHeader}>
          <div className={s.tapeStripe} aria-hidden />
          <div className={s.tapeBody}>
            <div>
              <span className={s.eyebrow}>Box Office · Live Stage Desk</span>
              <h1 className={s.title}><QuestIcon href="/officers/events" />Events & Registration</h1>
            </div>
            <span className={s.liveBadge}>
              <span className={s.liveDot} aria-hidden />
              Check-In Desk Ready
            </span>
          </div>
        </header>

        <EventsCmsClient />
      </div>
    </main>
  );
}
