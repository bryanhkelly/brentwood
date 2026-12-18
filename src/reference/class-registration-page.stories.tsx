import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  Button,
  Checkbox,
  ClassRegistrationPage,
  Field,
  Notice,
  Panel,
  Select,
  Stack,
  type PageCommandState,
} from "../index";
import { exampleClassArtwork } from "./fixtures/example-record-images";
const meta = { title: "07 Product pages/Shared/Registration", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Registration({ variant = "adult" }: { variant?: "adult" | "guardian" | "waitlist" | "held" | "confirmed" }) {
  const family = variant === "guardian";
  const [person, setPerson] = useState(family ? "maya" : "self");
  const [accepted, setAccepted] = useState(variant === "held" || variant === "confirmed");
  const [checked, setChecked] = useState(false);
  const [participation, setParticipation] = useState(family ? "credit" : "noncredit");
  const [outcome, setOutcome] = useState(variant === "confirmed" ? "active" : variant === "held" ? "held" : "none");
  const [confirm, setConfirm] = useState(false);
  const full = variant === "waitlist" || variant === "held";
  const className = family ? "Algebra I" : "AI & Digital Skills";
  return (
    <>
      <ClassRegistrationPage
        state={{
          kind: "ready",
          data: {
            title: className,
            imageSrc: exampleClassArtwork,
            subtitle: family
              ? "Valor Academy · Grade 10 · Credit program"
              : "Central Community Learning · Adult education · Four-session workshop",
            metadata: [
              { label: "Schedule", value: family ? "Mon / Wed · 9:00 AM" : "Tuesdays · 6:00 PM" },
              { label: "Location", value: family ? "Room A" : "North Learning Center" },
            ],
            status: { label: full ? "At capacity" : "Registration open", tone: full ? "attention" : "success" },
            availability: [
              { label: "Remaining", value: full ? "0" : "7" },
              { label: "Occupied", value: full ? "24" : "16" },
              { label: "Held", value: variant === "held" ? "1" : "2" },
              { label: "Participation", value: family ? "Credit eligible" : "Noncredit / audit" },
              { label: "Entitlement", value: "Not required" },
            ],
            participant: family ? (
              <Field label="Learner">
                <Select
                  value={person}
                  onChange={(event) => {
                    setPerson(event.target.value);
                    setAccepted(false);
                    setChecked(false);
                    setOutcome("none");
                  }}
                >
                  <option value="maya">Maya Bennett</option>
                  <option value="alex">Alex Bennett</option>
                </Select>
              </Field>
            ) : (
              <p>Alex Morgan · Myself</p>
            ),
            consent: (
              <Stack>
                <p>Policy version 2. Review the attendance, conduct and learning participation requirements.</p>
                {accepted ? (
                  <Notice tone="success">Current consent recorded for the selected learner.</Notice>
                ) : (
                  <>
                    <label className="flex items-start gap-2">
                      <Checkbox checked={checked} onChange={(event) => setChecked(event.target.checked)} />I accept the
                      registration policy for the selected learner.
                    </label>
                    <Button className="self-start" disabled={!checked} onClick={() => setAccepted(true)}>
                      Record consent
                    </Button>
                  </>
                )}
              </Stack>
            ),
            registrationStatus:
              outcome === "active" ? (
                <Notice tone="success">Active enrollment confirmed in the example readback.</Notice>
              ) : outcome === "held" ? (
                <Stack>
                  <Notice tone="info">A seat is held until Dec 7 · 5:00 PM. A hold is not an active enrollment.</Notice>
                  <Button disabled={!accepted} onClick={() => setConfirm(true)}>
                    Claim held seat
                  </Button>
                </Stack>
              ) : outcome === "queued" ? (
                <Notice tone="info">Waitlist entry recorded. No enrollment or seat hold is confirmed.</Notice>
              ) : (
                <p>No active enrollment is recorded for this learner.</p>
              ),
            participation:
              outcome === "none" ? (
                <Field label="Participation mode">
                  <Select value={participation} onChange={(event) => setParticipation(event.target.value)}>
                    {family && <option value="credit">Credit</option>}
                    <option value="noncredit">Noncredit</option>
                    <option value="audit">Audit</option>
                  </Select>
                </Field>
              ) : undefined,
            commands: outcome === "none" && (
              <Button disabled={!accepted} onClick={() => setConfirm(true)}>
                {full ? "Join waitlist" : "Review registration"}
              </Button>
            ),
            help: (
              <Panel title="Need assistance?">
                <p>Contact the registrar for questions about eligibility, sponsored access or placement changes.</p>
              </Panel>
            ),
          },
        }}
      />
      <ActionDialog
        open={confirm}
        title={outcome === "held" ? "Claim held seat" : full ? "Join waitlist" : "Confirm registration"}
        confirmLabel="Confirm"
        description="Example command and independent readback for the selected learner. No real record is changed."
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setOutcome(full && outcome !== "held" ? "queued" : "active");
          setConfirm(false);
        }}
      >
        <p>Example command and independent readback for the selected learner. No real record is changed.</p>
      </ActionDialog>
    </>
  );
}
export const AdultRegistration: Story = { render: () => <Registration /> };
export const FamilyRegistration: Story = { render: () => <Registration variant="guardian" /> };
export const WaitlistRegistration: Story = { render: () => <Registration variant="waitlist" /> };
export const HeldSeatRegistration: Story = { render: () => <Registration variant="held" /> };
export const ConfirmedRegistration: Story = { render: () => <Registration variant="confirmed" /> };
export const RegistrationConsent: Story = {
  render: () => <Registration />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("button", { name: "Review registration" })).toBeDisabled();
    await userEvent.click(c.getByRole("checkbox", { name: /I accept the registration policy/ }));
    await userEvent.click(c.getByRole("button", { name: "Record consent" }));
    await userEvent.click(c.getByRole("button", { name: "Review registration" }));
    await userEvent.click(
      within(c.getByRole("dialog", { name: "Confirm registration" })).getByRole("button", { name: "Confirm" }),
    );
    await expect(c.getByText("Active enrollment confirmed in the example readback.")).toBeVisible();
  },
};

