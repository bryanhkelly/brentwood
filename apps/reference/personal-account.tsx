import { useState } from "react";
import {
  Button,
  Checkbox,
  Field,
  Grid,
  Inline,
  Input,
  Link,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  PersonProfilePage,
  RecordFacts,
  Select,
  Stack,
  Typography,
} from "@becomuna/brentwood";
import { accountSectionPath, accountSections, routes, type AccountSection } from "./routes";
import { type Persona, homeFor } from "./persona";
import type { PilotState } from "./state";

export type AccountValues = Record<string, string>;
export type AccountPreferences = Partial<Record<Persona, AccountValues>>;
export const accountStorageKey = "brentwood-reference:account:v1";

export function readAccountPreferences(): AccountPreferences {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(accountStorageKey) ?? "{}");
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    return Object.fromEntries(
      Object.entries(raw)
        .filter(([, value]) => value && typeof value === "object" && !Array.isArray(value))
        .map(([key, value]) => [
          key,
          Object.fromEntries(Object.entries(value).filter(([, field]) => typeof field === "string")),
        ]),
    );
  } catch {
    return {};
  }
}

const identities: Record<Persona, { name: string; role: string }> = {
  dashboard: { name: "Alex Morgan", role: "Learner" },
  family: { name: "Morgan family guardian", role: "Guardian" },
  teaching: { name: "Jordan Williams", role: "Classroom instructor" },
  practice: { name: "Marcus Johnson", role: "Independent educator" },
  facilitation: { name: "Room facilitator", role: "Facilitator" },
  registrar: { name: "Registrar", role: "Enrollment operations" },
  siteHome: { name: "Site leader", role: "Site administration" },
  intelligence: { name: "National executive", role: "Intelligence and reporting" },
  platform: { name: "Platform administrator", role: "Platform operations" },
};

export function accountIdentity(persona: Persona, state: PilotState, values: AccountValues) {
  const identity = identities[persona];
  const professional =
    persona === "teaching" ? state.privateProfile : persona === "practice" ? state.educatorPrivateProfile : undefined;
  return {
    name: values.preferredName?.trim() || professional?.displayName || identity.name,
    role: identity.role,
    email: persona.toLowerCase() + "@example.test",
    professional,
  };
}

type Setting = {
  id: string;
  label: string;
  options?: readonly string[];
  initial?: string;
  type?: "text" | "tel" | "time";
};

const fields: Partial<Record<AccountSection, readonly Setting[]>> = {
  personal: [
    { id: "preferredName", label: "Preferred name" },
    { id: "phone", label: "Contact phone", type: "tel" },
    { id: "location", label: "Location" },
    { id: "pronouns", label: "Pronouns (optional)" },
  ],
  privacy: [
    {
      id: "discoverability",
      label: "Profile discoverability preference",
      options: ["Only me", "Authorized organization members"],
      initial: "Only me",
    },
    {
      id: "contactVisibility",
      label: "Contact details",
      options: ["Only me", "Authorized staff for an approved purpose"],
      initial: "Only me",
    },
  ],
  appearance: [
    { id: "theme", label: "Theme", options: ["System", "Light", "Dark"], initial: "System" },
    { id: "density", label: "Display density", options: ["Comfortable", "Compact"], initial: "Comfortable" },
  ],
  language: [
    { id: "locale", label: "Regional format", options: ["en-US", "en-GB", "es-US"], initial: "en-US" },
    {
      id: "timezone",
      label: "Time zone",
      options: ["America/Los_Angeles", "America/Chicago", "America/New_York", "UTC"],
      initial: "America/Los_Angeles",
    },
  ],
  accessibility: [
    { id: "captions", label: "Caption preference", options: ["When available", "Always"], initial: "When available" },
    {
      id: "motion",
      label: "Motion preference",
      options: ["Use device settings", "Prefer reduced motion"],
      initial: "Use device settings",
    },
  ],
  calendar: [
    { id: "weekStart", label: "First day of week", options: ["Monday", "Sunday"], initial: "Monday" },
    { id: "workStart", label: "Working hours start", type: "time", initial: "09:00" },
    { id: "workEnd", label: "Working hours end", type: "time", initial: "17:00" },
  ],
  communication: [
    {
      id: "presence",
      label: "Presence preference",
      options: ["Available", "Busy", "Do not disturb"],
      initial: "Available",
    },
    { id: "signature", label: "Message signature" },
  ],
  learning: [
    { id: "goals", label: "Learning goals" },
    { id: "interests", label: "Learning interests" },
    { id: "reminders", label: "Study reminders", options: ["Daily", "Weekly", "Off"], initial: "Weekly" },
  ],
  ai: [
    {
      id: "aiAssistance",
      label: "AI assistance preference",
      options: ["Ask before using", "Off"],
      initial: "Ask before using",
    },
  ],
};

const notificationCategories = [
  "Announcements",
  "Direct messages",
  "Class discussions",
  "Assignments",
  "Grades & feedback",
  "Attendance",
  "Calendar reminders",
  "Enrollment updates",
  "Community activity",
  "Product updates",
];
const notificationChannels = ["In-app", "Email", "SMS", "Push"];

