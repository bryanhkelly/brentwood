import type { PatternStrings } from "../ui/pattern-strings";
import type { QuestionDefinition, QuestionOption, QuestionResponse, QuestionResponseKind } from "./questionnaire-model";
import type { QuestionnaireAuthoringProps } from "./questionnaire-authoring";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type QuestionnaireAuthoringControls = {
  Button: typeof import("../ui/button").Button;
  Field: typeof import("../ui/field").Field;
  Input: typeof import("../ui/input").Input;
  Inline: typeof import("../ui/layout").Inline;
  Stack: typeof import("../ui/layout").Stack;
  Surface: typeof import("../ui/layout").Surface;
  Select: typeof import("../ui/select").Select;
  Textarea: typeof import("../ui/textarea").Textarea;
  Typography: typeof import("../ui/typography").Typography;
  useBrentwood: typeof import("../ui/full-context").useBrentwood;
  CheckboxField: typeof import("./checkbox-field").CheckboxField;
  EmptyState: typeof import("./empty-state").EmptyState;
  RecordFacts: typeof import("./record-layout").RecordFacts;
  StudioLayout: typeof import("./studio-layout").StudioLayout;
};

const responseKinds: readonly QuestionResponseKind[] = [
  "short-text",
  "long-text",
  "rich-text",
  "single-choice",
  "multiple-choice",
  "true-false",
  "numeric",
  "rating",
  "likert",
  "date",
  "time",
  "date-time",
  "file",
  "media-response",
  "image-choice",
  "matrix",
  "ranking",
  "matching",
  "ordering",
  "fill-blank",
  "composite",
];

function responseForKind(
  kind: QuestionResponseKind,
  previous: QuestionResponse,
  strings: PatternStrings["questionnaire"],
): QuestionResponse {
  const previousOptions = "options" in previous ? previous.options : [];
  const options: readonly QuestionOption[] = previousOptions.length
    ? previousOptions
    : [
        { id: "option-1", label: strings.defaultOption(1) },
        { id: "option-2", label: strings.defaultOption(2) },
      ];
  switch (kind) {
    case "short-text":
    case "long-text":
    case "rich-text":
    case "date":
    case "time":
    case "date-time":
    case "file":
    case "media-response":
      return { kind };
    case "single-choice":
    case "multiple-choice":
    case "image-choice":
    case "ranking":
    case "ordering":
      return { kind, options };
    case "true-false":
      return { kind, trueLabel: strings.trueLabel, falseLabel: strings.falseLabel };
    case "numeric":
      return { kind, step: 1 };
    case "rating":
      return { kind, scale: { min: 1, max: 5 } };
    case "likert":
      return {
        kind,
        scale: { min: 1, max: 5, labels: { 1: strings.disagreeLabel, 5: strings.agreeLabel } },
      };
    case "matrix":
      return {
        kind,
        rows: [{ id: "row-1", label: strings.defaultMatrixRow(1) }],
        columns: options,
      };
    case "matching":
      return {
        kind,
        prompts: [{ id: "prompt-1", label: strings.defaultMatchingPrompt(1) }],
        options,
      };
    case "fill-blank":
      return { kind, parts: [strings.fillBlankPrefix, { id: "blank-1", label: strings.defaultResponseLabel }] };
    case "composite":
      return {
        kind,
        fields: [{ id: "part-1", label: strings.defaultResponseLabel, response: { kind: "long-text" } }],
      };
  }
}

function optionEditor(
  response: QuestionResponse,
): response is Extract<QuestionResponse, { options: readonly QuestionOption[] }> {
  return "options" in response && response.kind !== "matching";
}

