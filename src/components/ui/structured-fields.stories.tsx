import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  AddressFields,
  CurrencyField,
  PercentageField,
  PhoneField,
  RepeatingFields,
  FormSection,
  Field,
  Input,
  Checkbox,
  Stack,
  ActionFooter,
  Button,
  type AddressValue,
} from "../../index";
const meta = { title: "03 Components/Structured forms", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const blankAddress: AddressValue = { line1: "", line2: "", locality: "", region: "", postalCode: "", country: "" };
function Example() {
  const [amount, setAmount] = useState("125.50"),
    [share, setShare] = useState("25"),
    [phone, setPhone] = useState("");
  const [address, setAddress] = useState(blankAddress),
    [show, setShow] = useState(true);
  const [contacts, setContacts] = useState([{ id: "initial", name: "" }]);
  const [saved, setSaved] = useState(false);
  return (
    <Stack className="max-w-2xl">
      <h2 className="text-lg font-semibold">Structured form</h2>
      <FormSection title="Financial details">
        <Stack>
          <CurrencyField label="Amount" currency="USD" value={amount} onChange={setAmount} required />
          <PercentageField
            label="Allocation"
            value={share}
            onChange={setShare}
            error={Number(share) > 100 ? "Enter 100 or less." : undefined}
          />
        </Stack>
      </FormSection>
      <FormSection title="Contact details">
        <Stack>
          <PhoneField label="Contact phone" value={phone} onChange={setPhone} />
          <label className="flex items-center gap-2">
            <Checkbox checked={show} onChange={(event) => setShow(event.target.checked)} />
            Include mailing address
          </label>
          {show && <AddressFields value={address} onChange={setAddress} required={["line1", "country"]} />}
        </Stack>
      </FormSection>
      <RepeatingFields
        label="Additional contacts"
        items={contacts}
        minItems={1}
        maxItems={2}
        addLabel="Add contact"
        onAdd={() => setContacts((previous) => [...previous, { id: crypto.randomUUID(), name: "" }])}
        onRemove={(id) => setContacts((previous) => previous.filter((item) => item.id !== id))}
        renderItem={(item, index) => (
          <Field label={"Contact " + (index + 1) + " name"}>
            <Input
              value={item.name}
              onChange={(event) =>
                setContacts((previous) =>
                  previous.map((contact) =>
                    contact.id === item.id ? { ...contact, name: event.target.value } : contact,
                  ),
                )
              }
            />
          </Field>
        )}
      />
      <ActionFooter>
        <Button onClick={() => setSaved(true)}>Confirm example</Button>
      </ActionFooter>
      {saved && <p role="status">Example confirmed locally.</p>}
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <Example /> };
export const ControlledFields: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const amount = canvas.getByRole("textbox", { name: /Amount/ });
    await userEvent.clear(amount);
    await userEvent.type(amount, "12.340");
    await expect(amount).toHaveValue("12.340");
    const share = canvas.getByRole("textbox", { name: "Allocation (%)" });
    await userEvent.clear(share);
    await userEvent.type(share, "101");
    await expect(share).toHaveAttribute("aria-invalid", "true");
    await userEvent.type(canvas.getByLabelText("Contact phone"), "+44 1234");
    await expect(canvas.getByLabelText("Contact phone")).toHaveValue("+44 1234");
    await userEvent.type(canvas.getByLabelText(/Address line 1/), "42 Example Road");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Include mailing address" }));
    await expect(canvas.queryByLabelText(/Address line 1/)).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Include mailing address" }));
    await expect(canvas.getByLabelText(/Address line 1/)).toHaveValue("42 Example Road");
    await expect(canvas.getByRole("button", { name: "Remove Additional contacts item 1" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Add contact" }));
    await userEvent.type(canvas.getByLabelText("Contact 2 name"), "Jordan");
    await expect(canvas.getByRole("button", { name: "Add contact" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Remove Additional contacts item 1" }));
    await expect(canvas.getByLabelText("Contact 1 name")).toHaveValue("Jordan");
  },
};
export const ReadOnly: Story = {
  render: () => (
    <Stack className="max-w-lg">
      <CurrencyField label="Recorded amount" currency="USD" value="125.50" onChange={() => {}} readOnly />
      <AddressFields
        value={{ ...blankAddress, line1: "42 Example Road", country: "United States" }}
        onChange={() => {}}
        readOnly
      />
      <RepeatingFields
        label="Recorded contacts"
        items={[{ id: "1", name: "Jordan" }]}
        readOnly
        onAdd={() => {}}
        onRemove={() => {}}
        renderItem={(item) => (
          <Field label="Contact name">
            <Input value={item.name} readOnly />
          </Field>
        )}
      />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText(/Recorded amount/)).toHaveAttribute("readonly");
    await expect(canvas.getByLabelText("Contact name")).toHaveValue("Jordan");
    await expect(canvas.queryByRole("button", { name: "Add item" })).not.toBeInTheDocument();
  },
};
