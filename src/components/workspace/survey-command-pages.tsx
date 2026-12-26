import { Button } from "../ui/button";
import { Checkbox } from "../ui/choice";
import { Input } from "../ui/input";
import { Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Typography } from "../ui/typography";
import { CommandFieldForm, type CommandFormState } from "./command-field-form";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageCommandNotice, type PageCommandState } from "./page-command";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import type { WithRecordChoices } from "./record-choice";
import { Panel } from "./workspace-panel";

/** A new survey draft. */
export type SurveyDefinitionDraft = { code: string; title: string; purpose: string; locale: string };
/** A question in a draft version. Numbers stay as typed; choices are one per line. */
export type SurveyQuestionDraft = {
  versionId: string;
  key: string;
  position: string;
  prompt: string;
  kind: string;
  options: string;
  minimum: string;
  maximum: string;
  required: boolean;
};
/** An exact answer that skips forward to a later question in the same draft. */
export type SurveyBranchDraft = {
  versionId: string;
  sourceId: string;
  targetId: string;
  valueKind: string;
  value: string;
};
export type SurveyPublicationDraft = { versionId: string; confirmed: boolean };
/** A campaign over a published version. Dates are `datetime-local` values; `endsAt` may be blank. */
export type SurveyCampaignDraft = {
  versionId: string;
  scopeId: string;
  mode: string;
  startsAt: string;
  endsAt: string;
  minCellSize: string;
  confirmed: boolean;
};
export type SurveyCampaignOpeningDraft = { campaignId: string; confirmed: boolean };
/** An invitation for one authorized person. `expiresAt` is a `datetime-local` value. */
export type SurveyInvitationDraft = { campaignId: string; recipientId: string; expiresAt: string; confirmed: boolean };

/** A question the server accepted in this session. */
export type SurveyQuestionReceipt = { id: string; position: string; prompt: string };

/**
 * Survey authoring, publication, campaigns and invitations, each a caller-owned command over known
 * record references. Invitations are not delivery receipts.
 */
export type SurveyAdministrationCommandsPageProps = PageFrameOptions &
  (
    | {
        presentation: "commands";
        /** The viewer cannot administer surveys for this organization. */
        unavailable: true;
      }
    | {
        presentation: "commands";
        unavailable?: false;
        campaignsHref: string;
        definition: CommandFormState<SurveyDefinitionDraft>;
        question: WithRecordChoices<CommandFormState<SurveyQuestionDraft>, "versionId">;
        /** Questions accepted since the current draft was created. */
        questionReceipts: readonly SurveyQuestionReceipt[];
        /** Questions are chosen from `questionReceipts` unless `choices` lists them. */
        branch: WithRecordChoices<CommandFormState<SurveyBranchDraft>, "versionId">;
        publication: WithRecordChoices<CommandFormState<SurveyPublicationDraft>, "versionId">;
        campaign: WithRecordChoices<CommandFormState<SurveyCampaignDraft>, "versionId" | "scopeId">;
        opening: WithRecordChoices<CommandFormState<SurveyCampaignOpeningDraft>, "campaignId">;
        invitation: WithRecordChoices<CommandFormState<SurveyInvitationDraft>, "campaignId" | "recipientId">;
      }
  );

const confirmation = { key: "confirmed", label: "Confirm this action", kind: "checkbox" } as const;
const versionField = { key: "versionId", label: "Survey", kind: "record", required: true } as const;

