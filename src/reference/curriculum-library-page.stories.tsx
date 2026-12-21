import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, CurriculumLibraryPage, type CurriculumLibraryRow } from "../index";

const meta = {
  title: "07 Product pages/Administration/Curriculum library",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const courses: CurriculumLibraryRow[] = [
  { id: "c1", code: "AI-101", title: "AI for Small Business", subject: "Technology", published: 2, items: 12 },
  { id: "c2", code: "BIO-10", title: "Biology foundations", subject: "Science", published: null, items: 4 },
];

function LibraryExample() {
  const [query, setQuery] = useState("");
  const [created, setCreated] = useState<string>();
  return (
    <>
      <CurriculumLibraryPage
        rows={courses.filter((row) => (row.title + " " + row.code).toLowerCase().includes(query.toLowerCase()))}
        query={query}
        onQueryChange={setQuery}
        onOpen={() => undefined}
        onCreate={(course) => setCreated(course.code + " · " + course.title + " · " + course.subject)}
        existingCodes={courses.map((row) => row.code)}
      />
      {created && <output>Created {created}</output>}
    </>
  );
}

/** The course library: search, open a course and create one with a unique code. */
export const Library: Story = {
  render: () => <LibraryExample />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByRole("article")).toHaveLength(2);
    await expect(c.getByText("AI-101 · Version 2 · 12 content items")).toBeVisible();
    await userEvent.click(c.getByRole("radio", { name: "List view" }));
    await expect(c.getByRole("table", { name: "Curriculum library" })).toBeVisible();
    await userEvent.type(c.getByRole("searchbox", { name: "Search curriculum" }), "bio");
    await expect(c.queryByText("AI for Small Business")).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Create course" }));
    const dialog = within(await within(document.body).findByRole("dialog", { name: "Create course" }));
    await userEvent.type(dialog.getByRole("textbox", { name: /Course code/ }), "AI-101");
    await expect(dialog.getByText("This course code already exists.")).toBeVisible();
    await userEvent.clear(dialog.getByRole("textbox", { name: /Course code/ }));
    await userEvent.type(dialog.getByRole("textbox", { name: /Course code/ }), "CHEM-1");
    await userEvent.type(dialog.getByRole("textbox", { name: /Subject/ }), "Science");
    await userEvent.type(dialog.getByRole("textbox", { name: /Course title/ }), "Chemistry");
    await userEvent.click(dialog.getByRole("button", { name: "Create course" }));
    await expect(c.getByText("Created CHEM-1 · Chemistry · Science")).toBeVisible();
  },
};

function WorkflowExample() {
  const [accepted, setAccepted] = useState<string>();
  const step = (label: string) => ({
    form: (
      <Button variant="outline" onClick={() => setAccepted(label)}>
        {label}
      </Button>
    ),
  });
  return (
    <CurriculumLibraryPage
      title="Curriculum Studio"
      subtitle="Governed asset rights, independent review, immutable versions and explicit Class adoption."
      workflow={{
        importPlan: {
          ...step("Prepare manifest"),
          notice: "Creating native drafts from an uploaded plan requires the pending ingestion service.",
        },
        assetUpload: step("Upload asset"),
        rights: step("Grant rights"),
        authoring: step("Create draft"),
        review: step("Record review"),
        publication: step("Publish version"),
        adoption: step("Adopt for Class"),
        withdrawal: step("Withdraw version"),
      }}
      unavailable={
        accepted
          ? accepted + " accepted. Blueprint authoring and standards mapping require additional services."
          : "Blueprint authoring and standards mapping require additional services."
      }
    />
  );
}

/** The governed workflow without a course list: each supplied step is framed in order. */
export const GovernedWorkflow: Story = {
  render: () => <WorkflowExample />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("heading", { name: "Curriculum Studio", level: 1 })).toBeVisible();
    await expect(c.queryByRole("searchbox", { name: "Search curriculum" })).not.toBeInTheDocument();
    await expect(c.queryByRole("button", { name: "Create course" })).not.toBeInTheDocument();
    await expect(c.getByRole("heading", { name: "Independent review" })).toBeVisible();
    await expect(c.queryByRole("heading", { name: "Publish local supplement" })).not.toBeInTheDocument();
    await userEvent.click(c.getByRole("button", { name: "Publish version" }));
    await expect(c.getByText(/Publish version accepted/)).toBeVisible();
  },
};
