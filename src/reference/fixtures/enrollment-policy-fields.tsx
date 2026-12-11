import { Field, Grid, Input, Select, Textarea } from "../../index";
import type { LaunchOperationsPlan } from "./site-launch-state";

/** The same policy fields are used in launch, guided setup and ongoing settings. */
export function EnrollmentPolicyFields({
  plan,
  onChange,
  section = "all",
  error,
}: {
  plan: LaunchOperationsPlan;
  onChange: (next: LaunchOperationsPlan) => void;
  section?: "all" | "funding" | "requirements";
  /** Messages by control id, from the owner's useFormValidation. */
  error?: (id: string) => string | undefined;
}) {
  return (
    <>
      {section !== "requirements" && (
        <Grid columns={2}>
          <Field label="Pilot funding model" required error={error?.("policy-funding")}>
            <Select
              id="policy-funding"
              value={plan.funding}
              onChange={(event) =>
                onChange({
                  ...plan,
                  funding:
                    event.target.value === "free" || event.target.value === "sponsored" ? event.target.value : "",
                })
              }
            >
              <option value="">Select funding model</option>
              <option value="free">Free community program</option>
              <option value="sponsored">Sponsor-funded participation</option>
            </Select>
          </Field>
          {plan.funding === "sponsored" && (
            <Field label="Sponsor name" required error={error?.("policy-sponsor")}>
              <Input
                id="policy-sponsor"
                autoComplete="organization"
                value={plan.sponsor}
                maxLength={1000}
                onChange={(event) => onChange({ ...plan, sponsor: event.target.value })}
              />
            </Field>
          )}
        </Grid>
      )}
      {section !== "funding" && (
        <Field label="Registration requirements" required error={error?.("policy-requirements")}>
          <Textarea
            id="policy-requirements"
            value={plan.registrationRequirements}
            maxLength={1000}
            rows={3}
            onChange={(event) => onChange({ ...plan, registrationRequirements: event.target.value })}
          />
        </Field>
      )}
    </>
  );
}
