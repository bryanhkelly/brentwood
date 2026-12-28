import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { LaunchApprovalsPage } from "../index";
import { useLaunchApprovalsProps } from "./fixtures/launch-approval-example";

const meta = {
  title: "07 Product pages/Administration/Launch approvals",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example(props: Parameters<typeof useLaunchApprovalsProps>[0]) {
  return <LaunchApprovalsPage {...useLaunchApprovalsProps(props)} />;
}

/** The waiting requests; approving one grants the site its authorization and leaves the waiting list. */
export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Launch approvals" })).toBeVisible();
    const filter = canvas.getByRole("group", { name: "Show" });
    await expect(within(filter).getByRole("radio", { name: "Waiting" })).toBeChecked();
    await expect(canvas.getByText("Select a request")).toBeVisible();
    // Only waiting requests are listed.
    await expect(canvas.queryByRole("button", { name: /Cedar Grove Center/ })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: /Harbor Adult Learning/ }));
    const request = within(canvas.getByRole("group", { name: "Selected request: Harbor Adult Learning" }));
    await expect(request.getByText("Harbor County Schools")).toBeVisible();
    await expect(request.getByText("Ana Ruiz")).toBeVisible();
    await expect(request.getByText("America/New_York")).toBeVisible();
    // A decision must be chosen.
    await userEvent.click(request.getByRole("button", { name: "Record decision" }));
    await expect(request.getAllByText("Choose approve or decline.").length).toBeGreaterThan(0);
    await userEvent.click(request.getByRole("radio", { name: "Approve" }));
    await expect(request.getByText(/grants the site its operating authorization/)).toBeVisible();
    await userEvent.click(request.getByRole("button", { name: "Approve site" }));
    // The decision is confirmed, and the approved site leaves the waiting list.
    const confirmation = canvas.getByText("Harbor Adult Learning is approved and can place Classes.");
    await expect(confirmation).toBeVisible();
    // Feedback must survive the stacked layout hiding the detail pane.
    await expect(confirmation.closest("[data-split-detail]")).toBeNull();
    await expect(canvas.queryByRole("button", { name: /Harbor Adult Learning/ })).toBeNull();
    // It is listed under Approved, with its authorization.
    await userEvent.click(within(filter).getByRole("radio", { name: "Approved" }));
    await userEvent.click(canvas.getByRole("button", { name: /Harbor Adult Learning/ }));
    const approved = within(canvas.getByRole("group", { name: "Selected request: Harbor Adult Learning" }));
    await expect(approved.getByText("Becomuna Platform")).toBeVisible();
    await expect(approved.getByText("No end date")).toBeVisible();
    await expect(approved.queryByRole("button", { name: /Approve site|Record decision/ })).toBeNull();
  },
};

/** Declining needs a note, which the site's leaders will see. */
export const Decline: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Mesa Online Academy/ }));
    const request = within(canvas.getByRole("group", { name: "Selected request: Mesa Online Academy" }));
    await userEvent.click(request.getByRole("radio", { name: "Decline" }));
    await expect(request.getByText(/The site's leaders will see it/)).toBeVisible();
    await userEvent.click(request.getByRole("button", { name: "Decline request" }));
    await expect(
      request.getAllByText("Say what the site's leaders should change before they ask again.").length,
    ).toBeGreaterThan(0);
    await userEvent.type(
      request.getByRole("textbox", { name: /Note to the site's leaders/ }),
      "Add a mailing address for the site.",
    );
    await userEvent.click(request.getByRole("button", { name: "Decline request" }));
    await expect(canvas.getByText("Mesa Online Academy's leaders can read your note and ask again.")).toBeVisible();
    // It is listed under Not approved, with the note.
    await userEvent.click(
      within(canvas.getByRole("group", { name: "Show" })).getByRole("radio", { name: "Not approved" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: /Mesa Online Academy/ }));
    const declined = within(canvas.getByRole("group", { name: "Selected request: Mesa Online Academy" }));
    await expect(declined.getByText("Add a mailing address for the site.")).toBeVisible();
    await expect(declined.getByText("Not approved")).toBeVisible();
  },
};

/** A refused decision keeps the draft for another try. */
export const DecisionRefused: Story = {
  render: () => (
    <Example refuse="The decision was not recorded. The request changed since you opened it; reload and try again." />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Riverside Learning Center/ }));
    const request = within(canvas.getByRole("group", { name: "Selected request: Riverside Learning Center" }));
    await userEvent.click(request.getByRole("radio", { name: "Approve" }));
    await userEvent.click(request.getByRole("button", { name: "Approve site" }));
    await expect(request.getByText(/The decision was not recorded/)).toBeVisible();
    await expect(request.getByRole("radio", { name: "Approve" })).toBeChecked();
  },
};

