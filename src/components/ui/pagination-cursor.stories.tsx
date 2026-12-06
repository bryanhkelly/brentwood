import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Pagination, Stack, Button } from "../../index";
const meta = { title: "03 Components/Cursor pagination", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Example() {
  const [second, setSecond] = useState(false),
    [pending, setPending] = useState(false);
  return (
    <Stack>
      <Pagination
        mode="cursor"
        hasPrevious={second}
        hasNext={!second}
        onPrevious={() => setSecond(false)}
        onNext={() => setSecond(true)}
        windowLabel={second ? "Later records" : "First records"}
        disabled={pending}
      />
      <Button onClick={() => setPending(true)}>Begin refresh</Button>
    </Stack>
  );
}
export const CursorWindows: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Previous" })).toBeDisabled();
    await userEvent.click(c.getByRole("button", { name: "Next" }));
    await expect(c.getByText("Later records")).toBeVisible();
    await expect(c.getByRole("button", { name: "Next" })).toBeDisabled();
    await userEvent.click(c.getByRole("button", { name: "Previous" }));
    await expect(c.getByText("First records")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Begin refresh" }));
    await expect(c.getByRole("button", { name: "Next" })).toBeDisabled();
  },
};
