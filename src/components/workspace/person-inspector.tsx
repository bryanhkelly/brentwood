import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { useBrentwood } from "../ui/full-context";
import { TagCollection, type TagOption } from "./entity-relationships";
import { RecordFacts, RecordAttribution, type RecordFact } from "./record-layout";
import { Avatar, StatusBadge, type StatusTone } from "./workspace-panel";
import { InspectorActions, InspectorEditTags, InspectorSection, type InspectorAction } from "./inspector-parts";

/** A command about the person, such as Message, Email, Call or Favorite. */
export type PersonInspectorAction = InspectorAction;

/** One of the person's roles and where it applies, already formatted by the caller. */
export type PersonInspectorRole = {
  id: string;
  role: string;
  scope: string;
  scopeHref?: string;
  state?: string;
};

export type PersonInspectorProps = {
  name: string;
  photoSrc?: string;
  /** A short description, such as "Grade 7 · North campus". */
  secondary?: string;
  status?: { label: string; tone: StatusTone };
  /** Only the commands the viewer may use. */
  actions?: readonly PersonInspectorAction[];
  /** Plain labels; omit for viewers who cannot see tags. */
  tags?: readonly TagOption[];
  /** Opens the tag editor. Omit for viewers who cannot change tags. */
  onEditTags?: () => void;
  /** The tag editor, such as a TagPicker, shown in place while editing. */
  tagEditor?: ReactNode;
  /** Contact facts the viewer may see, such as email, phone or a guardian contact note. */
  contact?: readonly RecordFact[];
  roles?: readonly PersonInspectorRole[];
  /** The viewer's own lists that hold the person. */
  lists?: readonly TagOption[];
  /**
   * How many sections of the full profile the viewer may open but this summary does not show,
   * such as health, safeguarding or custody. Their content never appears here.
   */
  protectedSections?: number;
  profileHref?: string;
  /** Administrators only. The caller confirms before acting. */
  onDeactivate?: () => void;
  /** The name's heading level; "h3" inside a titled drawer. Sections sit one level below. */
  headingLevel?: "h2" | "h3";
};

/**
 * A person at a glance, for a drawer beside a people directory: identity, the commands the viewer
 * may use, tags, contact, roles and lists. Sensitive profile sections are counted, never shown;
 * the full profile remains the place for them.
 */
export function PersonInspector({
  name,
  photoSrc,
  secondary,
  status,
  actions,
  tags,
  onEditTags,
  tagEditor,
  contact,
  roles,
  lists,
  protectedSections = 0,
  profileHref,
  onDeactivate,
  headingLevel = "h2",
}: PersonInspectorProps) {
  const sectionLevel = headingLevel === "h2" ? "h3" : "h4";
  const { strings } = useBrentwood();
  const text = strings.collection;
  return (
    <Stack gap="relaxed">
      <Inline gap="standard" align="center" wrap={false}>
        <Avatar name={name} photoSrc={photoSrc} size="profile" />
        <Stack gap="compact" className="min-w-0">
          <Typography as={headingLevel} variant="subheading" className="wrap-break-word">
            {name}
          </Typography>
          {secondary && (
            <Typography variant="caption" tone="muted">
              {secondary}
            </Typography>
          )}
          {status && <StatusBadge tone={status.tone}>{status.label}</StatusBadge>}
        </Stack>
      </Inline>
      {!!actions?.length && <InspectorActions label={text.personActions} actions={actions} />}
      {tags && (
        <InspectorSection
          title={strings.relationships.tags}
          level={sectionLevel}
          action={onEditTags && <InspectorEditTags label={text.editTags} onClick={onEditTags} />}
        >
          {tagEditor ?? <TagCollection tags={tags} label={strings.relationships.tags} />}
        </InspectorSection>
      )}
      {!!contact?.length && (
        <InspectorSection title={text.contact} level={sectionLevel}>
          <RecordFacts items={contact} columns={1} density="compact" />
        </InspectorSection>
      )}
      {!!roles?.length && (
        <InspectorSection title={text.rolesAndScopes} level={sectionLevel}>
          <ul className="flex flex-col gap-[var(--space-compact)]">
            {roles.map((role) => (
              <li key={role.id}>
                {role.role} · <RecordAttribution name={role.scope} href={role.scopeHref} />
                {role.state ? ` (${role.state})` : null}
              </li>
            ))}
          </ul>
        </InspectorSection>
      )}
      {!!lists?.length && (
        <InspectorSection title={text.lists} level={sectionLevel}>
          <TagCollection tags={lists} label={text.lists} />
        </InspectorSection>
      )}
      {(protectedSections > 0 || profileHref || onDeactivate) && (
        <Stack gap="standard" className="border-t border-border pt-[var(--space-standard)]">
          {protectedSections > 0 && (
            <Typography variant="caption" tone="muted">
              {text.protectedSections(protectedSections)}
            </Typography>
          )}
          <Inline justify="between" gap="standard">
            {profileHref && (
              <Link variant="standalone" href={profileHref}>
                {text.openFullProfile}
              </Link>
            )}
            {onDeactivate && (
              <Button variant="outline" size="sm" onClick={onDeactivate}>
                {text.deactivate}
              </Button>
            )}
          </Inline>
        </Stack>
      )}
    </Stack>
  );
}
