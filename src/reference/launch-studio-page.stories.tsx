import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { LaunchStudioPage } from "../index";
import { useLaunchApprovalPanelProps } from "./fixtures/launch-approval-example";
import { LaunchStudioExample, useLaunchStudioProps } from "./fixtures/launch-studio-example";

const meta = {
  title: "07 Product pages/Administration/Launch Studio guided setup",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** A section conversation with a suggestion waiting for the person. */
export const Interactive: Story = {
  render: () => <LaunchStudioExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Launch Studio" })).toBeVisible();
    await expect(canvas.getByRole("list", { name: "Launch sections" })).toBeVisible();
    const brief = canvas.getByRole("complementary", { name: "Your brief" });
    await expect(within(brief).getByText("0 of 4 required answers confirmed")).toBeVisible();
    // An unanswered optional answer is marked optional, not needed.
    await expect(within(brief).getAllByText("Needed")).toHaveLength(4);
    await expect(within(brief).getByText("Optional")).toBeVisible();

    // Nothing reaches the brief until the person adds it.
    await userEvent.click(canvas.getByRole("button", { name: "Add to brief" }));
    await expect(within(brief).getByText("Harbor Learning")).toBeVisible();
    await expect(within(brief).getByText("2 of 4 required answers confirmed")).toBeVisible();
    await expect(canvas.getByText("Added")).toBeVisible();

    // Sending keeps the message visible while the reply is written.
    const composer = canvas.getByRole("textbox", { name: "Message about Your site" });
    // Send stays available; an empty message is explained on the message box.
    await userEvent.click(canvas.getByRole("button", { name: "Send message" }));
    await expect(canvas.getByText("Write a message before sending.")).toBeVisible();
    await expect(composer).toHaveAttribute("aria-invalid", "true");
    await expect(composer).toHaveFocus();
    await userEvent.type(composer, "Working adults in Harbor County");
    await expect(canvas.queryByText("Write a message before sending.")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Send message" }));
    await expect(canvas.getAllByText("Writing a reply…").length).toBeGreaterThan(0);
    await waitFor(() => expect(canvas.getAllByRole("button", { name: "Add to brief" })).toHaveLength(1));
    await userEvent.click(canvas.getByRole("button", { name: "Not now" }));
    await expect(canvas.getByText("Not added")).toBeVisible();

    // Each section has its own conversation.
    await userEvent.click(canvas.getByRole("button", { name: /Delivery/ }));
    await expect(canvas.getByRole("heading", { name: "Delivery" })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Add to brief" })).toBeNull();
  },
};

/** The assistant is not configured or not reachable: the form is the way forward. */
export const AssistantUnavailable: Story = {
  render: () => <LaunchStudioExample assistant="unavailable" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/The assistant isn't available right now/)).toBeVisible();
    await expect(canvas.queryByRole("textbox")).toBeNull();
    await expect(canvas.getAllByRole("link", { name: "Answer with the form instead" }).length).toBe(2);
  },
};

/** Failed and uncertain replies are explained without losing the conversation. */
export const ReplyProblems: Story = {
  render: () => (
    <LaunchStudioExample
      initialTurns={[
        { id: "a", author: "person", state: "completed", body: "We meet at the library." },
        { id: "b", author: "assistant", state: "failed", body: null },
        { id: "c", author: "person", state: "completed", body: "Did that work?" },
        { id: "d", author: "assistant", state: "uncertain", body: null },
      ]}
      sendError="You've reached today's limit for assistant replies. You can keep going with the form."
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/I couldn't reply to that/)).toBeVisible();
    await expect(canvas.getByText(/My reply may not have finished/)).toBeVisible();
    await expect(canvas.getByText(/today's limit/)).toBeVisible();
  },
};

export const Loading: Story = {
  render: () => <LaunchStudioExample conversation={{ kind: "loading", message: "Loading the conversation" }} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Send message" })).toBeDisabled();
  },
};

export const LoadFailed: Story = {
  render: () => (
    <LaunchStudioExample conversation={{ kind: "error", message: "The conversation could not be loaded." }} />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("The conversation could not be loaded.")).toBeVisible();
  },
};

/**
 * Forms mode: each section saves to the site's own records, the same forms as site settings. The toggle
 * switches to the assistant and back without losing the forms.
 */
export const Forms: Story = {
  render: () => <LaunchStudioExample initialMode="forms" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("group", { name: "Set up with" });
    await expect(within(toggle).getByRole("radio", { name: "Forms" })).toBeChecked();
    await expect(canvas.getByRole("heading", { name: "Site details" })).toBeVisible();
    await expect(canvas.getByText(/same details as in site settings/)).toBeVisible();

    // The address is required for an in-person site and checked before saving.
    await userEvent.type(canvas.getByRole("textbox", { name: /What the site is/ }), "An adult learning center.");
    await userEvent.type(canvas.getByRole("textbox", { name: /Community served/ }), "Working adults in Harbor County");
    await userEvent.click(canvas.getByRole("button", { name: "Save site details" }));
    await expect(canvas.getAllByText("Enter the street address.").length).toBeGreaterThan(0);

    // The country is chosen from a list of countries.
    const country = canvas.getByRole("combobox", { name: /Country/ });
    await userEvent.selectOptions(country, "CA");
    await expect(country).toHaveValue("CA");

    // An online site needs a mailing address; its physical address is optional.
    await userEvent.click(canvas.getByRole("radio", { name: "Online" }));
    await expect(canvas.getByText(/not a learning location/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Save site details" }));
    await expect(canvas.getAllByText("Enter the mailing address.").length).toBeGreaterThan(0);
    await userEvent.type(canvas.getAllByRole("textbox", { name: /Address line 1/ })[1]!, "PO Box 12");
    await userEvent.click(canvas.getByRole("button", { name: "Save site details" }));
    await expect(await canvas.findByText("Site details saved.")).toBeVisible();

    // The Site Story is saved on its own, with whether website copy may reuse it.
    const saveStory = canvas.getByRole("button", { name: "Save site story" });
    await expect(saveStory).toBeDisabled();
    await userEvent.type(
      canvas.getByRole("textbox", { name: /Purpose and site story/ }),
      "Started in a boathouse in 1998.",
    );
    await userEvent.click(saveStory);
    await expect(canvas.getByText("Site story saved.")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("checkbox", { name: /Allow website copy suggestions from this Site Story/ }),
    );
    await expect(canvas.getByText("Site Story reuse recorded.")).toBeVisible();

    // Other sections open where that part of setup is done.
    await userEvent.click(canvas.getByRole("button", { name: /Your team/ }));
    await expect(canvas.getByRole("link", { name: "Invite people" })).toBeVisible();
    await expect(canvas.getByText("3 invitations sent, 1 accepted")).toBeVisible();

    // The toggle switches to the assistant.
    await userEvent.click(within(toggle).getByRole("radio", { name: "Assistant" }));
    await expect(canvas.getByRole("complementary", { name: "Your brief" })).toBeVisible();
    await userEvent.click(
      within(canvas.getByRole("group", { name: "Set up with" })).getByRole("radio", { name: "Forms" }),
    );
    await expect(canvas.getByRole("heading", { name: "Your team" })).toBeVisible();
  },
};

export const FormsWhileInPerson: Story = {
  render: () => (
    <LaunchStudioExample
      initialMode="forms"
      assistantAvailable={false}
      onlineBlocked={{
        message: "Retire the site's in-person learning spaces before it moves online.",
        action: { label: "Review learning spaces", href: "#spaces" },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Without an assistant, the toggle offers forms only and says why.
    const toggle = canvas.getByRole("group", { name: "Set up with" });
    await expect(within(toggle).getByRole("radio", { name: "Assistant" })).toBeDisabled();
    await expect(canvas.getByText(/assistant isn't available right now/)).toBeVisible();
    // A site with in-person spaces stays in person, and the page says where to change that.
    await expect(canvas.getByRole("radio", { name: "Online" })).toBeDisabled();
    await expect(canvas.getByText(/Retire the site's in-person learning spaces/)).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Review learning spaces" })).toBeVisible();
  },
};

function WithApprovalExample({ canRequest = true }: { canRequest?: boolean }) {
  return (
    <LaunchStudioPage
      {...useLaunchStudioProps({ initialMode: "forms" })}
      approval={useLaunchApprovalPanelProps({ canRequest })}
    />
  );
}

/** The site's launch approval follows the section being set up; the founder asks when the details are ready. */
export const WithApproval: Story = {
  render: () => <WithApprovalExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Approval" })).toBeVisible();
    await expect(canvas.getByText(/reviews your site before you can place Classes/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Ask for approval" }));
    await expect(canvas.getByText("Waiting for review")).toBeVisible();
  },
};

/** A person who may not ask sees the approval read only. */
export const WithApprovalReadOnly: Story = {
  render: () => <WithApprovalExample canRequest={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("An organization manager asks for approval.")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Ask for approval" })).toBeNull();
  },
};

/** Without the approval prop the page has no approval section. */
export const WithoutApproval: Story = {
  render: () => <LaunchStudioExample initialMode="forms" />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("heading", { name: "Approval" })).toBeNull();
  },
};
