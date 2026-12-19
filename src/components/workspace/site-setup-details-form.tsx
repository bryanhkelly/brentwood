import { useId, useMemo } from "react";
import { Link } from "../ui/link";
import { Notice } from "./notice";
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

/** Why an in-person site can't move online yet, and where to fix it. */
export type SiteSetupOnlineBlock = { message: string; action?: { label: string; href: string } };

/** ISO 3166-1 alpha-2 codes; names come from the browser in the person's language. */
const countryCodes =
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(
    " ",
  );

function useCountries() {
  return useMemo(() => {
    let names: Intl.DisplayNames | undefined;
    try {
      names = new Intl.DisplayNames(undefined, { type: "region" });
    } catch {
      names = undefined;
    }
    return countryCodes
      .map((code) => ({ value: code, label: names?.of(code) ?? code }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, []);
}

/**
 * One form for a site's setup details, rendered by both Launch Studio and site settings so the two ways in
 * never diverge. Not a public export.
 */
export function SiteSetupDetailsForm({
  state,
  submitLabel = "Save site details",
  onlineBlocked,
}: {
  state: AdministrationFormState<SiteSetupDetailsDraft>;
  submitLabel?: string;
  /** Present while the site must stay in person; Online can't be chosen. */
  onlineBlocked?: SiteSetupOnlineBlock | undefined;
}) {
  const id = useId();
  const countries = useCountries();
  const kinds = [
    { value: "physical", label: "In person" },
    { value: "virtual", label: "Online", disabled: Boolean(onlineBlocked) && state.draft.kind === "physical" },
  ];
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
          {onlineBlocked && inPerson ? (
            <Notice tone="info">
              {onlineBlocked.message}{" "}
              {onlineBlocked.action ? <Link href={onlineBlocked.action.href}>{onlineBlocked.action.label}</Link> : null}
            </Notice>
          ) : null}
          {inPerson ? (
            <AddressFields
              label="Site address"
              idPrefix={id + "address"}
              value={draft.address}
              disabled={pending}
              required={["line1", "locality", "country"]}
              countries={countries}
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