export function AccountExperience({
  section,
  persona,
  state,
  values,
  onSave,
  go,
  onSignOut,
}: {
  section: AccountSection;
  persona: Persona;
  state: PilotState;
  values: AccountValues;
  onSave: (values: AccountValues) => void;
  go: (path: string) => void;
  onSignOut: () => void;
}) {
  const [draft, setDraft] = useState(values);
  const [saved, setSaved] = useState(false);
  const [query, setQuery] = useState("");
  const identity = accountIdentity(persona, state, values);
  const label = accountSections.find((item) => item.id === section)!.label;
  const set = (id: string, value: string) => {
    setDraft((current) => ({ ...current, [id]: value }));
    setSaved(false);
  };
  const destination = (title: string, path: string) => <Link href={"#" + path}>{title}</Link>;
  const professionalPath = persona === "practice" ? routes.educatorProfile.path : routes.professional.path;
  const publicPath = persona === "practice" ? routes.publicEducator.path : "/people/teacher";
  const professional = persona === "practice" || persona === "teaching";

  if (section === "profile") {
    return (
      <PersonProfilePage
        state={{
          kind: "ready",
          profile: {
            name: identity.name,
            subtitle: identity.professional?.title || identity.role,
            biography: identity.professional?.biography,
            expertise: identity.professional?.expertise.split("\n").filter(Boolean),
            facts: [
              { label: "Account context", value: identity.role },
              { label: "Profile view", value: "Private self view" },
              ...(values.location ? [{ label: "Location", value: values.location }] : []),
              ...(values.pronouns ? [{ label: "Pronouns", value: values.pronouns }] : []),
            ],
          },
        }}
        actions={
          <Inline>
            <Button onClick={() => go(accountSectionPath("personal"))}>Edit personal information</Button>
            {professional && <Button variant="outline" onClick={() => go(professionalPath)}>Edit professional profile</Button>}
            {professional && (
              <Button variant="outline" onClick={() => go(publicPath)}>
                View published profile
              </Button>
            )}
          </Inline>
        }
        rail={
          <Panel title="Related account information">
            <Stack>
              {destination("My organizations", accountSectionPath("organizations"))}
              {destination("Privacy & visibility", accountSectionPath("privacy"))}
              {persona === "dashboard" && destination("My credentials", routes.credentials.path)}
              {persona === "dashboard" && destination("My activity", routes.activity.path)}
            </Stack>
          </Panel>
        }
      />
    );
  }

  const settings = fields[section];
  const save = () => {
    onSave(draft);
    setSaved(true);
  };

  return (
    <PageFrame width="wide">
      <PageHeader eyebrow="My account" title={label} subtitle={identity.name + " · " + identity.role} />
      <Stack gap="relaxed">
        {section === "overview" ? (
          <>
            <Notice>
              Fictional reference identity. Personal preferences are separate from institutional records and
              permissions.
            </Notice>
            <Field label="Find a setting">
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search account settings"
              />
            </Field>
            <Grid columns={3}>
              {accountSections
                .filter(
                  (item) => item.id !== "overview" && item.label.toLowerCase().includes(query.trim().toLowerCase()),
                )
                .map((item) => (
                  <Panel key={item.id} title={item.label}>
                    {destination("Open " + item.label.toLowerCase(), accountSectionPath(item.id))}
                  </Panel>
                ))}
            </Grid>
            <Button variant="outline" onClick={() => go(homeFor(persona))}>
              Return to workspace
            </Button>
          </>
        ) : section === "notifications" ? (
          <Panel
            title="Delivery preferences"
            description="Choose channels for nonessential notifications. Security and safety notices cannot be disabled."
          >
            <Stack gap="relaxed">
              {notificationCategories.map((category) => (
                <Stack key={category} gap="compact">
                  <Typography as="h3" variant="subheading">
                    {category}
                  </Typography>
                  <Grid columns={4}>
                    {notificationChannels.map((channel) => {
                      const id = category + ":" + channel;
                      return (
                        <Field key={channel} label={channel}>
                          <Checkbox
                            aria-label={category + " — " + channel}
                            checked={(draft[id] ?? (channel === "In-app" ? "on" : "off")) === "on"}
                            onChange={(event) => set(id, event.target.checked ? "on" : "off")}
                          />
                        </Field>
                      );
                    })}
                  </Grid>
                </Stack>
              ))}
              <Field label="Email digest">
                <Select value={draft.digest ?? "Daily"} onChange={(event) => set("digest", event.target.value)}>
                  {["Immediately", "Daily", "Weekly", "Never"].map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Quiet hours">
                <Checkbox
                  checked={draft.quietHours === "on"}
                  onChange={(event) => set("quietHours", event.target.checked ? "on" : "off")}
                />
              </Field>
              {draft.quietHours === "on" && (
                <Grid columns={2}>
                  <Field label="From">
                    <Input
                      type="time"
                      value={draft.quietFrom ?? "21:00"}
                      onChange={(event) => set("quietFrom", event.target.value)}
                    />
                  </Field>
                  <Field label="Until">
                    <Input
                      type="time"
                      value={draft.quietUntil ?? "07:00"}
                      onChange={(event) => set("quietUntil", event.target.value)}
                    />
                  </Field>
                </Grid>
              )}
              <Notice>Preferences are saved in this browser. No messages are sent by the reference application.</Notice>
              <Button onClick={save}>Save preferences</Button>
              {saved && <Notice tone="success">Preferences saved.</Notice>}
            </Stack>
          </Panel>
        ) : settings ? (
          <Panel title={label}>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                save();
              }}
            >
              <Stack gap="relaxed">
                {section === "personal" && (
                  <RecordFacts
                    items={[
                      { label: "Demo sign-in email", value: identity.email },
                      { label: "Account role", value: identity.role },
                    ]}
                  />
                )}
                {settings.map((setting) => (
                  <Field key={setting.id} label={setting.label}>
                    {setting.options ? (
                      <Select
                        value={draft[setting.id] ?? setting.initial ?? setting.options[0]}
                        onChange={(event) => set(setting.id, event.target.value)}
                      >
                        {setting.options.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </Select>
                    ) : (
                      <Input
                        type={setting.type ?? "text"}
                        value={draft[setting.id] ?? setting.initial ?? ""}
                        maxLength={160}
                        onChange={(event) => set(setting.id, event.target.value)}
                      />
                    )}
                  </Field>
                ))}
                <Notice>
                  {section === "personal"
                    ? "Personal details do not change official identity, verified contact information or institutional records."
                    : section === "privacy"
                      ? "These preferences do not grant access or publish information. Existing faculty publication remains a separate action."
                      : "Reference preferences are stored locally; production policy and downstream behavior require the owning service."}
                </Notice>
                <Button type="submit">Save preferences</Button>
                {saved && <Notice tone="success">Preferences saved.</Notice>}
              </Stack>
            </form>
          </Panel>
        ) : section === "security" ? (
          <>
            <Panel title="Sign-in methods">
              <Stack>
                <RecordFacts
                  items={[
                    { label: "Account email", value: identity.email },
                    { label: "Method", value: "Fictional access code" },
                  ]}
                />
                <Notice>Passwords, passkeys, MFA and recovery providers are not connected to this reference.</Notice>
                {destination("Explore account recovery", routes.accountAccess.path)}
              </Stack>
            </Panel>
            <Panel title="Active sessions">
              <Stack>
                <RecordFacts items={[{ label: "Current session", value: "This reference browser" }]} />
                <Button variant="outline" onClick={onSignOut}>
                  End current session
                </Button>
              </Stack>
            </Panel>
          </>
        ) : section === "organizations" ? (
          <Panel title="Current workspace">
            <Stack>
              <RecordFacts
                items={[
                  { label: "Context", value: identity.role },
                  { label: "Membership", value: "Reference persona" },
                ]}
              />
              <Notice>
                Workspace choices are fictional demo contexts, not granted memberships. Saved locations do not grant
                access.
              </Notice>
              <Button variant="outline" onClick={() => go(homeFor(persona))}>
                Open current workspace
              </Button>
              {persona === "practice" &&
                destination("Manage faculty affiliations and invitations", routes.affiliations.path)}
              {persona === "siteHome" && destination("Manage organization settings", routes.settings.path)}
            </Stack>
          </Panel>
        ) : section === "family" ? (
          <Panel title="Authorized family relationships">
            <Stack>
              {persona === "family" ? (
                destination("Open family overview", routes.family.path)
              ) : (
                <Notice>No family relationships are supplied for this reference identity.</Notice>
              )}
              <Typography as="p" tone="muted">
                Guardian authority and dependent records are independently verified in the production platform.
              </Typography>
            </Stack>
          </Panel>
        ) : section === "integrations" ? (
          <Panel title="Connected applications">
            <Stack>
              <RecordFacts
                items={["Google", "Microsoft", "Zoom", "Calendar"].map((name) => ({
                  label: name,
                  value: "Not connected",
                }))}
              />
              <Notice>
                Live connections and provider permissions are intentionally unavailable in the static reference.
              </Notice>
            </Stack>
          </Panel>
        ) : section === "billing" ? (
          <Panel title="Personal billing">
            <Stack>
              <Notice>
                No payment methods, subscriptions or personal invoices are supplied for this fictional identity.
              </Notice>
              {persona === "practice" && destination("Practice earnings", routes.educatorEarnings.path)}
              {persona === "dashboard" && destination("Explore purchasing", routes.purchase.path)}
            </Stack>
          </Panel>
        ) : (
          <Panel title="Your information">
            <Stack>
              <Notice>
                Account export, consent history and account closure require production identity and retention services.
                No account deletion or real data transfer occurs in this reference.
              </Notice>
              {persona === "dashboard" && destination("View learning activity", routes.activity.path)}
              {destination("Manage privacy preferences", accountSectionPath("privacy"))}
            </Stack>
          </Panel>
        )}
      </Stack>
    </PageFrame>
  );
}
