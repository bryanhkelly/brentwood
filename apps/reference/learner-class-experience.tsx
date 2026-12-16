import { useState, type ReactNode } from "react";
import {
  Button,
  Field,
  LearnerClassPage,
  Link,
  Notice,
  Panel,
  Questionnaire,
  Stack,
  Textarea,
  Typography,
  type QuestionResponseValue,
} from "@becomuna/brentwood";
import { pilotClass, pilotLessonContent, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { exampleRecording } from "../../src/reference/fixtures/example-media";
import {
  exampleClassArtwork,
  exampleDigitalSkillsCover,
  examplePortrait,
} from "../../src/reference/fixtures/example-record-images";
import { pilotKnowledgeChecks } from "./pilot-class-content";
import { assignmentStatus, releasedGrade } from "./assignment-state";
import { assessmentTitle } from "./assessment-state";
import { ClassDiscussionThreads } from "./class-discussion-threads";
import { LearnerResources } from "./resources";
import { InstitutionalCurriculum } from "./class-materials";
import { ContextCalendar } from "./calendar";
import { assignmentPath, classPath, classWorkPath, routes } from "./routes";
import { navigate } from "./reference-navigation";
import { completeActivity, instructorFor, progress, saveNote, type PilotState } from "./state";

export function ClassExperience({
  state,
  update,
  lessonId,
  tab = "overview",
  storageFailed,
  focused,
  onMessageInstructor,
  onGetHelp,
  virtualSession,
  workspace,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  /** Whose Class page this is; discussions take part as this workspace. */
  workspace: string;
  virtualSession?: { stage: ReactNode; tools: ReactNode };
  lessonId?: string;
  tab?: string;
  storageFailed: boolean;
  focused: boolean;
  onMessageInstructor: () => void;
  onGetHelp: () => void;
}) {
  const [initialLesson] = useState(
    () => pilotLessons.find((item) => !state.completed.includes(item.id))?.id ?? "intro",
  );
  const selected = lessonId ?? initialLesson;
  const lesson = pilotLessons.find((item) => item.id === selected) ?? pilotLessons[0]!;
  const draft = state.notes[lesson.id] ?? "";
  const done = state.completed.includes(lesson.id);
  const [recordingLesson, setRecordingLesson] = useState<string>();
  const [virtualTab, setVirtualTab] = useState("overview");
  const content = pilotLessonContent[lesson.id]!;
  const check = pilotKnowledgeChecks[lesson.id]!;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [reviewing, setReviewing] = useState<Record<string, boolean>>({});
  const [checked, setChecked] = useState<Record<string, string>>({});
  const [activeCheckpoint, setActiveCheckpoint] = useState<{ lessonId: string; id: string }>();
  const [completedCheckpoints, setCompletedCheckpoints] = useState<readonly string[]>([]);
  const [submittedCheckpoints, setSubmittedCheckpoints] = useState<readonly string[]>([]);
  const [checkpointResponses, setCheckpointResponses] = useState<Record<string, QuestionResponseValue>>({});
  const checkpointId = "recording-check-" + lesson.id;
  const checkpointQuestionId = "recording-question-" + lesson.id;
  const checkpointResponse = checkpointResponses[checkpointQuestionId] ?? "";
  const checkpointSubmitted = submittedCheckpoints.includes(checkpointId);
  return (
    <LearnerClassPage
      focused={focused}
      state={{
        kind: "ready",
        title: pilotClass.title,
        description: pilotClass.description,
        imageSrc: exampleClassArtwork,
        coverImageSrc: exampleDigitalSkillsCover,
        instructors: [
          {
            ...instructorFor(state),
            photoSrc: examplePortrait,
            profileAllowed: true,
            profileHref: "#/people/teacher",
            messageAllowed: true,
          },
        ],
        headerMetadata: [{ label: "Sessions", value: String(pilotLessons.length) }],
        session: virtualSession
          ? { title: "Virtual class session", description: "Virtual class delivery" }
          : { title: lesson.title, detail: lesson.detail, description: content.introduction },
        delivery: virtualSession
          ? {
              kind: "live",
              session: {
                title: "Virtual class session",
                provider: { id: "classroom", label: "Becomuna" },
                state: { kind: "ready" },
              },
            }
          : {
              kind: "recorded",
              media: {
                title: lesson.title + " recording preview",
                state:
                  recordingLesson === lesson.id
                    ? exampleRecording
                    : {
                        kind: "idle",
                        description: "Sample media player. The original lesson recording is not available.",
                      },
                onActivate: () => setRecordingLesson(lesson.id),
                chapters: [
                  { id: "lesson-source", title: "Inspect the source", startTime: 0 },
                  { id: "lesson-evidence", title: "Compare the evidence", startTime: 1 },
                ],
                transcript: [
                  {
                    id: "lesson-source",
                    text: "Identify the publisher, evidence and publication date.",
                    startTime: 0,
                  },
                  {
                    id: "lesson-evidence",
                    text: "Compare independent sources before drawing a conclusion.",
                    startTime: 1,
                  },
                ],
              },
              knowledgeCheck: {
                checkpoints: [
                  {
                    id: checkpointId,
                    title: "Recording knowledge check",
                    seconds: 0.5,
                    timecodeOrigin: "manual",
                    presentation: "inline",
                    questions: [
                      {
                        id: checkpointQuestionId,
                        title: check.question,
                        required: true,
                        response: {
                          kind: "single-choice",
                          options: check.options.map((option, index) => ({ id: String(index), label: option })),
                        },
                        explanation: checkpointSubmitted ? (
                          <Typography as="p">{check.explanation}</Typography>
                        ) : undefined,
                      },
                    ],
                  },
                ],
                activeCheckpointId: activeCheckpoint?.lessonId === lesson.id ? activeCheckpoint.id : undefined,
                onActiveCheckpointChange: (id) => setActiveCheckpoint(id ? { lessonId: lesson.id, id } : undefined),
                completedCheckpointIds: completedCheckpoints,
                submittedCheckpointIds: submittedCheckpoints,
                responses: checkpointResponses,
                onResponseChange: (id, value) => setCheckpointResponses((current) => ({ ...current, [id]: value })),
                errors: checkpointResponse
                  ? {}
                  : { [checkpointQuestionId]: "Choose an answer before submitting the recording check." },
                onSubmitCheckpoint: (id) => {
                  setSubmittedCheckpoints((current) => [...new Set([...current, id])]);
                  setCompletedCheckpoints((current) => [...new Set([...current, id])]);
                },
              },
            },
        liveClassroom: virtualSession?.stage,
        sessionActions: !virtualSession && (
          <Button disabled={done} onClick={() => update(completeActivity(state, lesson.id))}>
            {done ? "Activity completed" : "Mark activity complete"}
          </Button>
        ),
        lessonTools: virtualSession ? (
          virtualSession.tools
        ) : (
          <Panel title="Class support">
            <Stack gap="compact">
              <Button variant="ghost" onClick={onMessageInstructor}>
                Contact your instructor
              </Button>
              <Link href={"#" + classPath(pilotClass.id, { lesson: lesson.id, tab: "calendar" })}>
                View class calendar
              </Link>
              <Link href={"#" + routes.virtualMeeting.path}>Join virtual meeting</Link>
              <Typography as="p" variant="caption" tone="muted">
                Virtual class delivery
              </Typography>
            </Stack>
          </Panel>
        ),
        activities: virtualSession
          ? []
          : pilotLessons.map((item) => ({
              ...item,
              href: "#" + classPath(pilotClass.id, { lesson: item.id, tab: "overview" }),
              state: state.completed.includes(item.id) ? "complete" : "available",
              openAllowed: true,
            })),
        selectedActivityId: selected,
        progress: { label: "Class progress", ...progress(state) },
        sessionTabId: "overview",
        selectedTab: virtualSession ? virtualTab : tab,
        tabs: [
          {
            id: "overview",
            label: "Overview",
            content: (
              <Stack>
                <Panel title="Learning objectives">
                  <Stack gap="compact">
                    {content.objectives.map((objective) => (
                      <Typography as="p" key={objective}>
                        {objective}
                      </Typography>
                    ))}
                  </Stack>
                </Panel>
                <Panel title="Guided practice">
                  <Typography as="p">{content.practice}</Typography>
                </Panel>
              </Stack>
            ),
          },
          {
            id: "transcript",
            label: "Transcript",
            content: (
              <Stack>
                <Panel title="Instructor reading">
                  <Stack>
                    <Typography as="p">{content.introduction}</Typography>
                    {content.objectives.map((objective) => (
                      <Typography key={objective} as="p">
                        {objective}.
                      </Typography>
                    ))}
                    <Typography as="p">{content.practice}</Typography>
                  </Stack>
                </Panel>
                <Notice>This original lesson reading is not a transcript of the sample video.</Notice>
              </Stack>
            ),
          },
          {
            id: "assignments",
            label: "Assignments",
            content: (
              <Panel title="Class assignments">
                <Stack>
                  {state.assignments
                    .filter((record) => record.state === "published")
                    .map((record) => (
                      <Stack key={record.id} gap="compact">
                        <Link href={"#" + classWorkPath(assignmentPath(record.id), lesson.id)} variant="entity">
                          {record.title}
                        </Link>
                        <Typography as="p" tone="muted" variant="caption">
                          {assignmentStatus(record)} · {record.max} points
                          {record.dueDate ? " · Due " + record.dueDate : ""}
                        </Typography>
                        {releasedGrade(record) && (
                          <Typography as="p">
                            Released result: {releasedGrade(record)?.points} / {record.max}
                          </Typography>
                        )}
                      </Stack>
                    ))}
                </Stack>
              </Panel>
            ),
          },
          {
            id: "assessments",
            label: "Assessments",
            content: (
              <Stack gap="relaxed">
                <Questionnaire
                  title="Practice knowledge check"
                  description="Self-check only. No grade or credit is awarded."
                  experience="knowledge-check"
                  delivery="single-page"
                  questions={[
                    {
                      id: "practice-" + lesson.id,
                      title: check.question,
                      required: true,
                      response: {
                        kind: "single-choice",
                        options: check.options.map((option, index) => ({ id: String(index), label: option })),
                      },
                    },
                  ]}
                  responses={{ ["practice-" + lesson.id]: answers[lesson.id] ?? "" }}
                  onResponseChange={(_, value) => {
                    setAnswers((prior) => ({ ...prior, [lesson.id]: typeof value === "string" ? value : "" }));
                    setReviewing((prior) => ({ ...prior, [lesson.id]: false }));
                    setChecked((prior) => ({ ...prior, [lesson.id]: "" }));
                  }}
                  errors={answers[lesson.id] ? {} : { ["practice-" + lesson.id]: "Choose an answer before checking." }}
                  review={!!reviewing[lesson.id]}
                  onReviewChange={(next) => {
                    setReviewing((prior) => ({ ...prior, [lesson.id]: next }));
                    if (!next) setChecked((prior) => ({ ...prior, [lesson.id]: "" }));
                  }}
                  submitted={!!checked[lesson.id] && Number(checked[lesson.id]) === check.correct}
                  reviewLabel="Review answer"
                  submitLabel="Check answer"
                  onSubmit={() => setChecked((prior) => ({ ...prior, [lesson.id]: answers[lesson.id] ?? "" }))}
                  actions={
                    checked[lesson.id] && Number(checked[lesson.id]) !== check.correct ? (
                      <Notice tone="info">Try again. {check.explanation}</Notice>
                    ) : undefined
                  }
                  completion={<Notice tone="success">Correct. {check.explanation}</Notice>}
                />
                <Panel title="Class assessments">
                  {state.assessment.stage === "open" && state.assessment.access ? (
                    <Stack gap="compact">
                      <Link href={"#" + classWorkPath(routes.assessmentAttempt.path, lesson.id)} variant="entity">
                        {assessmentTitle}
                      </Link>
                      <Typography as="p" tone="muted">
                        {state.assessment.released
                          ? "Released result: " + state.assessment.score + " / 5"
                          : state.assessment.attempt === "submitted"
                            ? "Submitted"
                            : state.assessment.attempt === "in_progress"
                              ? "In progress"
                              : "Available"}
                      </Typography>
                    </Stack>
                  ) : (
                    <Notice>No graded assessments are available to you yet.</Notice>
                  )}
                </Panel>
              </Stack>
            ),
          },
          {
            id: "discussions",
            label: "Discussions",
            content: (
              <ClassDiscussionThreads
                state={state}
                update={update}
                storageFailed={storageFailed}
                classId={pilotClass.id}
                workspace={workspace}
              />
            ),
          },
          {
            id: "resources",
            label: "Resources",
            content: (
              <Stack gap="relaxed">
                <LearnerResources state={state} lesson={lesson.id} />
                <InstitutionalCurriculum state={state} />
              </Stack>
            ),
          },
          {
            id: "calendar",
            label: "Calendar",
            content: <ContextCalendar state={state} persona="dashboard" scope="class" />,
          },
          {
            id: "notes",
            label: "My notes",
            content: (
              <Stack>
                <Panel title="Reflection prompt">
                  <Typography as="p">{content.practice}</Typography>
                </Panel>
                <Field label="Session notes">
                  <Textarea
                    value={draft}
                    onChange={(event) => update(saveNote(state, lesson.id, event.target.value))}
                  />
                </Field>
                <Typography as="p" variant="caption" tone="muted">
                  Notes save automatically on this device.
                </Typography>
                <Button variant="outline" onClick={() => update(saveNote(state, lesson.id, draft))}>
                  Save notes
                </Button>
                {storageFailed && (
                  <Notice tone="attention">Notes are in memory only. Retry saving before leaving.</Notice>
                )}
                {!storageFailed && state.notes[lesson.id] !== undefined && (
                  <Typography as="p" role="status">
                    Notes saved.
                  </Typography>
                )}
              </Stack>
            ),
          },
        ],
      }}
      onSelectActivity={(id) => navigate(classPath(pilotClass.id, { lesson: id, tab: "overview" }))}
      onTabChange={(id) =>
        virtualSession ? setVirtualTab(id) : navigate(classPath(pilotClass.id, { lesson: lesson.id, tab: id }))
      }
      onOpenInstructor={() => navigate("/people/teacher")}
      onMessageInstructor={onMessageInstructor}
      onGetHelp={onGetHelp}
    />
  );
}
