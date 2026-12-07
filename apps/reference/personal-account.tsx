import { useEffect, useState } from "react";
import {
  AccountIdentityCard,
  AccountSettingsDirectory,
  AccountPageNavigation,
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
  RecordMatrix,
  ProductIcon,
  SelectionCard,
  UnsavedChangesNotice,
  Select,
  SettingsList,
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
  description?: string;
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
    {
      id: "captions",
      label: "Caption preference",
      description: "Choose whether to request captions for video and live learning.",
      options: ["When available", "Always", "Off"],
      initial: "When available",
    },
    {
      id: "transcripts",
      label: "Transcripts",
      description: "Prefer a written transcript alongside recorded learning content.",
      options: ["When available", "No preference"],
      initial: "When available",
    },
    {
      id: "audioDescription",
      label: "Audio descriptions",
      description: "Prefer narration of important visual details in supported videos.",
      options: ["When available", "No preference"],
      initial: "No preference",
    },
    {
      id: "motion",
      label: "Motion preference",
      description: "Choose how animations and transitions should behave.",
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

const sectionDescriptions: Record<AccountSection, string> = {
  overview: "Manage your personal information, security, preferences and relationships.",
  profile: "Manage how your profile appears to others.",
  personal: "Update the personal details associated with your account.",
  security: "Review how you sign in and manage access to your account.",
  privacy: "Choose how your profile and contact information may be shared.",
  notifications: "Choose which updates you receive and how they reach you.",
  appearance: "Personalize the way your workspace looks.",
  language: "Set your regional formats and time zone.",
  accessibility: "Personalize your learning experience and request accessible media when available.",
  organizations: "Review your organization relationships and workspace access.",
  family: "Review family and dependent relationships.",
  integrations: "Review applications connected to your account.",
  calendar: "Set your working hours and calendar preferences.",
  communication: "Manage your availability and messaging preferences.",
  learning: "Personalize your learning goals, interests and reminders.",
  ai: "Choose how AI assistance is requested.",
  billing: "Review personal payments and subscriptions.",
  data: "Manage your personal information and privacy preferences.",
};

const settingDescriptions: Record<string, string> = {
  preferredName: "The name shown in your personal workspace.",
  phone: "Your preferred contact number.",
  location: "The location you choose to share.",
  pronouns: "Optional pronouns for your personal profile.",
  discoverability: "Choose who may discover your profile, subject to access permissions.",
  contactVisibility: "Choose your preferred audience for personal contact details.",
  theme: "Choose a light or dark appearance, or follow your device.",
  density: "Choose how closely information is arranged.",
  locale: "Choose the format used for dates, numbers and other regional information.",
  timezone: "Used when displaying scheduled activities.",
  weekStart: "Choose the first day shown in your calendar.",
  workStart: "The usual start of your availability.",
  workEnd: "The usual end of your availability.",
  presence: "Your preferred availability in communications.",
  signature: "Text you prefer to include with messages.",
  goals: "What you hope to achieve through learning.",
  interests: "Topics you would like to explore.",
  reminders: "How often you prefer a study reminder.",
  aiAssistance: "Choose whether assistance should be offered with your permission.",
};

const accountGroups: readonly { title: string; description: string; sections: readonly AccountSection[] }[] = [
  { title: "My account", description: "Your identity and profile", sections: ["profile", "personal"] },
  { title: "Security", description: "Protect access to your account", sections: ["security"] },
  { title: "Privacy & data", description: "Manage visibility and personal information", sections: ["privacy", "data"] },
  { title: "Preferences", description: "Personalize your experience", sections: ["appearance", "accessibility", "language", "learning", "ai"] },
  { title: "Communications", description: "Manage updates and availability", sections: ["notifications", "communication", "calendar"] },
  { title: "Relationships", description: "Your organizations and connections", sections: ["organizations", "family", "integrations"] },
  { title: "Billing", description: "Your payments and subscriptions", sections: ["billing"] },
];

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
  onDirtyChange,
}: {
  section: AccountSection;
  persona: Persona;
  state: PilotState;
  values: AccountValues;
  onSave: (values: AccountValues) => void;
  go: (path: string) => void;
  onSignOut: () => void;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [draft, setDraft] = useState(values);
  const [saved, setSaved] = useState(false);
  const [query, setQuery] = useState("");
  const [profileTab, setProfileTab] = useState("overview");
  const dirty = JSON.stringify(draft) !== JSON.stringify(values);
  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);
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
        eyebrow="My account"
        alignment="center"
        breadcrumbs={<AccountPageNavigation overviewHref={"#" + routes.account.path} workspaceHref={"#" + homeFor(persona)} />}
        selectedTab={profileTab}
        onTabChange={setProfileTab}
        tabs={[
          ...(persona === "dashboard" ? [
            { id: "learning", label: "Learning", content: <Panel title="My learning">{destination("View my classes", routes.learning.path)}</Panel> },
            { id: "credentials", label: "Credentials", content: <Panel title="Achievements">{destination("View certificates and badges", routes.credentials.path)}</Panel> },
            { id: "activity", label: "Activity", content: <Panel title="Learning activity">{destination("View my activity", routes.activity.path)}</Panel> },
          ] : []),
          { id: "organizations", label: "Organizations", content: <Panel title="Organization relationships">{destination("My organizations", accountSectionPath("organizations"))}</Panel> },
        ]}
        state={{
          kind: "ready",
          profile: {
            name: identity.name,
            subtitle: identity.professional?.title || identity.role,
            biography: identity.professional?.biography || values.goals || undefined,
            expertise: identity.professional?.expertise.split("\n").filter(Boolean) ?? values.interests?.split(",").map((topic) => topic.trim()).filter(Boolean),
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
  const discard = () => {
    setDraft(values);
    setSaved(false);
  };
  const save = () => {
    onSave(draft);
    setSaved(true);
  };

  return (
    <PageFrame width="standard" alignment="center">
      <PageHeader
        eyebrow="My account"
        title={label}
        subtitle={sectionDescriptions[section]}
        breadcrumbs={<AccountPageNavigation overviewHref={section === "overview" ? undefined : "#" + routes.account.path} workspaceHref={"#" + homeFor(persona)} />}
      />
      <Stack gap="relaxed">
        {section === "overview" ? (
          <>
            <AccountIdentityCard
              name={identity.name}
              detail={identity.role}
              email={identity.email}
              profileHref={"#" + accountSectionPath("profile")}
              profileLabel="View your profile"
            />
            <Field label="Find a setting">
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search account settings"
              />
            </Field>
            <AccountSettingsDirectory
              emptyMessage="No settings match your search."
              groups={accountGroups.map((group) => ({
                ...group,
                items: group.sections.flatMap((id) => {
                  const item = accountSections.find((entry) => entry.id === id)!;
                  const match = [group.title, group.description, item.label, sectionDescriptions[id]].join(" ").toLowerCase();
                  return match.includes(query.trim().toLowerCase())
                    ? [{ id, label: item.label, description: sectionDescriptions[id], href: "#" + accountSectionPath(id), icon: <ProductIcon name={item.icon} /> }]
                    : [];
                }),
              }))}
            />
          </>
        ) : section === "notifications" ? (
          <Panel
            title="Delivery preferences"
            description="Choose channels for nonessential notifications. Security and safety notices cannot be disabled."
          >
            <Stack gap="relaxed">
              <RecordMatrix
                label="Notification delivery preferences"
                caption="Choose how to receive each type of update."
                rowLabel="Activity"
                rows={notificationCategories.map((category) => ({ id: category, label: category }))}
                columns={notificationChannels.map((channel) => ({ id: channel, label: channel }))}
                renderCell={(row, column) => {
                  const id = row.id + ":" + column.id;
                  return (
                    <Checkbox
                      aria-label={row.label + " — " + column.label}
                      checked={(draft[id] ?? (column.id === "In-app" ? "on" : "off")) === "on"}
                      onChange={(event) => set(id, event.target.checked ? "on" : "off")}
                    />
                  );
                }}
              />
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
              {dirty && <UnsavedChangesNotice />}
              <Inline justify="end">
                <Button variant="ghost" disabled={!dirty} onClick={discard}>
                  Discard changes
                </Button>
                <Button onClick={save}>Save preferences</Button>
              </Inline>
              {saved && <Notice tone="success">Preferences saved.</Notice>}
            </Stack>
          </Panel>
        ) : settings ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              save();
            }}
          >
            <Stack gap="relaxed">
              {section === "personal" && (
                <Panel
                  title="Account identity"
                  description="Official identity and verified contact information are managed separately."
                >
                  <RecordFacts
                    items={[
                      { label: "Sign-in email", value: identity.email },
                      { label: "Account role", value: identity.role },
                    ]}
                  />
                </Panel>
              )}
              {(section === "accessibility"
                ? [
                    {
                      title: "Media & learning",
                      description: "Request accessible alternatives for live and recorded content.",
                      settings: settings.filter((setting) => setting.id !== "motion"),
                    },
                    {
                      title: "Display & motion",
                      description: "Personalize movement in your learning experience.",
                      settings: settings.filter((setting) => setting.id === "motion"),
                    },
                  ]
                : [
                    {
                      title: section === "personal" ? "Personal details" : "Your preferences",
                      description:
                        section === "privacy"
                          ? "These preferences do not change organization permissions or publish your faculty profile."
                          : undefined,
                      settings,
                    },
                  ]
              ).map((group) => (
                <Panel key={group.title} title={group.title} description={group.description}>
                  <SettingsList>
                    {group.settings.map((setting) => section === "appearance" && setting.options ? (
                      <Stack key={setting.id} gap="compact">
                        <Typography as="h3" variant="subheading">{setting.label}</Typography>
                        <Typography as="p" tone="muted" variant="caption">{settingDescriptions[setting.id]}</Typography>
                        <Grid columns={setting.id === "theme" ? 3 : 2}>
                          {setting.options.map((option) => (
                            <SelectionCard
                              key={option}
                              kind="radio"
                              name={setting.id}
                              title={option}
                              checked={(draft[setting.id] ?? setting.initial) === option}
                              onChange={(checked) => { if (checked) set(setting.id, option); }}
                            />
                          ))}
                        </Grid>
                      </Stack>
                    ) : (
                      <Field
                        key={setting.id}
                        label={setting.label}
                        description={setting.description ?? settingDescriptions[setting.id]}
                        layout="row"
                      >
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
                  </SettingsList>
                </Panel>
              ))}
              {section === "accessibility" && (
                <Typography as="p" tone="muted" variant="caption">
                  Preferences are saved on this device. Media features depend on content availability.
                </Typography>
              )}
              {dirty && <UnsavedChangesNotice />}
              <Inline justify="end">
                <Button variant="ghost" disabled={!dirty} onClick={discard}>
                  Discard changes
                </Button>
                <Button type="submit">Save preferences</Button>
              </Inline>
              {saved && <Notice tone="success">Preferences saved.</Notice>}
            </Stack>
          </form>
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
                <Typography as="p" tone="muted">Additional sign-in methods are unavailable in this demo.</Typography>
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
                This demonstration workspace does not grant membership in a live organization.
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
                Family relationships require verified authorization.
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
                Connecting external accounts is unavailable in this demo.
              </Notice>
            </Stack>
          </Panel>
        ) : section === "billing" ? (
          <Panel title="Personal billing">
            <Stack>
              <Notice>
                You have no payment methods, subscriptions or personal invoices in this demo.
              </Notice>
              {persona === "practice" && destination("Practice earnings", routes.educatorEarnings.path)}
              {persona === "dashboard" && destination("Explore purchasing", routes.purchase.path)}
            </Stack>
          </Panel>
        ) : (
          <Panel title="Your information">
            <Stack>
              <Notice>
                Account export and closure are unavailable in this demo. No personal data is transferred or deleted.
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
