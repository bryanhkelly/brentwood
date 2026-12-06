import { useLayoutEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionDialog,
  ActionFooter,
  Button,
  Field,
  Inline,
  Input,
  MasterDetailListItem,
  PageFrame,
  PageHeader,
  Stack,
  StatusBadge,
  StudioLayout,
  Surface,
  Textarea,
  Typography,
  WorkspaceNotice,
} from "../index";

const meta = { title: "06 Page archetypes/Editor studio", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
type Section = { id: string; kind: "content" | "assessment"; title: string; body: string; points: string };
const initial: Section[] = [
  {
    id: "intro",
    kind: "content",
    title: "Introduction",
    body: "Review the source before sharing a claim.",
    points: "",
  },
  {
    id: "activity",
    kind: "assessment",
    title: "Practice activity",
    body: "Explain how to check supporting evidence.",
    points: "10",
  },
];
function Editor() {
  const [items, setItems] = useState(initial);
  const [selected, setSelected] = useState("intro");
  const [saved, setSaved] = useState(initial);
  const item = items.find((value) => value.id === selected)!;
  const index = items.indexOf(item);
  const dirty = JSON.stringify(items) !== JSON.stringify(saved);
  const [notice, setNotice] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [focusRequest, setFocusRequest] = useState<{ field: "title" | "body" | "points" } | null>(null);
  const handledFocus = useRef<typeof focusRequest>(null);
  const setFocusField = (field: "title" | "body" | "points") => setFocusRequest({ field });
  const titleRef = useRef<HTMLInputElement>(null),
    bodyRef = useRef<HTMLTextAreaElement>(null),
    pointsRef = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (!focusRequest || handledFocus.current === focusRequest) return;
    handledFocus.current = focusRequest;
    const field = focusRequest.field;
    (field === "title" ? titleRef.current : field === "body" ? bodyRef.current : pointsRef.current)?.focus();
  }, [focusRequest, selected]);
  function update(field: "title" | "body" | "points", value: string) {
    setItems((previous) => previous.map((entry) => (entry.id === selected ? { ...entry, [field]: value } : entry)));
    setNotice("");
    setInvalid(false);
  }
  function add(kind: Section["kind"]) {
    const id = crypto.randomUUID();
    setItems((previous) => [...previous, { id, kind, title: "", body: "", points: "" }]);
    setSelected(id);
    setInvalid(false);
    setNotice("");
    setFocusField("title");
  }
  const invalidPoints = (section: Section) =>
    section.kind === "assessment" &&
    section.points !== "" &&
    (!Number.isSafeInteger(Number(section.points)) || Number(section.points) <= 0);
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
    setSaved(items);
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
    <PageFrame width="wide" aria-labelledby="editor-title">
      <PageHeader
        titleId="editor-title"
        title="Learning content editor"
        eyebrow="Example authoring"
        subtitle="Build and order class content and assessments. Saving a draft does not publish it."
        actions={<StatusBadge tone="neutral">Draft</StatusBadge>}
      />
      <div className="mt-6">
        <StudioLayout
          toolbar={
            <>
              <Button variant="outline" onClick={() => add("content")}>
                Add content
              </Button>
              <Button variant="outline" onClick={() => add("assessment")}>
                Add assessment
              </Button>
            </>
          }
          navigationLabel="Content sections"
          canvasLabel="Content editor"
          inspectorLabel="Content preview"
          navigation={
            <Stack>
              <Typography as="h2" variant="subheading">
                Content sections
              </Typography>
              <ul>
                {items.map((entry) => (
                  <li key={entry.id}>
                    <MasterDetailListItem
                      title={entry.title || "Untitled section"}
                      selected={entry.id === selected}
                      onSelect={() => {
                        setSelected(entry.id);
                        setInvalid(false);
                      }}
                    />
                  </li>
                ))}
              </ul>
              <Inline>
                <Button variant="outline" size="sm" disabled={index === 0} onClick={() => move(-1)}>
                  Move up
                </Button>
                <Button variant="outline" size="sm" disabled={index === items.length - 1} onClick={() => move(1)}>
                  Move down
                </Button>
              </Inline>
            </Stack>
          }
          canvas={
            <Stack gap="relaxed">
              <Inline justify="between">
                <Typography as="h2" variant="section">
                  Edit section
                </Typography>
                <StatusBadge tone="neutral">
                  {item.kind === "assessment" ? "Assessment" : "Learning content"}
                </StatusBadge>
              </Inline>
              <Field
                label="Section title"
                required
                error={invalid && !item.title.trim() ? "Enter a section title." : undefined}
              >
                <Input ref={titleRef} value={item.title} onChange={(event) => update("title", event.target.value)} />
              </Field>
              <Field
                label={item.kind === "assessment" ? "Assessment prompt" : "Learning content"}
                required={item.kind === "assessment"}
                error={
                  invalid && item.kind === "assessment" && !item.body.trim() ? "Enter an assessment prompt." : undefined
                }
              >
                <Textarea
                  ref={bodyRef}
                  rows={6}
                  value={item.body}
                  onChange={(event) => update("body", event.target.value)}
                />
              </Field>
              {item.kind === "assessment" && (
                <Field
                  label="Possible points"
                  description="Optional. Non-credit learning can still use assessment scores."
                  error={invalid && invalidPoints(item) ? "Enter a positive whole number or leave blank." : undefined}
                >
                  <Input
                    ref={pointsRef}
                    type="number"
                    min={1}
                    value={item.points}
                    onChange={(event) => update("points", event.target.value)}
                  />
                </Field>
              )}
              <div className="border-t border-border pt-4">
                <Stack>
                  {notice && <WorkspaceNotice tone="success">{notice}</WorkspaceNotice>}
                  <Typography as="p" variant="caption" tone="muted">
                    {dirty ? "Unsaved changes" : "Draft up to date"} · Applies to all content sections
                  </Typography>
                  <ActionFooter layout="inline">
                    <Button disabled={!dirty} onClick={save}>
                      Save draft
                    </Button>
                    <Button variant="outline" disabled={!dirty} onClick={() => setDiscard(true)}>
                      Discard changes
                    </Button>
                  </ActionFooter>
                </Stack>
              </div>
            </Stack>
          }
          inspector={
            <Stack>
              <Typography as="h2" variant="subheading">
                Learner preview
              </Typography>
              <Surface tone="editorial" padding="standard">
                <Stack>
                  <Typography as="h3" variant="section">
                    {item.title || "Untitled section"}
                  </Typography>
                  <Typography as="p" variant="reading">
                    {item.body || "Content preview appears here."}
                  </Typography>
                  {item.kind === "assessment" && (
                    <>
                      <Typography as="p" variant="caption" tone="muted">
                        {item.points && !invalidPoints(item) ? item.points + " possible points" : "Unscored reflection"}
                      </Typography>
                      <Field label="Example response">
                        <Textarea readOnly placeholder="Learner response appears here" />
                      </Field>
                    </>
                  )}
                </Stack>
              </Surface>
            </Stack>
          }
        />
        <ActionDialog
          title="Discard draft changes?"
          description="Restore the last saved example draft, including its section order."
          confirmLabel="Discard changes"
          destructive
          open={discard}
          onClose={() => setDiscard(false)}
          onConfirm={() => {
            setItems(saved);
            if (!saved.some((entry) => entry.id === selected)) setSelected(saved[0]!.id);
            setNotice("");
            setInvalid(false);
            setDiscard(false);
            setFocusField("title");
          }}
        />
      </div>
    </PageFrame>
  );
}
export const Interactive: Story = {
  render: () => <Editor />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const navigation = within(canvas.getByRole("region", { name: "Content sections" }));
    await expect(
      within(canvas.getByRole("region", { name: "Content editor" })).getByRole("button", { name: "Save draft" }),
    ).toBeVisible();
    await userEvent.click(navigation.getByRole("button", { name: "Practice activity" }));
    const title = canvas.getByRole("textbox", { name: /Section title/ });
    await userEvent.clear(title);
    await userEvent.type(title, "Evidence practice");
    await expect(
      within(canvas.getByRole("complementary", { name: "Content preview" })).getByRole("heading", {
        name: "Evidence practice",
      }),
    ).toBeVisible();
    await userEvent.click(navigation.getByRole("button", { name: "Move up" }));
    await expect(navigation.getAllByRole("listitem")[0]).toHaveTextContent("Evidence practice");
    await userEvent.click(canvas.getByRole("button", { name: "Save draft" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Example content draft saved.");
    await expect(canvas.getByRole("button", { name: "Save draft" })).toBeDisabled();
  },
};
export const VisualReview: Story = { render: () => <Editor /> };

export const AuthorAssessment: Story = {
  render: () => <Editor />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Add assessment" }));
    const title = canvas.getByRole("textbox", { name: /Section title/ });
    await expect(title).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: "Save draft" }));
    await expect(title).toHaveFocus();
    await expect(title).toHaveAttribute("aria-invalid", "true");
    await userEvent.type(title, "Source comparison");
    const prompt = canvas.getByRole("textbox", { name: /Assessment prompt/ });
    await userEvent.type(prompt, "Compare two independent sources.");
    const points = canvas.getByRole("spinbutton", { name: /Possible points/ });
    await userEvent.type(points, "15");
    await expect(
      within(canvas.getByRole("complementary", { name: "Content preview" })).getByText("15 possible points"),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Save draft" }));
    await expect(canvas.getByRole("button", { name: "Save draft" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Add content" }));
    await userEvent.type(canvas.getByRole("textbox", { name: /Section title/ }), "Unsaved content");
    await userEvent.click(canvas.getByRole("button", { name: "Discard changes" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Discard draft changes?" })).getByRole("button", {
        name: "Discard changes",
      }),
    );
    await expect(canvas.queryByRole("button", { name: "Unsaved content" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Source comparison" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Save draft" })).toBeDisabled();
  },
};
export const AssessmentVisualReview: Story = {
  render: () => <Editor />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Practice activity" }));
  },
};
