import cms from "../OfficerCms.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import LinkShortenerClient from "./LinkShortenerClient";
import s from "./LinkShortener.module.css";

export default async function LinkShortenerPage() {
  await requireOfficerOrRedirect();

  return (
    <main className={`${s.stage} ${cms.console}`}>
      <div className={s.inner}>
        <header className={s.hero}>
          <div className={s.heroLeft}>
            <span className={s.kicker}>
              <span className={s.signalDot} aria-hidden />
              Warp Relay · Switchboard
            </span>
            <h1 className={s.title}><QuestIcon href="/officers/link-shortener" />Link Shortener</h1>
            <p className={s.subtitle}>
              Route long event forms, Drive folders, and resource decks through custom short slugs with live click telemetry and optional expiration gates.
            </p>
          </div>
        </header>

        <LinkShortenerClient />
      </div>
    </main>
  );
}
