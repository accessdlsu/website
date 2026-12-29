import type { Metadata, Viewport } from "next";
import { Poppins, Manrope, Press_Start_2P } from "next/font/google";
import "./globals.css";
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
  variable: "--font-press-start",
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

const themeScript = `(() => {
  const root = document.documentElement;
  const light = window.matchMedia("(prefers-color-scheme: light)");
  const sync = () => root.dataset.systemTheme = light.matches ? "light" : "dark";
  sync();
  light.addEventListener("change", sync);
  try {
    const saved = localStorage.getItem("access-ui-theme");
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  } catch {}
  try {
    if (window.matchMedia("(min-width: 768px)").matches && localStorage.getItem("access:sidebar-mode") === "1") {
      root.dataset.sidebarPref = "true";
    }
  } catch {}
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${poppins.variable} ${manrope.variable} ${pressStart.variable} antialiased`}
      >
        <SessionProvider>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
