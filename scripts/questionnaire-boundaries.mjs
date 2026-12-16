import ts from "typescript";

export const RETIRED_QUESTIONNAIRE_CONTRACTS = [
  "AssessmentOption",
  "AssessmentQuestion",
  "AssessmentResponse",
  "AssessmentResponseField",
];

/** Participant journeys that must retain canonical response/delivery delegation. */
export const QUESTIONNAIRE_DELEGATES = {
  "src/components/workspace/conversation-studio.tsx": ["QuestionResponseField"],
  "src/components/workspace/facilitated-learning.tsx": ["QuestionResponseField"],
  "src/components/workspace/participation-pages.tsx": ["Questionnaire"],
  "src/components/workspace/instructional-knowledge-check.tsx": ["Questionnaire", "InstructionalMedia"],
  "src/components/workspace/learner-class-page.tsx": ["InstructionalKnowledgeCheck"],
  "apps/reference/assessment-workflow.tsx": ["Questionnaire", "QuestionnaireAuthoring"],
  "apps/reference/classroom-connect.tsx": ["ClassroomPromptResponse"],
  "apps/reference/ecosystem-learning.tsx": ["Questionnaire"],
  "apps/reference/launch-qualification.tsx": ["Questionnaire"],
  "src/reference/assessment.stories.tsx": ["Questionnaire"],
  "apps/reference/learner-class-experience.tsx": ["Questionnaire"],
};

export function checkQuestionnairePractices(source, file, addViolation) {
  const retired = new Set(RETIRED_QUESTIONNAIRE_CONTRACTS);
  function inspect(node) {
    if (ts.isIdentifier(node) && retired.has(node.text)) {
      addViolation(file, node.text, "Retired assessment-only questionnaire contract");
    }
    if (
      (ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node) || ts.isClassDeclaration(node)) &&
      node.name &&
      ts.isIdentifier(node.name)
    ) {
      const name = node.name.text;
      if (
        (/ResponseField$/.test(name) && name !== "QuestionResponseField") ||
        /(?:Questionnaire|Question|Assessment|Survey|Quiz|Examination)(?:ResponseRenderer|DeliveryEngine|ParticipationEngine)$/.test(
          name,
        )
      ) {
        addViolation(file, name, "Alternative questionnaire response or delivery implementation");
      }
    }
    ts.forEachChild(node, inspect);
  }
  inspect(source);
}

export function checkQuestionnaireDelegates(file, text, addViolation) {
  for (const delegate of QUESTIONNAIRE_DELEGATES[file] ?? []) {
    if (!new RegExp("<" + delegate + "\\b").test(text)) {
      addViolation(file, delegate, "Migrated participant journey no longer delegates to the canonical questionnaire");
    }
  }
}
