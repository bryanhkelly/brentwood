import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button } from "../ui/button";
import { ActionFooter } from "./action-footer";

const meta = { title: "03 Components/Action footer", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** A pinned bar covers content, so a two-command form keeps one row at the 320px page width. */
export const PinnedInNarrowForm: Story = {
  render: () => (
    <div style={{ width: "16rem" }}>
      <ActionFooter layout="inline" sticky>
        <Button variant="outline">Discard changes</Button>
        <Button>Save draft</Button>
      </ActionFooter>
    </div>
  ),
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const discard = canvas.getByRole("button", { name: "Discard changes" }).getBoundingClientRect();
    const save = canvas.getByRole("button", { name: "Save draft" }).getBoundingClientRect();
    // Centered on one row; heights may differ by a border.
    await expect(save.top).toBeLessThan(discard.bottom);
  },
};
