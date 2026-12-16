import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowRight } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "./button";
import { Typography } from "./typography";
import { tokenColor } from "../../testing/token-color";

const meta = {
  id: "foundations-button",
  title: "02 Primitives/Button",
  component: Button,
  args: { children: "Continue" },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-3 bg-background p-6">
      <Button {...args} />
      <Button {...args} variant="secondary" />
      <Button {...args} variant="outline" />
      <Button {...args} variant="ghost" />
      <Button size="sm">Compact command</Button>
      <Button {...args} variant="destructive">
        Delete draft
      </Button>
      <Button variant="ghost" size="icon" aria-label="Standard icon action">
        <ArrowRight aria-hidden="true" />
      </Button>
      <Button variant="ghost" size="icon-comfortable" aria-label="Comfortable icon action">
        <ArrowRight aria-hidden="true" />
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const standard = canvas.getByRole("button", { name: "Standard icon action" }).getBoundingClientRect();
    const comfortable = canvas.getByRole("button", { name: "Comfortable icon action" }).getBoundingClientRect();
    await expect(standard.width).toBe(standard.height);
    await expect(comfortable.width).toBe(comfortable.height);
    await expect(comfortable.width).toBeGreaterThan(standard.width);
    const commands = [
      [canvas.getAllByRole("button", { name: "Continue" })[0]!, "label"],
      [canvas.getByRole("button", { name: "Compact command" }), "caption"],
    ] as const;
    for (const [command, role] of commands) {
      await expect(command).toHaveAttribute("data-type", role);
      await expect(command).toHaveAttribute("data-weight", "strong");
      const probe = document.createElement("span");
      probe.className = "v7-type";
      probe.dataset.type = role;
      probe.dataset.weight = "strong";
      canvasElement.append(probe);
      try {
        await expect(getComputedStyle(command).fontSize).toBe(getComputedStyle(probe).fontSize);
        await expect(getComputedStyle(command).fontWeight).toBe(getComputedStyle(probe).fontWeight);
        await expect(getComputedStyle(command).lineHeight).toBe(getComputedStyle(probe).lineHeight);
      } finally {
        probe.remove();
      }
    }
  },
};

export const Loading: Story = {
  render: () => (
    <div className="bg-background p-6">
      <Button loading loadingLabel="Saving changes…">
        Save changes
      </Button>
      <Button asChild loading loadingLabel="Preparing preview…">
        <a href="#preview">Open preview</a>
      </Button>
      <Button asChild loading loadingLabel="Submitting form…">
        <button>Submit form</button>
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Saving changes…" });
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute("aria-busy", "true");
    const canvas = within(canvasElement);
    const preview = canvas.getByRole("link", { name: "Preparing preview…" });
    await expect(preview).toHaveAttribute("aria-busy", "true");
    await expect(preview).toHaveAttribute("aria-disabled", "true");
    await expect(preview).not.toHaveAttribute("href");
    await expect(preview.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    const submit = canvas.getByRole("button", { name: "Submitting form…" });
    await expect(submit).toBeDisabled();
    await expect(submit).toHaveAttribute("aria-busy", "true");
    await expect(submit.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  },
};

export const KeyboardFocus: Story = {
  render: () => (
    <div className="flex gap-3 bg-background p-6">
      <Button actionId="example.first">First action</Button>
      <Button variant="outline">
        Second action
        <ArrowRight aria-hidden="true" />
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "First action" })).toHaveAttribute(
      "data-activity-action",
      "example.first",
    );
    await expect(canvas.getByRole("button", { name: "Second action" })).not.toHaveAttribute("data-activity-action");
    await expect(canvas.getByRole("button", { name: "Second action" })).toHaveClass("border-action-outline");
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "First action" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Second action" })).toHaveFocus();
    const focused = canvas.getByRole("button", { name: "Second action" });
    const style = canvasElement.ownerDocument.defaultView!.getComputedStyle(focused);
    await expect(style.outlineStyle).toBe("solid");
    await expect(style.outlineWidth).toBe("2px");
    await expect(style.outlineOffset).toBe("-2px");
    await waitFor(() => expect(style.outlineColor).toBe(tokenColor(canvasElement, "--ring")));
    await expect(style.boxShadow).toBe("none");
  },
};

