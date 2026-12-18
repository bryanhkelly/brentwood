import { useId, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Grid, Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { Form, useFormValidation } from "./form";
import type { ContentTab } from "./content-tabs";
import { headerTabs } from "./tab-list";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState } from "./query-state";
import { CardCollection, EntityCard, RecordFacts, RecordHeader, RecordLayout, type RecordFact } from "./record-layout";
import { Avatar, Panel, StatusBadge, type StatusTone } from "./workspace-panel";
import { RecordList, RecordRow } from "./record-list";
import { queryProps } from "./window-state";

export type PersonProfileData = {
  name: string;
  subtitle: string;
  photoSrc?: string;
  coverImageSrc?: string;
  coverFocalPoint?: { x: number; y: number };
  coverEditorial?: string;
  brandAccent?: string;
  headerMetadata?: readonly RecordFact[];
  status?: { label: string; tone: StatusTone };
  facts?: readonly RecordFact[];
  summary?: readonly { id: string; label: string; value: string; detail?: string }[];
  background?: readonly RecordFact[];
  experience?: readonly RecordFact[];
  education?: readonly RecordFact[];
  credentials?: readonly RecordFact[];
  publications?: readonly RecordFact[];
  featuredMedia?: readonly { id: string; title: string; description?: string; imageSrc?: string; href?: string }[];
  portfolio?: readonly {
    id: string;
    title: string;
    detail?: string;
    description?: string;
    imageSrc?: string;
    facts?: readonly RecordFact[];
    openAllowed?: boolean;
    href?: string;
  }[];
  biography?: string;
  expertise?: readonly string[];
  connections?: readonly { id: string; name: string; detail: string; photoSrc?: string }[];
};

