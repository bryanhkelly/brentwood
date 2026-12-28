import { useMemo, useRef, useState, type ReactNode } from "react";
import { Flag } from "lucide-react";
import { Button } from "../ui/button";
import type { FormErrorItem } from "../ui/form-error-summary";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { useScopedBrentwood } from "../ui/core-context";
import { questionnaireStrings } from "../ui/pattern-strings";
import { ActionFooter } from "./action-footer";
import type { SaveState } from "./action-state";
import { EmptyState } from "./empty-state";
import { Form, useFormValidation } from "./form";
import { Notice } from "./notice";
import { QueryState } from "./query-state";
import { QuestionResponseField, QuestionResponseSummary } from "./question-response-field";
import {
  questionResponseEmpty,
  type QuestionDefinition,
  type QuestionResponseValue,
  type QuestionnaireAssessment,
  type QuestionnaireDelivery,
  type QuestionnaireExperience,
  type QuestionnaireSection,
  type QuestionnaireWindowState,
} from "./questionnaire-model";
import { RecordFacts } from "./record-layout";
import { StatusBadge } from "./workspace-panel";

const scopedStrings = { questionnaire: questionnaireStrings };

export type QuestionnaireProps = {
  title: string;
  description?: string;
  experience: QuestionnaireExperience;
  delivery: QuestionnaireDelivery;
  questions: readonly QuestionDefinition[];
  sections?: readonly QuestionnaireSection[];
  responses: Readonly<Record<string, QuestionResponseValue>>;
  onResponseChange: (id: string, value: QuestionResponseValue) => void;
  errors?: Readonly<Record<string, string>>;
  state?: QuestionnaireWindowState;
  onRetry?: () => void;
  activeQuestionId?: string;
  onActiveQuestionChange?: (id: string) => void;
  activeSectionId?: string;
  onActiveSectionChange?: (id: string) => void;
  flaggedQuestionIds?: readonly string[];
  onFlaggedQuestionIdsChange?: (ids: readonly string[]) => void;
  saveState?: SaveState;
  saveDraftLabel?: string;
  savedLabel?: string;
  savedTime?: string;
  dirty?: boolean;
  onSaveDraft?: () => void;
  onResume?: () => void;
  review: boolean;
  onReviewChange: (review: boolean) => void;
  submitted?: boolean;
  completion?: ReactNode;
  onSubmit: () => void;
  reviewLabel?: string;
  submitLabel?: string;
  editLabel?: string;
  assessment?: QuestionnaireAssessment;
  showProgress?: boolean;
  confirmation?: ReactNode;
  actions?: ReactNode;
};

