import { Button } from "@accessdlsu/ui";

// FeedbackStyles is not exported from the package barrel yet (see
// ../migration/kitSpecimens.tsx PENDING_EXPORT_NOTE), so this probe renders the
// one primitive that is reachable to prove the alias + Tailwind wiring.
export default function UiProbePage() {
  return (
    <main className="p-10">
      <Button variant="primary">Probe from @accessdlsu/ui</Button>
    </main>
  );
}
