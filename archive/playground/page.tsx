import type { Metadata } from "next";
import PlaygroundShowcase from "./PlaygroundShowcase";

// Hidden page: not linked from navigation anywhere, excluded from the
// sitemap (scripts/generate-sitemap.mjs) and robots.txt — reachable only
// by typing /playground directly.
export const metadata: Metadata = {
  title: "UI Playground — ACCESS DLSU",
  description: "Hidden showcase of every ACCESS DLSU UI component.",
  robots: { index: false, follow: false },
};

export default function PlaygroundPage() {
  return <PlaygroundShowcase />;
}
