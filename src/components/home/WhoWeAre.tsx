"use client";

import Link from "next/link";
import Image from "next/image";
import s from "./WhoWeAre.module.css";
import { useLanguage } from "@/components/site/Language";
import pixel from "@/components/site/PixelControls.module.css";

export function WhoWeAre() {
  const fil = useLanguage() === "fil";
  return (
    <section aria-labelledby="who-we-are" className={s.section}>
      <div className={s.inner}>
        <div className={s.chip}>
          <Image src="/logo/access-8bit.svg" width={200} height={230} alt="ACCESS" />
        </div>
        <div className="space-y-5">
          <h2 id="who-we-are" className="font-pixel text-[clamp(18px,3vw,28px)] leading-relaxed text-[#b3ed79]">
            {fil ? "Sino kami?" : "Who are we?"}
          </h2>
          <p className="max-w-[64ch] font-sans text-lg leading-relaxed">
            {fil
              ? "Ang ACCESS ay ang propesyonal na samahan ng mga mag-aaral ng Computer Engineering sa College of Engineering ng DLSU. Sa pamamagitan ng suportang akademiko at mga gawaing ekstrakurikular, tinutulungan namin ang mga kasapi na maghangad ng kahusayan, lumago bilang mga Kristiyanong may malasakit sa lipunan, at maghanda para sa karera sa inhinyeriya."
              : "ACCESS is the professional organization for Computer Engineering students at DLSU’s College of Engineering. Through academic support and extracurricular activities, we help members pursue excellence, grow as socially aware Christian achievers, and prepare for careers in engineering."}
          </p>
          <Link href="/about-us" className={pixel.primary}>
            {fil ? "Tungkol sa ACCESS" : "About ACCESS"}
          </Link>
        </div>
      </div>
    </section>
  );
}
