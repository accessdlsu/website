import { ComingSoonStage } from "@/components/site/ComingSoonStage";

export default function MentorshipPage() {
  return (
    <ComingSoonStage
      variant="mentorship"
      title="Mentorship"
      description="Peer guidance, study support, and connections across batches."
      emptyTitle="Mentorship coming soon"
      emptyDescription="Mentorship matching and scheduling are not available on this page yet. Reviewers and study materials remain open in Academic Resources."
      primaryHref="/academics/resources"
      primaryLabel="Academic resources"
      secondaryHref="/about-us"
      secondaryLabel="About ACCESS"
    />
  );
}
