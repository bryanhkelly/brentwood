import {
  curriculumApprovalBlocker,
  curriculumReviewDecision,
  publishReviewedCurriculum,
  reviewCurriculum,
  saveCurriculumDraft,
  validCurriculum,
  withdrawCurriculum,
  type CurriculumSnapshot,
} from "../../src/reference/fixtures/curriculum-state.ts";
import {
  precondition,
  type CommandContract,
  type ReferenceRole,
  type RegisteredContract,
  type SdkBinding,
} from "./interaction-contract.ts";

type CurriculumCommand<Input> = CommandContract<CurriculumSnapshot, Input, void>;

function binding(operationId: string, path: string, gap: string): SdkBinding {
  return { status: "partial", operationId, method: "POST", path, gap };
}

function command<Input>(
  id: string,
  summary: string,
  sdk: SdkBinding,
  roles: readonly ReferenceRole[],
  apply: (state: CurriculumSnapshot, input: Input) => CurriculumSnapshot,
  blocked: string,
): CurriculumCommand<Input> {
  return {
    id: "curriculum-lifecycle." + id,
    kind: "command",
    summary,
    roles,
    sdk,
    effects: ["curriculum", "deployment", "facilitation", "learner"],
    validate: (state, input) => (apply(state, input) === state ? precondition(blocked) : null),
    apply,
  };
}

export const curriculumOperations = {
  saveDraft: command<{ items: CurriculumSnapshot["draft"] }>(
    "save-draft",
    "Save curriculum content and invalidate the previous review.",
    binding(
      "authorCurriculum",
      "/api/v1/curriculum/drafts",
      "Map course metadata, operation, unit hierarchy, revision and idempotency key to the production draft.",
    ),
    ["facilitator", "site-administrator"],
    (state, input) => saveCurriculumDraft(state, input.items),
    "Complete the section titles and assessment content before saving.",
  ),
  review: command<{ decision: "approved" | "rejected" }>(
    "review",
    "Approve or reject the exact saved curriculum draft.",
    binding(
      "reviewCurriculum",
      "/api/v1/curriculum/reviews",
      "Map the local saved draft to a production course version and independent review authority.",
    ),
    ["site-administrator"],
    (state, input) => {
      if (!validCurriculum(state.draft) || curriculumReviewDecision(state) === input.decision) return state;
      return reviewCurriculum(state, input.decision);
    },
    "A valid saved draft and a new review decision are required.",
  ),
  publish: command<void>(
    "publish",
    "Publish an immutable version of the approved saved curriculum.",
    binding(
      "publishCurriculum",
      "/api/v1/curriculum/publications",
      "Map approved draft and version identities, operation and idempotency key.",
    ),
    ["site-administrator"],
    (state) => {
      if (curriculumApprovalBlocker(state.draft)) return state;
      return publishReviewedCurriculum(state);
    },
    "Approve the current saved content before publishing a new version.",
  ),
  withdraw: command<{ reason: string }>(
    "withdraw",
    "Withdraw a published version from new adoption without deleting pinned content.",
    binding(
      "withdrawCurriculum",
      "/api/v1/curriculum/withdrawals",
      "Map version ID and idempotency key; the production reason limit is 200 rather than the local 1000.",
    ),
    ["site-administrator"],
    (state, input) => withdrawCurriculum(state, input.reason),
    "A currently published version and a withdrawal reason are required.",
  ),
} as const;

export const curriculumContracts: readonly RegisteredContract[] = Object.values(curriculumOperations);
