import { WhoWeAre } from "@/components/home/WhoWeAre";
import { ArchiveHighlights } from "@/components/home/ArchiveHighlights";
import { CampusHero } from "@/components/home/CampusHero";
import { CollaborationBelt } from "@/components/home/CollaborationBelt";

export default function Home() {
  return (
    <main>
      <CampusHero />
      <CollaborationBelt />
      <WhoWeAre />
      <ArchiveHighlights />
    </main>
  );
}
