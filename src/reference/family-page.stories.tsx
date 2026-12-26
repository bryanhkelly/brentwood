import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  Field,
  FamilyPage,
  Input,
  Panel,
  Stack,
  type FamilyGuardianAuthority,
  type FamilyPageProps,
  type PageCommandState,
} from "../index";

const meta = {
  title: "07 Product pages/Guardian/Dependent context",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const initialAuthorities: FamilyGuardianAuthority[] = [
  {
    id: "auth-1",
    dependentName: "Maya Ortiz",
    state: "active",
    purpose: "academic_records, attendance",
    verifiedBy: "Registrar office",
  },
  {
    id: "auth-2",
    dependentName: "Leo Ortiz",
    state: "scheduled",
    purpose: "No declared purpose",
    verifiedBy: "Registrar office",
  },
];

const links: FamilyPageProps["links"] = {
  supportHref: "#support",
  attendanceHref: "#attendance",
  recordsHref: "#records",
  reportCardsHref: "#report-cards",
  credentialsHref: "#credentials",
  calendarHref: "#calendar",
  conferencesHref: "#conferences",
  notificationsHref: "#notifications",
  discoverHref: "#discover",
  fieldTripsHref: "#field-trips",
  enrichmentHref: "#enrichment",
  courseChangesHref: "#course-changes",
  recordsTransferHref: "#records-transfer",
  healthHref: "#health",
  credentialsDeliveryHref: "#credential-delivery",
  schoolHref: "#school",
};

const releasedResultsForm = (
  <form onSubmit={(event) => event.preventDefault()}>
    <Stack>
      <Field label="Learner" required>
        <Input defaultValue="Maya Ortiz" />
      </Field>
      <Field label="Class reference" description="Or open Grades from a class under Enrollment placements." required>
        <Input />
      </Field>
      <div>
        <Button type="submit">Read released results</Button>
      </div>
    </Stack>
  </form>
);

const base: FamilyPageProps = {
  actorName: "Ana",
  dependents: { kind: "ready" },
  dependentItems: [
    { id: "dep-1", name: "Maya Ortiz", personId: "person-maya", interval: "Sep 1, 2026 - Open ended" },
    { id: "dep-2", name: "Leo Ortiz", personId: "person-leo", interval: "Jan 5, 2027 - Jun 30, 2027" },
  ],
  authorities: { kind: "ready" },
  authorityItems: initialAuthorities,
  revocation: { kind: "idle" },
  onRevoke: () => {},
  placements: { kind: "ready" },
  placementItems: [
    {
      id: "placement-1",
      gradesHref: "#grades",
      studyGroupsHref: "#study-groups",
      messagesHref: "#messages",
      state: "active",
      creditMode: "credit",
    },
  ],
  links,
  schoolActions: <Panel title="School actions">Permission and enrollment actions supplied by the application.</Panel>,
  notifications: (
    <Panel title="Notifications" description="Marking as read does not mean it was sent outside the app.">
      <p>Report cards for the fall term are available.</p>
    </Panel>
  ),
  releasedResultsForm,
};

function Example() {
  const [authorities, setAuthorities] = useState(initialAuthorities);
  const [revocation, setRevocation] = useState<PageCommandState>({ kind: "idle" });
  return (
    <FamilyPage
      {...base}
      authorityItems={authorities}
      revocation={revocation}
      onRevoke={(id) => {
        setAuthorities(authorities.map((item) => (item.id === id ? { ...item, state: "expired" } : item)));
        setRevocation({ kind: "accepted", detail: "Guardian authority revoked." });
      }}
    />
  );
}

export const Guardian: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Your family" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Field trips" })).toBeVisible();
    await expect(canvas.getByText("School actions")).toBeVisible();
    const revoke = canvas.getAllByRole("button", { name: "Revoke" });
    await expect(revoke[1]).toBeDisabled();
    await userEvent.click(revoke[0]);
    const dialog = within(canvas.getByRole("dialog", { name: "Confirm action" }));
    await userEvent.click(dialog.getByRole("button", { name: "Confirm" }));
    await expect(canvas.getByText("Guardian authority revoked.")).toBeVisible();
    await expect(canvas.getByText("Expired")).toBeVisible();
  },
};

export const NoDependents: Story = {
  render: () => (
    <FamilyPage {...base} dependentItems={[]} authorityItems={[]} placementItems={[]} placementsIncomplete={false} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No children linked yet")).toBeVisible();
    await expect(canvas.getByText("No confirmed placements")).toBeVisible();
  },
};

export const Loading: Story = {
  render: () => (
    <FamilyPage
      {...base}
      dependents={{ kind: "loading", message: "Loading dependents." }}
      dependentItems={[]}
      authorities={{ kind: "error", message: "Guardian authorities could not be loaded." }}
      authorityItems={[]}
      onRetryAuthorities={() => {}}
      placements={{ kind: "ready" }}
      placementsIncomplete
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Loading dependents.")).toBeVisible();
    await expect(canvas.getByText("Guardian authorities could not be loaded.")).toBeVisible();
    await expect(canvas.getByText(/There are more classes/)).toBeVisible();
  },
};