function RevocableConsent() {
  const [consented, setConsented] = useState(true);
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  return (
    <ClassRegistrationPage
      state={{
        kind: "ready",
        data: {
          title: "AI & Digital Skills",
          subtitle: "Central Community Learning · Adult education · Four-session workshop",
          status: { label: "Registration open", tone: "success" },
          availability: [
            { label: "Remaining", value: "7" },
            { label: "Occupied", value: "16" },
          ],
          participant: <Notice tone="info">Registering yourself.</Notice>,
          consent: (
            <Stack>
              <p>Policy version: 3</p>
              {consented ? (
                <Notice tone="success">Current consent is recorded for this learner.</Notice>
              ) : (
                <Notice tone="info">Consent is required before registering.</Notice>
              )}
            </Stack>
          ),
          registrationStatus: <p>No active enrollment is recorded for this learner.</p>,
        },
      }}
      command={command}
      consentRevocation={
        consented
          ? {
              allowed: true,
              pending: command.kind === "pending",
              onRevoke: () => {
                setConsented(false);
                setCommand({ kind: "accepted", detail: "Consent decision: revoked." });
              },
            }
          : undefined
      }
    />
  );
}

export const RevokeConsent: Story = {
  render: () => <RevocableConsent />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Revoke consent" }));
    const dialog = within(c.getByRole("dialog", { name: "Revoke this enrollment consent?" }));
    await userEvent.click(dialog.getByRole("button", { name: "Revoke consent" }));
    await expect(c.getByText("Consent decision: revoked.")).toBeVisible();
    await expect(c.queryByRole("button", { name: "Revoke consent" })).not.toBeInTheDocument();
  },
};

function OwnContextRequired() {
  const [switching, setSwitching] = useState(false);
  return (
    <ClassRegistrationPage
      state={{ kind: "loading" }}
      contextRequired={{
        message:
          "Registration must be attributed to the signed-in person. Guardians can select an authorized dependent after switching to their own context.",
        switchAllowed: true,
        switching,
        onSwitch: () => setSwitching(true),
      }}
    />
  );
}

export const RegistrationNeedsOwnContext: Story = {
  render: () => <OwnContextRequired />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { name: "Choose your own context" })).toBeVisible();
    await userEvent.click(c.getByRole("button", { name: "Switch to my own context" }));
    await expect(c.getByRole("button", { name: /Switch to my own context/ })).toBeDisabled();
  },
};