export const UnavailableSaveActions: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3 bg-background p-6">
      <Button>Save &amp; Finish</Button>
      <Button disabled>Save &amp; Continue</Button>
      <Button variant="ghost" disabled>
        Save &amp; Exit
      </Button>
      <Button asChild disabled>
        <a
          href="#unavailable"
          onClick={(event) => {
            event.currentTarget.dataset.activated = "yes";
          }}
        >
          Unavailable link
        </a>
      </Button>
      <Button
        aria-disabled="true"
        onClick={(event) => {
          event.currentTarget.dataset.activated = "yes";
        }}
      >
        Unavailable but discoverable
      </Button>
      <Button asChild>
        <a
          href="#blocked-child"
          aria-disabled="true"
          onClick={(event) => {
            event.currentTarget.dataset.activated = "yes";
          }}
        >
          Unavailable child link
        </a>
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Save & Finish" })).toBeEnabled();
    const disabled = canvas.getByRole("button", { name: "Save & Continue" });
    await expect(disabled).toBeDisabled();
    await expect(disabled).toHaveClass("bg-muted", "text-muted-foreground");
    await expect(disabled).not.toHaveClass("bg-primary");
    const exit = canvas.getByRole("button", { name: "Save & Exit" });
    await expect(exit).toBeDisabled();
    await expect(exit).toHaveStyle({ opacity: "1" });
    const link = canvas.getByRole("link", { name: "Unavailable link" });
    await expect(link).toHaveAttribute("aria-disabled", "true");
    await expect(link).toHaveAttribute("tabindex", "-1");
    await expect(link).toHaveClass("bg-muted");
    await expect(link).not.toHaveAttribute("href");
    const discoverable = canvas.getByRole("button", { name: "Unavailable but discoverable" });
    await expect(discoverable).toHaveAttribute("aria-disabled", "true");
    await expect(discoverable).not.toHaveAttribute("disabled");
    await expect(discoverable).toHaveClass("bg-muted");
    discoverable.focus();
    await expect(discoverable).toHaveFocus();
    await userEvent.keyboard("{Enter} ");
    await userEvent.click(discoverable);
    await expect(discoverable).not.toHaveAttribute("data-activated");
    const childLink = canvas.getByRole("link", { name: "Unavailable child link" });
    await expect(childLink).toHaveAttribute("aria-disabled", "true");
    await expect(childLink).not.toHaveAttribute("href");
    await expect(childLink).toHaveAttribute("tabindex", "0");
    await expect(childLink).toHaveClass("bg-muted");
    await userEvent.click(childLink);
    await expect(childLink).not.toHaveAttribute("data-activated");
    const parent = link.parentElement!;
    let bubbled = false;
    const observeClick = () => {
      bubbled = true;
    };
    parent.addEventListener("click", observeClick);
    try {
      await userEvent.click(link);
      await expect(link).not.toHaveAttribute("data-activated");
      await expect(bubbled).toBe(false);
    } finally {
      parent.removeEventListener("click", observeClick);
    }
  },
};

/** Filled button base and hover token contracts. */
export const FilledHoverContrast: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3 bg-background p-6">
      <Button>Continue</Button>
      <Button variant="destructive">Delete draft</Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of ["Continue", "Delete draft"]) {
      const button = canvas.getByRole("button", { name });
      await expect(button).toHaveClass(name === "Continue" ? "hover:bg-primary-hover" : "hover:bg-destructive-hover");
      const style = getComputedStyle(button);
      const scope = getComputedStyle(button.closest("[data-storybook-theme]") ?? button);
      const token = name === "Continue" ? "--primary" : "--destructive";
      // Compare normalized computed colors, not camelCase matcher declarations.
      const probe = document.createElement("span");
      probe.style.color = scope.getPropertyValue(token).trim();
      button.append(probe);
      try {
        await expect(style.backgroundColor).toBe(getComputedStyle(probe).color);
      } finally {
        probe.remove();
      }
    }
  },
};

export const SlottedNativeButton: Story = {
  render: () => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.currentTarget.dataset.submitted = "yes";
      }}
    >
      <Button asChild>
        <button>Open details</button>
      </Button>
      <Button asChild disabled>
        <button>Unavailable action</button>
      </Button>
      <Button asChild type="submit">
        <button>Submit form</button>
      </Button>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const action = canvas.getByRole("button", { name: "Open details" });
    await expect(action).toHaveAttribute("type", "button");
    await userEvent.click(action);
    await expect(action.closest("form")).not.toHaveAttribute("data-submitted");
    await expect(canvas.getByRole("button", { name: "Unavailable action" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Submit form" }));
    await expect(action.closest("form")).toHaveAttribute("data-submitted", "yes");
  },
};

/** Strong outlined alternative actions are distinct from subtle actions and field borders. */
const renderActionHierarchy = () => (
  <div className="min-w-0 space-y-5 bg-background p-4 sm:p-6">
    <Typography as="h1" variant="page">
      Button hierarchy
    </Typography>
    <div className="flex flex-wrap items-center gap-3">
      <Button>Share report</Button>
      <Button variant="outline">
        Export report
        <ArrowRight aria-hidden="true" />
      </Button>
      <Button variant="secondary">Download</Button>
      <Button variant="ghost">Cancel</Button>
    </div>
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="outline" disabled>
        Unavailable export
      </Button>
      <Button variant="outline" loading loadingLabel="Preparing report…">
        Prepare report
      </Button>
      <Button variant="outline" asChild disabled>
        <a href="#unavailable">Unavailable preview</a>
      </Button>
      <Button variant="destructive">Delete draft</Button>
    </div>
  </div>
);
export const ActionHierarchyVisualReview: Story = { render: renderActionHierarchy };
export const ActionHierarchy: Story = {
  render: renderActionHierarchy,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      view = canvasElement.ownerDocument.defaultView!;
    const outline = canvas.getByRole("button", { name: "Export report" });
    const style = view.getComputedStyle(outline);
    await expect(style.borderTopColor).toBe(tokenColor(canvasElement, "--action-outline"));
    await expect(style.backgroundColor).toBe(tokenColor(canvasElement, "--action-outline-surface"));
    await expect(style.color).toBe(tokenColor(canvasElement, "--action-outline"));
    await expect(style.borderTopWidth).toBe("1px");
    await expect(style.borderTopLeftRadius).toBe("0px");
    for (const disabled of [
      canvas.getByRole("button", { name: "Unavailable export" }),
      canvas.getByRole("button", { name: "Preparing report…" }),
      canvas.getByRole("link", { name: "Unavailable preview" }),
    ]) {
      const computed = view.getComputedStyle(disabled);
      await expect(computed.borderTopColor).toBe(tokenColor(canvasElement, "--action-outline-disabled-border"));
      await expect(computed.color).toBe(tokenColor(canvasElement, "--muted-foreground"));
    }
    await expect(canvas.getByRole("button", { name: "Unavailable export" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Preparing report…" })).toHaveAttribute("aria-busy", "true");
    await expect(canvas.getByRole("link", { name: "Unavailable preview" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Share report" })).toHaveFocus();
    await userEvent.tab();
    await expect(outline).toHaveFocus();
  },
};
