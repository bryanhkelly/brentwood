import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { InstitutionalTagsPage, type PageCommandState } from "../index";
import { useStoryCommand } from "./fixtures/administration-command";
import { ClassificationExample } from "./fixtures/relationship-example";

const meta = {
  title: "07 Product pages/Administration/Classification",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = { render: () => <ClassificationExample /> };

const recordRows = [
  {
    id: "ref-org-1",
    name: { label: "Central Community Learning", href: "#organization" },
    kind: "organization",
    entityId: "org-central",
  },
  { id: "ref-site-1", name: { label: "North campus", href: "#site" }, kind: "site", entityId: "site-north" },
];

function RecordsExample() {
  const [draft, setDraft] = useState("");
  const [applied, setApplied] = useState("");
  const createTag = useStoryCommand({ label: "" }, { required: ["label"], accepted: (d) => `Tag ${d.label} created.` });
  const assign = useStoryCommand(
    { tagId: "", kind: "", entityId: "" },
    { required: ["tagId", "kind", "entityId"], accepted: "Tag assigned." },
  );
  const remove = useStoryCommand(
    { entityTagId: "" },
    {
      required: ["entityTagId"],
      accepted: "Tag assignment removed.",
      refuse: (d) => (d.entityTagId === "missing" ? "Changes were not saved. No such tag assignment." : undefined),
    },
  );
  return (
    <InstitutionalTagsPage
      title="Classification and records"
      description="Canonical entity references, scoped tags, deterministic record pages, and replay-safe assignment commands."
      notice="Tags classify records only. A tag never broadens authorization, grants a role, or infers reporting sharing."
      records={{
        state: { kind: "ready" },
        rows: applied ? recordRows.filter((row) => row.kind === "site") : recordRows,
        appliedTagId: applied,
        tagIdDraft: draft,
        onTagIdDraftChange: setDraft,
        onApplyFilter: () => setApplied(draft.trim()),
        onNextPage: () => undefined,
      }}
      commands={{
        createTag,
        assign: {
          ...assign,
          kindOptions: ["organization", "operation", "site", "network"].map((value) => ({ value, label: value })),
        },
        remove,
      }}
    />
  );
}

/** Organization records filtered by tag, with tag commands and their outcomes. */
export const Records: Story = {
  render: () => <RecordsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Tag ID"), "tag-digital");
    await userEvent.click(canvas.getByRole("button", { name: "Apply tag filter" }));
    await expect(canvas.getByText("Records assigned to tag tag-digital.")).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Previous" })).toBeDisabled();
    const remove = canvas.getByRole("form", { name: "Remove tag assignment" });
    await userEvent.type(within(remove).getByLabelText(/^Tag assignment ID/), "missing");
    await userEvent.click(within(remove).getByRole("button", { name: "Remove assignment" }));
    await expect(within(remove).getByText(/No such tag assignment/)).toBeVisible();
    const create = canvas.getByRole("form", { name: "Create tag" });
    await userEvent.type(within(create).getByLabelText(/^Label/), "Bilingual");
    await userEvent.click(within(create).getByRole("button", { name: "Create tag" }));
    await expect(within(create).getByText("Tag Bilingual created.")).toBeVisible();
  },
};

function SavedClassificationExample() {
  const [tags, setTags] = useState<readonly string[]>([]);
  const [saved, setSaved] = useState<readonly string[]>([]);
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const [query, setQuery] = useState("");
  const options = [
    { id: "a", label: "Digital skills" },
    { id: "b", label: "Community learning" },
  ];
  return (
    <InstitutionalTagsPage
      organization="Community Learning Network"
      tags={{ options, query, onQueryChange: setQuery, selected: tags, onChange: setTags }}
      assignedTags={{ label: "Assigned tags", tags: options.filter((tag) => tags.includes(tag.id)) }}
      save={{
        command,
        dirty: tags.join() !== saved.join(),
        onSave: () => {
          if (!tags.length) {
            setCommand({ kind: "failed", detail: "Changes were not saved. Choose at least one tag." });
            return;
          }
          setSaved(tags);
          setCommand({ kind: "accepted", detail: "Classification saved." });
        },
      }}
    />
  );
}

/** Picked tags are a draft until the person saves; a refused save keeps the draft. */
export const SaveSelection: Story = {
  render: () => <SavedClassificationExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save classification" }));
    await expect(canvas.getByText(/Choose at least one tag/)).toBeVisible();
  },
};
