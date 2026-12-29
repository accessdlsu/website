import { ComingSoonStage } from "@/components/site/ComingSoonStage";

export default function OfficersPage() {
  return (
    <ComingSoonStage
      variant="officers"
      title="Officers"
      description="Meet the ACCESS leadership team."
      emptyTitle="Officer directory coming soon"
      emptyDescription="The current officer roster is not available on this page yet. The 21st executive board and committee credits are documented in the archives."
      primaryHref="/about-us/21st-archives#credits"
      primaryLabel="21st executive board"
      secondaryHref="/about-us"
      secondaryLabel="About ACCESS"
    />
  );
}
