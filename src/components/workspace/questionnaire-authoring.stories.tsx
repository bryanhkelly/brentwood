import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  Field,
  Input,
  Notice,
  Questionnaire,
  QuestionnaireAuthoring,
  RecordFacts,
  StatusBadge,
  type QuestionDefinition,
  type QuestionResponseKind,
  type QuestionResponseValue,
  type QuestionnaireSection,
} from "../../index";
import { deferredContentLoaded } from "../../testing/deferred-content";

const meta = {
  title: "03 Components/Questionnaire authoring",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const responseKindLabels: Readonly<Record<QuestionResponseKind, string>> = {
  "short-text": "Short text",
  "long-text": "Long text",
  "rich-text": "Rich text",
  "single-choice": "Single choice",
  "multiple-choice": "Multiple choice",
  "true-false": "True or false",
  numeric: "Numeric",
  rating: "Rating scale",
  likert: "Likert scale",
  date: "Date",
  time: "Time",
  "date-time": "Date and time",
  file: "File upload",
  "media-response": "Media response",
  "image-choice": "Image-based choice",
  matrix: "Matrix",
  ranking: "Ranking",
  matching: "Matching",
  ordering: "Ordering",
  "fill-blank": "Fill in the blank",
  composite: "Composite",
};

const initialQuestions: readonly QuestionDefinition[] = [
  {
    id: "source-evaluation",
    title: "How would you verify a claim encountered online?",
    instructions: "Describe the evidence and original source you would consult.",
    required: true,
    answerKey: "Credit independent evidence, provenance and a clear explanation.",
    evaluationCriteria: "Use the supplied source-evaluation rubric.",
    provenance: {
      origin: "external",
      learningObjectives: ["Evaluate digital information"],
      sourceReferences: [{ id: "lesson-2", label: "Lesson 2 · Source evaluation" }],
      difficulty: "Intermediate",
      reviewStatus: "Reviewed by instructional design",
      approvalStatus: "Approved for this fictional preview",
    },
    response: { kind: "long-text", rows: 5 },
  },
  {
    id: "confidence",
    title: "How confident are you about the next step?",
    response: { kind: "rating", scale: { min: 1, max: 5 } },
  },
];

function AuthoringExample({ experience = "assessment" }: { experience?: "assessment" | "survey" }) {
  const [questions, setQuestions] = useState<readonly QuestionDefinition[]>(initialQuestions);
  const [sections, setSections] = useState<readonly QuestionnaireSection[]>([
    { id: "main", title: "Source evaluation", questionIds: initialQuestions.map((question) => question.id) },
  ]);
  const [selected, setSelected] = useState(initialQuestions[0]!.id);
  const [title, setTitle] = useState("Digital information skills assessment");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [bankOpen, setBankOpen] = useState(false);
  const [review, setReview] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [responses, setResponses] = useState<Record<string, QuestionResponseValue>>({});
  const [rule, setRule] = useState("Show the follow-up when the participant requests support.");
  function addQuestion() {
    const id = "question-" + (questions.length + 1);
    setQuestions((current) => [...current, { id, title: "New question", response: { kind: "short-text" } }]);
    setSections((current) =>
      current.map((section, index) =>
        index === 0 ? { ...section, questionIds: [...section.questionIds, id] } : section,
      ),
    );
    setSelected(id);
  }
  function reuseQuestion() {
    const id = "reused-" + (questions.length + 1);
    const source = initialQuestions[0]!;
    setQuestions((current) => [
      ...current,
      { ...source, id, title: "Reused source evaluation", provenance: { ...source.provenance, origin: "manual" } },
    ]);
    setSections((current) =>
      current.map((section, index) =>
        index === 0 ? { ...section, questionIds: [...section.questionIds, id] } : section,
      ),
    );
    setSelected(id);
    setBankOpen(false);
  }
  return (
    <QuestionnaireAuthoring
      title={title}
      experience={experience}
      status={<StatusBadge tone="neutral">Draft</StatusBadge>}
      questions={questions}
      sections={sections}
      selectedQuestionId={selected}
      onSelectedQuestionChange={setSelected}
      onQuestionsChange={setQuestions}
      onSectionsChange={setSections}
      onAddQuestion={addQuestion}
      onAddSection={() => {
        const id = "section-" + (sections.length + 1);
        setSections((current) => [...current, { id, title: "Additional section", questionIds: [] }]);
      }}
      onOpenQuestionBank={() => setBankOpen((open) => !open)}
      questionBank={
        bankOpen ? (
          <Button variant="outline" onClick={reuseQuestion}>
            Reuse approved source-evaluation question
          </Button>
        ) : undefined
      }
      onPreview={() => setPreviewOpen((open) => !open)}
      previewOpen={previewOpen}
      preview={
        <Questionnaire
          title={title}
          experience={experience}
          delivery="single-page"
          questions={questions}
          sections={sections}
          responses={responses}
          onResponseChange={(id, value) => setResponses((current) => ({ ...current, [id]: value }))}
          review={review}
          onReviewChange={setReview}
          submitted={submitted}
          onSubmit={() => setSubmitted(true)}
        />
      }
      publicationReadiness={
        <Notice>Example readiness: two reviewed questions; publication remains application-owned.</Notice>
      }
      responseKindLabels={responseKindLabels}
      identityAndInstructions={
        <Field label="Questionnaire identity">
          <Input value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
      }
      supportingMaterials={
        <Notice>
          Lesson 2 reading, transcript and source-evaluation worksheet are linked by the owning application.
        </Notice>
      }
      conditionalVisibility={
        <Field
          label="Conditional visibility rule"
          description="Presentation only; the application evaluates this rule."
        >
          <Input value={rule} onChange={(event) => setRule(event.target.value)} />
        </Field>
      }
      assessmentConfiguration={
        <RecordFacts
          items={[
            { label: "Attempts", value: "2" },
            { label: "Review", value: "Required before release" },
          ]}
        />
      }
    />
  );
}

export const AuthorEditReuseAndParticipantPreview: Story = {
  render: () => <AuthoringExample />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    const title = await canvas.findByRole("textbox", { name: "Question title(required)" });
    await userEvent.clear(title);
    await userEvent.type(title, "Revised source question");
    await expect(title).toHaveValue("Revised source question");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Response type" }), "single-choice");
    await expect(canvas.getByRole("textbox", { name: "Answer options, one per line" })).toBeVisible();
    await expect(canvas.getByLabelText("Where this question came from")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Question bank" }));
    await userEvent.click(canvas.getByRole("button", { name: "Reuse approved source-evaluation question" }));
    await expect(canvas.getByRole("textbox", { name: "Question title(required)" })).toHaveValue(
      "Reused source evaluation",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Participant preview" }));
    const preview = canvas.getByRole("region", { name: "Digital information skills assessment" });
    await expect(preview).toBeVisible();
    await expect(within(preview).getByText("Reused source evaluation", { exact: true })).toBeVisible();
  },
};

export const AuthoringVisualReview: Story = {
  render: () => <AuthoringExample />,
};

export const SurveyAuthoringOmitsAssessmentSettings: Story = {
  render: () => <AuthoringExample experience="survey" />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await canvas.findByRole("textbox", { name: "Question title(required)" });
    await expect(canvas.queryByRole("textbox", { name: "Answer key" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("textbox", { name: "Evaluation criteria" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("textbox", { name: "Conditional visibility rule" })).toBeVisible();
  },
};
