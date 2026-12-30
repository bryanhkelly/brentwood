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

const policyText =
  "A teacher starts each study group and can read its messages.\n\nGroups meet online during the published times. You can withdraw this permission at any time, and your child leaves the group at once.";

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

function ClassPermissions({ policy }: { policy: string | undefined }) {
  const [items, setItems] = useState(() => classPermissions.map((item) => ({ ...item, policyText: policy })));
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
  render: () => <ClassPermissions policy={policyText} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [grant] = canvas.getAllByRole("button", { name: "Grant permission" });
    await userEvent.click(grant!);
    await expect(canvas.getByText("Review the approved policy before granting permission.")).toBeVisible();
    await userEvent.click(canvas.getByRole("checkbox", { name: /I have read this policy/ }));
    await userEvent.click(grant!);
    await expect(canvas.getByText("Permission granted.")).toBeVisible();
    await expect(canvas.getAllByRole("button", { name: "Withdraw permission" })).toHaveLength(2);
  },
};

function PolicyText() {
  const [text, setText] = useState(policyText);
  return (
    <StudyGroupGuardianPage
      actions={<Link href="#family">Back to Family</Link>}
      permissions={{
        state: { kind: "ready" },
        items: [
          {
            ...classPermissions[0]!,
            policyVersion: "Study group rules 2027",
            policyPublished: "January 4, 2027",
            policyText: text,
            decision: "revoked",
            history: [
              { id: "h2", recorded: "January 9, 2027", decision: "Withdrawn", policyVersion: "Study group rules 2027" },
              { id: "h1", recorded: "January 5, 2027", decision: "Granted", policyVersion: "Study group rules 2027" },
            ],
          },
        ],
        onGrant: () => setText("The rules changed while you were reading. Meetings are now held in person."),
        onWithdraw: () => {},
      }}
    />
  );
}

/** Without the text, the guardian is asked to get the school's copy and must confirm they read it. */
export const PolicyTextElsewhere: Story = {
  render: () => <ClassPermissions policy={undefined} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText(/Ask the school for the version shown here/)[0]!).toBeVisible();
    const [grant] = canvas.getAllByRole("button", { name: "Grant permission" });
    await userEvent.click(grant!);
    await expect(canvas.getByText("Review the approved policy before granting permission.")).toBeVisible();
    await expect(canvas.queryByText("Permission granted.")).toBeNull();
  },
};

/** The guardian reads the policy here, and a changed text needs a new confirmation. */
export const PolicyTextAndHistory: Story = {
  render: () => <PolicyText />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const policy = canvas.getByRole("region", { name: /^What you are agreeing to/ });
    await expect(within(policy).getByText(/withdraw this permission at any time/)).toBeVisible();
    await expect(canvas.queryByText(/does not provide the policy document/)).toBeNull();
    await expect(canvas.getByText("Withdrawn, Study group rules 2027")).toBeVisible();
    const confirm = canvas.getByRole("checkbox", { name: /I have read this policy/ });
    await userEvent.click(confirm);
    await userEvent.click(canvas.getByRole("button", { name: "Grant permission" }));
    await expect(within(policy).getByText(/The rules changed/)).toBeVisible();
    await expect(confirm).not.toBeChecked();
  },
};

export const ClassPermissionsEmpty: Story = {
  render: () => (
    <StudyGroupGuardianPage
      permissions={{ state: { kind: "ready" }, items: [], onGrant: () => {}, onWithdraw: () => {} }}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No study group permissions")).toBeVisible();
  },
};

export const GuardianNeedsOwnContext: Story = {
  render: () => (
    <StudyGroupGuardianPage
      actions={<Link href="#family">Back to Family</Link>}
      contextRequired={{
        message: "Record the guardian's consent under the guardian's name, not the learner's.",
        switchAllowed: true,
        onSwitch: () => {},
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Switch to my account" })).toBeEnabled();
  },
};