/** One delivery and submission presentation engine for every questionnaire purpose. */
export function Questionnaire({
  title,
  description,
  experience,
  delivery,
  questions,
  sections = [],
  responses,
  onResponseChange,
  errors = {},
  state = { kind: "ready" },
  onRetry,
  activeQuestionId: controlledQuestionId,
  onActiveQuestionChange,
  activeSectionId: controlledSectionId,
  onActiveSectionChange,
  flaggedQuestionIds = [],
  onFlaggedQuestionIdsChange,
  saveState,
  saveDraftLabel,
  savedLabel,
  savedTime,
  dirty = false,
  onSaveDraft,
  onResume,
  review,
  onReviewChange,
  submitted = false,
  completion,
  onSubmit,
  reviewLabel,
  submitLabel,
  editLabel,
  assessment,
  showProgress = false,
  confirmation,
  actions,
}: QuestionnaireProps) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const visible = useMemo(() => questions.filter((question) => question.visible !== false), [questions]);
  const availableSections = useMemo(
    () =>
      sections.flatMap((section) => {
        const questionIds = section.questionIds.filter((id) => visible.some((question) => question.id === id));
        return questionIds.length ? [{ ...section, questionIds }] : [];
      }),
    [sections, visible],
  );
  const [localQuestionId, setLocalQuestionId] = useState(visible[0]?.id ?? "");
  const [localSectionId, setLocalSectionId] = useState(availableSections[0]?.id ?? "");
  const activeQuestionId =
    controlledQuestionId ??
    (visible.some((question) => question.id === localQuestionId) ? localQuestionId : (visible[0]?.id ?? ""));
  const activeSectionId =
    controlledSectionId ??
    (availableSections.some((section) => section.id === localSectionId)
      ? localSectionId
      : (availableSections[0]?.id ?? ""));
  const activeRef = useRef<HTMLDivElement>(null);
  const errorItems = useMemo<readonly FormErrorItem[]>(
    () =>
      visible.flatMap((question) =>
        errors[question.id]
          ? [{ id: "question-container-" + question.id, label: question.title, message: errors[question.id]! }]
          : [],
      ),
    [errors, visible],
  );
  const validation = useFormValidation(errorItems);
  const answered = visible.filter(
    (question) => !questionResponseEmpty(question.response, responses[question.id]),
  ).length;
  const currentSection = availableSections.find((section) => section.id === activeSectionId) ?? availableSections[0];
  const sectionQuestions = currentSection
    ? currentSection.questionIds.flatMap((id) => {
        const question = visible.find((item) => item.id === id);
        return question ? [question] : [];
      })
    : visible;
  const currentQuestion = visible.find((question) => question.id === activeQuestionId) ?? visible[0];
  const displayed =
    delivery === "one-question"
      ? currentQuestion
        ? [currentQuestion]
        : []
      : delivery === "sections"
        ? sectionQuestions
        : visible;
  const allErrorIds = errorItems.map((item) => item.id);
  const currentErrorIds = displayed.flatMap((question) =>
    errors[question.id] ? ["question-container-" + question.id] : [],
  );

  function focusActive() {
    requestAnimationFrame(() => activeRef.current?.focus());
  }
  function selectQuestion(id: string) {
    setLocalQuestionId(id);
    onActiveQuestionChange?.(id);
    focusActive();
  }
  function selectSection(id: string) {
    setLocalSectionId(id);
    onActiveSectionChange?.(id);
    const section = availableSections.find((item) => item.id === id);
    const first = section?.questionIds.find((questionId) => visible.some((question) => question.id === questionId));
    if (first) {
      setLocalQuestionId(first);
      onActiveQuestionChange?.(first);
    }
    focusActive();
  }
  function toggleFlag(id: string) {
    onFlaggedQuestionIdsChange?.(
      flaggedQuestionIds.includes(id) ? flaggedQuestionIds.filter((item) => item !== id) : [...flaggedQuestionIds, id],
    );
  }
  function renderQuestion(question: QuestionDefinition) {
    const flagged = flaggedQuestionIds.includes(question.id);
    return (
      <Stack key={question.id} gap="compact" className="min-w-0" data-question-presentation="">
        {onFlaggedQuestionIdsChange && (
          <Inline justify="end">
            <Button
              variant="ghost"
              size="sm"
              aria-pressed={flagged}
              aria-label={
                flagged ? strings.questionnaire.removeFlag(question.title) : strings.questionnaire.flag(question.title)
              }
              onClick={() => toggleFlag(question.id)}
            >
              <Flag aria-hidden="true" fill={flagged ? "currentColor" : "none"} />
              {flagged ? strings.questionnaire.flagged : strings.questionnaire.flagForReview}
            </Button>
          </Inline>
        )}
        <QuestionResponseField
          question={question}
          value={responses[question.id] ?? ""}
          onValueChange={(value) => onResponseChange(question.id, value)}
          error={validation.error("question-container-" + question.id)}
          completed={!questionResponseEmpty(question.response, responses[question.id])}
        />
      </Stack>
    );
  }
  function reviewAnswers() {
    if (validation.check(...allErrorIds)) onReviewChange(true);
  }
  function continueDelivery() {
    // An empty current-step list means this step is valid; check() with no ids validates the whole form.
    if (currentErrorIds.length && !validation.check(...currentErrorIds)) return;
    if (delivery === "one-question") {
      const index = visible.findIndex((question) => question.id === currentQuestion?.id);
      const next = visible[index + 1];
      if (next) selectQuestion(next.id);
      else reviewAnswers();
    } else if (delivery === "sections") {
      const index = availableSections.findIndex((section) => section.id === currentSection?.id);
      const next = availableSections[index + 1];
      if (next) selectSection(next.id);
      else reviewAnswers();
    }
  }
  function previousDelivery() {
    if (delivery === "one-question") {
      const index = visible.findIndex((question) => question.id === currentQuestion?.id);
      const previous = visible[index - 1];
      if (previous) selectQuestion(previous.id);
    } else if (delivery === "sections") {
      const index = availableSections.findIndex((section) => section.id === currentSection?.id);
      const previous = availableSections[index - 1];
      if (previous) selectSection(previous.id);
    }
  }
  const hasPrevious =
    delivery === "one-question"
      ? visible.findIndex((question) => question.id === currentQuestion?.id) > 0
      : delivery === "sections"
        ? availableSections.findIndex((section) => section.id === currentSection?.id) > 0
        : false;

  if (state.kind === "loading") return <QueryState state={{ kind: "loading", message: state.label }} />;
  if (state.kind === "error") return <QueryState state={{ kind: "error", message: state.message }} onRetry={onRetry} />;
  if (state.kind === "restricted") return <QueryState state={{ kind: "restricted", message: state.message }} />;
  if (state.kind === "empty" || !visible.length)
    return (
      <EmptyState
        title={state.kind === "empty" ? state.title : strings.questionnaire.noQuestions}
        description={state.kind === "empty" ? state.description : undefined}
      />
    );

  return (
    <section
      aria-label={title}
      data-questionnaire=""
      data-experience={experience}
      data-delivery={delivery}
      className="min-w-0 @container/questionnaire"
    >
      <Stack gap="relaxed">
        <div>
          <Typography as="h2" variant="section">
            {title}
          </Typography>
          {description && <Typography tone="muted">{description}</Typography>}
        </div>
        {assessment && (
          <Stack gap="standard" aria-label={strings.questionnaire.assessmentInformation}>
            {assessment.instructions}
            <Inline justify="between">
              <StatusBadge tone={assessment.presentation === "summative" ? "info" : "neutral"}>
                {strings.questionnaire.assessmentKind[assessment.presentation]}
              </StatusBadge>
              {assessment.timeRemainingLabel && (
                <Typography role="timer" weight="strong">
                  {assessment.timeRemainingLabel}
                </Typography>
              )}
            </Inline>
            <RecordFacts items={[...assessment.facts]} columns={2} />
          </Stack>
        )}
        {onResume && (
          <Notice>
            <Inline justify="between">
              <span>{strings.questionnaire.draftAvailable}</span>
              <Button variant="outline" onClick={onResume}>
                {strings.questionnaire.resume}
              </Button>
            </Inline>
          </Notice>
        )}
        {showProgress && (
          <Typography role="status" variant="caption" tone="muted">
            {strings.questionnaire.answeredCount(answered, visible.length)}
          </Typography>
        )}
        {submitted ? (
          <div role="status" className="min-w-0">
            {completion ?? <Notice tone="success">{strings.questionnaire.submitted}</Notice>}
          </div>
        ) : review ? (
          <Stack gap="relaxed">
            <div>
              <Typography as="h3" variant="subheading">
                {strings.questionnaire.reviewTitle}
              </Typography>
              <Typography tone="muted">{strings.questionnaire.reviewDescription}</Typography>
            </div>
            <QuestionResponseSummary
              questions={visible}
              responses={responses}
              label={strings.questionnaire.reviewTitle}
            />
            <ActionFooter
              layout="step"
              leading={
                <Button variant="outline" onClick={() => onReviewChange(false)}>
                  {editLabel ?? strings.questionnaire.editResponses}
                </Button>
              }
            >
              {actions}
              <Button onClick={onSubmit}>{submitLabel ?? strings.questionnaire.submit}</Button>
            </ActionFooter>
          </Stack>
        ) : (
          <Form
            label={title}
            validation={validation}
            onSubmit={reviewAnswers}
            saveState={saveState}
            savedLabel={savedLabel}
            savedTime={savedTime}
            dirty={dirty}
            layout={delivery === "single-page" || delivery === "contextual" ? "form" : "step"}
            leading={
              hasPrevious ? (
                <Button variant="outline" onClick={previousDelivery}>
                  {strings.previous}
                </Button>
              ) : undefined
            }
            actions={
              <>
                {onSaveDraft && (
                  <Button variant="outline" onClick={onSaveDraft}>
                    {saveDraftLabel ?? strings.questionnaire.saveDraft}
                  </Button>
                )}
                {actions}
                {delivery === "single-page" || delivery === "contextual" ? (
                  <Button type="submit">{reviewLabel ?? strings.questionnaire.review}</Button>
                ) : (
                  <Button onClick={continueDelivery}>
                    {(delivery === "one-question" && visible.at(-1)?.id === currentQuestion?.id) ||
                    (delivery === "sections" && availableSections.at(-1)?.id === currentSection?.id)
                      ? (reviewLabel ?? strings.questionnaire.review)
                      : strings.next}
                  </Button>
                )}
              </>
            }
          >
            <Stack gap="relaxed">
              {delivery === "sections" && availableSections.length > 1 && (
                <Inline role="navigation" aria-label={strings.questionnaire.sectionNavigation}>
                  {availableSections.map((section, index) => (
                    <Button
                      key={section.id}
                      variant={section.id === currentSection?.id ? "secondary" : "outline"}
                      size="sm"
                      aria-current={section.id === currentSection?.id ? "step" : undefined}
                      onClick={() => selectSection(section.id)}
                    >
                      {index + 1}. {section.title}
                    </Button>
                  ))}
                </Inline>
              )}
              {delivery === "one-question" && visible.length > 1 && (
                <Inline role="navigation" aria-label={strings.questionnaire.questionNavigation}>
                  {visible.map((question, index) => {
                    const complete = !questionResponseEmpty(question.response, responses[question.id]);
                    const flagged = flaggedQuestionIds.includes(question.id);
                    return (
                      <Button
                        key={question.id}
                        variant={question.id === currentQuestion?.id ? "secondary" : "outline"}
                        size="sm"
                        aria-current={question.id === currentQuestion?.id ? "step" : undefined}
                        aria-label={strings.questionnaire.questionStatus(
                          question.number ?? String(index + 1),
                          question.title,
                          complete ? strings.questionnaire.answered : strings.questionnaire.unanswered,
                          flagged,
                        )}
                        onClick={() => selectQuestion(question.id)}
                      >
                        {question.number ?? index + 1}
                        {flagged && <Flag aria-hidden="true" className="size-3" fill="currentColor" />}
                        <span className="sr-only">
                          {complete ? strings.questionnaire.answered : strings.questionnaire.unanswered}
                        </span>
                      </Button>
                    );
                  })}
                </Inline>
              )}
              <div ref={activeRef} tabIndex={-1} className="min-w-0 outline-none" data-questionnaire-active="">
                {delivery === "sections" && currentSection && (
                  <div className="mb-[var(--space-standard)]">
                    <Typography as="h3" variant="subheading">
                      {currentSection.title}
                    </Typography>
                    {currentSection.description && <Typography tone="muted">{currentSection.description}</Typography>}
                  </div>
                )}
                <Stack gap="relaxed">{displayed.map(renderQuestion)}</Stack>
              </div>
            </Stack>
          </Form>
        )}
        {confirmation}
      </Stack>
    </section>
  );
}
