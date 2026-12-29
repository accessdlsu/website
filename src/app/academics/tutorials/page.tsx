import { ComingSoonStage } from "@/components/site/ComingSoonStage";

export default function TutorialsPage() {
  return (
    <ComingSoonStage
      variant="tutorials"
      title="Tutorials"
      description="Guides and walkthroughs built for Computer Engineering students."
      emptyTitle="Tutorials coming soon"
      emptyDescription="Tutorial playlists and walkthroughs are not available on this page yet. Reviewers and notes remain available in Academic Resources."
      primaryHref="/academics/resources"
      primaryLabel="Browse resources"
      secondaryHref="/about-us/21st-archives#informative-materials"
      secondaryLabel="Info materials"
    />
  );
}
