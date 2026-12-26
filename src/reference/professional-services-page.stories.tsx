import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ProfessionalServicesPage, type ProfessionalServiceRequestDraft } from "../index";
import { useExampleCommand } from "./fixtures/command-form-example";
import { ProfessionalServices } from "./fixtures/operational-examples";
import { recordChoices } from "./fixtures/record-choices";

const meta = {
  title: "07 Product pages/Commerce/Professional services",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = { render: () => <ProfessionalServices /> };

function Request() {
  const request = useExampleCommand<ProfessionalServiceRequestDraft>({
    initial: { deploymentId: "", learnerId: "", summary: "", confirmed: false },
    required: ["deploymentId", "learnerId", "summary"],
    confirm: { key: "confirmed", message: "Confirm your authority first." },
    accept: () => ({ detail: "Changes saved.", receipt: [{ label: "Request reference", value: "psr-31" }] }),
  });
  return (
    <ProfessionalServicesPage
      presentation="request"
      overviewHref="#organization"
      operationSelected
      deployments={{ kind: "ready" }}
      canGoToFirstPage={false}
      canGoToNextPage={false}
      onFirstPage={() => {}}
      onNextPage={() => {}}
      request={{
        ...request,
        deploymentOptions: [{ value: "dep-1", label: "Digital skills pilot" }],
        choices: { learnerId: recordChoices.learners },
      }}
    />
  );
}

/** Request a service for an authorized deployment; the request establishes no engagement. */
export const ServiceRequest: Story = {
  render: () => <Request />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = within(canvas.getByRole("form", { name: "Request professional service" }));
    await userEvent.selectOptions(form.getByRole("combobox", { name: /Site program/ }), "dep-1");
    await userEvent.selectOptions(form.getByRole("combobox", { name: /Learner/ }), "alex");
    await userEvent.type(form.getByRole("textbox", { name: /Service requested/ }), "Reading support consultation");
    await userEvent.click(form.getByRole("button", { name: "Submit service request" }));
    await expect(form.getByText(/Confirm your authority first\./)).toBeVisible();
    await userEvent.click(form.getByRole("checkbox", { name: "I can request this service" }));
    await userEvent.click(form.getByRole("button", { name: "Submit service request" }));
    await expect(form.getByText("psr-31")).toBeVisible();
  },
};

const idle = {
  draft: { deploymentId: "", learnerId: "", summary: "", confirmed: false },
  onDraftChange: () => {},
  command: { kind: "idle" } as const,
  onSubmit: () => {},
  choices: { learnerId: recordChoices.learners },
};

export const NoOperation: Story = {
  render: () => (
    <ProfessionalServicesPage
      presentation="request"
      overviewHref="#organization"
      operationSelected={false}
      deployments={{ kind: "ready" }}
      canGoToFirstPage={false}
      canGoToNextPage={false}
      onFirstPage={() => {}}
      onNextPage={() => {}}
      request={{ ...idle, deploymentOptions: [] }}
    />
  ),
};

export const NoDeploymentsOnPage: Story = {
  render: () => (
    <ProfessionalServicesPage
      presentation="request"
      overviewHref="#organization"
      operationSelected
      deployments={{ kind: "ready" }}
      canGoToFirstPage={false}
      canGoToNextPage
      onFirstPage={() => {}}
      onNextPage={() => {}}
      request={{ ...idle, deploymentOptions: [] }}
    />
  ),
};

export const Unavailable: Story = { render: () => <ProfessionalServicesPage presentation="request" unavailable /> };
