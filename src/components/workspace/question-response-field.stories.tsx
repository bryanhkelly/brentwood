import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  QuestionResponseField,
  QuestionResponseSummary,
  Stack,
  emptyQuestionResponse,
  questionResponseEmpty,
  type QuestionDefinition,
  type QuestionResponseValue,
} from "../../index";
import { exampleClassArtwork } from "../../reference/fixtures/example-record-images";
import { deferredContentLoaded } from "../../testing/deferred-content";

const meta = {
  title: "03 Components/Question response",
  parameters: { layout: "padded" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const options = [
  { id: "a", label: "Choice A" },
  { id: "b", label: "Choice B" },
  { id: "c", label: "Choice C", disabled: true },
] as const;

const questions: readonly QuestionDefinition[] = [
  { id: "short", title: "Short answer", response: { kind: "short-text" } },
  { id: "long", title: "Long answer", response: { kind: "long-text", rows: 3 } },
  { id: "rich", title: "Rich answer", response: { kind: "rich-text" } },
  { id: "single", title: "Single choice", response: { kind: "single-choice", options } },
  { id: "multiple", title: "Multiple choice", response: { kind: "multiple-choice", options } },
  {
    id: "boolean",
    title: "True or false",
    response: { kind: "true-false", trueLabel: "True", falseLabel: "False" },
  },
  { id: "number", title: "Numeric answer", response: { kind: "numeric", min: 0, max: 20, unit: "points" } },
  {
    id: "rating",
    title: "Rating answer",
    response: { kind: "rating", scale: { min: 0, max: 5, labels: { 0: "Not ready", 5: "Ready" } } },
  },
  {
    id: "likert",
    title: "Likert answer",
    response: { kind: "likert", scale: { min: 1, max: 5, labels: { 1: "Disagree", 5: "Agree" } } },
  },
  { id: "date", title: "Date answer", response: { kind: "date" } },
  { id: "time", title: "Time answer", response: { kind: "time" } },
  { id: "datetime", title: "Date and time answer", response: { kind: "date-time" } },
  { id: "file", title: "File response", response: { kind: "file", multiple: true } },
  { id: "media", title: "Media response", response: { kind: "media-response" } },
  {
    id: "image",
    title: "Image-based choice",
    response: {
      kind: "image-choice",
      options: [
        {
          id: "diagram",
          label: "Learning diagram",
          media: <img src={exampleClassArtwork} alt="Abstract class diagram" />,
        },
        {
          id: "other",
          label: "Alternative diagram",
          media: <img src={exampleClassArtwork} alt="Alternative abstract diagram" />,
        },
      ],
    },
  },
  {
    id: "matrix",
    title: "Matrix response",
    response: {
      kind: "matrix",
      rows: [
        { id: "clarity", label: "Clarity" },
        { id: "relevance", label: "Relevance" },
      ],
      columns: options,
    },
  },
  { id: "ranking", title: "Ranking response", response: { kind: "ranking", options } },
  {
    id: "matching",
    title: "Matching response",
    response: {
      kind: "matching",
      prompts: [
        { id: "source", label: "Original source" },
        { id: "evidence", label: "Supporting documents" },
      ],
      options: options.slice(0, 2),
    },
  },
  { id: "ordering", title: "Ordering response", response: { kind: "ordering", options: options.slice(0, 2) } },
  {
    id: "blank",
    title: "Fill in the blank",
    response: {
      kind: "fill-blank",
      parts: ["The original ", { id: "answer", label: "Missing word" }, " supports the claim."],
    },
  },
  {
    id: "composite",
    title: "Composite response",
    response: {
      kind: "composite",
      fields: [
        { id: "summary", label: "Composite part", response: { kind: "short-text" } },
        {
          id: "evidence",
          label: "Supporting choice",
          response: { kind: "single-choice", options: options.slice(0, 2) },
        },
      ],
    },
  },
];

function ResponseFamilies() {
  const [responses, setResponses] = useState<Record<string, QuestionResponseValue>>(() =>
    Object.fromEntries(questions.map((question) => [question.id, emptyQuestionResponse(question.response)])),
  );
  return (
    <Stack gap="relaxed">
      {questions.map((question, index) => (
        <QuestionResponseField
          key={question.id}
          question={{
            ...question,
            number: String(index + 1),
            required: index % 3 === 0,
          }}
          error={question.id === "long" ? "Add more detail before continuing." : undefined}
          value={responses[question.id] ?? emptyQuestionResponse(question.response)}
          completed={!questionResponseEmpty(question.response, responses[question.id])}
          onValueChange={(value) => setResponses((current) => ({ ...current, [question.id]: value }))}
        />
      ))}
      <QuestionResponseSummary
        questions={questions.filter((question) => question.id === "composite")}
        responses={responses}
        label="Composite review"
      />
    </Stack>
  );
}

export const AllResponseFamilies: Story = {
  render: () => <ResponseFamilies />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    const renderedKinds = [...canvasElement.querySelectorAll("[data-response-kind]")].map((node) =>
      node.getAttribute("data-response-kind"),
    );
    await expect(new Set(renderedKinds)).toEqual(new Set(questions.map((question) => question.response.kind)));
    await userEvent.type(canvas.getByRole("textbox", { name: "1. Short answer(required)" }), "Source");
    await expect(canvas.getByRole("textbox", { name: "1. Short answer(required)" })).toHaveValue("Source");
    const choices = canvas.getAllByRole("checkbox", { name: "Choice A" });
    await userEvent.click(choices[0]!);
    await expect(choices[0]).toBeChecked();
    await userEvent.type(canvas.getByRole("spinbutton", { name: "7. Numeric answer(required)" }), "0");
    await expect(canvas.getByRole("spinbutton", { name: "7. Numeric answer(required)" })).toHaveValue("0");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "8. Rating answer" }), "0");
    await expect(canvas.getByRole("combobox", { name: "8. Rating answer" })).toHaveValue("0");
    await userEvent.type(canvas.getByRole("textbox", { name: "Missing word" }), "evidence");
    await expect(canvas.getByRole("textbox", { name: "Missing word" })).toHaveValue("evidence");
    await userEvent.type(canvas.getByRole("textbox", { name: "Composite part" }), "A concise summary");
    await expect(canvas.getByText(/Composite part: A concise summary/)).toBeVisible();
    await expect(canvas.queryByText(/\[object Object\]/)).not.toBeInTheDocument();
    await expect(canvas.getByRole("checkbox", { name: "Choice C" })).toBeDisabled();
  },
};

