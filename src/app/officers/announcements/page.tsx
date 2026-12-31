import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import cms from "../../cms/Bridge.module.css";
import Announcements from "./Announcements";

export default async function AnnouncementsPage() {
  await requireOfficerOrRedirect();

  return (
    <main className={cms.page}>
      <div className={cms.bridge}>
        <Announcements />
      </div>
    </main>
  );
}
