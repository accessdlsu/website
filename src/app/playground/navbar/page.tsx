import type { Metadata } from "next";
import { SiteNavbar } from "@/components/site/SiteNavbar";
import { AceWorlds } from "@/components/site/Ace";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SecretCredit } from "@/components/site/SecretCredit";

export const metadata: Metadata = {
  title: "Navbar playground — ACCESS DLSU",
  robots: { index: false, follow: false },
};

export default function NavbarPlaygroundPage() {
  return (
    <SecretCredit>
      <SiteNavbar />
      <main aria-label="Ace multiverse" className="bg-zinc-50 dark:bg-zinc-950">
        <AceWorlds />
      </main>
      <SiteFooter />
    </SecretCredit>
  );
}
