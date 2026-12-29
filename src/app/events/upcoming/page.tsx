import { ComingSoonStage } from "@/components/site/ComingSoonStage";

export default function UpcomingEventsPage() {
  return (
    <ComingSoonStage
      variant="upcoming-events"
      title="Upcoming Events"
      description="Check out our upcoming workshops, seminars, and networking events."
      emptyTitle="No upcoming events listed"
      emptyDescription="There are no upcoming event listings on this page yet. Check the 21st archives for recent highlights."
      primaryHref="/about-us/21st-archives"
      primaryLabel="21st archives"
      secondaryHref="/"
      secondaryLabel="Return home"
    />
  );
}
