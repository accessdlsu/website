import type { Metadata } from "next";
import { Inter, Press_Start_2P, Space_Grotesk } from "next/font/google";
import MigrationShowcase from "./MigrationShowcase";

// Hidden page (same treatment as /playground): not linked from site
// navigation, noindex, excluded from sitemap.xml and robots.txt —
// reachable only by typing the URL or from the /playground page.
//
// Typography experiment: the proposed new-UI fonts are loaded here
// and exposed as CSS variables, but applied ONLY inside placeholder
// previews (TypeSpecimen in MigrationShowcase). The page chrome
// keeps the current Poppins/Manrope system untouched.
export const metadata: Metadata = {
  title: "Migration UI Playground — ACCESS DLSU",
  description:
    "Hidden exploration page: big placeholders for every UI component still to be implemented for the new ACCESS DLSU interface.",
  robots: { index: false, follow: false },
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-interx",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-sg",
  display: "swap",
});

const pressStart = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pixel",
  display: "swap",
});

export default function MigrationPlaygroundPage() {
  return (
    <div
      className={`${inter.variable} ${spaceGrotesk.variable} ${pressStart.variable}`}
    >
      <MigrationShowcase />
    </div>
  );
}