import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, OrganizationBillingPage, OrganizationInvoicePage, type OrganizationBillingInvoice } from "../index";
import { Billing } from "./fixtures/billing-example";

const meta = {
  title: "07 Product pages/Commerce/Billing and invoices",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = { render: () => <Billing /> };

const navigation = [
  { href: "#organization", label: "Organization overview" },
  { href: "#online-sales", label: "Online sales" },
  { href: "#purchasing", label: "Purchasing and licensing" },
];

const pages: OrganizationBillingInvoice[][] = [
  [
    {
      id: "inv-1042",
      href: "#billing/inv-1042",
      state: "issued",
      issuer: { label: "Community Learning Network", href: "#organizations/community" },
      payer: { label: "Eastside Library", href: "#organizations/eastside" },
      total: "USD 120.00",
      outstanding: "USD 60.00",
      issued: "Dec 1, 2026",
    },
  ],
  [
    {
      id: "inv-1043",
      href: "#billing/inv-1043",
      state: "draft",
      issuer: { label: "Community Learning Network", href: "#organizations/community" },
      payer: { label: "Not disclosed" },
      total: "USD 45.00",
      outstanding: "USD 45.00",
      issued: "Not issued",
    },
  ],
];

function BillingList() {
  const [page, setPage] = useState(0);
  return (
    <OrganizationBillingPage
      navigation={navigation}
      invoices={{ kind: "ready" }}
      items={pages[page]!}
      canGoToFirstPage={page > 0}
      canGoToNextPage={page < pages.length - 1}
      onFirstPage={() => setPage(0)}
      onNextPage={() => setPage(page + 1)}
    />
  );
}

/** An organization's invoices a page at a time; each opens its invoice. */
export const Invoices: Story = {
  render: () => <BillingList />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Billing", level: 1 })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Issued" })).toHaveAttribute("href", "#billing/inv-1042");
    await expect(canvas.getByText("Total: USD 120.00 · Outstanding: USD 60.00")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "First page" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(canvas.getByRole("link", { name: "Draft" })).toBeVisible();
    await expect(canvas.getByText("Not issued")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Next page" })).toBeDisabled();
  },
};

export const NoInvoices: Story = {
  render: () => (
    <OrganizationBillingPage
      navigation={navigation}
      invoices={{ kind: "ready" }}
      items={[]}
      canGoToFirstPage={false}
      canGoToNextPage={false}
      onFirstPage={() => {}}
      onNextPage={() => {}}
    />
  ),
};

export const InvoicesFailed: Story = {
  render: () => (
    <OrganizationBillingPage
      navigation={navigation}
      invoices={{ kind: "error", message: "Invoices could not be loaded." }}
      items={[]}
      onRetry={() => {}}
      canGoToFirstPage={false}
      canGoToNextPage={false}
      onFirstPage={() => {}}
      onNextPage={() => {}}
    />
  ),
};

export const FinanceUnavailable: Story = { render: () => <OrganizationBillingPage unavailable /> };

/** One invoice record as the ledger reports it, read only. */
export const InvoiceRecord: Story = {
  render: () => (
    <OrganizationInvoicePage
      presentation="record"
      invoicesHref="#billing"
      invoice={{ kind: "ready" }}
      actions={<Button variant="secondary">Message the payer</Button>}
      record={{
        issuer: { label: "Community Learning Network", href: "#organizations/community" },
        payer: { label: "Organization", href: "#organizations/eastside" },
        state: "issued",
        reference: "inv-1042",
        total: "USD 120.00",
        allocated: "USD 60.00",
        outstanding: "USD 60.00",
        lines: [
          {
            id: "line-1",
            description: "Digital skills workshop seats",
            amount: "USD 120.00",
            allocated: "USD 60.00",
            outstanding: "USD 60.00",
          },
          {
            id: "line-2",
            description: "Invoice line",
            amount: "Unavailable",
            allocated: "Unavailable",
            outstanding: "Unavailable",
          },
        ],
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Invoice details", level: 1 })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Back to invoices" })).toHaveAttribute("href", "#billing");
    await expect(canvas.getByRole("button", { name: "Message the payer" })).toBeVisible();
    await expect(canvas.getByText("Invoice reference: inv-1042")).toBeVisible();
    await expect(canvas.getByRole("list", { name: "Invoice lines" })).toBeVisible();
  },
};

export const InvoiceLoading: Story = {
  render: () => (
    <OrganizationInvoicePage
      presentation="record"
      invoicesHref="#billing"
      invoice={{ kind: "loading", message: "Loading invoice." }}
    />
  ),
};
