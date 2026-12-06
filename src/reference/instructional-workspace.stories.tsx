import { useLayoutEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionFooter,
  Button,
  ContentTabs,
  DashboardProgress,
  Field,
  InstructionalMedia,
  Inline,
  MasterDetailListItem,
  PageFrame,
  PageHeader,
  ProductIcon,
  Stack,
  StatusBadge,
  Surface,
  Textarea,
  Typography,
  WorkspaceNotice,
  type InstructionalMediaState,
} from "../index";
import { exampleRecording } from "./fixtures/example-media";
import { tokenColor } from "../testing/token-color";

const meta = {
  title: "06 Page archetypes/Instructional workspace",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const lessons = [
  {
    id: "intro",
    title: "Recognize reliable information",
    duration: "20 minutes",
    summary: "Compare the source, evidence and date of a claim before sharing it.",
    prompt: "Write down two questions you would ask about a new source.",
  },
  {
    id: "practice",
    title: "Practice evaluating a claim",
    duration: "25 minutes",
    summary: "Apply those questions to a sample message and explain your conclusion.",
    prompt: "Describe how you would verify the message before forwarding it.",
  },
];
function LearningWorkspace({ recorded = false }: { recorded?: boolean }) {
  const [media, setMedia] = useState<InstructionalMediaState>({ kind: "idle" });
  const [lessonId, setLessonId] = useState(lessons[0]!.id);
  const [tab, setTab] = useState("lesson");
  const [completed, setCompleted] = useState<ReadonlySet<string>>(new Set());
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const lesson = lessons.find((item) => item.id === lessonId)!;
  const answer = answers[lessonId] ?? "";
  const nextLesson = lessons[lessons.indexOf(lesson) + 1];
  const lessonHeading = useRef<HTMLHeadingElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [arrival, setArrival] = useState<{ kind: "lesson" | "panel" } | null>(null);
  const handledArrival = useRef<typeof arrival>(null);
  useLayoutEffect(() => {
    if (!arrival || handledArrival.current === arrival) return;
    handledArrival.current = arrival;
    const target =
      arrival.kind === "lesson"
        ? lessonHeading.current
        : content.current?.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])');
    target?.focus();
  }, [arrival, lessonId, tab]);
  const openContent = (id: string) => {
    setTab(id);
    setArrival({ kind: "panel" });
  };
  const selectLesson = (id: string, focus = false) => {
    setLessonId(id);
    setTab("lesson");
    setNotice("");
    setMedia({ kind: "idle" });
    if (focus) setArrival({ kind: "lesson" });
  };
  return (
    <PageFrame width="wide" aria-labelledby="class-title">
      <PageHeader
        titleId="class-title"
        eyebrow="Example learning experience"
        title="Digital information skills"
        subtitle="Class information · Independent learning · Introductory program"
        actions={
          <StatusBadge tone={completed.size === lessons.length ? "success" : "neutral"}>
            {completed.size} of {lessons.length} complete
          </StatusBadge>
        }
      >
        <div className="mt-4 max-w-md">
          <DashboardProgress label="Class progress" value={completed.size} max={lessons.length} />
        </div>
      </PageHeader>
      <div className="mt-6 grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(14rem,18rem)_minmax(0,1fr)]">
        <section aria-labelledby="lesson-list-title" className="min-w-0 border border-border bg-card">
          <Typography id="lesson-list-title" as="h2" variant="section" className="border-b border-border p-4">
            Class lessons
          </Typography>
          <ul>
            {lessons.map((item) => (
              <li key={item.id}>
                <MasterDetailListItem
                  title={item.title}
                  description={item.duration}
                  selected={item.id === lessonId}
                  onSelect={() => selectLesson(item.id)}
                  status={completed.has(item.id) ? <StatusBadge tone="success">Complete</StatusBadge> : undefined}
                />
              </li>
            ))}
          </ul>
        </section>
        <Stack gap="relaxed">
          <Surface tone="editorial" padding="relaxed">
            <Stack gap="standard">
              <Inline align="center">
                <ProductIcon name="class" size="emphasis" />
                <Typography as="p" variant="caption" tone="muted">
                  Lesson {lessons.indexOf(lesson) + 1} of {lessons.length} · {lesson.duration}
                </Typography>
              </Inline>
              <h2
                ref={lessonHeading}
                tabIndex={-1}
                className="v7-type text-balance focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
                data-type="section"
              >
                {lesson.title}
              </h2>
              <Typography as="p" variant="reading">
                {lesson.summary}
              </Typography>
            </Stack>
          </Surface>
          {notice && (
            <WorkspaceNotice tone="success" onDismiss={() => setNotice("")}>
              {notice}
            </WorkspaceNotice>
          )}
          {recorded && (
            <InstructionalMedia
              title={lesson.title + " recording"}
              state={media}
              presentation="learning"
              onActivate={() => setMedia(exampleRecording)}
              onError={() => setMedia({ kind: "error", message: "Recording could not be played." })}
            />
          )}
          <div ref={content} className="min-w-0">
            <ContentTabs
              label="Lesson content"
              selected={tab}
              onChange={setTab}
              tabs={[
                {
                  id: "lesson",
                  label: "Lesson",
                  content: (
                    <Stack gap="relaxed">
                      <Surface tone="plain" padding="none">
                        <Stack gap="relaxed">
                          <Typography as="h3" variant="subheading">
                            Learning material
                          </Typography>
                          <Typography as="p" variant="reading">
                            Check who produced the information, what evidence is offered, and when it was published.
                            Compare independent sources before drawing a conclusion.
                          </Typography>
                          <Typography as="p" variant="body" tone="muted">
                            The written material is available independently of recording playback.
                          </Typography>
                          <Inline>
                            <Button size="lg" onClick={() => openContent("activity")}>
                              Start activity
                            </Button>
                            <Button variant="outline" size="lg" onClick={() => openContent("resources")}>
                              View resources
                            </Button>
                          </Inline>
                        </Stack>
                      </Surface>
                    </Stack>
                  ),
                },
                {
                  id: "activity",
                  label: "Activity",
                  content: (
                    <Stack gap="relaxed">
                      <Typography as="h3" variant="subheading">
                        Reflection
                      </Typography>
                      <form
                        onSubmit={(event) => {
                          event.preventDefault();
                          setSaved((previous) => ({ ...previous, [lessonId]: answer }));
                          setNotice("Reflection saved.");
                        }}
                      >
                        <Field label="Your reflection" description={lesson.prompt}>
                          <Textarea
                            value={answer}
                            onChange={(event) => {
                              setAnswers((previous) => ({ ...previous, [lessonId]: event.target.value }));
                              setNotice("");
                            }}
                          />
                        </Field>
                        <ActionFooter>
                          <Button type="submit" disabled={!answer.trim() || saved[lessonId] === answer}>
                            Save reflection
                          </Button>
                        </ActionFooter>
                      </form>
                    </Stack>
                  ),
                },
                {
                  id: "resources",
                  label: "Resources",
                  content: (
                    <Stack>
                      <Typography as="h3" variant="subheading">
                        Source evaluation checklist
                      </Typography>
                      <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed">
                        <li>Identify the publisher.</li>
                        <li>Check the date.</li>
                        <li>Compare the supporting evidence.</li>
                      </ul>
                    </Stack>
                  ),
                },
              ]}
            />
          </div>
          <div className="border-t border-border pt-4">
            <Inline justify="between">
              <Typography variant="body" tone="muted">
                {completed.has(lessonId)
                  ? "Lesson completed"
                  : saved[lessonId]?.trim() && saved[lessonId] === answer
                    ? "Ready to mark complete"
                    : "Save your reflection before marking this lesson complete."}
              </Typography>
              <Button
                size="lg"
                disabled={completed.has(lessonId) || !saved[lessonId]?.trim() || saved[lessonId] !== answer}
                onClick={() => {
                  setCompleted((previous) => new Set([...previous, lessonId]));
                  setNotice("Lesson marked complete.");
                }}
              >
                Mark lesson complete
              </Button>
              {completed.has(lessonId) && nextLesson && (
                <Button size="lg" variant="outline" onClick={() => selectLesson(nextLesson.id, true)}>
                  Next lesson
                </Button>
              )}
            </Inline>
          </div>
        </Stack>
      </div>
    </PageFrame>
  );
}
export const Interactive: Story = {
  render: () => <LearningWorkspace />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Digital information skills");
    const orientation = canvasElement.querySelector('[data-tone="editorial"]');
    await expect(orientation).not.toBeNull();
    await expect(orientation).toHaveStyle({
      backgroundColor: tokenColor(canvasElement, "--editorial-surface"),
      borderColor: tokenColor(canvasElement, "--editorial-border"),
    });
    const tablist = within(canvas.getByRole("tablist", { name: "Lesson content" }));
    const lesson = tablist.getByRole("tab", { name: "Lesson" });
    canvas.getByRole("button", { name: "View resources" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("tabpanel", { name: "Resources" })).toHaveFocus();
    await userEvent.click(lesson);
    canvas.getByRole("button", { name: "Start activity" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("tabpanel", { name: "Activity" })).toHaveFocus();
    await userEvent.click(lesson);
    lesson.focus();
    await userEvent.keyboard(getComputedStyle(lesson).direction === "rtl" ? "{ArrowLeft}" : "{ArrowRight}");
    const activity = tablist.getByRole("tab", { name: "Activity" });
    await expect(activity).toHaveFocus();
    await expect(activity).toHaveAttribute("aria-selected", "true");
    const panel = within(canvas.getByRole("tabpanel", { name: "Activity" }));
    await userEvent.type(
      panel.getByRole("textbox", { name: "Your reflection" }),
      "Who published this? What evidence supports it?",
    );
    await userEvent.click(panel.getByRole("button", { name: "Save reflection" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Reflection saved.");
    await userEvent.click(canvas.getByRole("button", { name: "Mark lesson complete" }));
    await expect(canvas.getByText("1 of 2 complete")).toBeVisible();
    await expect(canvas.getByRole("progressbar", { name: "Class progress" })).toHaveAttribute("aria-valuenow", "1");
    canvas.getByRole("button", { name: "Next lesson" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("heading", { name: "Practice evaluating a claim" })).toHaveFocus();
    await expect(canvas.getByRole("tab", { name: "Lesson" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(canvas.getByRole("tab", { name: "Activity" }));
    await expect(canvas.getByRole("textbox", { name: "Your reflection" })).toHaveValue("");
    await userEvent.click(canvas.getByRole("button", { name: /Recognize reliable information/ }));
    await userEvent.click(canvas.getByRole("tab", { name: "Activity" }));
    await expect(canvas.getByRole("textbox", { name: "Your reflection" })).toHaveValue(
      "Who published this? What evidence supports it?",
    );
  },
};
export const VisualReview: Story = { render: () => <LearningWorkspace /> };

export const RecordedLearning: Story = {
  render: () => <LearningWorkspace recorded />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector("video")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Open recording" }));
    await expect(canvasElement.querySelector("video")).toBeInTheDocument();
    await expect(canvas.getByText("0 of 2 complete")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /Practice evaluating a claim/ }));
    await expect(canvasElement.querySelector("video")).toBeNull();
    await expect(canvas.getByRole("button", { name: "Open recording" })).toBeVisible();
  },
};
export const RecordedVisualReview: Story = { render: () => <LearningWorkspace recorded /> };
