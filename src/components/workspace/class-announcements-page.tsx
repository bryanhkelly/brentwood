import { useState } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { ActionDialog } from "./action-dialog";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordList, RecordRow } from "./record-list";
import { Panel, StatusBadge } from "./workspace-panel";

export type ClassAnnouncement = {
  id: string;
  title: string;
  body: string;
  /** Author and publication time, already formatted by the caller. */
  detail: string;
  withdrawn: boolean;
  canWithdraw: boolean;
};

export type ClassAnnouncementDraft = { title: string; body: string };

export type ClassAnnouncementsPageProps = {
  frameId?: string;
  classHref: string;
  /** Teachers and organization administrators post; learners and guardians read. */
  canPost: boolean;
  announcements: QueryViewState;
  items: readonly ClassAnnouncement[];
  onRetry?: () => void;
  /** True when the server returned only the most recent page of announcements. */
  incomplete?: boolean;
  draft: ClassAnnouncementDraft;
  onDraftChange: (draft: ClassAnnouncementDraft) => void;
  post: PageCommandState;
  onPost: () => void;
  withdrawal: PageCommandState;
  /** Called after the person confirms. */
  onWithdraw: (id: string) => void;
};

/** A class's announcements. The caller supplies authorized items and capability flags. */
export function ClassAnnouncementsPage({
  frameId,
  classHref,
  canPost,
  announcements,
  items,
  onRetry,
  incomplete,
  draft,
  onDraftChange,
  post,
  onPost,
  withdrawal,
  onWithdraw,
}: ClassAnnouncementsPageProps) {
  const [confirming, setConfirming] = useState<ClassAnnouncement>();
  const [attempted, setAttempted] = useState(false);
  const posting = post.kind === "pending";
  const titleError = attempted && !draft.title.trim() ? "Enter a title." : undefined;
  const bodyError = attempted && !draft.body.trim() ? "Enter a message." : undefined;
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Class announcements"
        subtitle={
          canPost
            ? "Announcements reach the class’s learners and the guardians who follow their learning."
            : "Announcements from this class’s teachers."
        }
        breadcrumbs={<Link href={classHref}>Back to class</Link>}
      />
      {canPost && (
        <Panel
          title="Post an announcement"
          description="Learners and their guardians are notified in the app, and by email if they chose to receive announcements."
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setAttempted(true);
              if (!posting && draft.title.trim() && draft.body.trim()) {
                setAttempted(false);
                onPost();
              }
            }}
          >
            <Stack>
              <Field label="Title" required error={titleError}>
                <Input
                  value={draft.title}
                  disabled={posting}
                  onChange={(event) => onDraftChange({ ...draft, title: event.target.value })}
                />
              </Field>
              <Field label="Message" required error={bodyError}>
                <Textarea
                  value={draft.body}
                  disabled={posting}
                  onChange={(event) => onDraftChange({ ...draft, body: event.target.value })}
                />
              </Field>
              <PageCommandNotice state={post} />
              <div>
                <Button type="submit" loading={posting} disabled={posting}>
                  {post.kind === "failed" ? "Retry announcement" : "Post announcement"}
                </Button>
              </div>
            </Stack>
          </form>
        </Panel>
      )}
      <Panel title="Announcements">
        <Stack>
          <PageCommandNotice state={withdrawal} />
          <QueryState
            state={announcements.kind === "ready" ? { ...announcements, isEmpty: items.length === 0 } : announcements}
            empty="No announcements yet"
            onRetry={onRetry}
          >
            {incomplete && (
              <Typography as="p" variant="caption" tone="muted">
                Only the most recent announcements are shown.
              </Typography>
            )}
            <RecordList label="Announcements" presentation="plain">
              {items.map((item) => (
                <RecordRow
                  key={item.id}
                  title={item.title}
                  detail={item.detail}
                  status={item.withdrawn ? <StatusBadge tone="neutral">Withdrawn</StatusBadge> : undefined}
                  actions={
                    item.canWithdraw && !item.withdrawn ? (
                      <Button
                        variant="secondary"
                        disabled={withdrawal.kind === "pending"}
                        onClick={() => setConfirming(item)}
                      >
                        Withdraw
                      </Button>
                    ) : undefined
                  }
                >
                  <Typography as="p">{item.body}</Typography>
                </RecordRow>
              ))}
            </RecordList>
          </QueryState>
        </Stack>
      </Panel>
      <ActionDialog
        open={Boolean(confirming)}
        title="Withdraw announcement?"
        description={`Withdraw "${confirming?.title ?? ""}"? It is removed from learners' and guardians' notifications.`}
        confirmLabel="Withdraw"
        destructive
        onConfirm={() => {
          if (confirming) onWithdraw(confirming.id);
          setConfirming(undefined);
        }}
        onClose={() => setConfirming(undefined)}
      />
    </PageFrame>
  );
}
