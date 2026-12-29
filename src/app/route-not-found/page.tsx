import type { Metadata } from "next";
import { LostLevelNotFound } from "@/components/site/LostLevelNotFound";

export const metadata: Metadata = {
  title: "Page not found · ACCESS DLSU",
  robots: { index: false, follow: true },
};

/**
 * Landing target for unknown single-segment URLs. `src/app/[slug]/route.ts` rewrites
 * misses here so visitors get the styled 404 page with a 404 status instead of JSON.
 */
export default async function RouteNotFoundPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;

  return (
    <main className="w-full">
      <LostLevelNotFound requestedPath={from} />
    </main>
  );
}
