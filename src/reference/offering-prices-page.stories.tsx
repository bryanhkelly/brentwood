import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { OfferingPricesPage, type OfferingPriceDraft, type OfferingPriceRow, type PageCommandState } from "../index";

const meta = {
  title: "07 Product pages/Commerce/Offering prices",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const currencies = ["USD", "CAD", "EUR", "GBP", "AUD"];

const initial: OfferingPriceRow[] = [
  { id: "pr-1", price: "$49.00", state: "current", validFrom: "Sep 1, 2026 · 12:00 AM" },
  {
    id: "pr-2",
    price: "$39.00",
    state: "retired",
    validFrom: "Jan 5, 2026 · 12:00 AM",
    validTo: "Aug 31, 2026 · 11:59 PM",
  },
];

function Example() {
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState<OfferingPriceDraft>({ amount: "", currency: "USD", validFrom: "" });
  const [publish, setPublish] = useState<PageCommandState>({ kind: "idle" });
  const [retirement, setRetirement] = useState<PageCommandState>({ kind: "idle" });
  return (
    <OfferingPricesPage
      offeringVersionId="ofv-earth-science-2026"
      catalogHref="#catalog"
      prices={{ kind: "ready" }}
      items={items}
      retirement={retirement}
      onRetire={(id) => {
        setItems(
          items.map((item) =>
            item.id === id ? { ...item, state: "retired", validTo: "Dec 18, 2026 · 9:00 AM" } : item,
          ),
        );
        setRetirement({ kind: "accepted", detail: "Price retired." });
      }}
      currencies={currencies}
      draft={draft}
      onDraftChange={(next) => {
        setDraft(next);
        setPublish({ kind: "idle" });
      }}
      dirty={publish.kind !== "accepted" && draft.amount !== ""}
      publish={publish}
      onPublish={() => {
        setItems([
          {
            id: "pr-" + (items.length + 1),
            price: `$${draft.amount}`,
            state: "current",
            validFrom: "Dec 18, 2026 · 9:00 AM",
          },
          ...items,
        ]);
        setPublish({
          kind: "accepted",
          detail: `Price published. Published $${draft.amount} from Dec 18, 2026 · 9:00 AM.`,
        });
      }}
    />
  );
}

export const Publisher: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: /Amount/ }), "59");
    await userEvent.click(canvas.getByRole("button", { name: "Publish price" }));
    await expect(canvas.getByText(/Price published\./)).toBeVisible();
    const retire = canvas.getAllByRole("button", { name: "Retire" }).find((button) => !button.hasAttribute("disabled"));
    if (!retire) throw new Error("No price can be retired.");
    await userEvent.click(retire);
    const dialog = within(canvas.getByRole("dialog", { name: "Confirm action" }));
    await userEvent.click(dialog.getByRole("button", { name: "Confirm" }));
    await expect(canvas.getByText("Price retired.")).toBeVisible();
  },
};

export const NoPrices: Story = {
  render: () => (
    <OfferingPricesPage
      offeringVersionId="ofv-earth-science-2026"
      catalogHref="#catalog"
      prices={{ kind: "ready" }}
      items={[]}
      retirement={{ kind: "idle" }}
      onRetire={() => {}}
      currencies={currencies}
      draft={{ amount: "", currency: "USD", validFrom: "" }}
      onDraftChange={() => {}}
      publish={{ kind: "failed", detail: "Changes were not saved. Enter an amount such as 49 or 49.99." }}
      onPublish={() => {}}
    />
  ),
};

export const Loading: Story = {
  render: () => (
    <OfferingPricesPage
      offeringVersionId="ofv-earth-science-2026"
      catalogHref="#catalog"
      prices={{ kind: "loading", message: "Loading prices." }}
      items={[]}
      retirement={{ kind: "idle" }}
      onRetire={() => {}}
      currencies={currencies}
      draft={{ amount: "", currency: "USD", validFrom: "" }}
      onDraftChange={() => {}}
      publish={{ kind: "idle" }}
      onPublish={() => {}}
    />
  ),
};
