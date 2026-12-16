import type { ReactNode } from "react";
import { DeferredContent } from "./deferred-feature-boundary";
import type {
  QuestionDefinition,
  QuestionResponseKind,
  QuestionnaireExperience,
  QuestionnaireSection,
} from "./questionnaire-model";

export type QuestionnaireAuthoringProps = {
  title: string;
  experience: QuestionnaireExperience;
  status?: ReactNode;
  questions: readonly QuestionDefinition[];
  sections: readonly QuestionnaireSection[];
  selectedQuestionId: string;
  onSelectedQuestionChange: (id: string) => void;
  onQuestionsChange: (questions: readonly QuestionDefinition[]) => void;
  onSectionsChange: (sections: readonly QuestionnaireSection[]) => void;
  onAddQuestion: () => void;
  onAddSection?: () => void;
  onOpenQuestionBank?: () => void;
  questionBank?: ReactNode;
  onPreview: () => void;
  previewOpen?: boolean;
  preview?: ReactNode;
  publicationReadiness?: ReactNode;
  responseKindLabels: Readonly<Record<QuestionResponseKind, string>>;
  /** Caller-owned authoring controls for identity, materials, branching and assessment settings. */
  identityAndInstructions?: ReactNode;
  supportingMaterials?: ReactNode;
  conditionalVisibility?: ReactNode;
  assessmentConfiguration?: ReactNode;
};

const loadAuthoring = () => import("./questionnaire-authoring-fields");

/** Deferred three-region authoring composition; all drafts and publication decisions stay caller-owned. */
export function QuestionnaireAuthoring(props: QuestionnaireAuthoringProps) {
  return <DeferredContent load={loadAuthoring} props={props} />;
}
