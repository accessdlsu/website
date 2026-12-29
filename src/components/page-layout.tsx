"use client";

import { ReactNode } from "react";
import { AntipodeTunnel } from "@/components/site/AntipodeTunnel";
import { SecretCredit } from "@/components/site/SecretCredit";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNavbar } from "@/components/site/SiteNavbar";

export default function PageLayout({ children, hideNavbar = false }: { children: ReactNode; hideNavbar?: boolean }) {
  return (
    <SecretCredit>
      {!hideNavbar && <SiteNavbar />}
      <div data-site-content>{children}</div>
      <SiteFooter />
      <AntipodeTunnel />
    </SecretCredit>
  );
}