/** The commands presentation of `SurveyAdministrationPage`. Not a public export. */
export function SurveyAdministrationCommands(props: SurveyAdministrationCommandsPageProps) {
  if (props.unavailable) {
    return (
      <PageFrame id={props.frameId}>
        <EmptyState title="Survey administration unavailable" kind="records" />
      </PageFrame>
    );
  }
  const { frameId, campaignsHref, definition, question, questionReceipts, branch, publication, campaign, opening } =
    props;
  const questionChoices = questionReceipts.map((item) => ({
    value: item.id,
    label: item.position + ". " + item.prompt,
  }));
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader title="Surveys" subtitle="Write surveys and invite people to answer them." />
      <Stack gap="relaxed">
        <Link href={campaignsHref}>Message campaigns</Link>
        <Notice tone="info">Invitations are sent from here. Answers and results are in reports.</Notice>
        <Panel title="Create survey draft">
          <CommandFieldForm
            label="Create survey draft"
            state={definition}
            submitLabel="Create draft"
            fields={[
              { key: "code", label: "Survey code", required: true },
              { key: "title", label: "Title", required: true },
              {
                key: "purpose",
                label: "Purpose",
                kind: "select",
                required: true,
                options: [
                  { value: "feedback", label: "Feedback" },
                  { value: "qualification", label: "Qualification" },
                  { value: "needs", label: "Needs assessment" },
                  { value: "impact", label: "Impact" },
                  { value: "other", label: "Other" },
                ],
              },
              { key: "locale", label: "Locale", required: true },
            ]}
          />
        </Panel>
        <Panel title="Add question">
          <Stack>
            <CommandFieldForm
              label="Add question"
              state={question}
              submitLabel="Add question"
              fields={[
                versionField,
                { key: "key", label: "Question key", required: true },
                { key: "position", label: "Position", kind: "number", required: true },
                { key: "prompt", label: "Question", kind: "textarea", required: true },
                {
                  key: "kind",
                  label: "Answer type",
                  kind: "select",
                  options: [
                    { value: "text", label: "Text" },
                    { value: "number", label: "Number" },
                    { value: "single_choice", label: "Single choice" },
                    { value: "multiple_choice", label: "Multiple choice" },
                    { value: "rating", label: "Rating" },
                    { value: "boolean", label: "Yes / no" },
                  ],
                },
                { key: "options", label: "Choices (one per line)", kind: "textarea" },
                { key: "minimum", label: "Rating minimum", kind: "number" },
                { key: "maximum", label: "Rating maximum", kind: "number" },
                { key: "required", label: "Required question", kind: "checkbox" },
              ]}
            />
            {questionReceipts.length ? (
              <ul aria-label="Questions added">
                {questionReceipts.map((item) => (
                  <li key={item.id}>
                    <Typography as="span">
                      {item.position}. {item.prompt}
                    </Typography>
                  </li>
                ))}
              </ul>
            ) : null}
          </Stack>
        </Panel>
        <Panel
          title="Skip to a question"
          description="Skip people to a later question when they give a certain answer."
        >
          <CommandFieldForm
            label="Skip to a question"
            state={{ ...branch, choices: { sourceId: questionChoices, targetId: questionChoices, ...branch.choices } }}
            submitLabel="Add skip rule"
            fields={[
              versionField,
              { key: "sourceId", label: "When this question is answered", kind: "record", required: true },
              { key: "targetId", label: "Skip to", kind: "record", required: true },
              {
                key: "valueKind",
                label: "Answer value type",
                kind: "select",
                options: [
                  { value: "string", label: "Text or choice" },
                  { value: "number", label: "Number or rating" },
                  { value: "boolean", label: "Yes / no" },
                ],
              },
              { key: "value", label: "Exact answer (true / false for yes / no)", required: true },
            ]}
          />
        </Panel>
        <Panel title="Publish survey">
          <CommandFieldForm
            label="Publish survey"
            state={publication}
            submitLabel="Publish survey"
            fields={[versionField, confirmation]}
          />
        </Panel>
        <Panel title="Create survey campaign">
          <CommandFieldForm
            label="Create survey campaign"
            state={campaign}
            submitLabel="Create campaign"
            fields={[
              versionField,
              { key: "scopeId", label: "Who it is for", kind: "record", required: true },
              {
                key: "mode",
                label: "Who can see names",
                kind: "select",
                options: [
                  { value: "anonymous", label: "Anonymous" },
                  { value: "confidential", label: "Confidential" },
                  { value: "identified", label: "Identified" },
                ],
              },
              { key: "startsAt", label: "Starts (local time)", kind: "datetime-local", required: true },
              { key: "endsAt", label: "Ends (optional, local time)", kind: "datetime-local" },
              { key: "minCellSize", label: "Smallest group to show in results", kind: "number", required: true },
              confirmation,
            ]}
          />
        </Panel>
        <Panel title="Open survey campaign">
          <CommandFieldForm
            label="Open survey campaign"
            state={opening}
            submitLabel="Open campaign"
            fields={[{ key: "campaignId", label: "Survey campaign", kind: "record", required: true }, confirmation]}
          />
        </Panel>
        <Panel title="Invite someone">
          <CommandFieldForm
            label="Invite someone"
            state={props.invitation}
            submitLabel="Send invitation"
            fields={[
              { key: "campaignId", label: "Survey campaign", kind: "record", required: true },
              { key: "recipientId", label: "Person", kind: "record", required: true },
              { key: "expiresAt", label: "Invitation expires (local time)", kind: "datetime-local", required: true },
              confirmation,
            ]}
          />
        </Panel>
      </Stack>
    </PageFrame>
  );
}

/** One answer: text or a choice, a number or rating, yes or no, or several choices. */
export type SurveyAnswer = string | number | boolean | readonly string[];

/** One visible question of an issued questionnaire, as the caller's projection reports it. */
export type SurveyResponseField = {
  id: string;
  prompt: string;
  required: boolean;
  kind: "text" | "number" | "rating" | "boolean" | "single_choice" | "multiple_choice";
  options?: readonly string[];
  min?: number;
  max?: number;
  /** The current answer is not valid for this question. */
  invalid?: boolean;
};

/**
 * Respond to a questionnaire issued to the person. The caller projects visible questions and branches,
 * prepares the submission once and retries the same answers after an unconfirmed submission.
 */
