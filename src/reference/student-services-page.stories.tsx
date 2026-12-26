import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { StudentServicesPage, type PageCommandState } from "../index";

const meta = {
  title: "07 Product pages/Administration/Student services",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return (
    <StudentServicesPage
      learner="Alex Morgan"
      status={flag ? "reviewed" : "requested"}
      onReview={() => setFlag(true)}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };

function RestrictedRecordsExample() {
  const [draft, setDraft] = useState({ personId: "" });
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const [pickupCommand, setPickupCommand] = useState<PageCommandState>({ kind: "idle" });
  const [pickup, setPickup] = useState({ presenceId: "", collectorId: "" });
  return (
    <StudentServicesPage
      access="operational"
      safeguardingHref="#student-services/safeguarding"
      renderStudentPicker={({ id, value, onChange, disabled, required }) => (
        <select
          id={id}
          value={value}
          disabled={disabled}
          required={required}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">Choose a student</option>
          <option value="alex">Alex Morgan</option>
        </select>
      )}
      commands={{
        recordLookup: {
          draft,
          onDraftChange: (next) => {
            setDraft(next);
            setCommand({ kind: "idle" });
          },
          errors: draft.personId ? {} : { personId: "Choose a student." },
          command,
          onSubmit: () => setCommand({ kind: "accepted", detail: "Read complete." }),
          result:
            command.kind === "accepted"
              ? {
                  subjectLabel: "Alex Morgan",
                  records: [
                    {
                      id: "case-1",
                      typeLabel: "safeguarding_case",
                      stateLabel: "triaged",
                      caseHref: "#student-services/safeguarding/case-1/alex",
                      details: [{ label: "category", value: "welfare" }],
                    },
                  ],
                }
              : undefined,
        },
        pickupDecision: {
          draft: pickup,
          onDraftChange: setPickup,
          errors: {
            ...(pickup.presenceId ? {} : { presenceId: "Choose a child." }),
            ...(pickup.collectorId ? {} : { collectorId: "Choose the adult who is here." }),
          },
          command: pickupCommand,
          onSubmit: () => setPickupCommand({ kind: "accepted", detail: "Pickup recorded." }),
          choices: {
            presenceId: [
              { value: "presence-jordan", label: "Jordan Lee", description: "Signed in 8:10 AM" },
              { value: "presence-sam", label: "Sam Rivera", description: "Signed in 8:25 AM" },
            ],
            collectorId:
              pickup.presenceId === "presence-jordan"
                ? [
                    { value: "adult-dana", label: "Dana Lee", description: "Parent" },
                    { value: "adult-chris", label: "Chris Lee", description: "Grandparent" },
                  ]
                : [],
          },
        },
      }}
    />
  );
}

/** Restricted record reads and commands for the selected operation, with a host person picker. */
export const RestrictedRecords: Story = {
  render: () => <RestrictedRecordsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Support and safety records", level: 1 })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Safeguarding intake queue" })).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: "Record custody hold" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Check pickup" })).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Student/ }), "alex");
    await userEvent.click(canvas.getByRole("button", { name: "Look up records" }));
    await expect(await canvas.findByText("Read complete.")).toBeVisible();
    await expect(canvas.getByText(/record for/)).toHaveTextContent("1 record for Alex Morgan.");
    await expect(canvas.getByRole("link", { name: /Open restricted case/ })).toHaveAttribute(
      "href",
      "#student-services/safeguarding/case-1/alex",
    );
  },
};

/** The approved adults appear once a child is chosen, and staff confirm before the pickup is recorded. */
export const ChildPickup: Story = {
  render: () => <RestrictedRecordsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("radio", { name: /Dana Lee/ })).toBeNull();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /^Child/ }), "presence-jordan");
    await userEvent.click(canvas.getByRole("radio", { name: /Dana Lee/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Check pickup" }));
    const dialog = within(canvasElement.ownerDocument.body).getByRole("dialog", { name: "Record this pickup?" });
    await expect(dialog).toHaveTextContent("Dana Lee");
    await expect(canvas.queryByText("Pickup recorded.")).toBeNull();
    await userEvent.click(within(dialog).getByRole("button", { name: "Record pickup" }));
    await expect(canvas.getByText("Pickup recorded.")).toBeVisible();
  },
};

export const WithoutAuthority: Story = {
  render: () => <StudentServicesPage access="unavailable" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Restricted student services", level: 1 })).toBeVisible();
    await expect(canvas.getByText("Choose a workspace where you work with student services.")).toBeVisible();
  },
};
