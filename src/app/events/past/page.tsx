import { ComingSoonStage } from "@/components/site/ComingSoonStage";

export default function PastEventsPage() {
  return (
    <ComingSoonStage
      variant="past-events"
      title="Past Events"
      description="Browse highlights from previous ACCESS activities and gatherings."
      emptyTitle="Past events index coming soon"
      emptyDescription="Individual event listings are not published here yet. You can view documented 21st year highlights in the archives."
      primaryHref="/about-us/21st-archives"
      primaryLabel="Open 21st archives"
      secondaryHref="/"
      secondaryLabel="Return home"
    />
  );
}
