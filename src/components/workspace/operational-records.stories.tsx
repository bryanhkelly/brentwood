import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  StructuralTemplatePicker,
  ReadinessRequirements,
  RecipientConsentCollection,
  OperationalFactSummary,
  ActionDialog,
  Stack,
  Button,
  type TemplatePreviewMode,
} from "../../index";
import { deferredContentLoaded } from "../../testing/deferred-content";
const meta = { title: "03 Components/Operational records", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Layout() {
  const [value, setValue] = useState("a"),
    [page, setPage] = useState("home"),
    [mode, setMode] = useState<TemplatePreviewMode>("desktop");
  return (
    <StructuralTemplatePicker
      options={[
        { id: "a", label: "Editorial layout" },
        { id: "b", label: "Community layout" },
        { id: "c", label: "Unavailable layout", disabled: true },
      ]}
      value={value}
      onChange={setValue}
      pages={[
        { id: "home", label: "Home" },
        { id: "about", label: "About" },
      ]}
      page={page}
      onPageChange={setPage}
      mode={mode}
      onModeChange={setMode}
      preview={
        <div className="min-w-0 border border-border bg-muted p-4">
          <p>
            Illustrative structure: {value} / {page} / {mode}
          </p>
          <div className="mt-3 h-12 border border-border bg-card" />
          <div className="mt-3 h-24 border border-border bg-card" />
        </div>
      }
    />
  );
}
export const TemplateSelection: Story = {
  render: () => <Layout />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("radio", { name: "Community layout" }));
    await userEvent.selectOptions(c.getByLabelText("Preview page"), "about");
    const mobile = c.getByRole("radio", { name: "Mobile" });
    await userEvent.click(mobile);
    await expect(mobile).toBeChecked();
    await expect(c.getByText("Illustrative structure: b / about / mobile")).toBeVisible();
    await userEvent.keyboard("{ArrowUp}");
    await expect(c.getByRole("radio", { name: "Desktop" })).toBeChecked();
    await expect(c.getByText("Illustrative structure: b / about / desktop")).toBeVisible();
    await expect(c.getByRole("radio", { name: "Unavailable layout" })).toBeDisabled();
  },
};
function Readiness() {
  const [review, setReview] = useState("");
  return (
    <Stack>
      <ReadinessRequirements
        items={[
          { id: "profile", label: "Site identity", state: "ready" },
          { id: "publication", label: "Website publication", state: "pending", reviewAllowed: true },
          {
            id: "enrollment",
            label: "Enrollment activation",
            state: "unavailable",
            detail: "Independent result not available.",
          },
        ]}
        onReview={setReview}
      />
      {review && <p>Requested: {review}</p>}
    </Stack>
  );
}
export const IndependentReadiness: Story = {
  render: () => <Readiness />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await expect(c.getByText("Independent result not available.")).toBeVisible();
    await expect(c.queryByRole("button", { name: "Review Enrollment activation" })).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Review Website publication" }));
    await expect(c.getByText("Requested: publication")).toBeVisible();
  },
};
function Consent() {
  const [intent, setIntent] = useState<"remove" | "withdraw" | null>(null),
    [outcome, setOutcome] = useState("");
  return (
    <Stack>
      <RecipientConsentCollection
        items={[
          {
            id: "1",
            label: "Jordan Lee",
            state: "recorded",
            sourceLabel: "Registration form",
            removeAllowed: true,
            withdrawAllowed: true,
          },
          { id: "2", label: "Alex Morgan", state: "suppressed", removeAllowed: true },
        ]}
        onReviewRemoval={() => setIntent("remove")}
        onReviewWithdrawal={() => setIntent("withdraw")}
      />
      <ActionDialog
        open={intent !== null}
        title={intent === "withdraw" ? "Confirm consent withdrawal" : "Confirm list removal"}
        description={
          intent === "withdraw"
            ? "Review organization-wide consent withdrawal."
            : "Review removal from the current list."
        }
        confirmLabel="Confirm change"
        onClose={() => setIntent(null)}
        onConfirm={() => {
          setOutcome(intent ?? "");
          setIntent(null);
        }}
      />
      {outcome && <p>Example outcome: {outcome}</p>}
    </Stack>
  );
}
export const ConsentReview: Story = {
  render: () => <Consent />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await expect(
      c.queryByRole("button", { name: "Review consent withdrawal for Alex Morgan" }),
    ).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Review removal of Jordan Lee" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm list removal" })).getByRole("button", { name: "Cancel" }),
    );
    await userEvent.click(c.getByRole("button", { name: "Review consent withdrawal for Jordan Lee" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm consent withdrawal" })).getByRole("button", {
        name: "Confirm change",
      }),
    );
    await expect(c.getByText("Example outcome: withdraw")).toBeVisible();
  },
};
function Commerce() {
  const [settled, setSettled] = useState(false);
  return (
    <Stack>
      <OperationalFactSummary
        title="Commercial record"
        facts={[
          { id: "invoice", label: "Invoice total", value: "USD 120.00", stateLabel: "Issued" },
          {
            id: "settlement",
            label: "Net settled",
            value: settled ? "USD 120.00" : "USD 0.00",
            stateLabel: settled ? "Settled" : "Payment pending",
          },
          { id: "license", label: "License", value: "Not confirmed" },
          { id: "enrollment", label: "Enrollment", value: "Not confirmed" },
        ]}
        notice="Payment, access and enrollment are independent."
        actions={<Button onClick={() => setSettled(true)}>Observe settlement</Button>}
      />
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Commerce /> };
export const SettlementIndependence: Story = {
  render: () => <Commerce />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const c = within(canvasElement);
    await expect(c.getByText("USD 0.00")).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Observe settlement" }));
    await expect(c.getByText("Settled", { exact: true })).toBeVisible();
    await expect(c.getAllByText("Not confirmed")).toHaveLength(2);
  },
};
