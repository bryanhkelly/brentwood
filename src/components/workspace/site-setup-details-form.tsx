import { useId } from "react";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { SegmentedControl } from "../ui/segmented-control";
import { AddressFields, type AddressValue } from "../ui/structured-fields";
import { Textarea } from "../ui/textarea";
import { AdministrationCommandForm, type AdministrationFormState } from "./administration-command-form";

/**
 * The site facts Launch Studio's form sections and site settings save through one command. Every value is
 * the typed text; the caller trims, validates and stores empty text as no value. An online site keeps its
 * address in the draft, but the caller does not save it.
 */
export type SiteSetupDetailsDraft = {
  kind: "physical" | "virtual";
  address: AddressValue;
  description: string;
  communityServed: string;
  contactEmail: string;
  contactPhone: string;
  websiteUrl: string;
};

const kinds = [
  { value: "physical", label: "In person" },
  { value: "virtual", label: "Online" },
] as const;

/**
 * One form for a site's setup details, rendered by both Launch Studio and site settings so the two ways in
 * never diverge. Not a public export.
 */
export function SiteSetupDetailsForm({
  state,
  submitLabel = "Save site details",
}: {
  state: AdministrationFormState<SiteSetupDetailsDraft>;
  submitLabel?: string;
}) {
  const id = useId();
  const pending = state.command.kind === "pending";
  const { draft, onDraftChange } = state;
  const inPerson = draft.kind === "physical";
  const set = <K extends keyof SiteSetupDetailsDraft>(key: K, value: SiteSetupDetailsDraft[K]) =>
    onDraftChange({ ...draft, [key]: value });
  return (
    <AdministrationCommandForm
      label="Site details"
      state={state}
      submitLabel={submitLabel}
      fields={[
        { key: "kind", label: "Where learning happens", id: id + "kind" },
        ...(inPerson ? [{ key: "address", label: "Site address", id: id + "address-line1" }] : []),
        { key: "description", label: "What the site is", id: id + "description" },
        { key: "communityServed", label: "Community served", id: id + "community" },
        { key: "contactEmail", label: "Public contact email", id: id + "email" },
        { key: "contactPhone", label: "Public contact phone", id: id + "phone" },
        { key: "websiteUrl", label: "Current website", id: id + "website" },
      ]}
    >
      {(error) => (
        <>
          <SegmentedControl
            label="Where learning happens"
            name={id + "kind"}
            options={kinds}
            value={draft.kind}
            disabled={pending}
            onValueChange={(value) => set("kind", value === "virtual" ? "virtual" : "physical")}
          />
          {inPerson ? (
            <AddressFields
              label="Site address"
              idPrefix={id + "address"}
              value={draft.address}
              disabled={pending}
              required={["line1", "locality", "country"]}
              labels={{ country: "Country (two-letter code)" }}
              errors={{ line1: error("address") }}
              onChange={(address) => set("address", address)}
            />
          ) : null}
          <Field
            label="What the site is"
            description="A sentence or two for families and learners."
            error={error("description")}
          >
            <Textarea
              id={id + "description"}
              rows={3}
              maxLength={2000}
              disabled={pending}
              value={draft.description}
              onChange={(event) => set("description", event.target.value)}
            />
          </Field>
          <Field label="Community served" error={error("communityServed")}>
            <Input
              id={id + "community"}
              maxLength={500}
              disabled={pending}
              value={draft.communityServed}
              onChange={(event) => set("communityServed", event.target.value)}
            />
          </Field>
          <Field label="Public contact email" error={error("contactEmail")}>
            <Input
              id={id + "email"}
              type="email"
              autoComplete="email"
              maxLength={254}
              disabled={pending}
              value={draft.contactEmail}
              onChange={(event) => set("contactEmail", event.target.value)}
            />
          </Field>
          <Field label="Public contact phone" error={error("contactPhone")}>
            <Input
              id={id + "phone"}
              type="tel"
              autoComplete="tel"
              maxLength={40}
              disabled={pending}
              value={draft.contactPhone}
              onChange={(event) => set("contactPhone", event.target.value)}
            />
          </Field>
          <Field
            label="Current website"
            description="An https:// address, if the site already has one."
            error={error("websiteUrl")}
          >
            <Input
              id={id + "website"}
              type="url"
              inputMode="url"
              maxLength={500}
              disabled={pending}
              value={draft.websiteUrl}
              onChange={(event) => set("websiteUrl", event.target.value)}
            />
          </Field>
        </>
      )}
    </AdministrationCommandForm>
  );
}
