import cms from "../OfficerCms.module.css";
import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import ResourcesCmsClient from "./ResourcesCmsClient";
import s from "./ResourcesCms.module.css";

export default async function ResourceManagementPage() {
  await requireOfficerOrRedirect();

  return (
    <main className={`${s.stage} ${cms.console}`}>
      <div className={s.inner}>
        <header className={s.masthead}>
          <div className={s.mastheadContent}>
            <div className={s.mastheadTitle}>
              <span className={s.eyebrow}>Arcane Library · Card Catalog</span>
              <h1 className={s.title}>Reviewers & Resources</h1>
              <p className={s.subtitle}>
                Browse wooden course shelves, flip through spine-coded tomes by category or academic year, and file new cards from the enchantment desk.
              </p>
            </div>
            <span className={s.mastheadMeta}>Course Shelf View</span>
          </div>
        </header>

        <ResourcesCmsClient />
      </div>
    </main>
  );
}
