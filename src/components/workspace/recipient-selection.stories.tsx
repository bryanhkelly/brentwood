import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  GroupRecipientPicker,
  RecipientAddressField,
  Stack,
  Button,
  type RecipientSelection,
  type RecipientAddressValidation,
} from "../../index";
const meta = { title: "03 Components/Recipient selection", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Groups() {
  const [value, setValue] = useState<RecipientSelection>({ groupIds: [], personIds: [] }),
    [gq, setGq] = useState(""),
    [pq, setPq] = useState(""),
    [unavailable, setUnavailable] = useState(false);
  const count = new Set([...value.personIds, ...(value.groupIds.includes("g") ? ["a", "b"] : [])]).size;
  return (
    <Stack>
      <GroupRecipientPicker
        value={value}
        onChange={setValue}
        groups={{ query: gq, onQueryChange: setGq, options: [{ id: "g", label: "Example group" }] }}
        people={{
          query: pq,
          onQueryChange: setPq,
          options: [
            { id: "a", label: "Jordan Lee" },
            { id: "b", label: "Alex Morgan" },
          ],
        }}
        resolvedCount={unavailable ? undefined : count}
      />
      <Button onClick={() => setUnavailable(true)}>Lose count observation</Button>
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Groups /> };
export const DeduplicatedRecipients: Story = {
  render: () => <Groups />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("checkbox", { name: "Example group" }));
    await expect(c.getByText("2 unique recipients")).toBeVisible();
    await userEvent.click(c.getByRole("checkbox", { name: "Jordan Lee" }));
    await expect(c.getByText("2 unique recipients")).toBeVisible();
    await userEvent.click(c.getByRole("checkbox", { name: "Example group" }));
    await expect(c.getByText("1 unique recipients")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Lose count observation" }));
    await expect(c.getByText("Unique recipient count unavailable.")).toBeVisible();
  },
};
function Addresses() {
  const [value, setValue] = useState(""),
    [validation, setValidation] = useState<RecipientAddressValidation>();
  return (
    <Stack>
      <RecipientAddressField
        value={value}
        onChange={(v) => {
          setValue(v);
          setValidation(undefined);
        }}
        validation={validation}
      />
      <Button
        onClick={() =>
          setValidation({ uniqueCount: 1, duplicateCount: 1, invalidCount: 1, detail: "Review the rejected address." })
        }
      >
        Observe validation
      </Button>
    </Stack>
  );
}
export const AddressValidation: Story = {
  render: () => <Addresses />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(
      c.getByRole("textbox", { name: "Recipient addresses" }),
      "a@example.org, a@example.org, invalid",
    );
    await userEvent.click(c.getByRole("button", { name: "Observe validation" }));
    await expect(c.getByText("1 unique addresses, 1 duplicates, 1 invalid.")).toBeVisible();
    await userEvent.clear(c.getByRole("textbox", { name: "Recipient addresses" }));
    await expect(c.getByText("Address validation unavailable.")).toBeVisible();
  },
};
