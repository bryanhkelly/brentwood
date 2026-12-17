import { referenceStorage } from "./reference-storage";
import { useEffect, useRef, useState } from "react";
import {
  AccountSessionList,
  type AccountSession,
  AccountAppearancePreview,
  ActionDialog,
  Avatar,
  FileSelectionField,
  Form,
  IntegrationConnectionCard,
  StatusBadge,
  Textarea,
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
  Select,
  SettingsList,
  Stack,
  Typography,
  CheckboxField,
  PageSection,
} from "@becomuna/brentwood";
import { accountSectionPath, accountSections, classPath, routes, type AccountSection } from "./routes";
import {
  isLearnerRecordId,
  isStaffWorkspace,
  personas,
  workspacePersona,
  type Persona,
  type Workspace,
  homeFor,
} from "./persona";
import type { PilotState } from "./state";
import { personalReferenceOfferings } from "./reference-offerings";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { demoPortrait } from "../../src/reference/fixtures/example-record-images";
import { LearningPreferenceFields } from "./learning-preference-fields";
import { learningPreferenceDraft, type ParticipantProfile } from "./participant-intelligence";
import { learnerDataExport, personalLearnerDataExport } from "./learner-data-export";

// Fictional sessions in the account session inventory shape; revocation is browser-local.
const referenceSessions: AccountSession[] = [
  {
    id: "browser",
    authenticationMethod: "email_otp",
    authenticatedAt: "2026-12-17T08:30:00Z",
    lastRecordedActivityAt: "2026-12-17T09:40:00Z",
    expiresAt: "2026-12-17T16:30:00Z",
    current: true,
    managedDevice: false,
    sharedDevice: false,
  },
  {
    id: "mobile",
    authenticationMethod: "password",
    authenticatedAt: "2026-12-16T15:04:00Z",
    lastRecordedActivityAt: "2026-12-17T07:12:00Z",
    expiresAt: "2026-12-17T23:04:00Z",
    current: false,
    managedDevice: false,
    sharedDevice: false,
  },
  {
    id: "library",
    authenticationMethod: "oidc",
    authenticatedAt: "2026-12-17T07:55:00Z",
    lastRecordedActivityAt: "2026-12-17T08:20:00Z",
    expiresAt: "2026-12-17T15:55:00Z",
    current: false,
    managedDevice: true,
    sharedDevice: true,
  },
];

export type AccountValues = Record<string, string>;

export function displayDensity(value: string | undefined) {
  return value === "Compact" ? "compact" : value === "Comfortable" ? "comfortable" : "standard";
}
export type AccountPreferences = Partial<Record<Workspace, AccountValues>>;
export const accountStorageKey = "brentwood-reference:account:v1";

export function readAccountPreferences(): AccountPreferences {
  try {
    const raw: unknown = JSON.parse(referenceStorage.local.getItem(accountStorageKey) ?? "{}");
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    // Preferences belong to a persona workspace, a created learner or a created staff member; others are ignored.
    const preferences: AccountPreferences = {};
    for (const [key, value] of Object.entries(raw)) {
      if (!value || typeof value !== "object" || Array.isArray(value)) continue;
      if (!personas.some((persona) => persona === key) && !isLearnerRecordId(key) && !isStaffWorkspace(key)) continue;
      preferences[key as Workspace] = Object.fromEntries(
        Object.entries(value).filter(([, field]) => typeof field === "string"),
      ) as AccountValues;
    }
    return preferences;
  } catch {
    return {};
  }
}

