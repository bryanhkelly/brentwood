import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Notice,
  Questionnaire,
  QuestionResponseSummary,
  RecordFacts,
  Stack,
  type QuestionDefinition,
  type QuestionResponseValue,
  type QuestionnaireDelivery,
  type QuestionnaireExperience,
} from "../../index";

const meta = {
  title: "03 Components/Questionnaire",
  parameters: { layout: "padded" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const sectionDefinitions = [
  { id: "participation", title: "Participation", questionIds: ["format", "access"] },
  { id: "evidence", title: "Evidence and attachments", questionIds: ["attachment"] },
] as const;

function Participation({
  delivery = "single-page",
  experience = "survey",
  released = false,
}: {
  delivery?: QuestionnaireDelivery;
  experience?: QuestionnaireExperience;
  released?: boolean;
}) {
  const [responses, setResponses] = useState<Record<string, QuestionResponseValue>>({ attachment: [] });
  const [draft, setDraft] = useState<Record<string, QuestionResponseValue>>();
  const [draftAvailable, setDraftAvailable] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [review, setReview] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [flags, setFlags] = useState<readonly string[]>([]);
  const assessed = experience === "assessment" || experience === "examination";
  const questions: readonly QuestionDefinition[] = [
    {
      id: "format",
      number: "1",
      title: "Which learning format did you use?",
      instructions: "Choose the format used for this participation.",
      required: true,
      points: assessed ? 4 : undefined,
      response: {
        kind: "single-choice",
        options: [
          { id: "digital", label: "Digital workshop" },
          { id: "community", label: "Community workshop" },
        ],
      },
    },
    {
      id: "access",
      number: "2",
      title: "What accessibility support helped you participate?",
      instructions: "Include only information you are comfortable sharing.",
      visible: responses.format === "digital",
      required: true,
      points: assessed ? 6 : undefined,
      response: { kind: "long-text", rows: 4, maxLength: 1200 },
      help: { title: "Why this question appears", content: "It follows the digital-workshop response." },
    },
    {
      id: "attachment",
      number: "3",
      title: "Attach supporting material",
      instructions: "Optional fictional files for this preview.",
      response: { kind: "file", multiple: true },
    },
  ];
  const errors = Object.fromEntries(
    questions.flatMap((question) =>
      question.visible !== false && question.required && !String(responses[question.id] ?? "").trim()
        ? [[question.id, "Complete this required response before review."]]
        : [],
    ),
  );
  return (
    <Questionnaire
      title={
        experience === "examination"
          ? "Digital information examination"
          : experience === "application"
            ? "Student learning application"
            : "Community learning survey"
      }
      description="Responses, drafts and release decisions in this story are local fictional state."
      experience={experience}
      delivery={delivery}
      questions={questions}
      sections={sectionDefinitions}
      responses={responses}
      onResponseChange={(id, value) => {
        setResponses((current) => ({ ...current, [id]: value }));
        setDirty(true);
        setReview(false);
      }}
      errors={errors}
      flaggedQuestionIds={flags}
      onFlaggedQuestionIdsChange={setFlags}
      saveState={draft ? { kind: "saved" } : undefined}
      dirty={dirty}
      onSaveDraft={() => {
        setDraft({ ...responses });
        setDraftAvailable(true);
        setDirty(false);
      }}
      onResume={
        draftAvailable
          ? () => {
              if (draft) setResponses(draft);
              setDraftAvailable(false);
              setDirty(false);
            }
          : undefined
      }
      review={review}
      onReviewChange={setReview}
      submitted={submitted}
      onSubmit={() => setSubmitted(true)}
      showProgress
      assessment={
        assessed
          ? {
              presentation: experience === "examination" ? "summative" : "formative",
              timeRemainingLabel: experience === "examination" ? "24 minutes remaining" : undefined,
              instructions: <p>Answer the visible questions. Submission does not itself establish mastery.</p>,
              facts: [
                { label: "Attempts", value: "1 of 2" },
                { label: "Duration", value: "30 minutes" },
                { label: "Passing requirement", value: "7 of 10 points" },
                { label: "Availability", value: "Available in this preview" },
                { label: "Accommodations", value: "Caller-approved extra time" },
                { label: "Feedback", value: released ? "Released" : "Not yet released" },
              ],
            }
          : undefined
      }
      completion={
        <Stack>
          <Notice tone="success">Responses submitted for this fictional participation.</Notice>
          <QuestionResponseSummary
            questions={questions.filter((question) => question.visible !== false)}
            responses={responses}
            label="Submitted responses"
          />
          {assessed &&
            (released ? (
              <RecordFacts
                label="Released assessment result"
                items={[
                  { label: "Score", value: "8 / 10" },
                  { label: "Review status", value: "Reviewed by Jordan Williams" },
                  { label: "Mastery", value: "Not inferred from this score" },
                ]}
              />
            ) : (
              <Notice>The assessment result has not been released.</Notice>
            ))}
        </Stack>
      }
    />
  );
}

export const SinglePageValidationDraftAndConditionalReview: Story = {
  render: () => <Participation />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Review submission" }));
    await expect(canvas.getByText("Complete this required response before review.")).toBeVisible();
    await expect(canvas.getByText("Correct the following before continuing").parentElement).toHaveFocus();
    await userEvent.click(
      canvas.getByRole("link", { name: /Which learning format did you use\?: Complete this required response/ }),
    );
    await expect(canvasElement.querySelector("#question-container-format")).toHaveFocus();
    await expect(canvas.queryByText("What accessibility support helped you participate?")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: "Digital workshop" }));
    await expect(
      canvas.getByRole("textbox", { name: /What accessibility support helped you participate\?/ }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Save draft" }));
    await userEvent.click(canvas.getByRole("button", { name: "Resume participation" }));
    await userEvent.type(
      canvas.getByRole("textbox", { name: /What accessibility support helped you participate/ }),
      "Captions and keyboard controls.",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Review submission" }));
    await expect(canvas.getByText("Review your responses")).toBeVisible();
    await expect(canvas.getByText(/Captions and keyboard controls/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Edit responses" }));
    await userEvent.click(canvas.getByRole("button", { name: "Review submission" }));
    await userEvent.click(canvas.getByRole("button", { name: "Submit responses" }));
    await expect(canvas.getByText("Responses submitted for this fictional participation.")).toBeVisible();
  },
};

export const SectionedTimedExaminationReleasedResult: Story = {
  render: () => <Participation delivery="sections" experience="examination" released />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("timer")).toHaveTextContent("24 minutes remaining");
    await userEvent.click(canvas.getByRole("radio", { name: "Community workshop" }));
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByText("Evidence and attachments", { exact: true })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Previous" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Digital workshop" }));
    await userEvent.type(
      canvas.getByRole("textbox", { name: /What accessibility support helped you participate/ }),
      "Transcript and additional time.",
    );
    await userEvent.click(canvas.getByRole("button", { name: "2. Evidence and attachments" }));
    await userEvent.click(canvas.getByRole("button", { name: "Review submission" }));
    await userEvent.click(canvas.getByRole("button", { name: "Submit responses" }));
    await expect(canvas.getByLabelText("Released assessment result")).toBeVisible();
    await expect(canvas.getByText("8 / 10")).toBeVisible();
  },
};

