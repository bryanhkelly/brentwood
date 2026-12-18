import { useState, type ComponentProps } from "react";
import {
  ActionDialog,
  Button,
  CurriculumPage,
  Field,
  Inline,
  Input,
  Notice,
  Stack,
  StatusBadge,
  type CurriculumContent,
} from "../../index";
import {
  initialCurriculumSnapshot,
  saveCurriculumDraft,
  invalidCurriculumPoints,
  curriculumApprovalBlocker,
  curriculumReviewDecision,
  publishReviewedCurriculum,
  reviewCurriculum,
  withdrawCurriculum,
  type CurriculumSnapshot,
  type CurriculumEditorAction,
} from "./curriculum-state";

/** The CurriculumPage props this reference example composes; the reference application renders them directly. */
export function useCurriculumEditorProps({
  snapshot,
  onSnapshotChange,
  onCommand,
  courseTitle,
  onBack,
  paneSize,
  onPaneSizeChange,
}: {
  snapshot?: CurriculumSnapshot;
  onSnapshotChange?: (next: CurriculumSnapshot) => void;
  onCommand?: (action: CurriculumEditorAction) => string | undefined;
  courseTitle?: string;
  onBack?: () => void;
  paneSize?: import("react").ComponentProps<typeof CurriculumPage>["paneSize"];
  onPaneSizeChange?: import("react").ComponentProps<typeof CurriculumPage>["onPaneSizeChange"];
} = {}): ComponentProps<typeof CurriculumPage> {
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
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawalReason, setWithdrawalReason] = useState("");
  const decision = curriculumReviewDecision(current);
  const alreadyPublished = JSON.stringify(current.versions.at(-1)?.items) === JSON.stringify(saved);
  function run(action: CurriculumEditorAction) {
    if (onCommand) {
      const error = onCommand(action);
      if (error) {
        setNotice(error);
        return false;
      }
      return true;
    }
    // Standalone Storybook examples retain their local reducer path; application commands are injected.
    const next =
      action.kind === "save"
        ? saveCurriculumDraft(current, action.items)
        : action.kind === "review"
          ? reviewCurriculum(current, action.decision)
          : action.kind === "publish"
            ? publishReviewedCurriculum(current)
            : withdrawCurriculum(current, action.reason);
    if (next === current) return false;
    persist(next);
    return true;
  }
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
    if (!run({ kind: "save", items })) return;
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
  return {
    courseTitle: courseTitle,
    onBack: onBack,
    paneSize: paneSize,
    onPaneSizeChange: onPaneSizeChange,
    items: items,
    selected: selected,
    dirty: dirty,
    notice: notice,
    invalid: invalid,
    invalidPoints: invalidPoints,
    focusRequest: focusRequest,
    onSelect: (id) => {
      setSelected(id);
      setInvalid(false);
    },
    onAdd: add,
    onMove: move,
    onChange: update,
    onSave: save,
    onDiscard: () => {
      setItems(saved);
      if (!saved.some((entry) => entry.id === selected)) setSelected(saved[0]!.id);
      setNotice("");
      setInvalid(false);
      setFocusField("title");
    },
    publication: (
      <Stack>
        {!alreadyPublished && !dirty && curriculumApprovalBlocker(current.draft) && (
          <Notice tone="attention">{curriculumApprovalBlocker(current.draft)}</Notice>
        )}
        <Inline>
          {current.published !== null && (
            <StatusBadge tone="success">Published version {current.published}</StatusBadge>
          )}
          {decision && !alreadyPublished && (
            <StatusBadge tone={decision === "approved" ? "success" : "attention"}>
              {decision === "approved" ? "Review approved" : "Review rejected"}
            </StatusBadge>
          )}
          {current.published === null && !!current.withdrawals?.length && (
            <StatusBadge tone="attention">Withdrawn from new adoption</StatusBadge>
          )}
          <Button
            variant="outline"
            disabled={
              dirty || alreadyPublished || decision === "approved" || !!curriculumApprovalBlocker(current.draft)
            }
            onClick={() => run({ kind: "review", decision: "approved" })}
          >
            Approve saved draft
          </Button>
          <Button
            variant="outline"
            disabled={dirty || alreadyPublished || decision === "rejected"}
            onClick={() => run({ kind: "review", decision: "rejected" })}
          >
            Reject saved draft
          </Button>
          <Button
            disabled={
              dirty || alreadyPublished || decision !== "approved" || !!curriculumApprovalBlocker(current.draft)
            }
            onClick={() => run({ kind: "publish" })}
          >
            Publish saved curriculum
          </Button>
          {current.published !== null && (
            <Button
              variant="outline"
              onClick={() => {
                setWithdrawalReason("");
                setWithdrawing(true);
              }}
            >
              Withdraw version
            </Button>
          )}
          <ActionDialog
            open={withdrawing}
            onClose={() => setWithdrawing(false)}
            title="Withdraw published curriculum?"
            description="Prevent new adoption of this version. Existing pinned classes retain their published content."
            confirmLabel="Confirm withdrawal"
            confirmDisabled={!withdrawalReason.trim()}
            destructive
            onConfirm={() => {
              if (run({ kind: "withdraw", reason: withdrawalReason })) setWithdrawing(false);
            }}
          >
            <Field label="Withdrawal reason" required>
              <Input
                maxLength={1000}
                value={withdrawalReason}
                onChange={(event) => setWithdrawalReason(event.target.value)}
              />
            </Field>
          </ActionDialog>
        </Inline>
      </Stack>
    ),
  };
}

export function Editor(props?: Parameters<typeof useCurriculumEditorProps>[0]) {
  return <CurriculumPage {...useCurriculumEditorProps(props)} />;
}
