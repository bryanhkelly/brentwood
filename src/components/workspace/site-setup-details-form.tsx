import { useId, useMemo } from "react";
import { Link } from "../ui/link";
import { Notice } from "./notice";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { SegmentedControl } from "../ui/segmented-control";
import { AddressFields, type AddressValue } from "../ui/structured-fields";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { CheckboxField } from "./checkbox-field";
import { AdministrationCommandForm, type AdministrationFormState } from "./administration-command-form";

/** How the site teaches: at a physical place, at a physical place and online, or online only. */
export type SiteDelivery = "in_person" | "hybrid" | "online";

/**
 * The site facts Launch Studio's form sections and site settings save through one command. Every value is
 * the typed text; the caller trims, validates and stores empty text as no value.
 *
 * - In person and hybrid sites need the physical address where learning happens. Their mail goes there
 *   unless `mailingSameAsPhysical` is off and a mailing address is given.
 * - Online sites need a mailing address. A physical address is optional: an office that is not a learning
 *   location, never shown publicly.
 */
export type SiteSetupDetailsDraft = {
  delivery: SiteDelivery;
  address: AddressValue;
  /** In person and hybrid only: mail goes to the physical address. */
  mailingSameAsPhysical: boolean;
  mailingAddress: AddressValue;
  description: string;
  communityServed: string;
  contactEmail: string;
  contactPhone: string;
  websiteUrl: string;
};

/** Why an in-person site can't move online yet, and where to fix it. */
export type SiteSetupOnlineBlock = { message: string; action?: { label: string; href: string } };

/**
 * Which part of the site details a form shows. Site settings shows the location in one section and the
 * profile in another; Launch Studio shows both. Every part saves the whole draft.
 */
export type SiteSetupDetailsPart = "all" | "location" | "profile";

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

const deliveryOptions: readonly { value: SiteDelivery; label: string; description: string }[] = [
  { value: "in_person", label: "In person", description: "Learners come to the site." },
  { value: "hybrid", label: "Hybrid", description: "Learners come to the site, and some learning happens online." },
  { value: "online", label: "Online", description: "All learning happens online." },
];

/**
 * One form for a site's setup details, rendered by both Launch Studio and site settings so the two ways in
 * never diverge. Not a public export.
 */
export function SiteSetupDetailsForm({
  state,
  submitLabel = "Save site details",
  onlineBlocked,
  part = "all",
  locationHref,
}: {
  state: AdministrationFormState<SiteSetupDetailsDraft>;
  submitLabel?: string;
  /** Present while the site must stay in person; Online can't be chosen. */
  onlineBlocked?: SiteSetupOnlineBlock | undefined;
  part?: SiteSetupDetailsPart;
  /** With the profile part: where the location is finished when it is incomplete. */
  locationHref?: string | undefined;
}) {
  const id = useId();
  const countries = useCountries();
  const pending = state.command.kind === "pending";
  const { draft, onDraftChange } = state;
  const online = draft.delivery === "online";
  const location = part !== "profile";
  const profile = part !== "location";
  const separateMail = online || !draft.mailingSameAsPhysical;
  const set = <K extends keyof SiteSetupDetailsDraft>(key: K, value: SiteSetupDetailsDraft[K]) =>
    onDraftChange({ ...draft, [key]: value });
  // The profile part saves the whole draft, so an incomplete location stops it too.
  const locationIssue = location ? undefined : (state.errors?.address ?? state.errors?.mailingAddress);
  const chosen = deliveryOptions.find((option) => option.value === draft.delivery);
  return (
    <AdministrationCommandForm
      label={
        part === "location"
          ? "Location and delivery"
          : part === "profile"
            ? "Description and public contact"
            : "Site details"
      }
      state={state}
      submitLabel={submitLabel}
      fields={[
        ...(location
          ? [
              { key: "delivery", label: "How learning happens", id: id + "delivery" },
              { key: "address", label: "Physical address", id: id + "address-line1" },
              ...(separateMail ? [{ key: "mailingAddress", label: "Mailing address", id: id + "mail-line1" }] : []),
            ]
          : []),
        ...(profile
          ? [
              { key: "description", label: "What the site is", id: id + "description" },
              { key: "communityServed", label: "Community served", id: id + "community" },
              { key: "contactEmail", label: "Public contact email", id: id + "email" },
              { key: "contactPhone", label: "Public contact phone", id: id + "phone" },
              { key: "websiteUrl", label: "Current website", id: id + "website" },
            ]
          : []),
      ]}
    >
      {(error) => (
        <>
          {location ? (
            <>
              <SegmentedControl
                label="How learning happens"
                name={id + "delivery"}
                options={deliveryOptions.map((option) => ({
                  value: option.value,
                  label: option.label,
                  disabled: option.value === "online" && Boolean(onlineBlocked) && !online,
                }))}
                value={draft.delivery}
                disabled={pending}
                onValueChange={(value) =>
                  set("delivery", value === "online" ? "online" : value === "hybrid" ? "hybrid" : "in_person")
                }
              />
              {chosen ? (
                <Typography as="p" tone="muted">
                  {chosen.description}
                </Typography>
              ) : null}
              {onlineBlocked && !online ? (
                <Notice tone="info">
                  {onlineBlocked.message}{" "}
                  {onlineBlocked.action ? (
                    <Link href={onlineBlocked.action.href}>{onlineBlocked.action.label}</Link>
                  ) : null}
                </Notice>
              ) : null}
              <AddressFields
                label={online ? "Physical address (optional)" : "Physical address"}
                idPrefix={id + "address"}
                value={draft.address}
                disabled={pending}
                required={online ? [] : ["line1", "locality", "country"]}
                countries={countries}
                errors={{ line1: error("address") }}
                onChange={(address) => set("address", address)}
              />
              <Typography as="p" tone="muted">
                {online
                  ? "An office or other place that is not a learning location. It is never shown publicly."
                  : "Where learning happens. Rooms belong to this address."}
              </Typography>
              {online ? null : (
                <CheckboxField
                  id={id + "mail-same"}
                  label="Mail goes to the physical address"
                  checked={draft.mailingSameAsPhysical}
                  disabled={pending}
                  onChange={(event) => set("mailingSameAsPhysical", event.target.checked)}
                />
              )}
              {separateMail ? (
                <AddressFields
                  label="Mailing address"
                  idPrefix={id + "mail"}
                  value={draft.mailingAddress}
                  disabled={pending}
                  required={["line1", "locality", "country"]}
                  countries={countries}
                  errors={{ line1: error("mailingAddress") }}
                  onChange={(address) => set("mailingAddress", address)}
                />
              ) : null}
            </>
          ) : null}
          {profile ? (
            <>
              {locationIssue ? (
                <Notice tone="attention">
                  {locationIssue} Finish{" "}
                  {locationHref ? <Link href={locationHref}>Location and delivery</Link> : "Location and delivery"}{" "}
                  before saving.
                </Notice>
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
          ) : null}
        </>
      )}
    </AdministrationCommandForm>
  );
}
