import { ComingSoonStage } from "@/components/site/ComingSoonStage";

export default function WorkshopsPage() {
  return (
    <ComingSoonStage
      variant="workshops"
      title="Workshops"
      description="Hands-on technical sessions covering hardware, software, and engineering practice."
      emptyTitle="Workshops coming soon"
      emptyDescription="No workshop sessions are listed on this page yet. Explore our academic resources while upcoming sessions are prepared."
      primaryHref="/academics/resources"
      primaryLabel="Academic resources"
      secondaryHref="/about-us/21st-archives#seminars"
      secondaryLabel="Past seminars"
    />
  );
}
