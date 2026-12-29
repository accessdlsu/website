import { ComingSoonStage } from "@/components/site/ComingSoonStage";

export default function CompetitionsPage() {
  return (
    <ComingSoonStage
      variant="competitions"
      title="Competitions"
      description="Engineering contests, hackathons, and representation across the region."
      emptyTitle="Competitions coming soon"
      emptyDescription="No active competition listings are posted here yet. View past delegations and involvement in the 21st archives."
      primaryHref="/about-us/21st-archives#icpep-ncr"
      primaryLabel="ICpEP archives"
      secondaryHref="/"
      secondaryLabel="Return home"
    />
  );
}
