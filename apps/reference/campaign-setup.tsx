import {
  ActionFooter,
  Button,
  Field,
  Grid,
  GuidedSetupShell,
  Input,
  Link,
  Notice,
  PageFrame,
  PageHeader,
  RecordFacts,
  Select,
  Stack,
  Textarea,
  Typography,
  useFormValidation,
} from "@becomuna/brentwood";
import {
  audienceCatalog,
  campaignProjection,
  campaignSenders,
  canScheduleCampaign,
  newCampaign,
} from "../../src/reference/fixtures/campaign-state";
import type { PilotState } from "./state";
import { campaignPath, routes } from "./routes";
import { clearWorkDraft, writeWorkDraft } from "./work-drafts";

const key = "siteHome:campaign-setup:community";
const labels = ["Message and channel", "Audience and schedule", "Review"] as const;
function validDate(value: string) {
  const date = new Date(value + "T00:00:00Z");
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value
  );
}

export function CampaignSetup({
  state,
  update,
  go,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const saved = state.workDrafts[key];
  const base = newCampaign((state.campaigns.at(-1)?.id ?? 0) + 1);
  const dashboard = saved?.placement === "dashboard";
  const draft = {
    ...base.draft,
    name: saved?.title ?? "",
    content: saved?.body ?? "",
    placement: dashboard ? ("dashboard" as const) : ("email" as const),
    audience: saved?.audience ?? (dashboard ? "Active learners" : base.draft.audience),
    sender: saved?.sender ?? campaignSenders[0],
    date: saved?.date ?? base.draft.date,
    time: saved?.time ?? base.draft.time,
    zone: saved?.zone ?? "America/Los_Angeles",
    ...(dashboard ? { endDate: saved?.endDate ?? "" } : {}),
  };
  const record = {
    ...base,
    draft: dashboard
      ? draft
      : {
          name: draft.name,
          content: draft.content,
          audience: draft.audience,
          sender: draft.sender,
          date: draft.date,
          time: draft.time,
          zone: draft.zone,
        },
  };
  const projection = campaignProjection(draft);
  const messageReady =
    !!draft.name.trim() && draft.name.length <= 160 && !!draft.content.trim() && draft.content.length <= 4000;
  const ready = messageReady && validDate(draft.date) && canScheduleCampaign(record);
  const nameError = !draft.name.trim()
    ? "Enter a campaign name."
    : draft.name.length > 160
      ? "Use 160 characters or fewer."
      : "";
  const deliveryErrors = [
    ...(validDate(draft.date)
      ? []
      : [
          {
            id: "campaign-date",
            label: dashboard ? "First display date" : "Send date",
            message: "Enter a valid date.",
          },
        ]),
    ...(/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.time)
      ? []
      : [{ id: "campaign-time", label: "Send time", message: "Enter a send time." }]),
    ...(dashboard && !(draft.endDate && validDate(draft.endDate) && draft.endDate >= draft.date)
      ? [
          {
            id: "campaign-end",
            label: "Last display date",
            message: "Enter a last display date on or after the first display date.",
          },
        ]
      : []),
  ];
  const campaignCheck = useFormValidation([
    ...(nameError ? [{ id: "campaign-name", label: "Campaign name", message: nameError }] : []),
    ...(draft.content.trim()
      ? []
      : [{ id: "campaign-message", label: "Message", message: "Enter the campaign message." }]),
    ...deliveryErrors,
    ...(deliveryErrors.length || !messageReady || canScheduleCampaign(record)
      ? []
      : [
          {
            id: "campaign-audience",
            label: "Authorized audience",
            message: dashboard
              ? "Choose an audience this channel can reach."
              : "No one in this audience has agreed to email. Choose another audience.",
          },
        ]),
  ]);
  const stepFields = [
    ["campaign-name", "campaign-message"],
    ["campaign-audience", "campaign-date", "campaign-time", "campaign-end"],
    [],
  ];
  const step = !messageReady
    ? 0
    : saved?.step === "2" && ready
      ? 2
      : saved?.step === "1" || saved?.step === "2"
        ? 1
        : 0;
  function save(fields: Record<string, string>) {
    update({
      ...state,
      workDrafts: writeWorkDraft(state.workDrafts, key, {
        title: draft.name,
        body: draft.content,
        placement: draft.placement,
        audience: draft.audience,
        sender: draft.sender,
        date: draft.date,
        time: draft.time,
        zone: draft.zone,
        endDate: draft.endDate ?? "",
        ...fields,
      }),
    });
  }
  function finish() {
    if (!ready) return;
    update({ ...state, campaigns: [...state.campaigns, record], workDrafts: clearWorkDraft(state.workDrafts, key) });
    go(campaignPath(record.id));
  }
  return (
    <PageFrame width="reading">
      <PageHeader title="Create campaign" subtitle="Communications · Prepare a new campaign" />
      <Stack gap="relaxed">
        <GuidedSetupShell
          title="Campaign setup"
          showHeader={false}
          steps={labels.map((title, index) => ({
            id: String(index),
            title,
            status: index === step ? "current" : index < step ? "complete" : "upcoming",
          }))}
        >
          <Stack gap="relaxed">
            <Typography as="h2" variant="section">
              {labels[step]}
            </Typography>
            {step === 0 && (
              <Stack>
                <Field label="Campaign name" required error={campaignCheck.error("campaign-name")}>
                  <Input
                    id="campaign-name"
                    value={draft.name}
                    maxLength={160}
                    onChange={(event) => save({ title: event.target.value })}
                  />
                </Field>
                <Field label="Distribution channel" required>
                  <Select
                    value={draft.placement}
                    onChange={(event) =>
                      save({
                        placement: event.target.value,
                        audience: event.target.value === "dashboard" ? "Active learners" : "Interested families",
                        sender: campaignSenders[0],
                      })
                    }
                  >
                    <option value="email">Email</option>
                    <option value="dashboard">Dashboard hero</option>
                  </Select>
                </Field>
                <Field label="Message" required error={campaignCheck.error("campaign-message")}>
                  <Textarea
                    id="campaign-message"
                    rows={5}
                    maxLength={4000}
                    value={draft.content}
                    onChange={(event) => save({ body: event.target.value })}
                  />
                </Field>
              </Stack>
            )}
            {step === 1 && (
              <Stack>
                <Field label="Authorized audience" required error={campaignCheck.error("campaign-audience")}>
                  <Select
                    id="campaign-audience"
                    value={draft.audience}
                    onChange={(event) => save({ audience: event.target.value })}
                  >
                    {(dashboard ? ["Active learners", "All site members"] : Object.keys(audienceCatalog)).map(
                      (value) => (
                        <option key={value}>{value}</option>
                      ),
                    )}
                  </Select>
                </Field>
                <Field label="Sender identity" required>
                  <Select value={draft.sender} onChange={(event) => save({ sender: event.target.value })}>
                    {(dashboard ? [campaignSenders[0]] : campaignSenders).map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </Select>
                </Field>
                <Grid columns={2}>
                  <Field
                    label={dashboard ? "First display date" : "Send date"}
                    required
                    error={campaignCheck.error("campaign-date")}
                  >
                    <Input
                      id="campaign-date"
                      type="date"
                      value={draft.date}
                      onChange={(event) => save({ date: event.target.value })}
                    />
                  </Field>
                  <Field label="Send time" required error={campaignCheck.error("campaign-time")}>
                    <Input
                      id="campaign-time"
                      type="time"
                      value={draft.time}
                      onChange={(event) => save({ time: event.target.value })}
                    />
                  </Field>
                  {dashboard && (
                    <Field label="Last display date" required error={campaignCheck.error("campaign-end")}>
                      <Input
                        id="campaign-end"
                        type="date"
                        value={draft.endDate ?? ""}
                        onChange={(event) => save({ endDate: event.target.value })}
                      />
                    </Field>
                  )}
                  <Field label="Send timezone" required>
                    <Select value={draft.zone} onChange={(event) => save({ zone: event.target.value })}>
                      <option value="America/Los_Angeles">Pacific Time</option>
                      <option value="America/New_York">Eastern Time</option>
                      <option value="UTC">UTC</option>
                    </Select>
                  </Field>
                </Grid>
                {!dashboard && (
                  <RecordFacts
                    items={[
                      { label: "Eligible recipients", value: String(projection.consented.length) },
                      { label: "Suppressed recipients", value: String(projection.suppressed.length) },
                    ]}
                  />
                )}
              </Stack>
            )}
            {step === 2 && (
              <Stack>
                <RecordFacts
                  items={[
                    { label: "Campaign", value: draft.name },
                    { label: "Channel", value: dashboard ? "Dashboard hero" : "Email" },
                    { label: "Audience", value: draft.audience },
                    { label: "Sender", value: draft.sender },
                    { label: "Delivery begins", value: draft.date + " " + draft.time + " " + draft.zone },
                    ...(dashboard
                      ? [{ label: "Display ends", value: draft.endDate ?? "" }]
                      : [
                          { label: "Eligible recipients", value: String(projection.consented.length) },
                          { label: "Suppressed recipients", value: String(projection.suppressed.length) },
                        ]),
                    { label: "Message", value: draft.content },
                  ]}
                />
                <Notice>
                  Creating this draft does not send, schedule or publish anything. Review recipient eligibility and
                  schedule the campaign from Campaign operations.
                </Notice>
              </Stack>
            )}
            <ActionFooter
              layout="step"
              leading={
                <Button
                  variant="outline"
                  onClick={() => (step === 0 ? go(routes.campaigns.path) : save({ step: String(step - 1) }))}
                >
                  {step === 0 ? "Save and exit" : "Back"}
                </Button>
              }
            >
              {saved && (
                <Button
                  variant="outline"
                  onClick={() => {
                    update({ ...state, workDrafts: clearWorkDraft(state.workDrafts, key) });
                    go(routes.campaigns.path);
                  }}
                >
                  Discard draft
                </Button>
              )}
              <Button
                onClick={() => {
                  if (!campaignCheck.check(...stepFields[step])) return;
                  if (step === 2) finish();
                  else save({ step: String(step + 1) });
                }}
              >
                {step === 2 ? "Create campaign draft" : "Continue"}
              </Button>
            </ActionFooter>
          </Stack>
        </GuidedSetupShell>
        <Typography as="p" variant="caption" tone="muted">
          Setup progress is retained in this browser.
        </Typography>
        <Link href={"#" + routes.campaigns.path}>Return to campaigns</Link>
      </Stack>
    </PageFrame>
  );
}
