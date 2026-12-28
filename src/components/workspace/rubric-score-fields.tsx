import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { useScopedBrentwood } from "../ui/core-context";
import { defaultDomainStrings, registerDomainStrings } from "../ui/domain-strings";

const scopedStrings = { education: defaultDomainStrings.education };
registerDomainStrings();

export type ScoreCriterion = { id: string; label: string; maxPoints: number; description?: string };

/** Controlled criterion fields. Totals, validation and release policy belong to the owner. */
export function RubricScoreFields({
  criteria,
  values,
  errors,
  onChange,
  total,
  pointsPossible,
  disabled = false,
}: {
  criteria: readonly ScoreCriterion[];
  values: Readonly<Record<string, string>>;
  errors?: Readonly<Record<string, string>>;
  onChange: (id: string, value: string) => void;
  total: number | null;
  pointsPossible: number | null;
  disabled?: boolean;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-[var(--space-standard)]">
        <Typography variant="subheading">{strings.education.rubric}</Typography>
      </legend>
      <Stack gap="standard">
        {criteria.map((criterion) => (
          <Field
            key={criterion.id}
            label={criterion.label + " (0–" + criterion.maxPoints + ")"}
            description={criterion.description}
            error={errors?.[criterion.id]}
            required
          >
            <Input
              type="number"
              min={0}
              max={criterion.maxPoints}
              step="any"
              className="max-w-32"
              value={values[criterion.id] ?? ""}
              onChange={(event) => onChange(criterion.id, event.target.value)}
            />
          </Field>
        ))}
        <Typography as="p" variant="subheading" role="status">
          {strings.education.rubricTotal(total, pointsPossible)}
        </Typography>
      </Stack>
    </fieldset>
  );
}
