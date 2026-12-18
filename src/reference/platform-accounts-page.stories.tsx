import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { PlatformAccountsPage, type PlatformAccountStatusDraft } from "../index";
import { useStoryCommand } from "./fixtures/administration-command";
import { PlatformAdministration } from "./fixtures/operational-examples";

const meta = {
  title: "07 Product pages/Administration/Platform accounts",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = { render: () => <PlatformAdministration /> };

function AccountStatusExample() {
  const accountStatus = useStoryCommand<PlatformAccountStatusDraft>(
    { personId: "", status: "", confirmed: false },
    {
      required: ["personId", "status"],
      accepted: (draft) => `Account ${draft.personId} is now ${draft.status}.`,
      refuse: (draft) =>
        draft.confirmed ? undefined : "Changes were not saved. Confirm the global account change first.",
    },
  );
  return (
    <PlatformAccountsPage
      accountStatus={{
        ...accountStatus,
        statusOptions: [
          { value: "active", label: "Active" },
          { value: "disabled", label: "Disabled" },
        ],
      }}
    />
  );
}

/** Global account status: a refused change without confirmation, then an accepted one. */
export const AccountStatus: Story = {
  render: () => <AccountStatusExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Global accounts" })).toBeVisible();
    await userEvent.type(canvas.getByLabelText(/^Person reference/), "person-17");
    await userEvent.selectOptions(canvas.getByLabelText(/^Account status/), "disabled");
    await userEvent.click(canvas.getByRole("button", { name: "Apply global account status" }));
    await expect(canvas.getByText(/Confirm the global account change first/)).toBeVisible();
    await userEvent.click(canvas.getByLabelText("Confirm this change across all organizations"));
    await userEvent.click(canvas.getByRole("button", { name: "Apply global account status" }));
    await expect(canvas.getByText("Account person-17 is now disabled.")).toBeVisible();
  },
};

export const AccountStatusUnavailable: Story = {
  render: () => (
    <PlatformAccountsPage
      available={false}
      accountStatus={{
        draft: { personId: "", status: "", confirmed: false },
        onDraftChange: () => undefined,
        command: { kind: "idle" },
        onSubmit: () => undefined,
        statusOptions: [],
      }}
    />
  ),
};