export type PersonProfilePageProps = PageFrameOptions & {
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
  alignment?: "start" | "center";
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
  alignment = "start",
  onRetry,
  onOpenPortfolioItem,
  frameId = "main-content",
}: PersonProfilePageProps) {
  const titleId = useId();
  if (state.kind !== "ready") {
    return (
      <PageFrame id={frameId} width="wide" alignment={alignment} aria-labelledby={titleId}>
        <PageHeader title="Person profile" titleId={titleId} breadcrumbs={breadcrumbs} />
        <QueryState {...queryProps(state, "Loading profile…", false, onRetry)} />
      </PageFrame>
    );
  }
  const profile = state.profile;
  const expertise = !!profile.expertise?.length && (
    <Panel title="Areas of expertise">
      <Inline>
        {profile.expertise.map((topic, index) => (
          <span
            key={index}
            className="min-w-0 max-w-full wrap-break-word border border-border bg-muted px-3 py-[var(--space-compact)] text-sm"
          >
            {topic}
          </span>
        ))}
      </Inline>
    </Panel>
  );
  const facts = !!profile.facts?.length && (
    <Panel title="Profile information">
      <RecordFacts items={profile.facts} />
    </Panel>
  );
  const hasMainContent = !!(
    profile.biography ||
    profile.background?.length ||
    profile.portfolio?.length ||
    profile.connections?.length ||
    profile.experience?.length ||
    profile.education?.length ||
    profile.credentials?.length ||
    profile.publications?.length ||
    profile.featuredMedia?.length
  );
  const hasRail = !!rail || (hasMainContent && !!(expertise || facts));
  const overview = (
    <Stack gap="standard">
      {profile.biography && (
        <Panel title="About">
          <Typography as="p" variant="reading" className="max-w-prose wrap-break-word whitespace-pre-wrap">
            {profile.biography}
          </Typography>
        </Panel>
      )}
      {!hasRail && expertise}
      {!!profile.background?.length && (
        <Panel title="Background and qualifications">
          <RecordFacts items={profile.background} />
        </Panel>
      )}
      {!!profile.portfolio?.length && (
        <Panel title="Teaching and learning portfolio">
          <CardCollection mobilePaging="Teaching and learning portfolio cards">
            {profile.portfolio.map((item) => (
              <EntityCard
                key={item.id}
                title={item.title}
                subtitle={item.description ? item.detail : undefined}
                leading={item.imageSrc && <Avatar name={item.title} photoSrc={item.imageSrc} shape="square" />}
                facts={item.facts}
                href={item.openAllowed ? item.href : undefined}
                actions={
                  item.openAllowed && !item.href && onOpenPortfolioItem ? (
                    <Button variant="outline" size="sm" onClick={() => onOpenPortfolioItem(item.id)}>
                      View details<span className="sr-only"> {item.title}</span>
                    </Button>
                  ) : undefined
                }
              >
                {item.description ?? item.detail}
              </EntityCard>
            ))}
          </CardCollection>
        </Panel>
      )}
      {[
        { title: "Professional experience", items: profile.experience },
        { title: "Education", items: profile.education },
        { title: "Credentials", items: profile.credentials },
        { title: "Publications", items: profile.publications },
      ].map(
        (section) =>
          !!section.items?.length && (
            <Panel key={section.title} title={section.title}>
              <RecordFacts items={section.items} columns={1} />
            </Panel>
          ),
      )}
      {!!profile.featuredMedia?.length && (
        <Panel title="Featured media">
          <CardCollection mobilePaging="Featured media cards">
            {profile.featuredMedia.map((media) => (
              <EntityCard
                key={media.id}
                title={media.title}
                leading={media.imageSrc && <Avatar name={media.title} photoSrc={media.imageSrc} shape="square" />}
                href={media.href}
              >
                {media.description}
              </EntityCard>
            ))}
          </CardCollection>
        </Panel>
      )}
      {!hasRail && facts}
      {!!profile.connections?.length && (
        <Panel title="Connections">
          <RecordList presentation="plain">
            {profile.connections.map((connection) => (
              <RecordRow
                key={connection.id}
                title={connection.name}
                leading={<Avatar name={connection.name} photoSrc={connection.photoSrc} />}
                detail={connection.detail}
              />
            ))}
          </RecordList>
        </Panel>
      )}
    </Stack>
  );
  const { navigation, panels } = headerTabs({
    prefix: titleId,
    label: "Profile sections",
    selected: selectedTab,
    onChange: onTabChange,
    tabs: [{ id: "overview", label: "Overview", content: overview }, ...tabs],
  });
  return (
    <PageFrame id={frameId} width="wide" alignment={alignment} aria-labelledby={titleId}>
      <RecordLayout
        header={
          <RecordHeader
            title={profile.name}
            titleId={titleId}
            subtitle={profile.subtitle}
            identity={{ kind: "person", imageSrc: profile.photoSrc }}
            presentation="profile"
            coverImageSrc={profile.coverImageSrc}
            coverFocalPoint={profile.coverFocalPoint}
            coverEditorial={profile.coverEditorial}
            brandAccent={profile.brandAccent}
            metadata={profile.headerMetadata}
            summary={profile.summary}
            status={profile.status && <StatusBadge tone={profile.status.tone}>{profile.status.label}</StatusBadge>}
            actions={actions}
            breadcrumbs={breadcrumbs}
            navigation={navigation}
          />
        }
        main={panels}
        rail={
          hasRail && (
            <Stack>
              {rail}
              {expertise}
              {facts}
            </Stack>
          )
        }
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

export type ProfessionalProfilePageProps = PageFrameOptions & {
  /**
   * The saved profile. In the `editor` presentation a ready state may omit the profile when the
   * person has not created one yet; the `record` presentation then shows the editor too.
   */
  state: PersonProfilePageProps["state"] | { kind: "ready"; profile?: undefined };
  /**
   * `record` (default) shows the profile as a record with Overview, Edit and Publication tabs.
   * `editor` is the private-version editor alone, under a "My professional profile" header.
   */
  presentation?: "record" | "editor";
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

const editorDescription = "Maintain one personal profile across your institutional relationships.";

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
  presentation = "record",
  frameId,
}: ProfessionalProfilePageProps) {
  const editable = !!draft && !!onDraftChange && !!onSave;
  const topics =
    draft?.expertise
      .split("\n")
      .map((topic) => topic.trim())
      .filter(Boolean) ?? [];
  const ids = useId();
  const validation = useFormValidation(
    draft
      ? [
          ...(draft.displayName.trim()
            ? []
            : [{ id: ids + "name", label: "Professional name", message: "Enter your professional name." }]),
          ...(draft.title.trim()
            ? []
            : [{ id: ids + "title", label: "Professional title", message: "Enter your professional title." }]),
          ...(topics.length > 20 || topics.some((topic) => topic.length > 100)
            ? [
                {
                  id: ids + "expertise",
                  label: "Areas of expertise",
                  message: "Use up to 20 topics, each up to 100 characters.",
                },
              ]
            : []),
        ]
      : [],
  );
  const editorPresentation = presentation === "editor" || (state.kind === "ready" && !state.profile);
  // The editor states the saved version in its own notice; the form confirms only a new save.
  const status = editorPresentation ? savedMessage : (savedMessage ?? revisionLabel);
  const form = editable && (
    <Form
      validation={validation}
      dirty={dirty}
      saveState={
        saving
          ? { kind: "saving" }
          : saveError
            ? { kind: "failed", detail: saveError }
            : status
              ? { kind: "saved" }
              : undefined
      }
      savedLabel={status}
      onSubmit={onSave}
      actions={
        <Button type="submit" loading={saving} disabled={!dirty}>
          Save profile version
        </Button>
      }
    >
      <Stack gap="relaxed">
        {photoActions}
        <Grid columns={2}>
          <Field label="Professional name" required error={validation.error(ids + "name")}>
            <Input
              id={ids + "name"}
              autoComplete="name"
              value={draft.displayName}
              maxLength={200}
              disabled={saving}
              onChange={(event) => onDraftChange({ ...draft, displayName: event.target.value })}
            />
          </Field>
          <Field label="Professional title" required error={validation.error(ids + "title")}>
            <Input
              id={ids + "title"}
              autoComplete="organization-title"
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
          error={validation.error(ids + "expertise")}
        >
          <Textarea
            id={ids + "expertise"}
            rows={4}
            value={draft.expertise}
            disabled={saving}
            onChange={(event) => onDraftChange({ ...draft, expertise: event.target.value })}
          />
        </Field>
      </Stack>
    </Form>
  );
  if (editorPresentation) {
    return (
      <PageFrame id={frameId ?? "main-content"} width="wide">
        <PageHeader
          title="My professional profile"
          subtitle="Your reusable professional identity, independent of teaching assignments."
        />
        {state.kind === "ready" ? (
          <Panel title="Professional information" description={editorDescription}>
            <Stack>
              <Notice tone="info">
                {revisionLabel ?? "You have not created a professional profile yet."} Saving creates a private version.
                It does not publish this information or change your teaching assignments.
              </Notice>
              {form}
            </Stack>
          </Panel>
        ) : (
          <QueryState {...queryProps(state, "Loading your profile.", false, onRetry)} />
        )}
      </PageFrame>
    );
  }
  const profileState = state as PersonProfilePageProps["state"];
  const tabs: ContentTab[] = [];
  if (editable) {
    tabs.push({
      id: "edit",
      label: "Edit profile",
      content: (
        <Panel title="Professional information" description="Saving creates a private version. It does not publish it.">
          {form}
        </Panel>
      ),
    });
  }
  if (publication) tabs.push({ id: "publication", label: "Publication", content: publication });
  return (
    <PersonProfilePage
      frameId={frameId}
      state={profileState}
      tabs={tabs}
      selectedTab={selectedTab}
      onTabChange={onTabChange}
      onRetry={onRetry}
      actions={editable && <Button onClick={() => onTabChange("edit")}>Edit profile</Button>}
    />
  );
}
