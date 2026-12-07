import { useId } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid, Inline, Stack } from "../ui/layout";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { ArtifactPreview } from "./artifact-preview";
import { Panel, StatusBadge } from "./workspace-panel";
import { SelectionCard } from "./selection-card";

export type OutreachDraft = {
  title: string;
  purpose: string;
  audience: string;
  headline: string;
  message: string;
  action: string;
  formats: readonly string[];
};

export type OutreachRecord = {
  id: number;
  content: OutreachDraft;
  brand: string;
  reviewed: boolean;
  archived: boolean;
};

export type OutreachWorkspaceProps = {
  draft: OutreachDraft;
  onDraftChange: (draft: OutreachDraft) => void;
  records: readonly OutreachRecord[];
  selected?: OutreachRecord;
  onSelect: (id: number) => void;
  onCompose: () => void;
  onSave: () => void;
  canSave: boolean;
  onReview: (id: number) => void;
  onDuplicate: (id: number) => void;
  onArchive: (id: number) => void;
  onPrepareCampaign?: (id: number) => void;
  onOpenEvents?: () => void;
  brand: string;
};

/** Contextual Launch Studio composition. The caller owns saved plans and distribution authorization. */
export function OutreachWorkspace({
  draft,
  onDraftChange,
  records,
  selected,
  onSelect,
  onCompose,
  onSave,
  canSave,
  onReview,
  onDuplicate,
  onArchive,
  onPrepareCampaign,
  onOpenEvents,
  brand,
}: OutreachWorkspaceProps) {
  const id = useId();
  const formats = [
    ["email", "Email"],
    ["flyer", "Flyer"],
    ["social", "Social post"],
    ["handout", "Conversation handout"],
    ["qr-card", "QR card copy"],
  ] as const;
  return (
    <Grid columns={2} gap="relaxed">
      <Panel title="Create Outreach" description="Prepare a private plan before distribution.">
        <Stack>
          <Field label="Outreach plan name" required>
            <Input
              value={draft.title}
              maxLength={160}
              onChange={(e) => onDraftChange({ ...draft, title: e.target.value })}
            />
          </Field>
          <Field label="Outreach purpose">
            <Select value={draft.purpose} onChange={(e) => onDraftChange({ ...draft, purpose: e.target.value })}>
              <option value="site-announcement">Introduce our site</option>
              <option value="program-interest">Share a program idea</option>
              <option value="interest-invitation">Invite interest</option>
              <option value="event-invitation">Invite people to an event</option>
            </Select>
          </Field>
          <Field label="People to reach" required>
            <Input
              value={draft.audience}
              maxLength={200}
              onChange={(e) => onDraftChange({ ...draft, audience: e.target.value })}
            />
          </Field>
          <Button variant="outline" onClick={onCompose}>
            Generate example message
          </Button>
          <Field label="Outreach headline" required>
            <Input
              value={draft.headline}
              maxLength={160}
              onChange={(e) => onDraftChange({ ...draft, headline: e.target.value })}
            />
          </Field>
          <Field label="Outreach message" required>
            <Textarea
              rows={5}
              value={draft.message}
              maxLength={1600}
              onChange={(e) => onDraftChange({ ...draft, message: e.target.value })}
            />
          </Field>
          <Field label="Call to action" required>
            <Input
              value={draft.action}
              maxLength={100}
              onChange={(e) => onDraftChange({ ...draft, action: e.target.value })}
            />
          </Field>
          <fieldset>
            <legend>Material formats</legend>
            <Grid columns={2} gap="compact">
              {formats.map(([value, label]) => (
                <SelectionCard
                  key={value}
                  kind="checkbox"
                  name={id + "-format"}
                  compact
                  title={label}
                  checked={draft.formats.includes(value)}
                  onChange={(checked) =>
                    onDraftChange({
                      ...draft,
                      formats: checked
                        ? [...new Set([...draft.formats, value])]
                        : draft.formats.filter((format) => format !== value),
                    })
                  }
                />
              ))}
            </Grid>
          </fieldset>
          <Typography as="p" variant="caption" tone="muted">
            Brand source: {brand}
          </Typography>
          <Button disabled={!canSave} onClick={onSave}>
            Save outreach materials
          </Button>
        </Stack>
      </Panel>
      <Panel title="My Outreach" description="Review saved material snapshots, duplicate or archive plans.">
        <Stack>
          {records.length === 0 ? (
            <Typography as="p">No saved outreach plans.</Typography>
          ) : (
            <Field label="Saved outreach plan">
              <Select value={String(selected?.id ?? "")} onChange={(e) => onSelect(Number(e.target.value))}>
                <option value="">Select a plan</option>
                {records.map((record) => (
                  <option key={record.id} value={record.id}>
                    {record.content.title} · {record.id}
                    {record.archived ? " · Archived" : ""}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <ArtifactPreview
            title="Saved outreach materials"
            state={
              selected
                ? { kind: "ready", revisionLabel: String(selected.id) }
                : { kind: "unavailable", detail: "Save or select an outreach plan." }
            }
          >
            {selected && (
              <Stack>
                <Typography as="h3" variant="section">
                  {selected.content.headline}
                </Typography>
                <Typography as="p">{selected.content.message}</Typography>
                <Typography as="p" variant="subheading">
                  {selected.content.action}
                </Typography>
                <Typography as="p" variant="caption">
                  Formats: {selected.content.formats.join(", ")} · Brand: {selected.brand}
                </Typography>
              </Stack>
            )}
          </ArtifactPreview>
          {selected && (
            <>
              <StatusBadge tone={selected.reviewed && !selected.archived ? "success" : "neutral"}>
                {selected.archived ? "Archived" : selected.reviewed ? "Materials reviewed" : "Draft materials"}
              </StatusBadge>
              <Inline>
                <Button
                  variant="outline"
                  disabled={selected.archived || selected.reviewed}
                  onClick={() => onReview(selected.id)}
                >
                  Review outreach materials
                </Button>
                <Button variant="outline" onClick={() => onDuplicate(selected.id)}>
                  Duplicate into draft
                </Button>
                <Button variant="outline" disabled={selected.archived} onClick={() => onArchive(selected.id)}>
                  Archive plan
                </Button>
              </Inline>
              {onPrepareCampaign && (
                <Button
                  disabled={!selected.reviewed || selected.archived || !selected.content.formats.includes("email")}
                  onClick={() => onPrepareCampaign(selected.id)}
                >
                  Prepare email campaign
                </Button>
              )}
              {onOpenEvents && (
                <Button variant="outline" onClick={onOpenEvents}>
                  Review interest events
                </Button>
              )}
            </>
          )}
          <Typography as="p" variant="caption" tone="muted">
            Nothing has been sent or published. Formats are content previews, not rendered print or social assets.
          </Typography>
        </Stack>
      </Panel>
    </Grid>
  );
}
