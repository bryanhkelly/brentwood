import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  DocumentUploadField,
  Stack,
  documentDetailFields,
  type DocumentDetailsDraft,
  type DocumentUploadProgress,
} from "../../index";
import { deferredContentLoaded } from "../../testing/deferred-content";

const meta = { title: "03 Components/Document upload", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** A plain attachment: the file and where its upload and malware check stand. */
function Attachment() {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<DocumentUploadProgress>({ kind: "idle" });
  return (
    <Stack className="max-w-lg">
      <DocumentUploadField
        label="Attachment"
        file={file}
        onFileChange={(next) => {
          setFile(next);
          setProgress({ kind: "idle" });
        }}
        progress={progress}
        fileDescription="Up to 100 MB. Files are checked for malware before they are kept."
      />
      <Button
        className="self-start"
        disabled={!file || progress.kind !== "idle"}
        onClick={() => {
          setProgress({ kind: "uploading", progress: 40 });
          setTimeout(() => setProgress({ kind: "scanning" }), 50);
          setTimeout(() => setProgress({ kind: "complete" }), 100);
        }}
      >
        Upload
      </Button>
    </Stack>
  );
}

export const PlainAttachment: Story = {
  render: () => <Attachment />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await userEvent.upload(
      canvas.getByLabelText("Attachment"),
      new File(["%PDF-1.4"], "essay.pdf", { type: "application/pdf" }),
    );
    // A plain attachment asks for no details.
    await expect(canvas.queryByLabelText(/Expires on/)).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Upload" }));
    await expect(await canvas.findByText("Uploaded and checked")).toBeVisible();
  },
};

const certification: DocumentDetailsDraft = {
  documentType: "",
  title: "",
  issuer: "",
  referenceNumber: "",
  issuedOn: "",
  expiresOn: "",
  remindDays: "30",
  notes: "",
};

/** A document with details and an expiry date, such as a staff member's certification. */
function Certification() {
  const [file, setFile] = useState<File | null>(null);
  const [draft, setDraft] = useState(certification);
  return (
    <Stack className="max-w-2xl">
      <DocumentUploadField
        label="Copy of the certificate"
        accept="application/pdf,image/*"
        file={file}
        onFileChange={setFile}
        currentFile={{ name: "first-aid-2024.pdf", href: "#copy" }}
        details={{
          fields: documentDetailFields,
          draft,
          onChange: setDraft,
          types: [
            { value: "first_aid", label: "First aid certificate", group: "Safety" },
            { value: "cpr", label: "CPR certificate", group: "Safety" },
            { value: "teaching_license", label: "Teaching license", group: "Credentials" },
          ],
          required: ["remindDays"],
          errors:
            draft.issuedOn && draft.expiresOn && draft.expiresOn < draft.issuedOn
              ? { expiresOn: "The expiry date can't be before the issue date." }
              : {},
        }}
      />
    </Stack>
  );
}

export const WithExpiry: Story = {
  render: () => <Certification />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Document type/ }), "first_aid");
    // The type fills an untouched title.
    await expect(canvas.getByRole("textbox", { name: /Title/ })).toHaveValue("First aid certificate");
    await expect(canvas.getByRole("link", { name: "first-aid-2024.pdf" })).toBeVisible();
    await userEvent.type(canvas.getByLabelText(/Issued on/), "2026-06-01");
    await userEvent.type(canvas.getByLabelText(/Expires on/), "2026-01-01");
    await expect(canvas.getByText("The expiry date can't be before the issue date.")).toBeVisible();
    await userEvent.upload(
      canvas.getByLabelText("Copy of the certificate"),
      new File(["%PDF-1.4"], "first-aid-2026.pdf", { type: "application/pdf" }),
    );
    // A new file replaces the stored one.
    await expect(canvas.queryByRole("link", { name: "first-aid-2024.pdf" })).toBeNull();
  },
};
