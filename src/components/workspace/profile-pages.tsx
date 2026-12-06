import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Grid, Inline, Stack, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { ActionFooter } from "./action-footer";
import { ContentTabs, type ContentTab } from "./content-tabs";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState } from "./query-state";
import { RecordFacts, RecordHeader, RecordLayout, type RecordFact } from "./record-layout";
import { Avatar, Panel, StatusBadge, type StatusTone } from "./workspace-panel";

export type PersonProfileData = {
  name: string;
  subtitle: string;
  photoSrc?: string;
  status?: { label: string; tone: StatusTone };
  facts?: readonly RecordFact[];
  summary?: readonly { id: string; label: string; value: string; detail?: string }[];
  background?: readonly RecordFact[];
  portfolio?: readonly { id: string; title: string; detail?: string; openAllowed?: boolean }[];
  biography?: string;
  expertise?: readonly string[];
  connections?: readonly { id: string; name: string; detail: string; photoSrc?: string }[];
};

export type PersonProfilePageProps = {
  state:
    | { kind: "loading" }
    | { kind: "error" | "restricted"; message: string }
    | { kind: "ready"; profile: PersonProfileData };
  tabs?: readonly ContentTab[];
  selectedTab?: string;
  onTabChange?: (id: string) => void;
  actions?: ReactNode;
  rail?: ReactNode;
  breadcrumbs?: ReactNode;
  onRetry?: () => void;
  onOpenPortfolioItem?: (id: string) => void;
};

/** All supplied fields, connections, tabs and actions must already be authorized.
 * A person's role, account and publication status are independent facts. */
export function PersonProfilePage({
  state,
  tabs = [],
  selectedTab,
  onTabChange,
  actions,
  rail,
  breadcrumbs,
  onRetry,
  onOpenPortfolioItem,
}: PersonProfilePageProps) {
  const titleId = useId();
  if (state.kind !== "ready") {
    return (
      <PageFrame width="wide" id="main-content" aria-labelledby={titleId}>
        <PageHeader title="Person profile" titleId={titleId} eyebrow="People" />
        {state.kind === "restricted" ? (
          <Notice tone="attention">{state.message}</Notice>
        ) : (
          <QueryState
            loading={state.kind === "loading" && "Loading profile…"}
            error={state.kind === "error" ? state.message : undefined}
            onRetry={onRetry}
          />
        )}
      </PageFrame>
    );
  }
  const profile = state.profile;
  const overview = (
    <Stack gap="relaxed">
      {!!profile.summary?.length && (
        <Grid columns={4} aria-label="Profile summary">
          {profile.summary.map((metric) => (
            <Surface key={metric.id} tone="panel" padding="standard">
              <Stack gap="compact">
                <Typography as="p" variant="caption" tone="muted">
                  {metric.label}
                </Typography>
                <Typography as="p" variant="metric">
                  {metric.value}
                </Typography>
                {metric.detail && (
                  <Typography as="p" variant="caption" tone="muted">
                    {metric.detail}
                  </Typography>
                )}
              </Stack>
            </Surface>
          ))}
        </Grid>
      )}
      {profile.biography && (
        <Panel title="About">
          <Typography as="p" variant="reading" className="whitespace-pre-wrap">
            {profile.biography}
          </Typography>
        </Panel>
      )}
      {!!profile.expertise?.length && (
        <Panel title="Areas of expertise">
          <Inline>
            {profile.expertise.map((topic, index) => (
              <span key={index} className="border border-border bg-muted px-3 py-2 text-sm">
                {topic}
              </span>
            ))}
          </Inline>
        </Panel>
      )}
      {!!profile.background?.length && (
        <Panel title="Background and qualifications">
          <RecordFacts items={profile.background} />
        </Panel>
      )}
      {!!profile.portfolio?.length && (
        <Panel title="Teaching and learning portfolio">
          <Stack>
            {profile.portfolio.map((item) => (
              <Inline key={item.id} justify="between">
                <Stack gap="compact" className="min-w-0">
                  <Typography as="h3" variant="subheading">
                    {item.title}
                  </Typography>
                  {item.detail && (
                    <Typography as="p" variant="caption" tone="muted">
                      {item.detail}
                    </Typography>
                  )}
                </Stack>
                {item.openAllowed && onOpenPortfolioItem && (
                  <Button variant="outline" size="sm" onClick={() => onOpenPortfolioItem(item.id)}>
                    View details<span className="sr-only"> {item.title}</span>
                  </Button>
                )}
              </Inline>
            ))}
          </Stack>
        </Panel>
      )}
      {!!profile.facts?.length && (
        <Panel title="Profile information">
          <RecordFacts items={profile.facts} />
        </Panel>
      )}
      {!!profile.connections?.length && (
        <Panel title="Connections">
          <Stack>
            {profile.connections.map((connection) => (
              <Inline key={connection.id} wrap={false}>
                <Avatar name={connection.name} photoSrc={connection.photoSrc} />
                <Stack gap="none">
                  <Typography className="font-semibold">{connection.name}</Typography>
                  <Typography variant="caption" tone="muted">
                    {connection.detail}
                  </Typography>
                </Stack>
              </Inline>
            ))}
          </Stack>
        </Panel>
      )}
    </Stack>
  );
  return (
    <PageFrame width="wide" id="main-content" aria-labelledby={titleId}>
      <RecordLayout
        header={
          <RecordHeader
            eyebrow="People"
            title={profile.name}
            titleId={titleId}
            subtitle={profile.subtitle}
            leading={<Avatar name={profile.name} photoSrc={profile.photoSrc} size="profile" />}
            status={profile.status && <StatusBadge tone={profile.status.tone}>{profile.status.label}</StatusBadge>}
            actions={actions}
            breadcrumbs={breadcrumbs}
          />
        }
        main={
          tabs.length > 0 && onTabChange ? (
            <ContentTabs
              label="Profile sections"
              tabs={[{ id: "overview", label: "Overview", content: overview }, ...tabs]}
              selected={selectedTab ?? "overview"}
              onChange={onTabChange}
            />
          ) : (
            overview
          )
        }
        rail={rail}
      />
    </PageFrame>
  );
}

