import type { Metadata } from "next";
import { LostLevelNotFound } from "@/components/site/LostLevelNotFound";

export const metadata: Metadata = {
  title: "Page not found · ACCESS DLSU",
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  return (
    <main className="w-full">
      <LostLevelNotFound />
    </main>
  );
}
