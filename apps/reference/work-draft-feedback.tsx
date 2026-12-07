import { Button, SaveStatus, Stack, Typography } from "@becomuna/brentwood";
import type { WorkDraft, WorkDrafts } from "./work-drafts";

export type DraftAccess = {
  values: WorkDrafts;
  storageFailed: boolean;
  write: (id: string, fields: WorkDraft) => void;
  retry: () => void;
};

export function DraftFeedback({ drafts, draftKey }: { drafts: DraftAccess; draftKey: string }) {
  if (!drafts.values[draftKey]) return null;
  return (
    <Stack gap="compact">
      <Typography variant="caption" tone="muted">
        Private working copy · Not submitted or published
      </Typography>
      <SaveStatus
        state={
          drafts.storageFailed
            ? { kind: "failed", detail: "The draft is held in memory only. Retry before leaving or refreshing." }
            : { kind: "saved" }
        }
      />
      {drafts.storageFailed && (
        <Button variant="outline" onClick={drafts.retry}>
          Retry draft save
        </Button>
      )}
    </Stack>
  );
}