export const OneQuestionApplicationWithFlags: Story = {
  render: () => <Participation delivery="one-question" experience="application" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByText("Complete this required response before review.")).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "Digital workshop" }));
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await userEvent.click(canvas.getByRole("button", { name: /Flag for review: What accessibility support/ }));
    await expect(
      canvas.getByRole("button", { name: /Flagged: What accessibility support.*Remove review flag/ }),
    ).toHaveAttribute("aria-pressed", "true");
    const answer = canvas.getByRole("textbox", { name: /What accessibility support helped you participate/ });
    await userEvent.type(answer, "Step-by-step instructions.");
    await expect(answer).toHaveValue("Step-by-step instructions.");
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Review submission" }, { timeout: 5000 }));
    await expect(canvas.getByText("Review your responses")).toBeVisible();
  },
};

export const SinglePageVisualReview: Story = {
  render: () => <Participation />,
};

export const SectionsVisualReview: Story = {
  render: () => <Participation delivery="sections" experience="examination" released />,
};

export const OneQuestionVisualReview: Story = {
  render: () => <Participation delivery="one-question" experience="application" />,
};

export const UnreleasedAssessmentResult: Story = {
  render: () => <Participation experience="assessment" />,
};

export const ContextualCourseEvaluation: Story = {
  render: () => (
    <Questionnaire
      title="Course evaluation"
      experience="evaluation"
      delivery="contextual"
      questions={[
        {
          id: "clarity",
          title: "The learning objectives were clear.",
          response: { kind: "likert", scale: { min: 1, max: 5, labels: { 1: "Disagree", 5: "Agree" } } },
        },
      ]}
      responses={{ clarity: "4" }}
      onResponseChange={() => {}}
      review={false}
      onReviewChange={() => {}}
      onSubmit={() => {}}
    />
  ),
};

