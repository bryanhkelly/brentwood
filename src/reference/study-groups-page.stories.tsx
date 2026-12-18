import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Link, StudyGroupGuardianPage, type PageCommandState, type StudyGroupGuardianPermission } from "../index";

const meta = {
  title: "07 Product pages/Guardian/Study group permissions",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return (
    <StudyGroupGuardianPage
      learner="Alex Morgan"
      group="Digital skills study circle"
      allowed={flag}
      onDecision={setFlag}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };

const classPermissions: StudyGroupGuardianPermission[] = [
  {
    id: "m1",
    groupTitle: "Digital skills study circle",
    learnerName: "Alex Morgan",
    policyVersion: "2026-09",
    decision: "Not recorded",
    participationAllowed: false,
    granted: false,
  },
  {
    id: "m2",
    groupTitle: "Algebra review group",
    learnerName: "Alex Morgan",
    policyVersion: "2026-09",
    decision: "granted",
    participationAllowed: true,
    granted: true,
  },
];

function ClassPermissions() {
  const [items, setItems] = useState(classPermissions);
  function decide(id: string, granted: boolean) {
    const command: PageCommandState = {
      kind: "accepted",
      detail: granted ? "Permission granted." : "Permission withdrawn.",
    };
    setItems(
      items.map((item) =>
        item.id === id
          ? { ...item, granted, decision: granted ? "granted" : "revoked", participationAllowed: granted, command }
          : item,
      ),
    );
  }
  return (
    <StudyGroupGuardianPage
      subtitle="Review participation permission in your own authenticated guardian context."
      actions={<Link href="#family">Back to Family</Link>}
      permissions={{
        state: { kind: "ready" },
        items,
        onGrant: (id) => decide(id, true),
        onWithdraw: (id) => decide(id, false),
      }}
    />
  );
}

export const ClassPermissionList: Story = {
  render: () => <ClassPermissions />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [grant] = canvas.getAllByRole("button", { name: "Grant permission" });
    await userEvent.click(grant!);
    await expect(canvas.getByText("Review the approved policy before granting permission.")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("checkbox", { name: /I have reviewed the identified institutional policy/ }),
    );
    await userEvent.click(grant!);
    await expect(canvas.getByText("Permission granted.")).toBeVisible();
    await expect(canvas.getAllByRole("button", { name: "Withdraw permission" })).toHaveLength(2);
  },
};

export const ClassPermissionsEmpty: Story = {
  render: () => (
    <StudyGroupGuardianPage
      permissions={{ state: { kind: "ready" }, items: [], onGrant: () => {}, onWithdraw: () => {} }}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No study group permissions returned")).toBeVisible();
  },
};

export const GuardianNeedsOwnContext: Story = {
  render: () => (
    <StudyGroupGuardianPage
      actions={<Link href="#family">Back to Family</Link>}
      contextRequired={{
        message: "A guardian's consent must be attributed to the guardian, not to the represented learner.",
        switchAllowed: true,
        onSwitch: () => {},
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Switch to my own context" })).toBeEnabled();
  },
};
