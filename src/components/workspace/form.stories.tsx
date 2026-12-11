import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { FormSection } from "../ui/structured-fields";
import type { SaveState } from "./action-state";
import { Form, useFormValidation } from "./form";
import { CheckboxField } from "./checkbox-field";

const meta = { title: "03 Components/Form", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ContactForm({ onSave, width }: { onSave: () => void; width?: string }) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [zone, setZone] = useState("");
  const [state, setState] = useState<SaveState>();
  const [dirty, setDirty] = useState(false);
  const validation = useFormValidation([
    ...(name.trim()
      ? []
      : [{ id: "contact-name", label: "Organization name", message: "Enter the organization name." }]),
    ...(!address.trim()
      ? [{ id: "contact-email", label: "Contact email", message: "Enter a contact email address." }]
      : !email.test(address.trim())
        ? [{ id: "contact-email", label: "Contact email", message: "Enter an email address like name@example.org." }]
        : []),
    ...(zone ? [] : [{ id: "contact-zone", label: "Time zone", message: "Select a time zone." }]),
  ]);
  const edit = (set: (value: string) => void) => (value: string) => {
    set(value);
    setDirty(true);
    setState(undefined);
  };
  return (
    <div style={{ width }}>
      <Form
        label="Organization contact"
        validation={validation}
        dirty={dirty}
        saveState={state}
        onSubmit={() => {
          onSave();
          setDirty(false);
          setState({ kind: "saved" });
        }}
        actions={<Button type="submit">Save settings</Button>}
      >
        <FormSection title="Contact" description="People use these details to reach your organization.">
          <Field label="Organization name" required error={validation.error("contact-name")}>
            <Input
              id="contact-name"
              autoComplete="organization"
              value={name}
              onChange={(event) => edit(setName)(event.target.value)}
            />
          </Field>
          <Field
            label="Contact email"
            required
            description="Replies to announcements go here."
            error={validation.error("contact-email")}
          >
            <Input
              id="contact-email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              value={address}
              onChange={(event) => edit(setAddress)(event.target.value)}
            />
          </Field>
          <Field
            label="Time zone"
            required
            help={{
              title: "Time zone",
              content: "Class times, reminders and calendar files use this time zone unless a site sets its own.",
            }}
            error={validation.error("contact-zone")}
          >
            <Select id="contact-zone" value={zone} onChange={(event) => edit(setZone)(event.target.value)}>
              <option value="">Select a time zone</option>
              <option value="pacific">Pacific</option>
              <option value="eastern">Eastern</option>
            </Select>
          </Field>
          <Field label="Notes for staff" description="Optional. Up to 500 characters.">
            <Textarea id="contact-notes" maxLength={500} onChange={() => setDirty(true)} />
          </Field>
        </FormSection>
      </Form>
    </div>
  );
}

/** Submit stays available. A failed attempt shows each message on its field and focuses a linked summary. */
export const FailedSubmission: Story = {
  render: (_args, { parameters }) => <ContactForm onSave={parameters.onSave} />,
  parameters: { onSave: fn() },
  play: async ({ canvas, parameters }) => {
    const save = canvas.getByRole("button", { name: "Save settings" });
    await expect(save).toBeEnabled();
    await expect(canvas.queryByText("Enter the organization name.")).not.toBeInTheDocument();
    await userEvent.click(save);
    await expect(parameters.onSave).not.toHaveBeenCalled();
    const summary = canvas.getByText("Correct the following before continuing").parentElement!;
    await expect(summary).toHaveFocus();
    await expect(canvas.getByRole("textbox", { name: /Organization name/ })).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.getByRole("textbox", { name: /Contact email/ })).toHaveAccessibleDescription(
      /Replies to announcements go here\. Enter a contact email address\./,
    );
    await userEvent.click(canvas.getByRole("link", { name: /Contact email/ }));
    await expect(canvas.getByRole("textbox", { name: /Contact email/ })).toHaveFocus();
    await userEvent.type(canvas.getByRole("textbox", { name: /Contact email/ }), "office");
    await expect(canvas.getAllByText("Enter an email address like name@example.org.").length).toBeGreaterThan(0);
    await userEvent.type(canvas.getByRole("textbox", { name: /Contact email/ }), "@example.org");
    await userEvent.type(canvas.getByRole("textbox", { name: /Organization name/ }), "Community Learning Network");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Time zone/ }), "pacific");
    await expect(canvas.queryByText("Correct the following before continuing")).not.toBeInTheDocument();
    await expect(canvas.getByRole("status")).toHaveTextContent("Unsaved changes");
    await userEvent.click(save);
    await expect(parameters.onSave).toHaveBeenCalledOnce();
    await expect(canvas.getByRole("status")).toHaveTextContent("Saved");
  },
};