const identities: Record<Persona, { name: string; role: string }> = {
  dashboard: { name: "Alex Morgan", role: "Learner" },
  adult: { name: "Danielle Mitchell", role: "Adult learner" },
  olderAdult: { name: "Evelyn Brooks", role: "Older adult learner" },
  family: { name: "Morgan family guardian", role: "Guardian" },
  teaching: { name: "Jordan Williams", role: "Classroom instructor" },
  practice: { name: "Marcus Johnson", role: "Independent educator" },
  facilitation: { name: "Room facilitator", role: "Facilitator" },
  registrar: { name: "Registrar", role: "Enrollment operations" },
  siteHome: { name: "Site leader", role: "Site administration" },
  shcuExecutive: { name: "Bishop Macklin", role: "SHCU executive sponsor" },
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
    email: values.signInEmail?.trim() || persona.toLowerCase() + "@example.test",
    professional,
    photoSrc: /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(values.photo ?? "")
      ? values.photo
      : demoPortrait(persona === "teaching" ? "teacher" : persona === "practice" ? "independent-educator" : persona),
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
    { id: "bio", label: "Personal biography" },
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
    { id: "homeWallpaper", label: "Home wallpaper", options: ["Show", "Hide"], initial: "Show" },
    { id: "homeEditorial", label: "Home editorial campaigns", options: ["Show", "Hide"], initial: "Show" },
    {
      id: "homeEditorialNotifications",
      label: "Seasonal and campaign inbox notifications",
      options: ["off", "on"],
      initial: "off",
    },
    {
      id: "density",
      label: "Display density",
      options: ["Standard", "Comfortable", "Compact"],
      initial: "Standard",
    },
    {
      id: "workspaceWidth",
      label: "Workspace width",
      options: ["Adaptive", "Centered", "Full width"],
      initial: "Adaptive",
      description: "Applies to dashboards and wide workspaces. Reading and routine forms retain their readable width.",
    },
    {
      id: "contextualPanel",
      label: "Contextual information",
      options: ["Adaptive", "Stacked"],
      initial: "Adaptive",
      description:
        "Adaptive docks related information when space permits. Stacked keeps related information after the main content.",
    },
    {
      id: "supportPanelSize",
      label: "Help panel width",
      options: ["Compact", "Standard", "Wide"],
      initial: "Standard",
      description: "Changes the width of docked help on large screens.",
    },
    {
      id: "navigationLayout",
      label: "Navigation",
      options: ["Expanded", "Icons only", "Automatic"],
      initial: "Expanded",
      description: "Automatic uses an icon rail on smaller desktop windows. Mobile navigation is always available.",
    },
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
    {
      id: "guidanceLevel",
      label: "Product guidance",
      description:
        "Enhanced also shows a getting-started checklist where available. Standard offers occasional guidance. Minimal offers feature updates only. Off disables proactive guidance; manual help remains available.",
      options: ["Enhanced", "Standard", "Minimal", "Off"],
      initial: "Standard",
    },
    {
      id: "guidanceChecklist",
      label: "Getting-started checklist",
      description: "Show the optional checklist when Enhanced guidance is selected.",
      options: ["Show", "Hide"],
      initial: "Show",
    },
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
    {
      id: "askMemory",
      label: "Saved personal preference",
      description:
        "Optional browser-local context for Ask. Clear the field and save to remove it. Do not enter private information.",
    },
  ],
};