export const WindowStates: Story = {
  render: () => (
    <Stack>
      <Questionnaire
        title="Loading questionnaire"
        experience="intake"
        delivery="single-page"
        questions={[]}
        responses={{}}
        onResponseChange={() => {}}
        state={{ kind: "loading", label: "Loading questions" }}
        review={false}
        onReviewChange={() => {}}
        onSubmit={() => {}}
      />
      <Questionnaire
        title="Empty questionnaire"
        experience="registration"
        delivery="single-page"
        questions={[]}
        responses={{}}
        onResponseChange={() => {}}
        state={{
          kind: "empty",
          title: "No registration questions",
          description: "The selected offering has no additional questions.",
        }}
        review={false}
        onReviewChange={() => {}}
        onSubmit={() => {}}
      />
      <Questionnaire
        title="Restricted questionnaire"
        experience="examination"
        delivery="single-page"
        questions={[]}
        responses={{}}
        onResponseChange={() => {}}
        state={{ kind: "restricted", message: "This examination is not available to the current participant." }}
        review={false}
        onReviewChange={() => {}}
        onSubmit={() => {}}
      />
      <Questionnaire
        title="Failed questionnaire"
        experience="survey"
        delivery="single-page"
        questions={[]}
        responses={{}}
        onResponseChange={() => {}}
        state={{ kind: "error", message: "Questions could not be loaded." }}
        onRetry={() => {}}
        review={false}
        onReviewChange={() => {}}
        onSubmit={() => {}}
      />
    </Stack>
  ),
};

const multilingualQuestions: readonly QuestionDefinition[] = Array.from({ length: 60 }, (_, index) => ({
  id: "large-" + index,
  number: String(index + 1),
  title:
    index === 0
      ? "ما هي الموارد التي دعمت تعلمك؟"
      : index === 1
        ? "学習に役立った資料を説明してください。"
        : index === 2
          ? "A deliberately long question verifies wrapping without changing the response architecture: which combination of community evidence, accessible instructional material, independent sources, and participant observations best supports a careful decision?"
          : "Reflection prompt " + (index + 1),
  instructions: index === 2 ? "Long instructions and unfamiliar content must wrap in narrow containers." : undefined,
  response: { kind: index % 5 === 0 ? "long-text" : "short-text" },
}));
const multilingualSections = Array.from({ length: 6 }, (_, index) => ({
  id: "large-section-" + index,
  title: "Section " + (index + 1),
  questionIds: multilingualQuestions.slice(index * 10, index * 10 + 10).map((question) => question.id),
}));

export const LargeMultilingualNarrowContainer: Story = {
  render: () => (
    <div style={{ maxWidth: "22rem" }}>
      <Questionnaire
        title="Institutional learning reflection"
        experience="institutional-assessment"
        delivery="sections"
        sections={multilingualSections}
        questions={multilingualQuestions}
        responses={{}}
        onResponseChange={() => {}}
        review={false}
        onReviewChange={() => {}}
        onSubmit={() => {}}
        showProgress
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/ما هي الموارد التي دعمت تعلمك؟/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "6. Section 6" }));
    await expect(canvas.getByText(/Reflection prompt 60/)).toBeVisible();
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth + 1);
  },
};
