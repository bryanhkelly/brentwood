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
          command: { kind: "idle" },
          onSubmit: () => {},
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
    await expect(canvas.getByRole("button", { name: "Evaluate pickup" })).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Student/ }), "alex");
    await userEvent.click(canvas.getByRole("button", { name: "Read authorized records" }));
    await expect(await canvas.findByText("Read complete.")).toBeVisible();
    await expect(canvas.getByText(/authorized record for/)).toHaveTextContent("1 authorized record for Alex Morgan.");
    await expect(canvas.getByRole("link", { name: /Open restricted case/ })).toHaveAttribute(
      "href",
      "#student-services/safeguarding/case-1/alex",
    );
  },
};

export const WithoutAuthority: Story = {
  render: () => <StudentServicesPage access="unavailable" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Restricted student services", level: 1 })).toBeVisible();
    await expect(canvas.getByText("Select an operation with explicit student-service authority.")).toBeVisible();
  },
};
