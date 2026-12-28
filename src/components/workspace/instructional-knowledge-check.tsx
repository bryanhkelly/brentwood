import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Button } from "../ui/button";
import { Modal } from "../ui/modal";
import { Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { useScopedBrentwood } from "../ui/core-context";
import { questionnaireStrings } from "../ui/pattern-strings";
import { InstructionalMedia } from "./instructional-media";
import { Notice } from "./notice";
import { Questionnaire } from "./questionnaire";
import type {
  QuestionDefinition,
  QuestionResponseValue,
  QuestionnaireDelivery,
  QuestionnaireSection,
} from "./questionnaire-model";

const scopedStrings = { questionnaire: questionnaireStrings };

export type InstructionalCheckpoint = {
  id: string;
  title: string;
  /** Seconds in the supplied media timeline. The application owns generation and validation. */
  seconds: number;
  timecodeOrigin: "manual" | "external";
  questions: readonly QuestionDefinition[];
  sections?: readonly QuestionnaireSection[];
  delivery?: QuestionnaireDelivery;
  presentation?: "inline" | "overlay";
  /** Completed checkpoints are skipped on later passes unless explicitly repeatable. */
  repeatable?: boolean;
};

export type InstructionalKnowledgeCheckProps = {
  media: Omit<ComponentProps<typeof InstructionalMedia>, "videoRef" | "onTimeUpdate">;
  checkpoints: readonly InstructionalCheckpoint[];
  activeCheckpointId?: string;
  onActiveCheckpointChange: (id: string | undefined) => void;
  completedCheckpointIds: readonly string[];
  submittedCheckpointIds: readonly string[];
  responses: Readonly<Record<string, QuestionResponseValue>>;
  onResponseChange: (id: string, value: QuestionResponseValue) => void;
  errors?: Readonly<Record<string, string>>;
  onSubmitCheckpoint: (id: string) => void;
  onResume?: (id: string) => void;
  onTimeUpdate?: (seconds: number) => void;
};

/** Canonical media/checkpoint interaction. No generation, scoring or completion inference. */
export function InstructionalKnowledgeCheck({
  media,
  checkpoints,
  activeCheckpointId,
  onActiveCheckpointChange,
  completedCheckpointIds,
  submittedCheckpointIds,
  responses,
  onResponseChange,
  errors = {},
  onSubmitCheckpoint,
  onResume,
  onTimeUpdate,
}: InstructionalKnowledgeCheckProps) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const video = useRef<HTMLVideoElement>(null);
  const previousTime = useRef(0);
  const [reviewCheckpointId, setReviewCheckpointId] = useState<string>();
  const active = checkpoints.find((checkpoint) => checkpoint.id === activeCheckpointId);
  const review = active?.id === reviewCheckpointId;
  useEffect(() => {
    if (active) video.current?.pause();
  }, [active]);
  function resume(id: string) {
    onResume?.(id);
    onActiveCheckpointChange(undefined);
    void video.current?.play().catch(() => {
      // Native controls remain available when autoplay is not permitted.
    });
  }
  const checkpoint = active ? (
    <Questionnaire
      title={active.title}
      description={strings.questionnaire.timecodeOrigin[active.timecodeOrigin]}
      experience="knowledge-check"
      delivery={active.delivery ?? "single-page"}
      questions={active.questions}
      sections={active.sections}
      responses={responses}
      onResponseChange={onResponseChange}
      errors={errors}
      review={review}
      onReviewChange={(value) => setReviewCheckpointId(value ? active.id : undefined)}
      submitted={submittedCheckpointIds.includes(active.id)}
      onSubmit={() => onSubmitCheckpoint(active.id)}
      completion={
        <Stack>
          <Notice tone="success">{strings.questionnaire.submitted}</Notice>
          {active.questions.map(
            (question) =>
              (question.feedback || question.explanation) && (
                <Notice key={question.id}>
                  <Typography weight="strong">{question.title}</Typography>
                  {question.feedback}
                  {question.explanation}
                </Notice>
              ),
          )}
          <Button onClick={() => resume(active.id)}>{strings.questionnaire.resumePlayback}</Button>
        </Stack>
      }
    />
  ) : undefined;
  return (
    <Stack gap="relaxed" data-instructional-knowledge-check="" className="min-w-0">
      <InstructionalMedia
        {...media}
        videoRef={video}
        onTimeUpdate={(event) => {
          const current = event.currentTarget.currentTime;
          const previous = previousTime.current;
          previousTime.current = current;
          onTimeUpdate?.(current);
          if (activeCheckpointId || !Number.isFinite(current)) return;
          const next = checkpoints
            .filter(
              (item) =>
                current >= item.seconds &&
                (previous < item.seconds || current === item.seconds) &&
                (item.repeatable || !completedCheckpointIds.includes(item.id)),
            )
            .sort((a, b) => a.seconds - b.seconds)[0];
          if (next) {
            event.currentTarget.pause();
            onActiveCheckpointChange(next.id);
          }
        }}
      />
      {active && checkpoint && (
        <section
          aria-label={strings.questionnaire.checkpointAt(active.title, formatTimecode(active.seconds))}
          data-checkpoint-origin={active.timecodeOrigin}
        >
          {active.presentation === "overlay" ? (
            <Modal open title={active.title} onClose={() => resume(active.id)}>
              {checkpoint}
            </Modal>
          ) : (
            checkpoint
          )}
        </section>
      )}
    </Stack>
  );
}

function formatTimecode(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  return Math.floor(safe / 60) + ":" + String(safe % 60).padStart(2, "0");
}
