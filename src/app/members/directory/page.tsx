import { ComingSoonStage } from "@/components/site/ComingSoonStage";

export default function MembersDirectoryPage() {
  return (
    <ComingSoonStage
      variant="members"
      title="Members"
      description="Connect with the ACCESS DLSU community."
      emptyTitle="Member directory coming soon"
      emptyDescription="The member directory is not available on this page yet. Visit the 21st archives to view officer credits and community milestones."
      primaryHref="/about-us/21st-archives#credits"
      primaryLabel="21st credits"
      secondaryHref="/"
      secondaryLabel="Return home"
    />
  );
}
