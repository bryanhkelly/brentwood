import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { InstitutionalRelationshipsPage, type PageCommandState } from "../index";
import { useStoryCommand } from "./fixtures/administration-command";
import { RelationshipsExample } from "./fixtures/relationship-example";
import { recordChoices } from "./fixtures/record-choices";

const meta = {
  title: "07 Product pages/Administration/Relationships",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reference: Story = { render: () => <RelationshipsExample /> };

const memberOf = { value: "member_of", label: "Member of" };
const affiliatedWith = { value: "affiliated_with", label: "Affiliated with" };
const affiliationRows = [
  {
    id: "rel-1",
    relationship: "member_of",
    state: "accepted",
    source: { label: "organization: Central Community Learning", href: "#organization" },
    target: { label: "network: Regional Learning Network", href: "#network" },
    effectivePeriod: "2026-09-01 - open",
    acceptedBy: "Jordan Lee",
  },
  {
    id: "rel-2",
    relationship: "affiliated_with",
    state: "proposed",
    source: { label: "organization: Central Community Learning" },
    target: { label: "organization: North Learning Center" },
    effectivePeriod: "not accepted - open",
    acceptedBy: "Not accepted",
  },
];

function AffiliationsExample() {
  const createNetwork = useStoryCommand(
    { name: "" },
    { required: ["name"], accepted: (draft) => `Network ${draft.name} created.` },
  );
  const propose = useStoryCommand(
    { sourceOrganizationId: "org-central", typeCode: "", targetKind: "", targetId: "" },
    {
      required: ["typeCode", "targetKind", "targetId"],
      accepted: "Affiliation proposed. The other organization must accept it.",
    },
  );
  const accept = useStoryCommand(
    { relationshipId: "" },
    {
      required: ["relationshipId"],
      accepted: "Affiliation accepted.",
      refuse: (draft) =>
        draft.relationshipId === "rel-1" ? "Changes were not saved. This affiliation is already accepted." : undefined,
    },
  );
  const revoke = useStoryCommand(
    { relationshipId: "" },
    { required: ["relationshipId"], accepted: "Affiliation revoked." },
  );
  return (
    <InstitutionalRelationshipsPage
      title="Networks and affiliations"
      description="Propose, accept and end affiliations with other organizations."
      breadcrumbs={
        <>
          <a href="#organizations">Organizations</a>
          <span aria-hidden="true">/</span>
          <a href="#organization">Organization</a>
        </>
      }
      notice="An affiliation starts when the other organization accepts it. It does not share your records."
      affiliations={{ state: { kind: "ready" }, rows: affiliationRows }}
      commands={{
        createNetwork,
        propose: {
          ...propose,
          typeOptions: [memberOf, affiliatedWith],
          targetKindOptions: networkKinds,
          choices: {
            sourceOrganizationId: [{ value: "org-central", label: "Central Community Learning" }],
            targetId:
              propose.draft.targetKind === "network"
                ? [{ value: "network-1", label: "Regional Learning Network" }]
                : propose.draft.targetKind
                  ? recordChoices.organizations
                  : [],
          },
        },
        accept: { ...accept, choices: { relationshipId: affiliations } },
        revoke: { ...revoke, choices: { relationshipId: affiliations } },
      }}
    />
  );
}
const affiliations = [
  { value: "rel-1", label: "North Learning Center", description: "Member of" },
  { value: "rel-2", label: "Regional Learning Network", description: "Affiliated with" },
];
const networkKinds = [
  { value: "organization", label: "Organization" },
  { value: "network", label: "Network" },
];

/** Organization affiliations with their commands. Each command reports its accepted or refused outcome. */
export const Affiliations: Story = {
  render: () => <AffiliationsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Networks and affiliations" })).toBeVisible();
    await expect(canvas.getByRole("table", { name: "Affiliations" })).toBeVisible();
    const create = canvas.getByRole("form", { name: "Create network" });
    await userEvent.type(within(create).getByLabelText(/^Network name/), "Regional Learning Network");
    await userEvent.click(within(create).getByRole("button", { name: "Create network" }));
    await expect(within(create).getByText("Network Regional Learning Network created.")).toBeVisible();
    const accept = canvas.getByRole("form", { name: "Accept affiliation" });
    await userEvent.selectOptions(within(accept).getByRole("combobox"), "rel-1");
    await userEvent.click(within(accept).getByRole("button", { name: "Accept affiliation" }));
    await expect(within(accept).getByText(/already accepted/)).toBeVisible();
  },
};

export const AffiliationsLoading: Story = {
  render: () => (
    <InstitutionalRelationshipsPage
      title="Networks and affiliations"
      affiliations={{ state: { kind: "loading", message: "Loading affiliations." }, rows: [] }}
    />
  ),
};

function SavedRelationshipsExample() {
  const [typeId, setTypeId] = useState("mentor");
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [saved, setSaved] = useState<{ typeId: string; selected: readonly string[] }>({
    typeId: "mentor",
    selected: [],
  });
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const [query, setQuery] = useState("");
  const dirty = typeId !== saved.typeId || selected.join() !== saved.selected.join();
  return (
    <InstitutionalRelationshipsPage
      organization="Community Learning Network"
      picker={{
        types: [
          { id: "mentor", label: "Mentor" },
          { id: "co-instructor", label: "Co-instructor" },
        ],
        typeId,
        onTypeChange: (next) => {
          setTypeId(next);
          setSelected([]);
        },
        target: {
          label: "Target person",
          options: [
            { id: "1", label: "Jordan Lee", detail: "Teacher", kind: "person" },
            { id: "2", label: "Alex Morgan", detail: "Registrar", kind: "person" },
          ].filter((person) => person.label.toLowerCase().includes(query.toLowerCase())),
          query,
          onQueryChange: setQuery,
          selected,
          onChange: setSelected,
        },
      }}
      save={{
        command,
        dirty,
        onSave: () => {
          setSaved({ typeId, selected });
          setCommand({ kind: "accepted", detail: "Relationships saved." });
        },
      }}
    />
  );
}

/** The picker keeps a draft; nothing is recorded until the person saves. */
export const SaveSelection: Story = {
  render: () => <SavedRelationshipsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save relationships" }));
    await expect(canvas.getByText("Relationships saved.")).toBeVisible();
  },
};
