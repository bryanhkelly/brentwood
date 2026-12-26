import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { PlatformAccountsPage, type PlatformAccountStatusDraft } from "../index";
import { useStoryCommand } from "./fixtures/administration-command";
import { PlatformAdministration } from "./fixtures/operational-examples";
import { recordChoices } from "./fixtures/record-choices";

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
      accepted: (draft) =>
        `${recordChoices.learners.find((person) => person.value === draft.personId)?.label} is now ${draft.status}.`,
      refuse: (draft) => (draft.confirmed ? undefined : "Changes were not saved. Confirm the change first."),
    },
  );
  return (
    <PlatformAccountsPage
      accountStatus={{
        ...accountStatus,
        choices: { personId: recordChoices.learners },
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
    await expect(canvas.getByRole("heading", { level: 1, name: "Accounts" })).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /^Person/ }), "jordan");
    await userEvent.selectOptions(canvas.getByLabelText(/^Account status/), "disabled");
    await userEvent.click(canvas.getByRole("button", { name: "Change status" }));
    await expect(canvas.getByText(/Confirm the change first/)).toBeVisible();
    await userEvent.click(canvas.getByLabelText("Confirm this change across all organizations"));
    await userEvent.click(canvas.getByRole("button", { name: "Change status" }));
    await expect(canvas.getByText("Jordan Lee is now disabled.")).toBeVisible();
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
        choices: { personId: [] },
      }}
    />
  ),
};
