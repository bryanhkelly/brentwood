import { useState } from "react";
import {
  EntityPicker,
  SelectedEntityCollection,
  TagPicker,
  TagCollection,
  RelationshipPicker,
  Stack,
  PageFrame,
  PageHeader,
  type SelectedEntity,
} from "../../index";

const people: SelectedEntity[] = [
  { id: "1", label: "Jordan Lee", detail: "Teacher", kind: "person", removable: true },
  { id: "2", label: "Alex Morgan", detail: "Registrar", kind: "person", removable: true },
  { id: "3", label: "Sam Rivera", detail: "Restricted record", kind: "person", removable: false },
];
const tags = [
  { id: "a", label: "Digital skills" },
  { id: "b", label: "Community learning" },
  { id: "c", label: "Restricted tag", disabled: true },
];
export function PeopleAndTags() {
  const [query, setQuery] = useState(""),
    [tagQuery, setTagQuery] = useState("");
  const [selected, setSelected] = useState<readonly string[]>(["1"]),
    [selectedTags, setSelectedTags] = useState<readonly string[]>(["a"]);
  return (
    <Stack className="max-w-xl">
      <h2 className="text-lg font-semibold">Entity and tag selection</h2>
      <EntityPicker
        label="People"
        options={people
          .filter((person) => person.label.toLowerCase().includes(query.toLowerCase()))
          .map((person) => ({ ...person, disabled: person.id === "3" }))}
        query={query}
        onQueryChange={setQuery}
        selected={selected}
        onChange={setSelected}
        multiple
      />
      <SelectedEntityCollection
        label="Selected people"
        items={people.filter((person) => selected.includes(person.id))}
        onRemove={(id) => setSelected((previous) => previous.filter((item) => item !== id))}
      />
      <TagPicker
        options={tags.filter((tag) => tag.label.toLowerCase().includes(tagQuery.toLowerCase()))}
        query={tagQuery}
        onQueryChange={setTagQuery}
        selected={selectedTags}
        onChange={setSelectedTags}
      />
      <TagCollection label="Assigned tags" tags={tags.filter((tag) => selectedTags.includes(tag.id))} />
    </Stack>
  );
}
export function Relationship() {
  const [type, setType] = useState(""),
    [selected, setSelected] = useState<readonly string[]>([]),
    [query, setQuery] = useState("");
  return (
    <RelationshipPicker
      types={[
        { id: "mentor", label: "Mentor" },
        { id: "reviewer", label: "Reviewer", disabled: true },
      ]}
      typeId={type}
      onTypeChange={(id) => {
        setType(id);
        setSelected([]);
      }}
      target={{
        label: "Target person",
        options: people.filter((x) => x.label.toLowerCase().includes(query.toLowerCase())),
        query,
        onQueryChange: setQuery,
        selected,
        onChange: setSelected,
      }}
    />
  );
}
export function RelationshipsExample() {
  return (
    <PageFrame>
      <PageHeader title="Relationships" subtitle="Community Learning Network" />
      <Relationship />
    </PageFrame>
  );
}

export function ClassificationExample() {
  return (
    <PageFrame>
      <PageHeader title="Classification" subtitle="Community Learning Network" />
      <PeopleAndTags />
    </PageFrame>
  );
}