const sectionDescriptions: Record<AccountSection, string> = {
  overview: "Manage your account and personalize your Becomuna experience.",
  profile: "Manage how your profile appears to others.",
  personal: "Update the personal details associated with your account.",
  security: "Review how you sign in and manage access to your account.",
  privacy: "Choose how your profile and contact information may be shared.",
  notifications: "Choose which updates you receive and how they reach you.",
  appearance: "Personalize the way your workspace looks and uses available space.",
  language: "Set your language and regional formats, including your time zone.",
  accessibility: "Personalize your learning experience and request accessible media when available.",
  organizations: "Review your organization relationships and workspace access.",
  family: "Review family and dependent relationships.",
  integrations: "Review applications connected to your account.",
  calendar: "Set your working hours and calendar preferences.",
  communication: "Manage your availability and messaging preferences.",
  learning: "Personalize your learning goals, interests and reminders.",
  ai: "Choose how AI assistance is requested and manage saved Ask preferences.",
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
  {
    title: "Account",
    description: "Your identity, profile and account security",
    sections: ["profile", "personal", "security"],
  },
  {
    title: "Preferences",
    description: "Personalize your experience",
    sections: ["appearance", "language", "accessibility", "learning", "ai"],
  },
  {
    title: "Communications",
    description: "Manage updates and availability",
    sections: ["notifications", "communication", "calendar"],
  },
  {
    title: "Relationships",
    description: "Your organizations and connections",
    sections: ["organizations", "family", "integrations"],
  },
  { title: "Privacy & data", description: "Manage visibility and personal information", sections: ["privacy", "data"] },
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
  persona: workspace,
  state,
  values,
  onSave,
  onSaveLearningProfile,
  institutionRelationships,
  achievements,
  go,
  onSignOut,
  onDirtyChange,
  returnPath,
}: {
  section: AccountSection;
  /** A persona or a created learner; settings, learning profile and records belong to the workspace. */
  persona: Workspace;
  state: PilotState;
  values: AccountValues;
  onSave: (values: AccountValues) => void;
  onSaveLearningProfile?: (profile: ParticipantProfile) => void;
  institutionRelationships?: React.ReactNode;
  achievements?: React.ReactNode;
  go: (path: string) => void;
  onSignOut: () => void;
  onDirtyChange: (dirty: boolean) => void;
  returnPath: string;
}) {
  const persona = workspacePersona(workspace);
  const [draft, setDraft] = useState(values);
  const [saved, setSaved] = useState(false);
  const [query, setQuery] = useState("");
  const [profileTab, setProfileTab] = useState("overview");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [photoPending, setPhotoPending] = useState(false);
  const photoRequest = useRef(0);
  const [confirmation, setConfirmation] = useState<{
    title: string;
    description: string;
    action: () => void;
    destructive?: boolean;
  } | null>(null);
  const structuredLearning =
    section === "learning" && ["adult", "olderAdult", "teaching"].includes(persona) && !!onSaveLearningProfile;
  const learningBaseline = learningPreferenceDraft(state.participantIntelligence[workspace], values);
  const [learningDraft, setLearningDraft] = useState(learningBaseline);
  const learningDirty = structuredLearning && JSON.stringify(learningDraft) !== JSON.stringify(learningBaseline);
  const dirty = JSON.stringify(draft) !== JSON.stringify(values) || photoPending || learningDirty;
  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);
  useEffect(() => {
    if (section === "overview") window.scrollTo({ top: 0, behavior: "instant" });
  }, [section]);
  const learnerRecord = state.learnerAccounts.find((row) => row.id === workspace);
  const identity = learnerRecord
    ? {
        ...accountIdentity(persona, state, values),
        name: learnerRecord.name,
        email: learnerRecord.email,
        photoSrc: /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(values.photo ?? "")
          ? values.photo
          : undefined,
      }
    : accountIdentity(persona, state, values);
  const label = accountSections.find((item) => item.id === section)!.label;
  const set = (id: string, value: string) => {
    setDraft((current) => ({ ...current, [id]: value }));
    setSaved(false);
  };
  function changePhoto(file: File | null) {
    const request = ++photoRequest.current;
    setPhotoFile(file);
    setPhotoError("");
    setPhotoPending(false);
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 200 * 1024) {
      setPhotoError("Choose a PNG, JPEG or WebP image under 200 KiB.");
      return;
    }
    setPhotoPending(true);
    const reader = new FileReader();
    reader.onerror = () => {
      if (photoRequest.current === request) {
        setPhotoPending(false);
        setPhotoError("Could not read the image.");
      }
    };
    reader.onload = () => {
      if (photoRequest.current !== request || typeof reader.result !== "string") return;
      const image = new Image();
      image.onload = () => {
        if (photoRequest.current === request) {
          setPhotoPending(false);
          set("photo", String(reader.result));
        }
      };
      image.onerror = () => {
        if (photoRequest.current === request) {
          setPhotoPending(false);
          setPhotoError("This image could not be opened.");
        }
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  function updateExample(key: string, value: string) {
    const next = { ...values, [key]: value };
    setDraft(next);
    onSave(next);
  }
  const destination = (title: string, path: string) => <Link href={"#" + path}>{title}</Link>;
  const professionalPath = persona === "practice" ? routes.educatorProfile.path : routes.professional.path;
  const publicPath = persona === "practice" ? routes.publicEducator.path : "/people/teacher";
  const professional = persona === "practice" || persona === "teaching";

  if (section === "profile") {
    const placements = state.personalLearning[workspace] ?? {};
    const personalClasses = personalReferenceOfferings(state).filter((item) => Object.hasOwn(placements, item.id));
    const student = persona === "dashboard";
    const personalLearner = ["adult", "olderAdult", "teaching"].includes(persona);
    return (
      <PersonProfilePage
        alignment="center"
        breadcrumbs={
          <AccountPageNavigation overviewHref={"#" + routes.account.path} workspaceHref={"#" + returnPath} />
        }
        selectedTab={profileTab}
        onTabChange={setProfileTab}
        tabs={[
          ...(persona === "dashboard"
            ? [
                {
                  id: "learning",
                  label: "Learning",
                  content: <Panel title="My learning">{destination("View my classes", routes.learning.path)}</Panel>,
                },
                {
                  id: "activity",
                  label: "Activity",
                  content: (
                    <Panel title="Learning activity">{destination("View my activity", routes.activity.path)}</Panel>
                  ),
                },
              ]
            : []),
          ...(["dashboard", "adult", "olderAdult", "teaching"].includes(persona) && achievements
            ? [{ id: "credentials", label: "Achievements", content: achievements }]
            : []),
          {
            id: "organizations",
            label: "Organizations",
            content: (
              <Stack>
                {institutionRelationships}
                <Panel title="Organization relationships">
                  {destination("My organizations", accountSectionPath("organizations"))}
                </Panel>
              </Stack>
            ),
          },
        ]}
        state={{
          kind: "ready",
          profile: {
            name: identity.name,
            subtitle: identity.professional?.title || identity.role,
            photoSrc: identity.photoSrc,
            biography: values.bio || identity.professional?.biography || undefined,
            summary:
              persona === "dashboard"
                ? [{ id: "completed", label: "Activities completed", value: String(state.completed.length) }]
                : undefined,
            background: values.goals ? [{ label: "Learning goals", value: values.goals }] : undefined,
            portfolio: student
              ? [
                  {
                    id: pilotClass.id,
                    title: pilotClass.title,
                    description: pilotClass.description,
                    detail: pilotClass.delivery,
                    facts: [
                      { label: "Activities completed", value: state.completed.length + " / " + pilotLessons.length },
                    ],
                    href: "#" + classPath(pilotClass.id),
                    openAllowed: true,
                  },
                ]
              : personalLearner
                ? personalClasses.map((item) => ({
                    id: item.id,
                    title: item.title,
                    description: item.description,
                    detail: item.delivery,
                    facts: [{ label: "Activities completed", value: String(placements[item.id]?.length ?? 0) }],
                    href: "#" + routes.learning.path,
                    openAllowed: true,
                  }))
                : undefined,
            expertise:
              identity.professional?.expertise.split("\n").filter(Boolean) ??
              values.interests
                ?.split(",")
                .map((topic) => topic.trim())
                .filter(Boolean),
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
            {professional && (
              <Button variant="outline" onClick={() => go(professionalPath)}>
                Edit professional profile
              </Button>
            )}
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
              {persona === "family" && destination("My family learning overview", routes.family.path)}
              {persona === "family" && destination("Authorized learner relationships", accountSectionPath("family"))}
              {personalLearner && destination("My learning preferences", accountSectionPath("learning"))}
            </Stack>
          </Panel>
        }
      />
    );
  }

  const settings = structuredLearning
    ? fields[section]?.filter((setting) => !["goals", "interests"].includes(setting.id))
    : fields[section];
  const discard = () => {
    ++photoRequest.current;
    setPhotoFile(null);
    setPhotoError("");
    setPhotoPending(false);
    setDraft(values);
    setLearningDraft(learningBaseline);
    setSaved(false);
  };
  const save = () => {
    if (photoPending) return;
    onSave(draft);
    if (structuredLearning && (learningDirty || !learningBaseline.preferenceSetup)) {
      const profile = { ...learningDraft, preferenceSetup: "completed" as const };
      onSaveLearningProfile?.(profile);
      setLearningDraft(profile);
    }
    onDirtyChange(false);
    setSaved(true);
  };

  const groups = accountGroups.map((group) => ({
    ...group,
    items: group.sections.flatMap((id) => {
      const item = accountSections.find((entry) => entry.id === id)!;
      const match = [
        group.title,
        group.description,
        item.label,
        sectionDescriptions[id],
        ...(fields[id] ?? []).flatMap((field) => [
          field.label,
          field.description ?? settingDescriptions[field.id] ?? "",
        ]),
      ]
        .join(" ")
        .toLowerCase();
      return match.includes(query.trim().toLowerCase())
        ? [
            {
              id,
              label: item.label,
              description: sectionDescriptions[id],
              href: "#" + accountSectionPath(id),
              icon: <ProductIcon name={item.icon} />,
            },
          ]
        : [];
    }),
  }));
  const content = (
    <Stack gap="relaxed">
      {section === "overview" ? null : section === "notifications" ? (
        <Panel
          title="Delivery preferences"
          description="Choose channels for new nonessential notifications. Existing history is retained. External delivery, digest timing and quiet hours are not yet active."
        >
          <Form
            label="Delivery preferences"
            dirty={dirty}
            saveState={saved ? { kind: "saved" } : undefined}
            savedLabel="Preferences saved"
            onSubmit={save}
            actions={
              <>
                <Button type="button" variant="ghost" disabled={!dirty} onClick={discard}>
                  Discard changes
                </Button>
                <Button type="submit">Save preferences</Button>
              </>
            }
          >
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
            <CheckboxField
              label="Quiet hours"
              checked={draft.quietHours === "on"}
              onChange={(event) => set("quietHours", event.target.checked ? "on" : "off")}
            />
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
          </Form>
        </Panel>
      ) : settings ? (
        <Form
          label={accountSections.find((entry) => entry.id === section)?.label}
          dirty={dirty}
          saveState={photoPending ? { kind: "saving" } : saved ? { kind: "saved" } : undefined}
          savedLabel="Preferences saved"
          onSubmit={save}
          actions={
            <>
              <Button type="button" variant="ghost" disabled={!dirty} onClick={discard}>
                Discard changes
              </Button>
              {settings.some((setting) => setting.initial !== undefined) && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDraft((previous) => {
                      const next = { ...previous };
                      for (const setting of settings)
                        if (setting.initial !== undefined) next[setting.id] = setting.initial;
                      return next;
                    });
                    setSaved(false);
                  }}
                >
                  Restore defaults
                </Button>
              )}
              <Button type="submit">Save preferences</Button>
            </>
          }
        >
          <Stack gap="relaxed">
            {section === "personal" && (
              <Panel title="Profile photo" description="Manage your profile photo.">
                <Stack>
                  <Avatar name={identity.name} photoSrc={draft.photo || undefined} size="profile" />
                  <FileSelectionField
                    label="Choose profile photo"
                    accept="image/png,image/jpeg,image/webp"
                    file={photoFile}
                    onChange={changePhoto}
                    error={photoError || undefined}
                    description="PNG, JPEG or WebP, up to 200 KiB."
                  />
                  <Inline>
                    <Button
                      variant="outline"
                      disabled={!draft.photo}
                      onClick={() => {
                        ++photoRequest.current;
                        setPhotoFile(null);
                        setPhotoError("");
                        setPhotoPending(false);
                        set("photo", "");
                      }}
                    >
                      Remove photo
                    </Button>
                  </Inline>
                </Stack>
              </Panel>
            )}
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
            {structuredLearning && (
              <Panel title="Goals, interests and hobbies">
                <LearningPreferenceFields
                  value={learningDraft}
                  onChange={(profile) => {
                    setLearningDraft(profile);
                    setSaved(false);
                  }}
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
                  {group.settings.map((setting) =>
                    section === "appearance" &&
                    (setting.id === "theme" || setting.id === "density") &&
                    setting.options ? (
                      <PageSection
                        title={setting.label}
                        key={setting.id}
                        gap="compact"
                        headingLevel="h3"
                        description={settingDescriptions[setting.id]}
                      >
                        <Grid columns={3}>
                          {setting.options.map((option) => (
                            <SelectionCard
                              key={option}
                              kind="radio"
                              name={setting.id}
                              title={option}
                              media={
                                <AccountAppearancePreview
                                  theme={
                                    setting.id === "theme"
                                      ? option === "Dark"
                                        ? "dark"
                                        : option === "Light"
                                          ? "light"
                                          : "system"
                                      : draft.theme === "Dark"
                                        ? "dark"
                                        : draft.theme === "Light"
                                          ? "light"
                                          : "system"
                                  }
                                  density={displayDensity(setting.id === "density" ? option : draft.density)}
                                />
                              }
                              checked={(draft[setting.id] ?? setting.initial) === option}
                              onChange={(checked) => {
                                if (checked) set(setting.id, option);
                              }}
                            />
                          ))}
                        </Grid>
                      </PageSection>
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
                        ) : setting.id === "bio" ? (
                          <Textarea
                            rows={4}
                            maxLength={1000}
                            value={draft.bio ?? ""}
                            onChange={(event) => set("bio", event.target.value)}
                          />
                        ) : (
                          <Input
                            type={setting.type ?? "text"}
                            value={draft[setting.id] ?? setting.initial ?? ""}
                            maxLength={setting.id === "askMemory" ? 240 : 160}
                            onChange={(event) => set(setting.id, event.target.value)}
                          />
                        )}
                      </Field>
                    ),
                  )}
                </SettingsList>
              </Panel>
            ))}
            {section === "language" && (
              <Panel title="Regional preview">
                <RecordFacts
                  items={[
                    {
                      label: "Date and time",
                      value: new Intl.DateTimeFormat(
                        ["en-US", "en-GB", "es-US"].includes(draft.locale ?? "") ? draft.locale : "en-US",
                        {
                          dateStyle: "full",
                          timeStyle: "short",
                          timeZone: ["America/Los_Angeles", "America/Chicago", "America/New_York", "UTC"].includes(
                            draft.timezone ?? "",
                          )
                            ? draft.timezone
                            : "America/Los_Angeles",
                        },
                      ).format(new Date("2026-12-07T17:00:00Z")),
                    },
                    {
                      label: "Number",
                      value: new Intl.NumberFormat(
                        ["en-US", "en-GB", "es-US"].includes(draft.locale ?? "") ? draft.locale : "en-US",
                      ).format(1234.56),
                    },
                  ]}
                />
              </Panel>
            )}
            {section === "privacy" && (
              <Panel title="Visibility preview">
                <RecordFacts
                  items={[
                    { label: "Profile audience", value: draft.discoverability ?? "Only me" },
                    { label: "Contact audience", value: draft.contactVisibility ?? "Only me" },
                  ]}
                />
              </Panel>
            )}
            {section === "accessibility" && (
              <Typography as="p" tone="muted" variant="caption">
                Preferences are saved on this device. Media features depend on content availability.
              </Typography>
            )}
          </Stack>
        </Form>
      ) : section === "security" ? (
        <>
          <Notice>Security actions do not register credentials, send codes or change account access.</Notice>
          <Panel title="Sign-in methods" description="Review and manage your sign-in methods.">
            <SettingsList>
              <RecordFacts
                items={[
                  { label: "Account email", value: identity.email },
                  { label: "Sign-in method", value: "Access code" },
                ]}
              />
              {["Passkey", "Two-step verification", "Recovery codes"].map((method) => {
                const key = "security:" + method;
                const enabled = values[key] === "on";
                return (
                  <Inline key={method} justify="between">
                    <Stack gap="compact">
                      <Typography as="h3" variant="subheading">
                        {method}
                      </Typography>
                      <StatusBadge tone={enabled ? "success" : "neutral"}>
                        {enabled ? "Configured" : "Not configured"}
                      </StatusBadge>
                    </Stack>
                    <Button
                      variant="outline"
                      onClick={() =>
                        setConfirmation({
                          title: (enabled ? "Remove " : "Set up ") + method,
                          description: "Update this setting.",
                          action: () => updateExample(key, enabled ? "off" : "on"),
                          destructive: enabled,
                        })
                      }
                    >
                      {enabled ? "Remove" : "Set up"} {method}
                    </Button>
                  </Inline>
                );
              })}
              {destination("Explore account recovery", routes.accountAccess.path)}
            </SettingsList>
          </Panel>
          <Stack>
            <AccountSessionList
              sessions={referenceSessions.filter((session) => values["session:" + session.id] !== "revoked")}
              headingLevel="h3"
              onRevoke={(id) => updateExample("session:" + id, "revoked")}
              onRevokeOthers={() => {
                for (const session of referenceSessions) {
                  if (!session.current) updateExample("session:" + session.id, "revoked");
                }
              }}
            />
            <Inline>
              <Button
                variant="outline"
                onClick={() =>
                  setConfirmation({
                    title: "End current session?",
                    description: "You will return to sign-in.",
                    action: onSignOut,
                  })
                }
              >
                End current session
              </Button>
            </Inline>
          </Stack>
        </>
      ) : section === "organizations" ? (
        <Stack gap="relaxed">
          {institutionRelationships}
          <Panel title="Current workspace">
            <Stack>
              <RecordFacts
                items={[
                  { label: "Context", value: identity.role },
                  { label: "Membership", value: "Reference persona" },
                ]}
              />
              <Notice>Organization membership requires an authorized invitation.</Notice>
              <Button variant="outline" onClick={() => go(homeFor(persona))}>
                Open current workspace
              </Button>
              {persona === "practice" && (
                <Panel
                  title="Membership contexts"
                  description="One account can have different relationships with organizations. These context previews do not grant permissions or switch the operational workspace."
                >
                  <Stack>
                    <RecordFacts
                      items={[
                        { label: "South Hayward University", value: "Faculty member" },
                        { label: "Independent practice", value: "Owner and educator" },
                      ]}
                    />
                    <Field label="Preview membership context">
                      <Select
                        value={values.membershipPreview ?? "Independent practice"}
                        onChange={(event) => updateExample("membershipPreview", event.target.value)}
                      >
                        <option>Independent practice</option>
                        <option>South Hayward University</option>
                      </Select>
                    </Field>
                    <Typography as="p" tone="muted">
                      Account identity: {identity.name} · {identity.email}
                    </Typography>
                  </Stack>
                </Panel>
              )}
              {persona === "practice" &&
                destination("Manage faculty affiliations and invitations", routes.affiliations.path)}
              {persona === "siteHome" && destination("Manage organization settings", routes.settings.path)}
            </Stack>
          </Panel>
        </Stack>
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
        <Panel
          title="Connected applications"
          description="Manage connected accounts. External services are not contacted."
        >
          <Grid columns={2}>
            {["Google", "Microsoft", "Zoom", "Calendar"].map((name) => {
              const key = "connection:" + name;
              const connected = values[key] === "connected";
              return (
                <IntegrationConnectionCard
                  key={name}
                  provider={{ id: name, label: name }}
                  state={{ kind: connected ? "connected" : "not-connected" }}
                  accountLabel={connected ? identity.email : undefined}
                  onConnect={() =>
                    setConfirmation({
                      title: "Connect " + name,
                      description:
                        "Simulate consent for basic profile and applicable calendar or meeting information. No credentials are requested.",
                      action: () => updateExample(key, "connected"),
                    })
                  }
                  onDisconnect={() =>
                    setConfirmation({
                      title: "Disconnect " + name,
                      description: "Remove this connection and its consent.",
                      action: () => updateExample(key, "disconnected"),
                      destructive: true,
                    })
                  }
                />
              );
            })}
          </Grid>
        </Panel>
      ) : section === "billing" ? (
        <Panel title="Personal billing">
          <Stack>
            <Notice>You have no payment methods, subscriptions or personal invoices.</Notice>
            {persona === "practice" && destination("Practice earnings", routes.educatorEarnings.path)}
            {persona === "dashboard" && destination("Explore purchasing", routes.purchase.path)}
          </Stack>
        </Panel>
      ) : (
        <Panel title="Your information">
          <Stack>
            <Typography as="p">
              Export the preferences stored for your account. This does not request data from a service.
            </Typography>
            <Inline>
              <Button
                variant="outline"
                onClick={() => {
                  const url = URL.createObjectURL(
                    new Blob([JSON.stringify(values, null, 2)], { type: "application/json" }),
                  );
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = "demo-account-preferences.json";
                  link.click();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                }}
              >
                Export preferences
              </Button>
            </Inline>
            {(persona === "dashboard" || Object.hasOwn(state.personalLearning, workspace)) && (
              <Panel
                title="My learning data"
                description="Export your own learning history and available personal learning evidence."
              >
                <Stack>
                  <Notice>
                    For personal reference only. This export is not an official transcript or verified credential.
                  </Notice>
                  <Button
                    variant="outline"
                    onClick={() => {
                      const url = URL.createObjectURL(
                        new Blob(
                          [
                            JSON.stringify(
                              persona === "dashboard"
                                ? learnerDataExport(state)
                                : personalLearnerDataExport(state, workspace),
                              null,
                              2,
                            ),
                          ],
                          { type: "application/json" },
                        ),
                      );
                      const link = document.createElement("a");
                      link.href = url;
                      link.download = "demo-learning-records-" + persona + ".json";
                      link.click();
                      setTimeout(() => URL.revokeObjectURL(url), 1000);
                    }}
                  >
                    Export my learning data
                  </Button>
                </Stack>
              </Panel>
            )}
            <Panel
              title="Account closure"
              description="Simulate a closure request. No real account or data is deleted."
            >
              <Stack>
                <StatusBadge tone="neutral">
                  {values.closure === "requested" ? "Request pending" : "No pending request"}
                </StatusBadge>
                <Inline>
                  <Button
                    variant={values.closure === "requested" ? "outline" : "destructive"}
                    onClick={() =>
                      setConfirmation({
                        title: values.closure === "requested" ? "Cancel closure request?" : "Request account closure?",
                        description: "This updates your preferences.",
                        action: () =>
                          updateExample("closure", values.closure === "requested" ? "cancelled" : "requested"),
                        destructive: values.closure !== "requested",
                      })
                    }
                  >
                    {values.closure === "requested" ? "Cancel request" : "Request closure"}
                  </Button>
                </Inline>
              </Stack>
            </Panel>
            {persona === "dashboard" && destination("View learning activity", routes.activity.path)}
            {destination("Manage privacy preferences", accountSectionPath("privacy"))}
          </Stack>
        </Panel>
      )}
    </Stack>
  );

  return (
    <PageFrame width="standard" alignment="center">
      <PageHeader
        title={label}
        subtitle={sectionDescriptions[section]}
        breadcrumbs={
          <AccountPageNavigation
            overviewHref={section === "overview" ? undefined : "#" + routes.account.path}
            workspaceHref={"#" + returnPath}
          />
        }
      />
      <AccountSettingsDirectory
        currentId={section}
        emptyMessage="No settings match your search."
        groups={groups}
        search={
          <Field label="Find a setting" visuallyHiddenLabel={section === "overview"}>
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search settings"
            />
          </Field>
        }
      >
        {section === "overview" ? undefined : content}
      </AccountSettingsDirectory>
      <ActionDialog
        open={confirmation !== null}
        title={confirmation?.title ?? ""}
        description={confirmation?.description ?? ""}
        confirmLabel="Confirm"
        destructive={confirmation?.destructive}
        onClose={() => setConfirmation(null)}
        onConfirm={() => {
          const action = confirmation?.action;
          setConfirmation(null);
          action?.();
        }}
      />
    </PageFrame>
  );
}