export default function QuestionnaireAuthoringFields({
  controls,
  title,
  experience,
  status,
  questions,
  sections,
  selectedQuestionId,
  onSelectedQuestionChange,
  onQuestionsChange,
  onSectionsChange,
  onAddQuestion,
  onAddSection,
  onOpenQuestionBank,
  questionBank,
  onPreview,
  previewOpen = false,
  preview,
  publicationReadiness,
  responseKindLabels,
  identityAndInstructions,
  supportingMaterials,
  conditionalVisibility,
  assessmentConfiguration,
}: QuestionnaireAuthoringProps & { controls: QuestionnaireAuthoringControls }) {
  const {
    Button,
    Field,
    Input,
    Inline,
    Stack,
    Surface,
    Select,
    Textarea,
    Typography,
    useBrentwood,
    CheckboxField,
    EmptyState,
    RecordFacts,
    StudioLayout,
  } = controls;
  const { strings } = useBrentwood();
  const selected = questions.find((question) => question.id === selectedQuestionId);
  const assessed = ![
    "survey",
    "evaluation",
    "facility-questionnaire",
    "application",
    "registration",
    "intake",
  ].includes(experience);
  function updateSelected(change: Partial<QuestionDefinition>) {
    if (!selected) return;
    onQuestionsChange(
      questions.map((question) => (question.id === selected.id ? { ...question, ...change } : question)),
    );
  }
  function moveQuestion(id: string, offset: number) {
    const index = questions.findIndex((question) => question.id === id);
    if (index < 0 || index + offset < 0 || index + offset >= questions.length) return;
    const next = [...questions];
    const [question] = next.splice(index, 1);
    next.splice(index + offset, 0, question!);
    onQuestionsChange(next);
    onSectionsChange(
      sections.map((section) => {
        if (!section.questionIds.includes(id)) return section;
        const ids = [...section.questionIds];
        const from = ids.indexOf(id);
        if (from + offset < 0 || from + offset >= ids.length) return section;
        [ids[from], ids[from + offset]] = [ids[from + offset]!, ids[from]!];
        return { ...section, questionIds: ids };
      }),
    );
  }
  function removeQuestion(id: string) {
    onQuestionsChange(questions.filter((question) => question.id !== id));
    onSectionsChange(
      sections.map((section) => ({ ...section, questionIds: section.questionIds.filter((item) => item !== id) })),
    );
    if (selectedQuestionId === id) onSelectedQuestionChange(questions.find((question) => question.id !== id)?.id ?? "");
  }
  const navigation = (
    <Stack>
      <Inline justify="between">
        <Typography as="h2" variant="subheading">
          {strings.questionnaire.authoringQuestions}
        </Typography>
        <Inline gap="compact">
          <Button size="sm" variant="outline" onClick={onAddQuestion}>
            {strings.questionnaire.addQuestion}
          </Button>
          {onAddSection && (
            <Button size="sm" variant="outline" onClick={onAddSection}>
              {strings.questionnaire.addSection}
            </Button>
          )}
        </Inline>
      </Inline>
      {sections.map((section, sectionIndex) => (
        <section key={section.id} aria-label={section.title}>
          <Inline justify="between">
            <Typography weight="strong">{section.title}</Typography>
            <Inline gap="compact">
              <Button
                size="sm"
                variant="ghost"
                disabled={sectionIndex === 0}
                aria-label={strings.common.moveUp + " " + section.title}
                onClick={() => {
                  const next = [...sections];
                  [next[sectionIndex - 1], next[sectionIndex]] = [next[sectionIndex]!, next[sectionIndex - 1]!];
                  onSectionsChange(next);
                }}
              >
                {strings.common.moveUp}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={sectionIndex === sections.length - 1}
                aria-label={strings.common.moveDown + " " + section.title}
                onClick={() => {
                  const next = [...sections];
                  [next[sectionIndex + 1], next[sectionIndex]] = [next[sectionIndex]!, next[sectionIndex + 1]!];
                  onSectionsChange(next);
                }}
              >
                {strings.common.moveDown}
              </Button>
            </Inline>
          </Inline>
          <Stack gap="compact">
            {section.questionIds.map((id) => {
              const question = questions.find((item) => item.id === id);
              if (!question) return null;
              return (
                <Button
                  key={id}
                  variant={id === selectedQuestionId ? "secondary" : "ghost"}
                  aria-pressed={id === selectedQuestionId}
                  onClick={() => onSelectedQuestionChange(id)}
                >
                  {question.number ? question.number + ". " : ""}
                  {question.title}
                </Button>
              );
            })}
          </Stack>
        </section>
      ))}
      {onOpenQuestionBank && (
        <Button variant="outline" onClick={onOpenQuestionBank}>
          {strings.questionnaire.questionBank}
        </Button>
      )}
      {questionBank}
    </Stack>
  );
  const canvas = selected ? (
    <Stack gap="relaxed">
      {identityAndInstructions}
      <Inline justify="between">
        <Typography as="h2" variant="subheading">
          {selected.title}
        </Typography>
        <Inline gap="compact">
          <Button
            variant="ghost"
            size="sm"
            disabled={questions[0]?.id === selected.id}
            aria-label={strings.questionnaire.moveQuestionUp(selected.title)}
            onClick={() => moveQuestion(selected.id, -1)}
          >
            {strings.common.moveUp}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={questions.at(-1)?.id === selected.id}
            aria-label={strings.questionnaire.moveQuestionDown(selected.title)}
            onClick={() => moveQuestion(selected.id, 1)}
          >
            {strings.common.moveDown}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={strings.questionnaire.removeQuestion(selected.title)}
            onClick={() => removeQuestion(selected.id)}
          >
            {strings.common.remove}
          </Button>
        </Inline>
      </Inline>
      <Field label={strings.questionnaire.questionTitle} required>
        <Input value={selected.title} onChange={(event) => updateSelected({ title: event.target.value })} />
      </Field>
      <Field label={strings.questionnaire.questionInstructions}>
        <Textarea
          value={selected.instructions ?? ""}
          onChange={(event) => updateSelected({ instructions: event.target.value })}
        />
      </Field>
      {optionEditor(selected.response) && (
        <Field label={strings.questionnaire.answerOptions}>
          <Textarea
            value={selected.response.options.map((option) => option.label).join("\n")}
            onChange={(event) => {
              const labels = event.target.value.split("\n");
              const response = selected.response as Extract<QuestionResponse, { options: readonly QuestionOption[] }>;
              updateSelected({
                response: {
                  ...response,
                  options: labels.map((label, index) => ({
                    ...response.options[index],
                    id: response.options[index]?.id ?? "option-" + (index + 1),
                    label,
                  })),
                } as QuestionResponse,
              });
            }}
          />
        </Field>
      )}
      {supportingMaterials && (
        <section aria-label={strings.questionnaire.supportingMaterials}>{supportingMaterials}</section>
      )}
      {selected.provenance && (
        <RecordFacts
          label={strings.questionnaire.questionProvenance}
          columns={2}
          items={[
            { label: strings.questionnaire.provenanceOrigin, value: selected.provenance.origin },
            {
              label: strings.questionnaire.provenanceDifficulty,
              value: selected.provenance.difficulty ?? strings.questionnaire.notSupplied,
            },
            {
              label: strings.questionnaire.provenanceReview,
              value: selected.provenance.reviewStatus ?? strings.questionnaire.notSupplied,
            },
            {
              label: strings.questionnaire.provenanceApproval,
              value: selected.provenance.approvalStatus ?? strings.questionnaire.notSupplied,
            },
            {
              label: strings.questionnaire.learningObjectives,
              value: selected.provenance.learningObjectives?.join(" · ") || strings.questionnaire.notSupplied,
            },
            {
              label: strings.questionnaire.sourceReferences,
              value:
                selected.provenance.sourceReferences?.map((source) => source.label).join(" · ") ||
                strings.questionnaire.notSupplied,
            },
          ]}
        />
      )}
    </Stack>
  ) : (
    <EmptyState title={strings.questionnaire.noQuestionSelected} />
  );
  const inspector = selected ? (
    <Stack>
      <Typography as="h2" variant="subheading">
        {strings.questionnaire.authoringProperties}
      </Typography>
      <Field label={strings.questionnaire.responseType}>
        <Select
          value={selected.response.kind}
          onChange={(event) =>
            updateSelected({
              response: responseForKind(
                event.target.value as QuestionResponseKind,
                selected.response,
                strings.questionnaire,
              ),
            })
          }
        >
          {responseKinds.map((kind) => (
            <option key={kind} value={kind}>
              {responseKindLabels[kind]}
            </option>
          ))}
        </Select>
      </Field>
      <CheckboxField
        label={strings.questionnaire.requiredQuestion}
        checked={!!selected.required}
        onChange={(event) => updateSelected({ required: event.target.checked })}
      />
      <CheckboxField
        label={strings.questionnaire.visibleQuestion}
        checked={selected.visible !== false}
        onChange={(event) => updateSelected({ visible: event.target.checked })}
      />
      {conditionalVisibility && (
        <section aria-label={strings.questionnaire.conditionalVisibility}>{conditionalVisibility}</section>
      )}
      {assessed && (
        <>
          {assessmentConfiguration && (
            <section aria-label={strings.questionnaire.assessmentConfiguration}>{assessmentConfiguration}</section>
          )}
          <Field label={strings.questionnaire.answerKey}>
            <Textarea
              value={selected.answerKey ?? ""}
              onChange={(event) => updateSelected({ answerKey: event.target.value })}
            />
          </Field>
          <Field label={strings.questionnaire.evaluationCriteria}>
            <Textarea
              value={selected.evaluationCriteria ?? ""}
              onChange={(event) => updateSelected({ evaluationCriteria: event.target.value })}
            />
          </Field>
        </>
      )}
      {publicationReadiness && (
        <section aria-label={strings.questionnaire.publicationReadiness}>{publicationReadiness}</section>
      )}
    </Stack>
  ) : undefined;
  return (
    <Stack gap="standard" data-questionnaire-authoring="">
      <StudioLayout
        navigation={navigation}
        canvas={canvas}
        inspector={inspector}
        toolbar={
          <>
            <Typography as="h2" variant="section">
              {title}
            </Typography>
            {status}
            <Button variant="outline" onClick={onPreview}>
              {strings.questionnaire.participantPreview}
            </Button>
          </>
        }
      />
      {previewOpen && (
        <Surface role="region" aria-label={strings.questionnaire.participantPreview} padding="standard">
          {preview}
        </Surface>
      )}
    </Stack>
  );
}
