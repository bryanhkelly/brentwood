import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { SafeguardingWorkspacePage, type PageCommandState, type SafeguardingObservation } from "../index";

const meta = {
  title: "07 Product pages/Administration/Safeguarding",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example() {
  const [flag, setFlag] = useState(false);
  return (
    <SafeguardingWorkspacePage
      checklist="Practice safeguarding checklist"
      reviewed={flag}
      canReview
      onReview={() => setFlag(true)}
    />
  );
}

export const Reference: Story = { render: () => <Example /> };

const concern: SafeguardingObservation = {
  received: "Dec 18, 2026, 9:12 AM",
  category: "welfare",
  source: "observed",
  observedAt: "2026-12-18T08:50:00Z",
  observation: "Practice observation for the demonstration only.",
  actionTaken: "Stayed with the learner and informed the designated lead.",
};

function IntakeExample() {
  const [draft, setDraft] = useState({ reason: "" });
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  return (
    <SafeguardingWorkspacePage
      access="authorized"
      studentServicesHref="#student-services"
      intake={{
        state: { kind: "ready" },
        items: [
          {
            id: "report-1",
            observation: concern,
            triage: {
              draft,
              onDraftChange: setDraft,
              errors: draft.reason.trim() ? {} : { reason: "Document the triage rationale." },
              command,
              onSubmit: () => setCommand({ kind: "accepted", detail: "Case opened for review." }),
            },
          },
          { id: "report-2", observation: { ...concern, observation: "Not supplied" } },
        ],
        paging: { hasPrevious: false, hasNext: true, onPrevious: () => {}, onNext: () => {} },
      }}
    />
  );
}

/** Untriaged concerns for the operation; a case owner accepts one for review. */
export const IntakeQueue: Story = {
  render: () => <IntakeExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Student services" })).toBeVisible();
    await expect(canvas.queryByRole("link", { name: "Intake queue" })).not.toBeInTheDocument();
    await expect(canvas.getByText(/no verified subject reference/)).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: /Triage rationale/ }), "Welfare concern needs review.");
    await userEvent.click(canvas.getByRole("button", { name: "Accept case for review" }));
    await expect(await canvas.findByText("Case opened for review.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Previous" })).toBeDisabled();
  },
};

function CaseExample() {
  const [state, setState] = useState("triaged");
  const [draft, setDraft] = useState({ reason: "" });
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  return (
    <SafeguardingWorkspacePage
      access="authorized"
      studentServicesHref="#student-services"
      intakeHref="#student-services/safeguarding"
      caseRecord={{
        state: { kind: "ready" },
        stateLabel: state,
        transition:
          state === "triaged"
            ? {
                nextStateLabel: "investigating",
                form: {
                  draft,
                  onDraftChange: setDraft,
                  command,
                  onSubmit: () => {
                    setState("investigating");
                    setCommand({ kind: "accepted", detail: "Case state recorded." });
                  },
                },
              }
            : undefined,
        observations: { state: { kind: "ready" }, items: [{ id: "report-1", ...concern }], bounded: true },
      }}
    />
  );
}

/** One restricted case: its state, the owner's next decision and the linked original observations. */
export const CaseWorkspace: Story = {
  render: () => <CaseExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Intake queue" })).toBeVisible();
    await expect(canvas.getByText("More linked intake exists. This is a bounded view.")).toBeVisible();
    await userEvent.type(
      canvas.getByRole("textbox", { name: /Document the decision and follow-up/ }),
      "Interview scheduled.",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Advance to investigating" }));
    await expect(await canvas.findByText("investigating")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: /Advance to/ })).not.toBeInTheDocument();
  },
};

export const Restricted: Story = {
  render: () => <SafeguardingWorkspacePage access="restricted" studentServicesHref="#student-services" />,
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText(
        "An authorized operation-level safeguarding workspace in your own account context is required.",
      ),
    ).toBeVisible();
  },
};
