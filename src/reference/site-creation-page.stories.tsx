import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Notice, SiteCreationPage, type SiteFoundingDraft } from "../index";

const meta = {
  title: "07 Product pages/Administration/Site creation",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const ownershipNote =
  "You will administer the new organization that holds this site. It is separate from any organization you already belong to.";

function Example({ failure = false }: { failure?: boolean }) {
  const [draft, setDraft] = useState<SiteFoundingDraft>({
    siteName: "",
    organizationName: "",
    delivery: "in-person",
    timeZone: "America/Chicago",
  });
  const [siteNameError, setSiteNameError] = useState<string>();
  const [error, setError] = useState<string>();
  const [created, setCreated] = useState<SiteFoundingDraft>();
  if (created)
    return (
      <Notice tone="success">
        {created.siteName} created ({created.delivery === "online" ? "online" : "in person"}). The host would open its
        Launch Studio.
      </Notice>
    );
  return (
    <SiteCreationPage
      subtitle="Start with the basics. Launch Studio guides you through the rest. Fictional: nothing is created."
      draft={draft}
      onChange={(next) => {
        setDraft(next);
        setSiteNameError(undefined);
        setError(undefined);
      }}
      siteNameError={siteNameError}
      ownershipNote={ownershipNote}
      error={error}
      cancel={{ label: "Back to organizations", href: "#organizations" }}
      onSubmit={() => {
        if (draft.siteName.trim().length < 2) {
          setSiteNameError("Enter a site name of at least 2 characters.");
          return;
        }
        if (failure) {
          setError("Your site was not created. Try again.");
          return;
        }
        setCreated(draft);
      }}
    />
  );
}

export const Interactive: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Create a site", level: 1 })).toBeVisible();
    await expect(canvas.getByText(ownershipNote)).toBeVisible();
    await expect(canvas.getByText(/Time zone: America\/Chicago/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Create site" }));
    const siteName = canvas.getByRole("textbox", { name: /Site name/ });
    await expect(siteName).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.getByRole("link", { name: /Site name/ })).toHaveAttribute(
      "href",
      expect.stringContaining("-site-name"),
    );
    await userEvent.type(siteName, "Harbor Online Academy");
    await expect(siteName).not.toHaveAttribute("aria-invalid", "true");
    await userEvent.click(canvas.getByRole("radio", { name: "Online" }));
    await expect(canvas.getByRole("radio", { name: "Online" })).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Create site" }));
    await expect(await canvas.findByText(/Harbor Online Academy created \(online\)/)).toBeVisible();
  },
};

export const CreationFailure: Story = {
  render: () => <Example failure />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: /Site name/ }), "Harbor Learning Center");
    await userEvent.type(canvas.getByRole("textbox", { name: /Organization name/ }), "Harbor Community Church");
    await userEvent.click(canvas.getByRole("button", { name: "Create site" }));
    await expect(await canvas.findByText("Your site was not created. Try again.")).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: /Site name/ })).toHaveValue("Harbor Learning Center");
    await expect(canvas.getByRole("link", { name: "Back to organizations" })).toHaveAttribute("href", "#organizations");
  },
};