export const AllResponseFamiliesVisualReview: Story = {
  render: () => <ResponseFamilies />,
};

export const ResponseStates: Story = {
  render: () => (
    <Stack>
      <QuestionResponseField
        question={{ id: "required", title: "Required response", required: true, response: { kind: "short-text" } }}
        value=""
        onValueChange={() => {}}
      />
      <QuestionResponseField
        question={{ id: "optional", title: "Optional response", response: { kind: "short-text" } }}
        value=""
        onValueChange={() => {}}
      />
      <QuestionResponseField
        question={{ id: "disabled", title: "Disabled response", disabled: true, response: { kind: "short-text" } }}
        value="Unavailable"
        onValueChange={() => {}}
      />
      <QuestionResponseField
        question={{ id: "readonly", title: "Read-only response", readOnly: true, response: { kind: "short-text" } }}
        value="Recorded revision"
        onValueChange={() => {}}
      />
      <QuestionResponseField
        question={{ id: "invalid", title: "Invalid response", response: { kind: "short-text" } }}
        value=""
        error="Enter a response."
        onValueChange={() => {}}
      />
      <QuestionResponseField
        question={{ id: "complete", title: "Completed response", response: { kind: "short-text" } }}
        value="Complete"
        completed
        onValueChange={() => {}}
      />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Disabled response" })).toBeDisabled();
    await expect(canvas.getByRole("textbox", { name: "Read-only response" })).toHaveAttribute("readonly");
    await expect(canvas.getByRole("textbox", { name: "Invalid response" })).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.getByText("Answered", { exact: true })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: "Required response(required)" })).toBeVisible();
  },
};
