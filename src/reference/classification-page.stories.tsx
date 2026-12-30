import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { InstitutionalTagsPage, type PageCommandState } from "../index";
import { useStoryCommand } from "./fixtures/administration-command";
import { ClassificationExample } from "./fixtures/relationship-example";
import { recordChoices } from "./fixtures/record-choices";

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
    kind: "Organization",
  },
  { id: "ref-site-1", name: { label: "North campus", href: "#site" }, kind: "Site" },
];

const tagOptions = [{ value: "tag-digital", label: "Digital skills" }];

function RecordsExample() {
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
      refuse: (d) =>
        d.entityTagId === "missing" ? "Changes were not saved. This tag was already removed." : undefined,
    },
  );
  return (
    <InstitutionalTagsPage
      title="Tags and records"
      description="Group organizations and sites with tags so they are easier to find."
      notice="Tags do not give anyone access."
      records={{
        state: { kind: "ready" },
        rows: applied ? recordRows.filter((row) => row.kind === "Site") : recordRows,
        appliedTagId: applied,
        tagOptions,
        onTagChange: setApplied,
        onNextPage: () => undefined,
      }}
      commands={{
        createTag,
        assign: {
          ...assign,
          kindOptions: [
            { value: "organization", label: "Organization" },
            { value: "site", label: "Site" },
          ],
          choices: {
            tagId: tagOptions,
            entityId:
              assign.draft.kind === "site"
                ? [{ value: "site-north", label: "North campus" }]
                : assign.draft.kind
                  ? recordChoices.organizations
                  : [],
          },
        },
        remove: {
          ...remove,
          choices: {
            entityTagId: [
              { value: "current", label: "Digital skills", description: "North campus" },
              { value: "missing", label: "Digital skills", description: "Central Community Learning" },
            ],
          },
        },
      }}
    />
  );
}

/** Organization records filtered by tag, with tag commands and their outcomes. */
export const Records: Story = {
  render: () => <RecordsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByLabelText("Tag"), "tag-digital");
    await expect(canvas.queryByText("Central Community Learning", { selector: "a" })).toBeNull();
    await expect(canvas.getByRole("button", { name: "Previous" })).toBeDisabled();
    const remove = canvas.getByRole("form", { name: "Remove tag assignment" });
    await userEvent.selectOptions(within(remove).getByRole("combobox"), "missing");
    await userEvent.click(within(remove).getByRole("button", { name: "Remove assignment" }));
    await expect(within(remove).getByText(/already removed/)).toBeVisible();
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
