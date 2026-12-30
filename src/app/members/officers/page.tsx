import Link from "next/link";
import { OfficerCredits } from "@/app/about-us/21st-archives/OfficerCredits";
import { PageHeader } from "@/components/ui/page-header";
import pixel from "@/components/site/PixelControls.module.css";
import s from "@/components/site/ArchiveStory.module.css";

export default function OfficersPage() {
  return (
    <main className={s.archivePage}>
      <div className="mx-auto max-w-7xl px-5 pt-28 pb-32">
        <div className={s.story}>
          <PageHeader title="Officer directory" description="Meet the executive board and committee officers from the 21st ACCESS year.">
            <Link href="/about-us/21st-archives" className={pixel.primary}>Explore the 21st archives</Link>
          </PageHeader>
          <OfficerCredits />
        </div>
      </div>
    </main>
  );
}
