import { ComingSoonStage } from "@/components/site/ComingSoonStage";

export default function AlumniPage() {
  return (
    <ComingSoonStage
      variant="alumni"
      title="Alumni Network"
      description="Stay connected with ACCESS graduates across industries and regions."
      emptyTitle="Alumni network coming soon"
      emptyDescription="The alumni directory and network listings are not available on this page yet. Learn more about ACCESS history on the About page."
      primaryHref="/about-us"
      primaryLabel="About ACCESS"
      secondaryHref="/about-us/21st-archives"
      secondaryLabel="21st archives"
    />
  );
}
