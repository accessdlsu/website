import type { Metadata } from "next";
import Link from "next/link";
import { AceWorlds } from "@/components/site/Ace";
import { WorldArt } from "@/components/site/AntipodeWorlds";
import { RoamingPotato } from "./RoamingPotato";
import s from "./potato.module.css";

export const metadata: Metadata = {
  title: "Potato Land · ACCESS DLSU",
  robots: { index: false, follow: false },
};

export default function PotatoLandPage() {
  return (
    <main className={s.page}>
      <div className={s.inner}>
        <section className={s.hero} aria-label="Potato Land">
          <div className={s.panorama}>
            <WorldArt world="potato" />
          </div>
          <div className={s.intro}>
            <div className={s.introLead}>
              <div>
                <h1>Welcome to Potato Land</h1>
                <p>
                  You found the hidden harvest realm. Meet the dancing potato guardian and every
                  variant of Ace across the multiverse.
                </p>
              </div>
            </div>
            <Link href="/" className={s.backKey}>
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="currentColor"
                shapeRendering="crispEdges"
                style={{ transform: "scaleX(-1)" }}
              >
                <path d="M2 3h3v2h2v2h2v2H7v2H5v2H2v-2h2V9h2V7H4V5H2zm7 0h2v2h2v2h2v2h-2v2h-2v2H9v-2h2V9h2V7h-2V5H9z" fillRule="evenodd" />
              </svg>
              Back to campus
            </Link>
          </div>
        </section>

        <section className={s.gallery} aria-label="Multiverse Ace gallery">
          <div className={s.galleryHeader}>
            <h2>Multiverse Ace</h2>
            <span>Every variant unlocked</span>
          </div>
          <AceWorlds />
        </section>
      </div>
      <RoamingPotato />
    </main>
  );
}