/** Every request: approved with its authorization, declined with the note, and an approval no longer in force. */
export const History: Story = {
  render: () => <Example initialFilter="all" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Cedar Grove Center/ }));
    let request = within(canvas.getByRole("group", { name: "Selected request: Cedar Grove Center" }));
    await expect(request.getByText("Approved")).toBeVisible();
    await expect(request.getByText("No end date")).toBeVisible();
    await expect(request.queryByRole("button", { name: /Approve site|Record decision/ })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: /Lakeside Studio/ }));
    request = within(canvas.getByRole("group", { name: "Selected request: Lakeside Studio" }));
    await expect(request.getByText(/certificate of occupancy has expired/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Hillcrest Tutoring/ }));
    request = within(canvas.getByRole("group", { name: "Selected request: Hillcrest Tutoring" }));
    await expect(request.getByText(/no longer in force/)).toBeVisible();
  },
};

/** An approval can be given a last day, and can be withdrawn with a reason the site's leaders see. */
export const LastDayAndWithdrawal: Story = {
  render: () => <Example initialFilter="all" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Harbor Adult Learning/ }));
    const request = within(canvas.getByRole("group", { name: "Selected request: Harbor Adult Learning" }));
    await expect(request.getByText("Fire inspection")).toBeVisible();
    await expect(request.queryByRole("button", { name: "Withdraw approval" })).toBeNull();
    await userEvent.click(request.getByRole("radio", { name: "Approve" }));
    await userEvent.type(request.getByLabelText("Last day"), "2027-12-31");
    await userEvent.click(request.getByRole("button", { name: "Approve site" }));
    await expect(request.queryByText("No end date")).toBeNull();
    await userEvent.click(request.getByRole("button", { name: "Withdraw approval" }));
    await expect(request.getAllByText("Say why the approval ends.").length).toBeGreaterThan(0);
    await userEvent.type(request.getByRole("textbox", { name: /Reason/ }), "The fire inspection failed.");
    await userEvent.click(request.getByRole("button", { name: "Withdraw approval" }));
    await expect(request.getByText("Withdrawn")).toBeVisible();
    await expect(request.getByText("The fire inspection failed.")).toBeVisible();
    await expect(request.queryByRole("button", { name: "Withdraw approval" })).toBeNull();
  },
};

/** No requests are waiting. */
export const NoPendingRequests: Story = {
  render: () => <Example empty />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No requests waiting")).toBeVisible();
    await expect(canvas.getByText("When a site asks for approval, it appears here.")).toBeVisible();
  },
};

export const Loading: Story = {
  render: () => <Example list={{ kind: "loading", message: "Loading launch requests." }} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Loading launch requests.")).toBeVisible();
  },
};

export const LoadFailed: Story = {
  render: () => <Example list={{ kind: "error", message: "Launch requests could not be loaded." }} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Launch requests could not be loaded.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Retry" })).toBeVisible();
  },
};

/** A person who is not a platform administrator. */
export const Unavailable: Story = {
  render: () => <Example available={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Platform administration unavailable")).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: "Launch approvals" })).toBeNull();
  },
};
