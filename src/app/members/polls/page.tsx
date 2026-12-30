import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { activeMember, memberBallots } from "@/lib/polls";
import Ballots from "./Ballots";
import s from "./polls.module.css";

export const metadata = { title: "Polls & surveys | ACCESS DLSU" };

export default async function MemberPolls() {
  const email = (await auth())?.user?.email;
  if (!email) redirect("/");
  const db = await getDB();
  const polls = await activeMember(db, email) ? await memberBallots(db, email) : null;
  return (
    <main className={s.page}>
      <Ballots polls={polls} initialTime={Math.floor(new Date().getTime() / 1000)} />
    </main>
  );
}
