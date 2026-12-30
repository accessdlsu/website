import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import cms from "../OfficerCms.module.css";
import Announcements from "./Announcements";

export default async function AnnouncementsPage() {
  await requireOfficerOrRedirect();

  return (
    <main className={cms.page}>
      <div className={cms.inner}>
        <Announcements />
      </div>
    </main>
  );
}
