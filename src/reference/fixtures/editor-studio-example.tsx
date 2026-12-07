import { useState } from "react";
import { Button, CurriculumPage, Inline, StatusBadge, type CurriculumContent } from "../../index";
import {
  initialCurriculumSnapshot,
  invalidCurriculumPoints,
  publishCurriculum,
  type CurriculumSnapshot,
} from "./curriculum-state";

export function Editor({
  snapshot,
  onSnapshotChange,
  courseTitle,
  onBack,
  paneSize,
  onPaneSizeChange,
}: {
  snapshot?: CurriculumSnapshot;
  onSnapshotChange?: (next: CurriculumSnapshot) => void;
  courseTitle?: string;
  onBack?: () => void;
  paneSize?: import("react").ComponentProps<typeof CurriculumPage>["paneSize"];
  onPaneSizeChange?: import("react").ComponentProps<typeof CurriculumPage>["onPaneSizeChange"];
} = {}) {
  const [local, setLocal] = useState(initialCurriculumSnapshot);
  const current = snapshot ?? local;
  function persist(next: CurriculumSnapshot) {
    if (onSnapshotChange) onSnapshotChange(next);
    else setLocal(next);
  }
  const [items, setItems] = useState(current.draft);
  const [selected, setSelected] = useState(current.draft[0]!.id);
  const saved = current.draft;
  const item = items.find((value) => value.id === selected)!;
  const index = items.indexOf(item);
  const dirty = JSON.stringify(items) !== JSON.stringify(saved);
  const [notice, setNotice] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [focusRequest, setFocusRequest] = useState<{ field: "title" | "body" | "points" } | null>(null);
  const setFocusField = (field: "title" | "body" | "points") => setFocusRequest({ field });
  function update(field: "title" | "body" | "points", value: string) {
    setItems((previous) => previous.map((entry) => (entry.id === selected ? { ...entry, [field]: value } : entry)));
    setNotice("");
    setInvalid(false);
  }
  function add(kind: CurriculumContent["kind"]) {
    const id = crypto.randomUUID();
    setItems((previous) => [...previous, { id, kind, title: "", body: "", points: "" }]);
    setSelected(id);
    setInvalid(false);
    setNotice("");
    setFocusField("title");
  }
  const invalidPoints = invalidCurriculumPoints;
  function save() {
    const bad = items.find(
      (entry) => !entry.title.trim() || (entry.kind === "assessment" && !entry.body.trim()) || invalidPoints(entry),
    );
    if (bad) {
      setSelected(bad.id);
      setInvalid(true);
      setFocusField(!bad.title.trim() ? "title" : !bad.body.trim() ? "body" : "points");
      return;
    }
    persist({ ...current, draft: items });
    setInvalid(false);
    setNotice("Example content draft saved.");
  }
  function move(offset: number) {
    const next = index + offset;
    if (next < 0 || next >= items.length) return;
    const ordered = [...items];
    ordered.splice(index, 1);
    ordered.splice(next, 0, item);
    setItems(ordered);
    setNotice("");
  }
  return (
    <CurriculumPage
      courseTitle={courseTitle}
      onBack={onBack}
      paneSize={paneSize}
      onPaneSizeChange={onPaneSizeChange}
      items={items}
      selected={selected}
      dirty={dirty}
      notice={notice}
      invalid={invalid}
      invalidPoints={invalidPoints}
      focusRequest={focusRequest}
      onSelect={(id) => {
        setSelected(id);
        setInvalid(false);
      }}
      onAdd={add}
      onMove={move}
      onChange={update}
      onSave={save}
      onDiscard={() => {
        setItems(saved);
        if (!saved.some((entry) => entry.id === selected)) setSelected(saved[0]!.id);
        setNotice("");
        setInvalid(false);
        setFocusField("title");
      }}
      publication={
        <Inline>
          {current.published !== null && (
            <StatusBadge tone="success">Published version {current.published}</StatusBadge>
          )}
          <Button
            disabled={dirty || JSON.stringify(current.versions.at(-1)?.items) === JSON.stringify(saved)}
            onClick={() => persist(publishCurriculum(current))}
          >
            Publish saved curriculum
          </Button>
        </Inline>
      }
    />
  );
}
