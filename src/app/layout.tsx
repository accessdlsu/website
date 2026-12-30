import { LocalizedSite } from "@/components/site/LocalizedSite";
import { initPreferences } from "@/lib/init-prefs";
import type { Metadata, Viewport } from "next";
import { Poppins, Manrope, Press_Start_2P } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { AccessibilitySettings } from "@/components/site/AccessibilitySettings";
import { AnnouncementPopup } from "@/components/site/Announcements";
import { SessionProvider } from "next-auth/react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-poppins",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

// M PLUS 2 — the "2P" face. Only the bargraph readout uses it, so it ships
// two weights instead of a full range and never preloads above the fold.
const pressStart = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-press-start-latin",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ACCESS DLSU",
  description: "ACCESS is a professional organization of Computer Engineering students who strive to be Lasallian achievers. We provide a platform for academic and professional growth, offering a diverse range of activities to refine engineering skills.",
};

// viewport-fit=cover so safe-area insets (notches, fold hinges) can be
// honoured; used with the foldable rules at the end of globals.css.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${poppins.variable} ${manrope.variable} ${pressStart.variable} antialiased`}
      >
        <Script id="access-init-prefs" strategy="beforeInteractive">{`(${initPreferences.toString()})();`}</Script>
        <SessionProvider>
          <LocalizedSite />
          <AccessibilitySettings />
          {children}
          <AnnouncementPopup />
        </SessionProvider>
      </body>
    </html>
  );
}
