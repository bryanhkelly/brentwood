import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, WorkspaceSearchDialog, Stack } from "../../index";
const meta = { title: "03 Components/Workspace search", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Example({ initialOpen = false }: { initialOpen?: boolean }) {
  const [open, setOpen] = useState(initialOpen),
    [query, setQuery] = useState(""),
    [chosen, setChosen] = useState(""),
    [failed, setFailed] = useState(true);
  const pages = [
    { id: "classes", label: "Classes" },
    { id: "registrar", label: "Registrar", disabled: true },
    { id: "people", label: "People directory" },
  ];
  return (
    <Stack>
      <h2>Workspace search example</h2>
      <Button onClick={() => setOpen(true)}>Search workspace</Button>
      {chosen && <p>Selected: {chosen}</p>}
      <WorkspaceSearchDialog
        open={open}
        onClose={() => setOpen(false)}
        query={query}
        onQueryChange={setQuery}
        groups={[
          {
            id: "pages",
            label: "Pages",
            items: pages.filter((item) => item.label.toLowerCase().includes(query.toLowerCase())),
          },
          {
            id: "records",
            label: "Records",
            items: failed
              ? []
              : [
                  { id: "record", label: "Jordan Lee", identity: { kind: "user" as const, shape: "circle" as const } },
                ].filter((item) => item.label.toLowerCase().includes(query.toLowerCase())),
          },
        ]}
        error={failed ? "Record search unavailable; page navigation remains available." : undefined}
        onRetry={() => setFailed(false)}
        onChoose={(result) => {
          setChosen(result.label);
          setOpen(false);
        }}
      />
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Example initialOpen /> };
export const KeyboardAndRecovery: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement),
      trigger = c.getByRole("button", { name: "Search workspace" });
    await userEvent.click(trigger);
    const d = within(c.getByRole("dialog", { name: "Search workspace" })),
      search = d.getByRole("combobox", { name: "Search" });
    await expect(search).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(d.getByRole("option", { name: "People directory" })).toHaveAttribute("aria-selected", "true");
    await expect(d.getByRole("option", { name: "Registrar" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter}");
    await expect(c.getByText("Selected: People directory")).toBeVisible();
    await expect(trigger).toHaveFocus();
    await userEvent.click(trigger);
    await userEvent.click(d.getByRole("button", { name: "Retry search" }));
    await expect(d.getByRole("combobox", { name: "Search" })).toHaveFocus();
    await userEvent.keyboard("Jordan");
    await expect(d.getByRole("option", { name: "Jordan Lee" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveFocus();
  },
};
