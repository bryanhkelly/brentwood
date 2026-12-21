import type { ReactNode } from "react";
import { Inline, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Typography } from "../ui/typography";
import { useBrentwood } from "../ui/full-context";
import { TagCollection, type TagOption } from "./entity-relationships";
import { identityFallbackIcon } from "./header-foundation";
import { InspectorActions, InspectorEditTags, InspectorSection, type InspectorAction } from "./inspector-parts";
import { RecordFacts, type RecordFact } from "./record-layout";
import { Avatar, StatusBadge, type StatusTone } from "./workspace-panel";
import { ClassEnrollmentMeter } from "./class-enrollment-meter";

/** A command about the class, such as Message learners or Take attendance. */
export type ClassInspectorAction = InspectorAction;

/**
 * Seats as the caller's registration projection reports them. Brentwood does not infer
 * fullness, availability or a waitlist from these numbers; the class status says that.
 */
export type ClassEnrollmentSummary = {
  occupied: number;
  /** Omit or `null` when the class has no capacity limit. */
  capacity?: number | null;
  /** People waiting for a seat, when the projection reports a waitlist. */
  waitlisted?: number;
};

/** One enrolled person in the roster preview, already formatted by the caller. */
export type ClassInspectorRosterPerson = {
  id: string;
  name: string;
  photoSrc?: string;
  /** A short fact, such as "Noncredit" or an attendance summary the caller verified. */
  detail?: string;
  href?: string;
};

export type ClassInspectorProps = {
  name: string;
  imageSrc?: string;
  /** A short description, such as "Adult English · North campus". */
  secondary?: string;
  status?: { label: string; tone: StatusTone };
  /** Only the commands the viewer may use. */
  actions?: readonly ClassInspectorAction[];
  /** Facts the viewer may see, such as schedule, dates, location, delivery and instructor. */
  facts?: readonly RecordFact[];
  enrollment?: ClassEnrollmentSummary;
  /**
   * A short preview of the roster, at most the first few people of an authorized roster.
   * Omit for viewers who may not see the roster; an empty list is an authorized empty roster.
   */
  roster?: { people: readonly ClassInspectorRosterPerson[]; total?: number; href?: string };
  /** Plain labels; omit for viewers who cannot see tags. */
  tags?: readonly TagOption[];
  /** Opens the tag editor. Omit for viewers who cannot change tags. */
  onEditTags?: () => void;
  /** The tag editor, such as a TagPicker, shown in place while editing. */
  tagEditor?: ReactNode;
  /** The viewer's own lists that hold the class. */
  lists?: readonly TagOption[];
  /** The class record. */
  recordHref?: string;
  /** Caller-gated commands at the foot of the summary, such as ending the class. */
  footerActions?: ReactNode;
  /** The name's heading level; "h3" inside a titled drawer. Sections sit one level below. */
  headingLevel?: "h2" | "h3";
};

/**
 * A class at a glance, for a drawer beside the class directory: identity, the commands the viewer
 * may use, facts, enrollment, a short roster preview, tags and lists. The class record remains the
 * place for curriculum, sessions, gradebook and the full roster.
 */
export function ClassInspector({
  name,
  imageSrc,
  secondary,
  status,
  actions,
  facts,
  enrollment,
  roster,
  tags,
  onEditTags,
  tagEditor,
  lists,
  recordHref,
  footerActions,
  headingLevel = "h2",
}: ClassInspectorProps) {
  const sectionLevel = headingLevel === "h2" ? "h3" : "h4";
  const { strings } = useBrentwood();
  const text = strings.collection;
  return (
    <Stack gap="relaxed">
      <Inline gap="standard" align="center" wrap={false}>
        <Avatar
          name={name}
          photoSrc={imageSrc}
          size="profile"
          shape="square"
          fallbackIcon={identityFallbackIcon("class")}
        />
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
      {!!actions?.length && <InspectorActions label={text.classActions} actions={actions} />}
      {!!facts?.length && <RecordFacts items={facts} columns={2} density="compact" />}
      {(enrollment || roster) && (
        <InspectorSection title={text.enrollment} level={sectionLevel}>
          {enrollment && <ClassEnrollmentMeter name={name} enrollment={enrollment} size="standard" />}
          {roster && (
            <Stack gap="compact">
              {roster.people.length > 0 && (
                <ul aria-label={text.roster} className="flex flex-col border-t border-border">
                  {roster.people.map((person) => (
                    <li
                      key={person.id}
                      className="flex min-h-11 items-center gap-[var(--space-compact)] border-b border-border"
                    >
                      <Avatar name={person.name} photoSrc={person.photoSrc} size="compact" />
                      <span className="min-w-0 flex-1 truncate">
                        {person.href ? <Link href={person.href}>{person.name}</Link> : person.name}
                      </span>
                      {person.detail && (
                        <Typography variant="caption" tone="muted" className="shrink-0">
                          {person.detail}
                        </Typography>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {roster.href && (
                <Link variant="standalone" href={roster.href}>
                  {text.viewFullRoster(roster.total)}
                </Link>
              )}
            </Stack>
          )}
        </InspectorSection>
      )}
      {tags && (
        <InspectorSection
          title={strings.relationships.tags}
          level={sectionLevel}
          action={onEditTags && <InspectorEditTags label={text.editTags} onClick={onEditTags} />}
        >
          {tagEditor ?? <TagCollection tags={tags} label={strings.relationships.tags} />}
        </InspectorSection>
      )}
      {!!lists?.length && (
        <InspectorSection title={text.lists} level={sectionLevel}>
          <TagCollection tags={lists} label={text.lists} />
        </InspectorSection>
      )}
      {(recordHref || footerActions) && (
        <Inline justify="between" gap="standard" className="border-t border-border pt-[var(--space-standard)]">
          {recordHref && (
            <Link variant="standalone" href={recordHref}>
              {text.openClass}
            </Link>
          )}
          {footerActions}
        </Inline>
      )}
    </Stack>
  );
}
