import { auth } from "@/lib/auth";
import { requireOfficer } from "@/lib/requireOfficer";
import Classroom from "./Classroom";

export const metadata = { title: "Peer Tutoring · Study Hall | ACCESS DLSU", robots: { index: false } };

export default async function MentorshipPage() {
  const session = await auth();
  const signedIn = Boolean(session?.user?.email?.toLowerCase().endsWith("@dlsu.edu.ph"));
  const officer = signedIn ? Boolean(await requireOfficer()) : false;
  return <Classroom signedIn={signedIn} officer={officer} />;
}
