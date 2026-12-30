import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input } from "../ui/input";
import { Inline, Stack, Surface } from "../ui/layout";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { useBrentwood } from "../ui/full-context";
import { CheckboxField } from "./checkbox-field";
import { EmptyState } from "./empty-state";
import { RecordFacts } from "./record-layout";
import { StudioLayout } from "./studio-layout";
import { DeferredContent } from "./deferred-feature-boundary";
import type { QuestionnaireAuthoringControls } from "./questionnaire-authoring-fields";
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

// Shared controls stay in the initial graph, not a new common dependency chunk.
const controls: QuestionnaireAuthoringControls = {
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
};
const loadAuthoring = () => import("./questionnaire-authoring-fields");

/** Deferred three-region authoring composition; all drafts and publication decisions stay caller-owned. */
export function QuestionnaireAuthoring(props: QuestionnaireAuthoringProps) {
  return <DeferredContent load={loadAuthoring} props={{ ...props, controls }} />;
}
