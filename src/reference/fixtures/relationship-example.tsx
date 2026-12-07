import { useState } from "react";
import {
  EntityPicker,
  SelectedEntityCollection,
  TagPicker,
  TagCollection,
  RelationshipPicker,
  Stack,
  Typography,
  InstitutionalRelationshipsPage,
  InstitutionalTagsPage,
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
    <Stack>
      <Typography as="h2" variant="section">
        Entity and tag selection
      </Typography>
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
  const [type, setType] = useState("");
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [query, setQuery] = useState("");
  return (
    <InstitutionalRelationshipsPage
      organization="Community Learning Network"
      picker={{
        types: [
          { id: "mentor", label: "Mentor" },
          { id: "reviewer", label: "Reviewer", disabled: true },
        ],
        typeId: type,
        onTypeChange: (id) => {
          setType(id);
          setSelected([]);
        },
        target: {
          label: "Target person",
          options: people
            .filter((person) => person.label.toLowerCase().includes(query.toLowerCase()))
            .map((person) => ({ ...person, disabled: person.id === "3" })),
          query,
          onQueryChange: setQuery,
          selected,
          onChange: setSelected,
        },
      }}
    />
  );
}

export function ClassificationExample() {
  const [query, setQuery] = useState("");
  const [tagQuery, setTagQuery] = useState("");
  const [selected, setSelected] = useState<readonly string[]>(["1"]);
  const [selectedTags, setSelectedTags] = useState<readonly string[]>(["a"]);
  return (
    <InstitutionalTagsPage
      organization="Community Learning Network"
      people={{
        label: "People",
        options: people
          .filter((person) => person.label.toLowerCase().includes(query.toLowerCase()))
          .map((person) => ({ ...person, disabled: person.id === "3" })),
        query,
        onQueryChange: setQuery,
        selected,
        onChange: setSelected,
        multiple: true,
      }}
      selectedPeople={{
        label: "Selected people",
        items: people.filter((person) => selected.includes(person.id)),
        onRemove: (id) => setSelected((previous) => previous.filter((item) => item !== id)),
      }}
      tags={{
        options: tags.filter((tag) => tag.label.toLowerCase().includes(tagQuery.toLowerCase())),
        query: tagQuery,
        onQueryChange: setTagQuery,
        selected: selectedTags,
        onChange: setSelectedTags,
      }}
      assignedTags={{ label: "Assigned tags", tags: tags.filter((tag) => selectedTags.includes(tag.id)) }}
    />
  );
}