/** Information tips are optional context beside the label; they never hold required instructions. */
export const InformationTip: Story = {
  render: () => <ContactForm onSave={() => {}} />,
  play: async ({ canvas }) => {
    const tip = canvas.getByRole("button", { name: /Time zone/ });
    await userEvent.click(tip);
    await expect(canvas.getByText(/Class times, reminders and calendar files/)).toBeVisible();
  },
};

/** Save progress and failure share the footer with the commands at every width. */
export const SaveStates: Story = {
  render: () => (
    <div className="grid gap-6">
      {(
        [
          { kind: "saving" },
          { kind: "saved" },
          { kind: "failed", detail: "Check your connection and try again." },
        ] as const
      ).map((state) => (
        <Form
          key={state.kind}
          label={"Save state " + state.kind}
          saveState={state}
          onSubmit={() => {}}
          actions={<Button type="submit">Save</Button>}
        >
          <Field label="Display name">
            <Input defaultValue="Jordan Williams" autoComplete="name" />
          </Field>
        </Form>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const statuses = canvas.getAllByRole("status");
    await expect(statuses[0]).toHaveTextContent("Saving");
    await expect(statuses[1]).toHaveTextContent("Saved");
    await expect(statuses[2]).toHaveTextContent("Save failed");
    await expect(statuses[2]).toHaveTextContent("Check your connection and try again.");
    await expect(canvas.getByRole("form", { name: "Save state saving" })).toHaveAttribute("aria-busy", "true");
  },
};

/** At the 320px page width the fields, messages and footer stay inside the form. */
export const NarrowContainer: Story = {
  render: () => <ContactForm onSave={() => {}} width="20rem" />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save settings" }));
    const form = canvasElement.querySelector("form")!;
    await expect(form.scrollWidth).toBeLessThanOrEqual(form.clientWidth);
    const status = canvasElement.querySelector("[data-form-status]")!.getBoundingClientRect();
    const save = canvas.getByRole("button", { name: "Save settings" }).getBoundingClientRect();
    await expect(save.right).toBeLessThanOrEqual(form.getBoundingClientRect().right);
    await expect(status.left).toBeGreaterThanOrEqual(form.getBoundingClientRect().left);
  },
};

/** A checkbox's label sits beside the box and toggles it; required confirmations report like any field. */
export const Confirmation: Story = {
  render: function Example() {
    const [confirmed, setConfirmed] = useState(false);
    const validation = useFormValidation(
      confirmed ? [] : [{ id: "adult-confirmed", label: "Age confirmation", message: "Confirm you are at least 18." }],
    );
    return (
      <Form
        label="Create account"
        validation={validation}
        onSubmit={() => {}}
        actions={<Button type="submit">Create account</Button>}
      >
        <CheckboxField
          id="adult-confirmed"
          label="I am at least 18 years old."
          description="Student accounts for minors are set up through a school or guardian."
          required
          checked={confirmed}
          error={validation.error("adult-confirmed")}
          onChange={(event) => setConfirmed(event.target.checked)}
        />
      </Form>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Create account" }));
    const box = canvas.getByRole("checkbox", { name: /I am at least 18 years old/ });
    await expect(box).toHaveAttribute("aria-invalid", "true");
    await expect(box).toHaveAccessibleDescription(/Student accounts.*Confirm you are at least 18./);
    await userEvent.click(canvas.getByText("I am at least 18 years old."));
    await expect(box).toBeChecked();
    const label = canvas.getByText("I am at least 18 years old.").getBoundingClientRect();
    await expect(Math.abs(box.getBoundingClientRect().top + 8 - (label.top + label.height / 2))).toBeLessThanOrEqual(4);
  },
};

/** A command outside a form checks only its own field and moves focus there. */
export const CommandCheck: Story = {
  render: function Example() {
    const [reason, setReason] = useState("");
    const validation = useFormValidation(
      reason.trim()
        ? []
        : [{ id: "review-reason", label: "Review reason", message: "Enter a reason to return the result." }],
    );
    return (
      <div className="grid max-w-md gap-4">
        <Field label="Review reason" error={validation.error("review-reason")}>
          <Textarea id="review-reason" value={reason} onChange={(event) => setReason(event.target.value)} />
        </Field>
        <Button variant="outline" onClick={() => validation.check("review-reason")}>
          Return for scoring
        </Button>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const command = canvas.getByRole("button", { name: "Return for scoring" });
    await expect(command).toBeEnabled();
    await userEvent.click(command);
    await expect(canvas.getByRole("textbox", { name: /Review reason/ })).toHaveFocus();
    await expect(canvas.getByText("Enter a reason to return the result.")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: /Review reason/ }), "Needs evidence");
    await expect(canvas.queryByText("Enter a reason to return the result.")).not.toBeInTheDocument();
  },
};
