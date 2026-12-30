import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { requireOfficer } from "@/lib/requireOfficer";
import { PageHeader } from "@/components/ui/page-header";
import Board from "./Board";
import s from "./board.module.css";

export async function MemberBoard({ tutoring }: { tutoring: boolean }) {
  if (!(await auth())?.user?.email?.toLowerCase().endsWith("@dlsu.edu.ph")) redirect("/");
  return (
    <main className={s.page}>
      <PageHeader
        title={tutoring ? "Peer tutoring" : "Community"}
        description={tutoring
          ? "Host a study session or join a peer on Discord. Times are local to you. Sessions close two hours after they start."
          : "Chat live in a room or start a discussion. Your name and posts are visible to signed-in DLSU members."}
      />
      <Board tutoring={tutoring} officer={Boolean(await requireOfficer())} />
    </main>
  );
}
