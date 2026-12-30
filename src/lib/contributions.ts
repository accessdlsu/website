import { auth } from "@/lib/auth";

export async function contributionEmail() {
  const email = (await auth())?.user?.email?.toLowerCase();
  return email?.endsWith("@dlsu.edu.ph") ? email : null;
}

export type Contribution = {
  url: string;
  title: string;
  state: "open" | "closed" | "merged";
  checked_at: number;
};
