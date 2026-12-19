import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { DocumentPage } from "../index";

const meta = {
  title: "07 Product pages/Shared/Public document",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const PrivacyNotice: Story = {
  render: () => (
    <DocumentPage
      eyebrow="Fictional Learning Network"
      title="Privacy notice"
      subtitle="How we collect, use and protect personal information. Fictional reference text."
      updated="December 18, 2026"
      sections={[
        {
          id: "collect",
          heading: "Information we collect",
          paragraphs: ["We collect what you give us when you create an account or a site."],
          items: ["Your name and email address", "The site and organization names you enter"],
        },
        {
          id: "use",
          heading: "How we use it",
          paragraphs: ["We use it to run the service, keep accounts secure and send messages you ask for."],
        },
        {
          id: "contact",
          heading: "Contact us",
          paragraphs: ["Questions about this notice go to the site's administrator."],
        },
      ]}
      related={[
        { label: "Terms of use", href: "#terms" },
        { label: "Help", href: "#help" },
      ]}
      back={{ label: "Back to sign in", href: "#sign-in" }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Privacy notice" })).toBeVisible();
    await expect(canvas.getByText("Last updated December 18, 2026")).toBeVisible();
    const contents = canvas.getByRole("navigation", { name: "On this page" });
    await userEvent.click(within(contents).getByRole("link", { name: "How we use it" }));
    await expect(canvas.getByRole("heading", { level: 2, name: "How we use it" })).toHaveFocus();
    await expect(canvas.getByRole("navigation", { name: "Related" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Back to sign in" })).toHaveAttribute("href", "#sign-in");
  },
};

export const ShortDocument: Story = {
  render: () => (
    <DocumentPage
      title="Terms of use"
      sections={[
        { id: "use", heading: "Using the service", paragraphs: ["Use the service lawfully and respectfully."] },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("navigation", { name: "On this page" })).toBeNull();
    await expect(canvas.queryByText(/Last updated/)).toBeNull();
  },
};
