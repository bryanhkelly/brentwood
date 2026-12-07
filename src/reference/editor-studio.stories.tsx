import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Editor } from "./fixtures/editor-studio-example";

const meta = { title: "06 Page archetypes/Editor studio", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {
  render: () => <Editor />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const navigation = within(canvas.getByRole("region", { name: "Content sections" }));
    await expect(
      within(canvas.getByRole("region", { name: "Content editor" })).getByRole("button", { name: "Save draft" }),
    ).toBeVisible();
    await userEvent.click(navigation.getByRole("button", { name: "Practice activity" }));
    const title = canvas.getByRole("textbox", { name: /Section title/ });
    await userEvent.clear(title);
    await userEvent.type(title, "Evidence practice");
    await expect(
      within(canvas.getByRole("complementary", { name: "Content preview" })).getByRole("heading", {
        name: "Evidence practice",
      }),
    ).toBeVisible();
    await userEvent.click(navigation.getByRole("button", { name: "Move up" }));
    await expect(navigation.getAllByRole("listitem")[0]).toHaveTextContent("Evidence practice");
    await userEvent.click(canvas.getByRole("button", { name: "Save draft" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Example content draft saved.");
    await expect(canvas.getByRole("button", { name: "Save draft" })).toBeDisabled();
  },
};
export const VisualReview: Story = { render: () => <Editor /> };

export const AuthorAssessment: Story = {
  render: () => <Editor />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Add assessment" }));
    const title = canvas.getByRole("textbox", { name: /Section title/ });
    await expect(title).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: "Save draft" }));
    await expect(title).toHaveFocus();
    await expect(title).toHaveAttribute("aria-invalid", "true");
    await userEvent.type(title, "Source comparison");
    const prompt = canvas.getByRole("textbox", { name: /Assessment prompt/ });
    await userEvent.type(prompt, "Compare two independent sources.");
    const points = canvas.getByRole("spinbutton", { name: /Possible points/ });
    await userEvent.type(points, "15");
    await expect(
      within(canvas.getByRole("complementary", { name: "Content preview" })).getByText("15 possible points"),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Save draft" }));
    await expect(canvas.getByRole("button", { name: "Save draft" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Add content" }));
    await userEvent.type(canvas.getByRole("textbox", { name: /Section title/ }), "Unsaved content");
    await userEvent.click(canvas.getByRole("button", { name: "Discard changes" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Discard draft changes?" })).getByRole("button", {
        name: "Discard changes",
      }),
    );
    await expect(canvas.queryByRole("button", { name: "Unsaved content" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Source comparison" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Save draft" })).toBeDisabled();
  },
};
export const AssessmentVisualReview: Story = {
  render: () => <Editor />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Practice activity" }));
  },
};

export const ReviewAndWithdrawal: Story = {
  render: () => <Editor />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const publish = canvas.getByRole("button", { name: "Publish saved curriculum" });
    await expect(publish).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Reject saved draft" }));
    await expect(publish).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Approve saved draft" }));
    await userEvent.click(publish);
    await expect(canvas.getByText("Published version 1")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Withdraw version" }));
    const dialog = within(canvas.getByRole("dialog", { name: "Withdraw published curriculum?" }));
    await userEvent.type(dialog.getByRole("textbox", { name: /^Withdrawal reason/ }), "Superseded source");
    await userEvent.click(dialog.getByRole("button", { name: "Confirm withdrawal" }));
    await expect(canvas.getByText("Withdrawn from new adoption")).toBeVisible();
  },
};
