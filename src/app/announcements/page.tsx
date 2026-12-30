import { AnnouncementBoard } from "@/components/site/Announcements";
import s from "@/components/site/Announcements.module.css";

export const metadata = { title: "Announcements | ACCESS DLSU" };

export default function AnnouncementsPage() {
  return (
    <main className={s.page}>
      <AnnouncementBoard />
    </main>
  );
}