export type ProfessionalProfileDraft = {
  displayName: string;
  title: string;
  biography: string;
  expertise: string;
};

export type ProfessionalProfilePageProps = {
  state: PersonProfilePageProps["state"];
  draft?: ProfessionalProfileDraft;
  onDraftChange?: (draft: ProfessionalProfileDraft) => void;
  onSave?: () => void;
  saving?: boolean;
  dirty?: boolean;
  revisionLabel?: string;
  saveError?: string;
  savedMessage?: string;
  photoActions?: ReactNode;
  publication?: ReactNode;
  selectedTab: string;
  onTabChange: (id: string) => void;
  onRetry?: () => void;
};

/** Private version editing is distinct from publication. Caller persists and
 * validates commands against the current version, never the story fixture. */
export function ProfessionalProfilePage({
  state,
  draft,
  onDraftChange,
  onSave,
  saving,
  dirty,
  revisionLabel,
  saveError,
  savedMessage,
  photoActions,
  publication,
  selectedTab,
  onTabChange,
  onRetry,
}: ProfessionalProfilePageProps) {
  const editable = !!draft && !!onDraftChange && !!onSave;
  const topics =
    draft?.expertise
      .split("\n")
      .map((topic) => topic.trim())
      .filter(Boolean) ?? [];
  const valid =
    !!draft?.displayName.trim() &&
    !!draft.title.trim() &&
    draft.displayName.length <= 200 &&
    draft.title.length <= 200 &&
    draft.biography.length <= 4000 &&
    topics.length <= 20 &&
    topics.every((topic) => topic.length <= 100);
  const tabs: ContentTab[] = [];
  if (editable) {
    tabs.push({
      id: "edit",
      label: "Edit profile",
      content: (
        <Panel title="Professional information" description="Saving creates a private version. It does not publish it.">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (valid && dirty && !saving) onSave();
            }}
          >
            <Stack gap="relaxed">
              {photoActions}
              <Grid columns={2}>
                <Field label="Professional name" required>
                  <Input
                    value={draft.displayName}
                    maxLength={200}
                    disabled={saving}
                    onChange={(event) => onDraftChange({ ...draft, displayName: event.target.value })}
                  />
                </Field>
                <Field label="Professional title" required>
                  <Input
                    value={draft.title}
                    maxLength={200}
                    disabled={saving}
                    onChange={(event) => onDraftChange({ ...draft, title: event.target.value })}
                  />
                </Field>
              </Grid>
              <Field label="Biography" description="Up to 4,000 characters.">
                <Textarea
                  rows={6}
                  maxLength={4000}
                  value={draft.biography}
                  disabled={saving}
                  onChange={(event) => onDraftChange({ ...draft, biography: event.target.value })}
                />
              </Field>
              <Field
                label="Areas of expertise"
                description="One topic per line; up to 20 topics, each up to 100 characters."
                error={
                  topics.length > 20 || topics.some((topic) => topic.length > 100)
                    ? "Check the number and length of topics."
                    : undefined
                }
              >
                <Textarea
                  rows={4}
                  value={draft.expertise}
                  disabled={saving}
                  onChange={(event) => onDraftChange({ ...draft, expertise: event.target.value })}
                />
              </Field>
              {saveError && <Notice tone="danger">{saveError}</Notice>}
              {savedMessage && <Notice tone="success">{savedMessage}</Notice>}
            </Stack>
            <ActionFooter>
              <Button type="submit" loading={saving} disabled={!valid || !dirty}>
                Save profile version
              </Button>
              {revisionLabel && (
                <Typography variant="caption" tone="muted">
                  {revisionLabel}
                </Typography>
              )}
            </ActionFooter>
          </form>
        </Panel>
      ),
    });
  }
  if (publication) tabs.push({ id: "publication", label: "Publication", content: publication });
  return (
    <PersonProfilePage
      state={state}
      tabs={tabs}
      selectedTab={selectedTab}
      onTabChange={onTabChange}
      onRetry={onRetry}
      actions={editable && <Button onClick={() => onTabChange("edit")}>Edit profile</Button>}
    />
  );
}