export type SurveyResponsePageProps = PageFrameOptions & {
  presentation: "questionnaire";
  notificationsHref: string;
  /** The invitation link does not identify an invitation. */
  invalidLink?: boolean;
  invitation: QueryViewState;
  onRetry?: () => void;
  /**
   * `received`: a response is recorded. `consent-required`: a confidential invitation without a verified
   * consent record. `unsupported`: the questionnaire definition cannot be shown. Otherwise `open`.
   */
  status?: "open" | "received" | "consent-required" | "unsupported";
  /** The response identity mode, such as "anonymous". */
  mode?: string;
  fields?: readonly SurveyResponseField[];
  answers?: Readonly<Record<string, SurveyAnswer>>;
  onAnswerChange?: (id: string, value: SurveyAnswer | undefined) => void;
  /** A submission was prepared: the answers are locked and submitting retries them. */
  prepared?: boolean;
  /** Every required visible question has an answer. */
  complete?: boolean;
  /** The submission lifecycle. A failure keeps the prepared answers for a retry. */
  submission?: PageCommandState;
  onSubmit?: () => void;
};

function ResponseControl({
  field,
  value,
  onChange,
}: {
  field: SurveyResponseField;
  value: SurveyAnswer | undefined;
  onChange: (value: SurveyAnswer | undefined) => void;
}) {
  if (field.kind === "text")
    return (
      <Textarea
        aria-label={field.prompt}
        maxLength={4000}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value || undefined)}
      />
    );
  if (field.kind === "number" || field.kind === "rating")
    return (
      <Input
        aria-label={field.prompt}
        type="number"
        min={field.min}
        max={field.max}
        step="any"
        value={typeof value === "number" ? value : ""}
        onChange={(event) => onChange(event.target.value === "" ? undefined : event.target.valueAsNumber)}
      />
    );
  if (field.kind === "boolean")
    return (
      <Select
        aria-label={field.prompt}
        value={typeof value === "boolean" ? String(value) : ""}
        onChange={(event) => onChange(event.target.value === "" ? undefined : event.target.value === "true")}
      >
        <option value="">Select an answer</option>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </Select>
    );
  if (field.kind === "single_choice")
    return (
      <Select
        aria-label={field.prompt}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value || undefined)}
      >
        <option value="">Select an answer</option>
        {field.options?.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </Select>
    );
  const selected: readonly string[] = Array.isArray(value) ? value : [];
  return (
    <Stack gap="compact">
      {field.options?.map((option) => (
        <label key={option} className="flex items-center gap-[var(--space-compact)]">
          <Checkbox
            checked={selected.includes(option)}
            onChange={(event) => {
              const next = event.target.checked ? [...selected, option] : selected.filter((item) => item !== option);
              onChange(next.length ? next : undefined);
            }}
          />
          <Typography as="span">{option}</Typography>
        </label>
      ))}
    </Stack>
  );
}

function ResponseForm({
  status = "open",
  mode = "",
  fields = [],
  answers = {},
  onAnswerChange,
  prepared = false,
  complete = false,
  submission = { kind: "idle" },
  onSubmit,
}: SurveyResponsePageProps) {
  if (status === "received") return <Notice tone="success">Response received.</Notice>;
  if (status === "consent-required")
    return (
      <Notice tone="info">
        This confidential invitation requires a verified consent record. Ask the issuing organization to complete the
        consent process before submitting.
      </Notice>
    );
  if (status === "unsupported") return <Notice tone="danger">This survey cannot be shown.</Notice>;
  const pending = submission.kind === "pending";
  return (
    <Panel title="Questionnaire" description={mode + " response"}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!pending) onSubmit?.();
        }}
      >
        <Stack>
          {fields.map((field) => (
            <fieldset key={field.id} disabled={pending || prepared} className="min-w-0">
              <legend data-type="label" className="v7-type mb-[var(--space-compact)]">
                {field.prompt}
                {field.required ? " (required)" : ""}
              </legend>
              <Stack gap="compact">
                <ResponseControl
                  field={field}
                  value={answers[field.id]}
                  onChange={(value) => onAnswerChange?.(field.id, value)}
                />
                {field.invalid ? <Typography as="p">Enter a valid answer.</Typography> : null}
              </Stack>
            </fieldset>
          ))}
          <PageCommandNotice state={submission} />
          <Button type="submit" className="self-start" loading={pending} disabled={pending || (!prepared && !complete)}>
            {prepared ? "Retry submission" : "Submit response"}
          </Button>
        </Stack>
      </form>
    </Panel>
  );
}

/** The questionnaire presentation of `SurveyInvitationPage`. Not a public export. */
export function SurveyResponse(props: SurveyResponsePageProps) {
  const { frameId, notificationsHref, invalidLink, invitation, onRetry } = props;
  return (
    <PageFrame id={frameId} width="reading">
      <PageHeader title="Survey" subtitle="Complete a questionnaire issued to your account." />
      <Stack gap="relaxed">
        <Typography as="p">
          <Link href={notificationsHref}>Back to Notifications</Link>
        </Typography>
        {invalidLink ? (
          <EmptyState title="Invitation unavailable" />
        ) : (
          <QueryState state={invitation} onRetry={onRetry}>
            {invitation.kind === "ready" ? <ResponseForm {...props} /> : null}
          </QueryState>
        )}
      </Stack>
    </PageFrame>
  );
}
