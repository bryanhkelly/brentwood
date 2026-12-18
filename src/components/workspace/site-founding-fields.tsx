import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Grid } from "../ui/layout";
import { Typography } from "../ui/typography";
import { SelectionCard } from "./selection-card";

const deliveries = [
  { value: "in-person", label: "In person", detail: "Learners meet at a physical location." },
  { value: "online", label: "Online", detail: "Learners meet virtually." },
] as const;

/** The details that found a new site. The host application owns validation, time zone choice and creation. */
export type SiteFoundingDraft = {
  siteName: string;
  /** Only when the organization responsible for the site has a different name. */
  organizationName: string;
  delivery: "in-person" | "online";
  /** Display name of the time zone the host will use, such as "America/Chicago". */
  timeZone: string;
};

export type SiteFoundingFieldsProps = {
  draft: SiteFoundingDraft;
  onChange: (draft: SiteFoundingDraft) => void;
  disabled?: boolean;
  siteNameError?: string;
  organizationNameError?: string;
  idPrefix: string;
};

/** Site name, responsible organization, delivery and time zone, shared by account entry and signed-in site creation. */
export function SiteFoundingFields({
  draft,
  onChange,
  disabled = false,
  siteNameError,
  organizationNameError,
  idPrefix,
}: SiteFoundingFieldsProps) {
  return (
    <>
      <Field
        label="Site name"
        required
        description="The name of the learning community you are creating."
        error={siteNameError}
      >
        <Input
          id={idPrefix + "-site-name"}
          name="site-name"
          autoComplete="organization"
          minLength={2}
          maxLength={160}
          disabled={disabled}
          value={draft.siteName}
          onChange={(event) => onChange({ ...draft, siteName: event.target.value })}
        />
      </Field>
      <Field
        label="Organization name"
        description="Only if the organization responsible for the site has a different name."
        error={organizationNameError}
      >
        <Input
          id={idPrefix + "-organization-name"}
          name="organization-name"
          minLength={2}
          maxLength={160}
          disabled={disabled}
          value={draft.organizationName}
          onChange={(event) => onChange({ ...draft, organizationName: event.target.value })}
        />
      </Field>
      <fieldset className="min-w-0" disabled={disabled}>
        <legend className="mb-[var(--space-compact)]">
          <Typography variant="label">How will learning happen?</Typography>
        </legend>
        <Grid columns={2}>
          {deliveries.map((option) => (
            <SelectionCard
              key={option.value}
              kind="radio"
              name={idPrefix + "-delivery"}
              value={option.value}
              title={option.label}
              detail={option.detail}
              checked={draft.delivery === option.value}
              disabled={disabled}
              onChange={(checked) => {
                if (checked) onChange({ ...draft, delivery: option.value });
              }}
            />
          ))}
        </Grid>
      </fieldset>
      <Typography tone="muted" variant="caption">
        Time zone: {draft.timeZone}. You can change it in the site’s settings.
      </Typography>
    </>
  );
}
