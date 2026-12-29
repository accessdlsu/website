import { ComingSoonStage } from "@/components/site/ComingSoonStage";

export default function ProjectsPage() {
  return (
    <ComingSoonStage
      variant="projects"
      title="Project Gallery"
      description="Explore past projects and get inspiration for your own work."
      emptyTitle="Project gallery coming soon"
      emptyDescription="Project and capstone features are not available on this page yet. Academic resources remain available to browse."
      primaryHref="/academics/resources"
      primaryLabel="Browse resources"
      secondaryHref="/about-us/21st-archives"
      secondaryLabel="21st archives"
    />
  );
}
