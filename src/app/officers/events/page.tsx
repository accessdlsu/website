import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import EventsCmsClient from "./EventsCmsClient";
import s from "../OfficerCms.module.css";

export default async function OfficerEventsPage() {
  await requireOfficerOrRedirect();

  return (
    <main className={s.page}>
      <div className={s.inner}>
        <PageHeader
          title="Events & Registration"
          description="Upload upcoming events, manage poster links and external forms, and export built-in @dlsu.edu.ph registrations."
        >
          <Link href="/cms" className={s.secondaryBtn}>
            ← CMS Hub
          </Link>
        </PageHeader>

        <EventsCmsClient />
      </div>
    </main>
  );
}
