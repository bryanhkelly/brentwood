import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  AccountSettingsPage,
  Button,
  MyPurchaseReceiptPage,
  MyPurchasesContent,
  MyPurchasesPage,
  ProductIcon,
  type MyPurchaseAccess,
  type MyPurchaseInvoice,
  type PurchaseReceiptDetails,
} from "../index";

const meta = {
  title: "07 Product pages/Commerce/My purchases",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const access: MyPurchaseAccess[] = [
  { id: "en-1", title: "Introduction to Watercolor", state: "active", active: true, validUntil: "Jun 30, 2027" },
  { id: "en-2", title: "Chess Club, fall term", state: "expired", active: false, validUntil: "Dec 1, 2026" },
];

const pages: MyPurchaseInvoice[][] = [
  [
    { id: "inv-1", href: "#purchases/inv-1", total: "$85.00", issuedAt: "Dec 3, 2026" },
    { id: "inv-2", href: "#purchases/inv-2", total: "$120.00", due: "$60.00", issuedAt: "Nov 12, 2026" },
  ],
  [{ id: "inv-3", href: "#purchases/inv-3", total: "$0.00" }],
];

function Example() {
  const [page, setPage] = useState(0);
  return (
    <MyPurchasesPage
      access={{ kind: "ready" }}
      accessItems={access}
      receipts={{ kind: "ready" }}
      receiptItems={pages[page] ?? []}
      canGoToFirstPage={page > 0}
      canGoToNextPage={page < pages.length - 1}
      onFirstPage={() => setPage(0)}
      onNextPage={() => setPage(page + 1)}
    />
  );
}

export const Purchases: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Due $60.00")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(canvas.getByText("Not issued")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Next page" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "First page" }));
    await expect(canvas.getByText("Due $60.00")).toBeVisible();
  },
};

export const NothingYet: Story = {
  render: () => (
    <MyPurchasesPage
      access={{ kind: "ready" }}
      accessItems={[]}
      receipts={{ kind: "ready" }}
      receiptItems={[]}
      canGoToFirstPage={false}
      canGoToNextPage={false}
      onFirstPage={() => {}}
      onNextPage={() => {}}
    />
  ),
};

export const Loading: Story = {
  render: () => (
    <MyPurchasesPage
      access={{ kind: "loading", message: "Loading your access." }}
      accessItems={[]}
      receipts={{ kind: "error", message: "Your purchases could not be loaded." }}
      receiptItems={[]}
      onRetryReceipts={() => {}}
      canGoToFirstPage={false}
      canGoToNextPage={false}
      onFirstPage={() => {}}
      onNextPage={() => {}}
    />
  ),
};

/** The same panels hosted in the Billing & payments section of account settings. */
export const InAccountSettings: Story = {
  render: () => (
    <AccountSettingsPage
      title="Billing & payments"
      subtitle="Review your purchases, receipts and access."
      currentId="billing"
      overviewHref="#settings"
      workspaceHref="#"
      query=""
      onQueryChange={() => {}}
      groups={[
        {
          title: "Billing",
          description: "Your payments and purchases",
          items: [
            {
              id: "billing",
              label: "Billing & payments",
              description: "Review your purchases, receipts and access.",
              href: "#settings/billing",
              icon: <ProductIcon name="billing" />,
            },
          ],
        },
      ]}
    >
      <MyPurchasesContent
        access={{ kind: "ready" }}
        accessItems={access}
        receipts={{ kind: "ready" }}
        receiptItems={pages[0] ?? []}
        canGoToFirstPage={false}
        canGoToNextPage={false}
        onFirstPage={() => {}}
        onNextPage={() => {}}
      />
    </AccountSettingsPage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Billing & payments" })).toBeVisible();
    await expect(canvas.getByText("Due $60.00")).toBeVisible();
  },
};

const receipt: PurchaseReceiptDetails = {
  status: "awaiting",
  issuedAt: "Nov 12, 2026",
  total: "$120.00",
  paid: "$60.00",
  balanceDue: "$60.00",
  seller: "Riverside Arts Collective",
  invoiceState: "issued",
  reference: "inv-2",
  lines: [
    { id: "ln-1", description: "Ceramics studio, winter session", amount: "$120.00" },
    { id: "ln-2", description: "", amount: null },
  ],
};

export const Receipt: Story = {
  render: () => (
    <MyPurchaseReceiptPage
      purchasesHref="#purchases"
      receipt={{ kind: "ready" }}
      details={receipt}
      actions={<Button>Message the seller</Button>}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Message the seller" })).toBeVisible();
    await expect(canvas.getByText("Payment not yet received")).toBeVisible();
    await expect(canvas.getByText("Amount not disclosed")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "My purchases" })).toHaveAttribute("href", "#purchases");
  },
};

export const ReceiptLoading: Story = {
  render: () => (
    <MyPurchaseReceiptPage
      purchasesHref="#purchases"
      receipt={{ kind: "loading", message: "Loading the receipt." }}
      actions={<Button>Message the seller</Button>}
    />
  ),
  play: async ({ canvasElement }) => {
    // Nothing can be done with a receipt that has not loaded.
    await expect(within(canvasElement).queryByRole("button", { name: "Message the seller" })).toBeNull();
  },
};
