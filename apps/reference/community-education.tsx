import { useState, type ReactNode } from "react";
import {
  Button,
  CheckboxField,
  Field,
  Grid,
  Inline,
  Input,
  Link,
  MetricCard,
  Notice,
  PageFrame,
  PageHeader,
  Panel,
  RecordFacts,
  Select,
  Stack,
  StatusBadge,
  Textarea,
  Typography,
} from "@becomuna/brentwood";
import type { Persona } from "./persona.ts";
import type { PilotState } from "./state.ts";
import {
  communityContracts,
  completionFor,
  outcomeSummary,
  runCommunityCommand,
  type CommunityCommand,
  type CommunityInput,
  type CommunityOffering,
  type CommunityState,
} from "./community-education-state.ts";

export type CommunityView =
  "demand" | "participation" | "support" | "schedule" | "delivery" | "outcomes" | "contribution";
const viewPaths: Record<CommunityView, string> = {
  demand: "/operations/community-education/demand",
  participation: "/operations/community-education/participation",
  support: "/operations/community-education/support",
  schedule: "/operations/community-education/schedule",
  delivery: "/operations/community-education/delivery",
  outcomes: "/operations/community-education/outcomes",
  contribution: "/operations/community-education/contribution",
};
export const communityOfferingPath = (id: string) => "/community/education/" + encodeURIComponent(id);
const personName = (state: CommunityState, id: string) =>
  state.people.find((item) => item.id === id)?.name ?? "Unknown participant";
const offeringName = (state: CommunityState, id: string) =>
  state.offerings.find((item) => item.id === id)?.title ?? "Unknown offering";
const statusLabel = (value: string) => value.replaceAll("-", " ").replace(/^./, (letter) => letter.toUpperCase());

function CommunityNavigation({ active, public: isPublic = false }: { active?: CommunityView; public?: boolean }) {
  return (
    <Panel title="Community education" description="Free adult noncredit learning · fictional schedules and records">
      <Inline>
        <Link href={"#" + communityOfferingPath("ai")}>Browse offerings</Link>
        <Link href={"#" + viewPaths.demand} aria-current={active === "demand" ? "page" : undefined}>
          Demand
        </Link>
        <Link href={"#" + viewPaths.participation} aria-current={active === "participation" ? "page" : undefined}>
          Assisted participation
        </Link>
        <Link href={"#" + viewPaths.support} aria-current={active === "support" ? "page" : undefined}>
          Support
        </Link>
        <Link href={"#" + viewPaths.schedule} aria-current={active === "schedule" ? "page" : undefined}>
          Schedule & recovery
        </Link>
        <Link href={"#" + viewPaths.delivery} aria-current={active === "delivery" ? "page" : undefined}>
          Facilitator delivery
        </Link>
        <Link href={"#" + viewPaths.outcomes} aria-current={active === "outcomes" ? "page" : undefined}>
          Outcomes
        </Link>
        <Link href={"#" + viewPaths.contribution} aria-current={active === "contribution" ? "page" : undefined}>
          Contribution
        </Link>
        {isPublic && <Link href="#/community/institutions/shcu">SHCU public profile</Link>}
      </Inline>
    </Panel>
  );
}

function PeopleSelect({
  state,
  value,
  onChange,
  label = "Fictional participant",
}: {
  state: CommunityState;
  value: string;
  onChange: (id: string) => void;
  label?: string;
}) {
  return (
    <Field label={label} description="Demonstration identities only; never enter real personal information.">
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        {state.people
          .filter((item) => item.id !== "P08")
          .map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} · {item.id}
            </option>
          ))}
      </Select>
    </Field>
  );
}

function OfferingSelect({
  state,
  value,
  onChange,
}: {
  state: CommunityState;
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <Field label="Offering">
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        {state.offerings.map((item) => (
          <option key={item.id} value={item.id}>
            {item.alias} · {item.title}
          </option>
        ))}
      </Select>
    </Field>
  );
}

function Feedback({ children, tone = "success" }: { children: ReactNode; tone?: "success" | "attention" | "info" }) {
  return children ? (
    <Notice tone={tone}>
      <Typography as="p" role="status">
        {children}
      </Typography>
    </Notice>
  ) : null;
}

function PublicOffering({
  offering,
  state,
  run,
}: {
  offering: CommunityOffering;
  state: CommunityState;
  run: (command: CommunityCommand, input: CommunityInput, success: string) => boolean;
}) {
  const [personId, setPersonId] = useState("P03");
  const [occurrenceId, setOccurrenceId] = useState(offering.id === "ai" ? "ai-02" : offering.id + "-01");
  const [companion, setCompanion] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [feedbackTone, setFeedbackTone] = useState<"success" | "attention" | "info">("success");
  const [supportOpen, setSupportOpen] = useState(false);
  const [category, setCategory] = useState("language");
  const [detail, setDetail] = useState("");
  const interests = state.interests.filter((item) => item.offeringId === offering.id && item.consent);
  const occurrences = state.occurrences.filter((item) => item.offeringId === offering.id);
  const selectedOccurrence = occurrences.find((item) => item.id === occurrenceId);
  const selectedFull = !!selectedOccurrence && selectedOccurrence.reserved >= selectedOccurrence.capacity;
  const mine = state.registrations.filter(
    (item) => item.offeringId === offering.id && item.personId === personId && item.status === "confirmed",
  );
  const activeInterest = interests.find((item) => item.personId === personId);
  const resource = state.resources.find((item) => item.id === "R01")!;
  const submit = (command: CommunityCommand, input: CommunityInput, success: string) => {
    const result = run(command, input, success);
    const current = state.interests.some(
      (item) => item.personId === personId && item.offeringId === offering.id && item.consent,
    );
    setFeedback(
      result
        ? success
        : command === "interest" && current
          ? "Update request already exists; no duplicate was created."
          : "The action could not be applied. Review the prerequisites and try again.",
    );
    setFeedbackTone(result ? "success" : command === "interest" && current ? "info" : "attention");
    return result;
  };
  return (
    <Stack>
      <PageHeader
        title={offering.alias + " · " + offering.title}
        subtitle={offering.summary}
        actions={
          <Inline>
            <StatusBadge
              tone={offering.status === "open" ? "success" : offering.status === "cancelled" ? "danger" : "attention"}
            >
              {offering.status === "interest"
                ? "Coming soon · updates open"
                : offering.status === "closed"
                  ? "Scheduled · registration closed"
                  : statusLabel(offering.status)}
            </StatusBadge>
            <StatusBadge tone="neutral">Free</StatusBadge>
            <StatusBadge tone="neutral">Noncredit</StatusBadge>
          </Inline>
        }
      />
      {offering.proposed && (
        <Notice tone="attention">
          Proposed synthetic program only. No SHCU adoption, instructor involvement or permission to distribute the
          source TTM workbooks is implied.
        </Notice>
      )}
      <Grid columns={2}>
        <Panel title="Plan your participation" description="Know the commitment before choosing anything.">
          <RecordFacts
            items={[
              { label: "Who it is for", value: offering.audience },
              { label: "Illustrative schedule", value: offering.timing },
              { label: "Participation", value: statusLabel(offering.participation) },
              { label: "Registration", value: statusLabel(offering.registration) },
              {
                label: "Completion",
                value:
                  offering.completion === "attendance"
                    ? offering.minimum + " eligible attended sessions; approved makeup counts separately"
                    : statusLabel(offering.completion),
              },
              {
                label: "Recognition",
                value: statusLabel(offering.recognition) + " · no academic credit or professional certification",
              },
              { label: "Practical access", value: offering.access },
            ]}
          />
        </Panel>
        <Panel
          title={offering.status === "interest" ? "Get schedule updates" : "Choose how to take part"}
          description="Interest never reserves a seat. Registration never creates an academic record."
        >
          <Stack>
            <PeopleSelect state={state} value={personId} onChange={setPersonId} />
            {offering.status === "interest" ? (
              <>
                <Notice>
                  Ask for only the updates you want. You can withdraw consent later; you will not be registered
                  automatically.
                </Notice>
                <Inline>
                  <Button
                    onClick={() =>
                      submit(
                        "interest",
                        { personId, offeringId: offering.id },
                        "Updates requested. No seat is reserved and you are not registered.",
                      )
                    }
                  >
                    Get updates
                  </Button>
                  {activeInterest && (
                    <Button
                      variant="outline"
                      onClick={() =>
                        submit(
                          "withdrawInterest",
                          { personId, offeringId: offering.id },
                          "Update consent withdrawn. No registration was changed.",
                        )
                      }
                    >
                      Withdraw updates
                    </Button>
                  )}
                </Inline>
              </>
            ) : offering.status === "closed" ? (
              <Notice>Schedule published; registration is closed. Existing interest has not become enrollment.</Notice>
            ) : (
              <>
                {(offering.participation === "series" || offering.participation === "drop-in") && (
                  <Field
                    label="Session"
                    description="Each session has its own capacity. A full session does not block another."
                  >
                    <Select value={occurrenceId} onChange={(event) => setOccurrenceId(event.target.value)}>
                      {occurrences.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.label} · {item.date} · {Math.max(0, item.capacity - item.reserved)} of {item.capacity}{" "}
                          seats available
                        </option>
                      ))}
                    </Select>
                  </Field>
                )}
                <CheckboxField
                  checked={companion}
                  onChange={(event) => setCompanion(event.target.checked)}
                  label="Reserve a separate companion seat"
                  description="The companion has their own identity and receives their own instructions; no private learner details are shared."
                />
                <Button
                  onClick={() =>
                    submit(
                      selectedFull ? "waitlist" : "register",
                      {
                        personId,
                        offeringId: offering.id,
                        occurrenceId:
                          offering.participation === "series" || offering.participation === "drop-in"
                            ? occurrenceId
                            : undefined,
                        companion,
                      },
                      selectedFull
                        ? "Joined the occurrence waitlist. No seat was consumed; you can withdraw before any promotion."
                        : "Registration confirmed. Capacity and the shared staff roster were updated exactly once.",
                    )
                  }
                >
                  {offering.registration === "approval"
                    ? "Request facilitator review"
                    : selectedFull
                      ? "Join occurrence waitlist"
                      : "Confirm registration"}
                </Button>
                {state.registrations
                  .filter(
                    (item) =>
                      item.personId === personId && item.offeringId === offering.id && item.status === "waitlisted",
                  )
                  .map((item) => (
                    <Inline key={item.id}>
                      <Typography as="p">Waitlisted for {item.occurrenceIds.join(", ")} · no seat held</Typography>
                      <Button
                        variant="ghost"
                        onClick={() =>
                          submit(
                            "withdrawWaitlist",
                            { personId, occurrenceId: item.occurrenceIds[0] },
                            "Waitlist entry withdrawn. You cannot be promoted from this withdrawn entry.",
                          )
                        }
                      >
                        Withdraw waitlist entry
                      </Button>
                    </Inline>
                  ))}
                {mine.length > 0 && (
                  <Notice tone="success">
                    Confirmed for {mine.length} registration{mine.length === 1 ? "" : "s"}. Interest, attendance and
                    recognition remain separate.
                  </Notice>
                )}
              </>
            )}
            <Button variant="outline" onClick={() => setSupportOpen(!supportOpen)} aria-expanded={supportOpen}>
              Ask a question or request practical help
            </Button>
            {supportOpen && (
              <Panel
                title="Private support request"
                description="No diagnosis, medical proof or registration is required. An acknowledgement is not a confirmed arrangement."
              >
                <Stack>
                  <Field label="What would help?">
                    <Select value={category} onChange={(event) => setCategory(event.target.value)}>
                      {["question", "language", "mobility", "sensory", "digital access", "companion", "other"].map(
                        (item) => (
                          <option key={item}>{item}</option>
                        ),
                      )}
                    </Select>
                  </Field>
                  <Field label="Optional practical detail" description="Do not include medical or trauma disclosures.">
                    <Textarea
                      value={detail}
                      onChange={(event) => setDetail(event.target.value)}
                      placeholder="For example: printed large-type handout"
                    />
                  </Field>
                  <Button
                    onClick={() => {
                      if (
                        submit(
                          "support",
                          { personId, offeringId: offering.id, category, detail },
                          "Private request recorded. Staff will respond through your chosen channel; nothing is promised yet.",
                        )
                      ) {
                        setDetail("");
                        setSupportOpen(false);
                      }
                    }}
                  >
                    Send private request
                  </Button>
                </Stack>
              </Panel>
            )}
            {state.support
              .filter((item) => item.personId === personId && item.offeringId === offering.id)
              .map((item) => (
                <Panel
                  key={item.id}
                  title={"Your request · " + item.id}
                  description="Only the selected fictional participant sees this readback. No medical or private narrative is included."
                >
                  <Stack>
                    <RecordFacts
                      items={[
                        { label: "Status", value: statusLabel(item.status) },
                        { label: "Practical response", value: item.response ?? "No arrangement confirmed yet" },
                        { label: "Contact", value: item.contact },
                      ]}
                    />
                    {!["cancelled", "closed"].includes(item.status) && (
                      <Button
                        variant="ghost"
                        onClick={() =>
                          submit(
                            "supportStatus",
                            { occurrenceId: item.id, status: "cancelled" },
                            "Request cancelled. Your registration, if any, was not changed.",
                          )
                        }
                      >
                        Cancel my request
                      </Button>
                    )}
                  </Stack>
                </Panel>
              ))}
            <Feedback tone={feedbackTone}>{feedback}</Feedback>
          </Stack>
        </Panel>
      </Grid>
      <Panel
        title="Sessions and availability"
        description="All dates are illustrative and fictional. Capacity is occurrence-specific."
      >
        <Stack>
          {occurrences.map((item) => (
            <RecordFacts
              key={item.id}
              items={[
                { label: item.label, value: item.date + " · " + item.time },
                { label: "Place", value: item.location },
                {
                  label: "Availability",
                  value: item.cancelled
                    ? "Cancelled · alternatives available"
                    : Math.max(0, item.capacity - item.reserved) + " of " + item.capacity + " seats available",
                },
              ]}
            />
          ))}
        </Stack>
      </Panel>
      {(offering.id === "flourishing-intro" || offering.id === "flourishing-series") && (
        <Grid columns={2}>
          <Panel
            title="A safe educational setting"
            description="Nonclinical community education, not therapy, diagnosis or treatment."
          >
            <Stack>
              <RecordFacts
                items={[
                  {
                    label: "Your choice",
                    value: "Pass on any question. Private paper reflection is optional and is not uploaded or graded.",
                  },
                  {
                    label: "Group expectations",
                    value: "Respect privacy; confidentiality has limits and cannot be guaranteed by a group.",
                  },
                  {
                    label: "Recording",
                    value: "No recording by default. Any adaptation needs explicit rights and consent.",
                  },
                  {
                    label: "Difficult moments",
                    value:
                      "Assigned facilitators use human escalation and approved local resources; this is not a clinical triage tool.",
                  },
                  {
                    label: "Attribution",
                    value:
                      "Program title and authors are source attribution only. Synthetic substitute materials are used here.",
                  },
                ]}
              />
              <Button
                variant="outline"
                disabled={state.reflectionPassed}
                onClick={() =>
                  submit(
                    "reflection",
                    {},
                    "Your choice to pass is recorded without any narrative. You can continue participating fully.",
                  )
                }
              >
                {state.reflectionPassed ? "Passed · no reflection stored" : "Pass on private reflection"}
              </Button>
            </Stack>
          </Panel>
          <Panel title="Approved learner resource" description={resource.provenance}>
            <Stack>
              <RecordFacts
                items={[
                  { label: "Version", value: String(resource.version) },
                  { label: "Reviewer", value: resource.reviewer ?? "Pending" },
                  { label: "Rights", value: resource.rights },
                  { label: "Access", value: statusLabel(resource.status) },
                ]}
              />
              <Button variant="outline" onClick={() => window.print()}>
                Print synthetic handout
              </Button>
              <Typography as="p" tone="muted">
                The facilitator guide is never included in learner output. No actual TTM exercises are reproduced.
              </Typography>
            </Stack>
          </Panel>
        </Grid>
      )}
      {offering.id === "small-business" && (
        <Panel
          title="Useful next steps"
          description="Attendance stands on its own; feedback is optional and no completion or award is inferred."
        >
          <Inline>
            <Link href={"#" + communityOfferingPath("ai")}>Explore AI learning</Link>
            <Button variant="outline" onClick={() => window.print()}>
              Print practical resource
            </Button>
            <Button variant="ghost" onClick={() => setSupportOpen(true)}>
              Ask about a voluntary referral
            </Button>
          </Inline>
        </Panel>
      )}
    </Stack>
  );
}

export function PublicCommunityEducation({
  state,
  update,
  offeringId,
}: {
  state: PilotState;
  update: (state: PilotState) => void;
  offeringId: string;
}) {
  const [status, setStatus] = useState("");
  const [community, setCommunity] = useState(state.communityEducation);
  const offering = community.offerings.find((item) => item.id === offeringId);
  function run(command: CommunityCommand, input: CommunityInput, success: string) {
    const result = runCommunityCommand(community, command, input);
    setStatus(
      result.status === "applied" ? success : result.status === "unchanged" ? result.reason : result.error.message,
    );
    if (result.status === "applied") {
      setCommunity(result.state);
      update({ ...state, communityEducation: result.state });
    }
    return result.status === "applied";
  }
  return (
    <PageFrame width="wide">
      <Stack>
        <CommunityNavigation public />
        {offering ? (
          <PublicOffering offering={offering} state={community} run={run} />
        ) : (
          <Notice tone="attention">
            This offering does not exist or is no longer public. Browse the available offerings below.
          </Notice>
        )}
        <Panel
          title="Browse the connected demonstration ecosystem"
          description="Five announced SHCU subject areas plus two proposed TTM formats; schedules remain synthetic."
        >
          <Stack>
            {community.offerings.map((item) => (
              <Inline key={item.id}>
                <Link href={"#" + communityOfferingPath(item.id)}>
                  {item.alias} · {item.title}
                </Link>
                <Typography as="p" tone="muted">
                  {statusLabel(item.status)}
                </Typography>
              </Inline>
            ))}
          </Stack>
        </Panel>
        {status && (
          <Notice>
            <Typography as="p" role="status">
              {status}
            </Typography>
          </Notice>
        )}
      </Stack>
    </PageFrame>
  );
}

function DemandWorkspace({
  state,
  run,
}: {
  state: CommunityState;
  run: (command: CommunityCommand, input: CommunityInput, success: string) => void;
}) {
  const [topic, setTopic] = useState("Accessible smartphone photography");
  const [filter, setFilter] = useState("all");
  const ai = state.offerings.find((item) => item.id === "ai")!;
  const interests = state.interests.filter((item) => item.offeringId === "ai" && item.consent);
  const notices = state.notices.filter((item) => item.offeringId === "ai");
  const topics = state.topics.filter(
    (item) => filter === "all" || (filter === "unlinked" ? !item.draftOfferingId : item.draftOfferingId),
  );
  return (
    <Stack>
      <Grid columns={4}>
        <MetricCard
          label="Active update interests"
          value={String(interests.length)}
          hint="Consented AI requests · not registrations"
        />
        <MetricCard
          label="Confirmed registrations"
          value={String(
            state.registrations.filter((item) => item.offeringId === "ai" && item.status === "confirmed").length,
          )}
          hint="Actual shared registrations"
        />
        <MetricCard
          label="Eligible simulated notices"
          value={String(notices.length)}
          hint="Current consented recipients only"
        />
        <MetricCard
          label="Topic suggestions"
          value={String(state.topics.length)}
          hint="Unmet demand · not published classes"
        />
      </Grid>
      <Grid columns={2}>
        <Panel
          title="AI opening handoff"
          description="Schedule publication and registration opening are deliberate separate steps."
        >
          <Stack>
            <RecordFacts
              items={[
                { label: "Current state", value: statusLabel(ai.status) },
                { label: "Interest", value: interests.length + " active; withdrawn requests excluded" },
                {
                  label: "Audience preview",
                  value:
                    state.interests
                      .filter((item) => item.offeringId === "ai")
                      .map(
                        (item) =>
                          personName(state, item.personId) + ": " + (item.consent ? "eligible" : "consent withdrawn"),
                      )
                      .join(" · ") || "No eligible recipients",
                },
              ]}
            />
            <Inline>
              <Button
                disabled={ai.status !== "interest"}
                onClick={() =>
                  run(
                    "schedule",
                    { offeringId: "ai" },
                    "Schedule published. Registration remains closed; nobody was enrolled.",
                  )
                }
              >
                Publish schedule only
              </Button>
              <Button
                disabled={ai.status !== "closed"}
                onClick={() =>
                  run(
                    "open",
                    { offeringId: "ai" },
                    "Registration opened and only consented simulated notices were recorded.",
                  )
                }
              >
                Open registration & preview notices
              </Button>
              <Link href={"#" + communityOfferingPath("ai")}>Open public detail</Link>
            </Inline>
            {notices.map((item) => (
              <Notice key={item.id}>
                {personName(state, item.personId)} · simulated in-app history · {item.text}
              </Notice>
            ))}
          </Stack>
        </Panel>
        <Panel
          title="Suggest a topic"
          description="A suggestion is a demand signal, not a class or automatic publication."
        >
          <Stack>
            <Field label="Topic">
              <Input value={topic} onChange={(event) => setTopic(event.target.value)} />
            </Field>
            <Button
              onClick={() => run("topic", { topic }, "Topic added to private demand planning. No class was published.")}
            >
              Add demand signal
            </Button>
          </Stack>
        </Panel>
      </Grid>
      <Panel
        title="Unmet topic requests"
        description="Preference missing values stay missing; personal contact never enters public aggregates."
        actions={
          <Field label="Filter requests">
            <Select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="all">All requests</option>
              <option value="unlinked">Without draft</option>
              <option value="linked">Linked to draft</option>
            </Select>
          </Field>
        }
      >
        {topics.length ? (
          <Stack>
            {topics.map((item) => (
              <RecordFacts
                key={item.id}
                items={[
                  { label: "Topic", value: item.topic },
                  { label: "Practical goal", value: item.goal },
                  { label: "Origin", value: item.draftOfferingId ?? "Unlinked demand" },
                ]}
              />
            ))}
            <Button
              variant="outline"
              disabled={!topics.length}
              onClick={() =>
                run(
                  "draftTopic",
                  {},
                  "Existing program setup opened with a private draft origin; publication remains separate.",
                )
              }
            >
              Start existing offering setup
            </Button>
          </Stack>
        ) : (
          <Notice>No requests match this filter. Reset the filter or add a new topic.</Notice>
        )}
      </Panel>
    </Stack>
  );
}

function ParticipationWorkspace({
  state,
  run,
}: {
  state: CommunityState;
  run: (command: CommunityCommand, input: CommunityInput, success: string) => void;
}) {
  const [personId, setPersonId] = useState("P01");
  const [offeringId, setOfferingId] = useState("diabetes");
  const [query, setQuery] = useState("");
  const [companion, setCompanion] = useState(false);
  const matches = state.people.filter(
    (item) => item.name.toLowerCase().includes(query.toLowerCase()) && item.id !== "P08",
  );
  const occurrenceId = offeringId + "-01";
  const registrations = state.registrations.filter(
    (item) => item.offeringId === offeringId && item.status === "confirmed",
  );
  const person = state.people.find((item) => item.id === personId)!;
  return (
    <Stack>
      <Notice>
        One shared roster for web, phone, in-person, partner and permitted walk-in channels. Fictional availability is
        rechecked at confirmation; nothing is sent externally.
      </Notice>
      <Grid columns={2}>
        <Panel
          title="Find or create a minimal participant"
          description="Search only the intended minimal fixture. Ambiguous matches require review; no automatic merge or broad record disclosure."
        >
          <Stack>
            <Field label="Name search">
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try Evelyn" />
            </Field>
            {query && (
              <Inline>
                {matches.map((item) => (
                  <Button key={item.id} variant="outline" onClick={() => setPersonId(item.id)}>
                    {item.name} · {item.id}
                  </Button>
                ))}
                {!matches.length && <Typography as="p">No match. Create only with the person’s permission.</Typography>}
              </Inline>
            )}
            <PeopleSelect state={state} value={personId} onChange={setPersonId} />
            <RecordFacts
              items={[
                { label: "Contact", value: person.contact },
                {
                  label: "Account",
                  value: person.account === "none" ? "No account required" : statusLabel(person.account),
                },
                { label: "Identity rule", value: "One person; never invent an email or share a household login" },
              ]}
            />
          </Stack>
        </Panel>
        <Panel
          title="Assisted registration"
          description="Permission, channel and capacity are explicit. A companion consumes a real separate seat."
        >
          <Stack>
            <OfferingSelect state={state} value={offeringId} onChange={setOfferingId} />
            <CheckboxField
              checked={companion}
              onChange={(event) => setCompanion(event.target.checked)}
              label="Companion needs their own seat"
              description="Exactly two seats are required; no overbooking."
            />
            <Inline>
              <Button
                onClick={() =>
                  run(
                    "register",
                    {
                      personId,
                      offeringId,
                      occurrenceId: offeringId === "ai" || offeringId === "ai-lab" ? offeringId + "-02" : undefined,
                      companion,
                      channel: personId === "P01" ? "phone" : "in-person",
                    },
                    "Assisted registration confirmed on the shared roster. Print the confirmation; no external message was sent.",
                  )
                }
              >
                Confirm assisted registration
              </Button>
              <Button
                variant="outline"
                disabled={!registrations.some((item) => item.personId === personId)}
                onClick={() => window.print()}
              >
                Print confirmation & directions
              </Button>
            </Inline>
            <Typography as="p" tone="muted">
              Hayward Community Learning Center · step-free entrance · staff can check in by name without a smartphone.
            </Typography>
          </Stack>
        </Panel>
      </Grid>
      <Panel
        title="On-site roster & occurrence check-in"
        description={
          registrations.length +
          " confirmed registrations for " +
          offeringName(state, offeringId) +
          ". Support details never appear here."
        }
      >
        <Stack>
          {registrations.map((item) => {
            const attendance = state.attendance.find(
              (entry) => entry.personId === item.personId && entry.occurrenceId === item.occurrenceIds[0],
            );
            return (
              <RecordFacts
                key={item.id}
                items={[
                  {
                    label: "Participant",
                    value: personName(state, item.personId) + (item.companionId ? " + separate companion seat" : ""),
                  },
                  { label: "Channel / occurrences", value: item.channel + " · " + item.occurrenceIds.length },
                  {
                    label: "Attendance",
                    value: attendance
                      ? statusLabel(attendance.status) + (attendance.correction ? " · correction retained" : "")
                      : "Pending",
                  },
                ]}
              />
            );
          })}
          <Inline>
            <Button
              onClick={() =>
                run(
                  "checkIn",
                  { personId, occurrenceId },
                  "Check-in recorded for the original registration and occurrence. A retry is replay-safe.",
                )
              }
            >
              Check in selected participant
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                run(
                  "checkIn",
                  { personId, occurrenceId: "diabetes-06" },
                  "Attendance corrected with evidence; enrollment and original occurrence history remain intact.",
                )
              }
            >
              Correct missed occurrence
            </Button>
          </Inline>
        </Stack>
      </Panel>
      <Panel
        title="Optional account claim"
        description="No history appears before verified binding. The fictional two-step control first marks pending review, then simulates verification; it is not identity proof."
      >
        <Stack>
          <RecordFacts
            items={[
              { label: "Person", value: personName(state, personId) },
              { label: "Binding", value: statusLabel(person.account) },
              {
                label: "Historical attendance",
                value:
                  person.account === "verified" || person.account === "active"
                    ? state.attendance.filter((item) => item.personId === personId).length +
                      " records visible after binding"
                    : "Hidden until reviewed and verified",
              },
            ]}
          />
          <Button
            variant="outline"
            disabled={person.account === "active" || person.account === "verified"}
            onClick={() =>
              run(
                "claim",
                { personId },
                person.account === "pending"
                  ? "Fictional binding verified; the same identity now owns its prior history."
                  : "Claim marked pending review. No history was exposed or merged.",
              )
            }
          >
            {person.account === "pending" ? "Simulate verified binding" : "Request history claim review"}
          </Button>
        </Stack>
      </Panel>
    </Stack>
  );
}

function SupportWorkspace({
  state,
  run,
  partner,
}: {
  state: CommunityState;
  run: (command: CommunityCommand, input: CommunityInput, success: string) => void;
  partner: boolean;
}) {
  const [detail, setDetail] = useState("Large-type handout confirmed at the welcome desk.");
  const visible = partner
    ? state.support.filter((item) => state.partnerGrant.active && item.id === state.partnerGrant.supportRequestId)
    : state.support;
  return (
    <Stack>
      {partner && (
        <Notice>
          {state.partnerGrant.active
            ? "Synthetic G01 delegation: assigned S01 and permitted aggregate reporting only. No roster, other inquiries or private responses beyond the assigned task."
            : "G01 delegation revoked. No private support or partner action is available; historical evidence is retained internally."}
        </Notice>
      )}
      <Panel
        title={partner ? "Delegated partner task" : "Restricted support queue"}
        description="Acknowledgement is not an arrangement. Practical delivery instructions are separate from private request detail."
      >
        {visible.length ? (
          <Stack>
            {visible.map((item) => (
              <Panel
                key={item.id}
                title={item.id + " · " + item.category}
                description={
                  personName(state, item.personId) +
                  " · " +
                  offeringName(state, item.offeringId) +
                  " · updated " +
                  item.updatedAt
                }
              >
                <Stack>
                  <RecordFacts
                    items={[
                      { label: "Status", value: statusLabel(item.status) },
                      { label: "Owner", value: item.owner ?? "Unassigned support coordinator" },
                      {
                        label: "Contact",
                        value: item.contact + (item.contact === "phone" ? " · non-digital response" : ""),
                      },
                      { label: "Private request", value: item.detail },
                      { label: "Approved practical response", value: item.response ?? "No arrangement confirmed" },
                    ]}
                  />
                  <Field
                    label="Practical response"
                    description="Share only the confirmed arrangement, not private request details."
                  >
                    <Textarea value={detail} onChange={(event) => setDetail(event.target.value)} />
                  </Field>
                  <Inline>
                    <Button
                      variant="outline"
                      onClick={() =>
                        run(
                          "supportStatus",
                          { occurrenceId: item.id, status: "acknowledged" },
                          "Request acknowledged without promising an arrangement.",
                        )
                      }
                    >
                      Acknowledge
                    </Button>
                    <Button
                      onClick={() =>
                        run(
                          "supportStatus",
                          { occurrenceId: item.id, status: "arranged", detail },
                          "Practical arrangement confirmed privately. Registration was not changed.",
                        )
                      }
                    >
                      Confirm arrangement
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() =>
                        run(
                          "supportStatus",
                          { occurrenceId: item.id, status: "cancelled" },
                          "Request cancelled at the participant’s request; registration remains unchanged.",
                        )
                      }
                    >
                      Cancel request
                    </Button>
                  </Inline>
                </Stack>
              </Panel>
            ))}
          </Stack>
        ) : (
          <Notice>
            No delegated or matching support requests. Create one from a public offering; empty access never reveals
            another record.
          </Notice>
        )}
      </Panel>
      {partner && (
        <Button
          variant="outline"
          disabled={!state.partnerGrant.active}
          onClick={() =>
            run(
              "partner",
              {},
              "Synthetic partner delegation revoked. Future private access is blocked; history remains intact.",
            )
          }
        >
          Revoke G01 delegation
        </Button>
      )}
    </Stack>
  );
}

function ScheduleWorkspace({
  state,
  run,
  role,
  ownPersonId,
}: {
  state: CommunityState;
  run: (command: CommunityCommand, input: CommunityInput, success: string) => void;
  role: "coordinator" | "registrar" | "learner";
  ownPersonId?: string;
}) {
  const [offeringId, setOfferingId] = useState("diabetes");
  const [personId, setPersonId] = useState(ownPersonId ?? "P02");
  const [occurrenceId, setOccurrenceId] = useState("ai-02");
  const [participation, setParticipation] = useState("cohort");
  const [registration, setRegistration] = useState("whole-class");
  const item = state.offerings.find((entry) => entry.id === offeringId)!;
  const selectedOccurrence = state.occurrences.find((entry) => entry.id === occurrenceId);
  const attendance = state.attendance.filter(
    (entry) => entry.personId === personId && entry.occurrenceId === "diabetes-06",
  )[0];
  return (
    <Stack>
      <Grid columns={role === "coordinator" ? 2 : 1}>
        {role === "coordinator" && (
          <Panel
            title="Independent policy setup"
            description="Draft controls never publish or open an offering. Unsupported combinations are rejected before state changes."
          >
            <Stack>
              <OfferingSelect
                state={state}
                value={offeringId}
                onChange={(id) => {
                  setOfferingId(id);
                  const next = state.offerings.find((entry) => entry.id === id)!;
                  setParticipation(next.participation);
                  setRegistration(next.registration);
                }}
              />
              <Grid columns={2}>
                <Field label="Participation">
                  <Select value={participation} onChange={(event) => setParticipation(event.target.value)}>
                    <option value="one-time">One-time</option>
                    <option value="cohort">Fixed cohort</option>
                    <option value="series">Selectable series</option>
                    <option value="drop-in">Recurring drop-in</option>
                  </Select>
                </Field>
                <Field label="Registration">
                  <Select value={registration} onChange={(event) => setRegistration(event.target.value)}>
                    <option value="whole-class">Whole class</option>
                    <option value="occurrences">Selected occurrences</option>
                    <option value="interest-only">Interest only</option>
                    <option value="walk-in">Permitted walk-in</option>
                    <option value="approval">Approval only</option>
                  </Select>
                </Field>
              </Grid>
              <RecordFacts
                items={[
                  {
                    label: "Completion",
                    value: statusLabel(item.completion) + (item.minimum ? " · minimum " + item.minimum : ""),
                  },
                  { label: "Recognition", value: statusLabel(item.recognition) + " · no credit" },
                  { label: "Learner commitment", value: item.timing },
                ]}
              />
              <Button
                onClick={() =>
                  run(
                    "policy",
                    { offeringId, category: participation, status: registration },
                    "Draft policy saved. Publication and registration opening remain separate.",
                  )
                }
              >
                Save policy draft
              </Button>
            </Stack>
          </Panel>
        )}
        <Panel
          title="Occurrence selection & drop-in return"
          description="AI session 1 is full; session 2 has space. The lab has no completion or award."
        >
          <Stack>
            {ownPersonId ? (
              <RecordFacts items={[{ label: "Your fictional identity", value: personName(state, ownPersonId) }]} />
            ) : (
              <PeopleSelect state={state} value={personId} onChange={setPersonId} />
            )}
            <Field label="Occurrence">
              <Select value={occurrenceId} onChange={(event) => setOccurrenceId(event.target.value)}>
                {state.occurrences
                  .filter((entry) => entry.offeringId === "ai" || entry.offeringId === "ai-lab")
                  .map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.id} · {entry.label} · {entry.capacity - entry.reserved} seats available
                    </option>
                  ))}
              </Select>
            </Field>
            <Button
              onClick={() =>
                run(
                  "register",
                  { personId, offeringId: occurrenceId.startsWith("ai-lab") ? "ai-lab" : "ai", occurrenceId },
                  "Only the selected occurrence was reserved. Duplicate attempts do not add seats.",
                )
              }
            >
              Confirm selected occurrence
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                run(
                  "checkIn",
                  { personId, occurrenceId },
                  "Drop-in or occurrence attendance recorded once. No course completion or award was created.",
                )
              }
            >
              Check in selected occurrence
            </Button>
            <RecordFacts
              items={[
                {
                  label: "Lab participation count",
                  value: String(
                    state.attendance.filter(
                      (entry) => entry.personId === personId && entry.occurrenceId.startsWith("ai-lab"),
                    ).length,
                  ),
                },
                {
                  label: "Completion / award",
                  value: "Not applicable · returning does not create a course enrollment",
                },
              ]}
            />
          </Stack>
        </Panel>
      </Grid>
      <Grid columns={role === "coordinator" ? 2 : 1}>
        <Panel
          title="Interrupted learning recovery"
          description="P02’s missed cohort session remains absent. Makeup evidence is linked, never rewritten as original attendance."
        >
          <Stack>
            <RecordFacts
              items={[
                { label: "Original occurrence", value: "diabetes-06 · " + (attendance?.status ?? "pending") },
                {
                  label: "Replacement",
                  value: state.attendance.some((entry) => entry.originalOccurrenceId === "diabetes-06")
                    ? "diabetes-07 · authorized makeup evidence"
                    : "Not recorded",
                },
                { label: "Current completion", value: completionFor(state, personId, "diabetes") },
                {
                  label: "Next step",
                  value:
                    "Approved synthetic handout · optional facilitator follow-up · later cohort transfer through canonical enrollment",
                },
              ]}
            />
            <Inline>
              <Button
                onClick={() =>
                  run(
                    "makeup",
                    { personId, occurrenceId: "diabetes-06" },
                    "Authorized makeup recorded separately. Original absence and all registration history are preserved.",
                  )
                }
              >
                Record permitted makeup
              </Button>
              <Link href={"#" + communityOfferingPath("diabetes")}>View missed-session resources</Link>
            </Inline>
          </Stack>
        </Panel>
        {role === "coordinator" && (
          <Panel
            title="Scoped schedule change"
            description="Only learners registered for the selected occurrence receive a simulated notice; roster and public detail read the same occurrence."
          >
            <Stack>
              <Field label="Occurrence to move">
                <Select value={occurrenceId} onChange={(event) => setOccurrenceId(event.target.value)}>
                  {state.occurrences
                    .filter((entry) => entry.offeringId === "ai" || entry.offeringId === "diabetes")
                    .map((entry) => (
                      <option key={entry.id} value={entry.id}>
                        {entry.id} · {entry.label}
                      </option>
                    ))}
                </Select>
              </Field>
              <Button
                onClick={() =>
                  run(
                    "reschedule",
                    { occurrenceId },
                    "Occurrence moved. Only affected learners received simulated notices; no attendance was duplicated.",
                  )
                }
              >
                Move room & time
              </Button>
              {state.notices
                .filter((notice) => notice.text.startsWith("Session moved"))
                .map((notice) => (
                  <Notice key={notice.id}>
                    {personName(state, notice.personId)} · {notice.text}
                  </Notice>
                ))}
            </Stack>
          </Panel>
        )}
      </Grid>
      {role !== "learner" && (
        <Panel
          title="Occurrence waitlist operations"
          description="Queue order, withdrawal, cancellation and promotion share the same occurrence capacity. Withdrawn entries are never promoted."
        >
          <Stack>
            <RecordFacts
              items={[
                {
                  label: "Active queue",
                  value:
                    state.registrations
                      .filter((item) => item.occurrenceIds.includes(occurrenceId) && item.status === "waitlisted")
                      .map((item) => personName(state, item.personId))
                      .join(" · ") || "No active entries",
                },
                {
                  label: "Availability",
                  value: String((selectedOccurrence?.capacity ?? 0) - (selectedOccurrence?.reserved ?? 0)) + " seats",
                },
              ]}
            />
            <Inline>
              <Button
                variant="outline"
                onClick={() =>
                  run(
                    "cancelRegistration",
                    { personId, occurrenceId },
                    "Confirmed occurrence registration cancelled and its reserved seat or companion seats released; attendance history was not changed.",
                  )
                }
              >
                Cancel selected registration
              </Button>
              <Button
                onClick={() =>
                  run(
                    "promoteWaitlist",
                    { occurrenceId },
                    "Earliest active queue entry promoted into available capacity with a simulated notice.",
                  )
                }
              >
                Promote next eligible entry
              </Button>
            </Inline>
          </Stack>
        </Panel>
      )}
    </Stack>
  );
}

function DeliveryWorkspace({
  state,
  run,
  canFacilitate,
  canReview,
}: {
  state: CommunityState;
  run: (command: CommunityCommand, input: CommunityInput, success: string) => void;
  canFacilitate: boolean;
  canReview: boolean;
}) {
  const [reason, setReason] = useState("Corrected synthetic wording and accessibility instructions.");
  const r01 = state.resources.find((item) => item.id === "R01")!;
  const r02 = state.resources.find((item) => item.id === "R02")!;
  const ready = state.cofacilitatorReady && state.facilitatorPrepared;
  return (
    <Stack>
      {!canFacilitate && (
        <Notice tone="attention">
          Restricted delivery kit. This role can see access guidance but not facilitator-only content or readiness
          actions. No content is exposed by a denied deep link.
        </Notice>
      )}
      <Grid columns={2}>
        <Panel
          title="Content stewardship"
          description="Synthetic resources only; provenance, reviewer, rights and audience remain visible."
        >
          <Stack>
            {state.resources.map((item) => (
              <RecordFacts
                key={item.id}
                items={[
                  {
                    label: item.id + " · " + item.title,
                    value:
                      item.audience === "facilitator" && !canFacilitate
                        ? "Restricted · assigned facilitator required"
                        : "Version " + item.version + " · " + statusLabel(item.status),
                  },
                  { label: "Review / rights", value: (item.reviewer ?? "Review pending") + " · " + item.rights },
                  { label: "Provenance", value: item.provenance },
                  { label: "History", value: item.history.join(" · ") },
                ]}
              />
            ))}
          </Stack>
        </Panel>
        <Panel
          title="Correction and withdrawal"
          description="A corrected version is approved before replacing current access; old pinned history remains accurate."
        >
          {canReview ? (
            <Stack>
              <Field label="Correction / withdrawal reason">
                <Textarea value={reason} onChange={(event) => setReason(event.target.value)} />
              </Field>
              <Button
                onClick={() =>
                  run(
                    "resourceRevision",
                    { detail: reason },
                    "Corrected learner handout approved. Prior distribution withdrawn; history and upcoming-session references were preserved.",
                  )
                }
              >
                Approve corrected version
              </Button>
              <Notice>
                R01 current version: {r01.version}. R02 stays restricted at version {r02.version}. Draft translations
                remain unavailable until reviewed and licensed.
              </Notice>
            </Stack>
          ) : (
            <Notice>Unavailable: stewardship actions require the assigned reviewer role.</Notice>
          )}
        </Panel>
      </Grid>
      <Panel
        title="TTM introduction delivery kit"
        description="Operational readiness is not clinical, legal, professional or content-distribution authorization."
      >
        {canFacilitate ? (
          <Stack>
            <Grid columns={2}>
              <RecordFacts
                items={[
                  {
                    label: "Session plan",
                    value: "75-minute proposed introduction · synthetic version-pinned outline",
                  },
                  {
                    label: "Roles",
                    value: state.cofacilitatorReady
                      ? "Facilitator + assigned prepared co-facilitator"
                      : "Co-facilitator assignment/preparation missing",
                  },
                  {
                    label: "Materials & room",
                    value: "R01 learner handout; restricted R02 guide; step-free room; paper and large-type copies",
                  },
                  { label: "Check-in", value: "Private staff roster; no public participant list; no group recording" },
                ]}
              />
              <RecordFacts
                items={[
                  {
                    label: "Inclusion",
                    value: "Participants may pass; reflection stays on paper and is not uploaded or graded",
                  },
                  {
                    label: "Escalation",
                    value: "Human facilitator escalation; approved Hayward local help must be verified before display",
                  },
                  {
                    label: "Contingency",
                    value: "Cancel through existing communications; do not substitute an unapproved recording",
                  },
                  {
                    label: "Follow-up",
                    value: "Optional and consented; sensitive-topic participation excluded from public recommendations",
                  },
                ]}
              />
            </Grid>
            <Notice tone={ready ? "success" : "attention"}>
              {ready
                ? "Operational preparation complete for this synthetic fixture. This is not accreditation or clinical qualification."
                : "Not ready: resolve both co-facilitator assignment and preparation before delivery."}
            </Notice>
            <Button
              onClick={() =>
                run(
                  "readiness",
                  {},
                  "Co-facilitator assignment and preparation checklist resolved for this fictional session.",
                )
              }
            >
              Resolve assignment & preparation checklist
            </Button>
          </Stack>
        ) : (
          <Notice>
            Assigned facilitators can open the delivery plan, role guide, escalation readiness and checklist. Learners
            retain access only to approved R01.
          </Notice>
        )}
      </Panel>
      <Panel
        title="Distinct TTM participation"
        description="The introduction and series are separate offerings. Attending O07 does not complete O08 or make it a prerequisite."
      >
        <RecordFacts
          items={[
            {
              label: "O07 introduction",
              value: completionFor(state, "P02", "flourishing-intro") + " · attendance remains distinct",
            },
            { label: "O08 series", value: "No completion inferred from introduction" },
            {
              label: "Private reflection",
              value: state.reflectionPassed
                ? "Passed in this fictional session · no narrative stored"
                : "Optional · participant may pass without penalty",
            },
            {
              label: "Follow-up",
              value: state.outcomes.some(
                (item) => item.personId === "P02" && item.stage === "30-day" && item.status === "declined",
              )
                ? "Declined · future invitations suppressed"
                : "Consent required",
            },
          ]}
        />
      </Panel>
    </Stack>
  );
}

function OutcomesWorkspace({
  state,
  run,
  aggregateOnly,
  ownPersonId,
}: {
  state: CommunityState;
  run: (command: CommunityCommand, input: CommunityInput, success: string) => void;
  aggregateOnly: boolean;
  ownPersonId?: string;
}) {
  const summary = outcomeSummary(state);
  const matchedEvidence = state.outcomes
    .filter((before) => before.stage === "baseline" && before.status === "responded")
    .flatMap((before) => {
      const after = state.outcomes.find(
        (item) => item.personId === before.personId && item.stage === "post" && item.status === "responded",
      );
      return after && typeof before.score === "number" && typeof after.score === "number"
        ? [before.personId + " " + before.score + "→" + after.score]
        : [];
    });
  const followups = state.outcomes.filter((item) => item.stage === "30-day" && item.status !== "void");
  const followupDeclined = followups.filter((item) => item.status === "declined").length;
  const followupMissing = followups.filter((item) => item.status === "invited").length;
  const [personId, setPersonId] = useState(ownPersonId ?? "P02");
  const [score, setScore] = useState("4");
  return (
    <Stack>
      <Notice>
        Optional nonacademic feedback. Confidence and application are self-reported; they do not show causality,
        clinical improvement, observed competence or verified behavior.
      </Notice>
      <Grid columns={4}>
        <MetricCard label="Baseline responses" value={String(summary.baseline)} hint="Eligible fixture: 4 learners" />
        <MetricCard
          label="Matched pairs"
          value={String(summary.paired)}
          hint={
            summary.meanChange === null
              ? "No paired result"
              : "Mean confidence change +" + summary.meanChange.toFixed(1) + " · 1–5 scale"
          }
        />
        <MetricCard
          label="30-day responses"
          value={summary.followupResponded + " / " + summary.followupInvited}
          hint="Invited denominator · missing not zero"
        />
        <MetricCard
          label="Attendance"
          value={String(
            state.attendance.filter(
              (item) =>
                item.personId === "P02" && item.occurrenceId.startsWith("diabetes") && item.status === "attended",
            ).length,
          )}
          hint="Distinct source records · not satisfaction"
        />
      </Grid>
      <Grid columns={2}>
        <Panel
          title="Outcome instrument"
          description="Versioned synthetic one-question baseline, two-question post and optional 30-day follow-up. Declining has no completion penalty."
        >
          {aggregateOnly ? (
            <Notice>
              Scoped G01 aggregate view only. Individual responses and sensitive-topic participation are unavailable.
            </Notice>
          ) : (
            <Stack>
              {ownPersonId ? (
                <RecordFacts items={[{ label: "Your fictional identity", value: personName(state, ownPersonId) }]} />
              ) : (
                <PeopleSelect state={state} value={personId} onChange={setPersonId} />
              )}
              <Field label="Optional confidence · 1 low to 5 high">
                <Select value={score} onChange={(event) => setScore(event.target.value)}>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </Select>
              </Field>
              <Inline>
                <Button
                  onClick={() =>
                    run(
                      "outcome",
                      { personId, stage: "post", score: Number(score) },
                      "Optional post response recorded. Matched-pair aggregates recomputed without imputing missing values.",
                    )
                  }
                >
                  Save optional post response
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    run(
                      "outcome",
                      { personId, stage: "30-day", status: "declined" },
                      "Follow-up declined. Future invitations are suppressed and no value is treated as zero.",
                    )
                  }
                >
                  Decline follow-up
                </Button>
              </Inline>
            </Stack>
          )}
        </Panel>
        <Panel
          title="Next steps after participation"
          description="Useful options, not academic prerequisites or inferred pathways."
        >
          <Stack>
            <Link href={"#" + communityOfferingPath("ai-lab")}>Join an optional AI practice lab</Link>
            <Link href={"#" + communityOfferingPath("small-business")}>Explore a practical business workshop</Link>
            <Link href={"#" + viewPaths.contribution}>Consider supervised community contribution</Link>
            <Button variant="outline" onClick={() => window.print()}>
              Print approved resource
            </Button>
          </Stack>
        </Panel>
      </Grid>
      <Panel
        title="Evidence, denominators and correction"
        description="Source: shared optional responses, fixed December 13, 2026 snapshot. Small public cells are suppressed; permitted staff see scoped aggregate detail."
      >
        <Stack>
          <RecordFacts
            items={[
              {
                label: "Matched calculation",
                value: summary.paired
                  ? matchedEvidence.join(" · ") +
                    " · n=" +
                    summary.paired +
                    " · mean " +
                    (summary.meanChange! >= 0 ? "+" : "") +
                    summary.meanChange!.toFixed(1)
                  : "No matched result after correction",
              },
              {
                label: "Follow-up",
                value:
                  summary.followupResponded +
                  " responded, " +
                  followupDeclined +
                  " declined, " +
                  followupMissing +
                  " not responded · response rate uses " +
                  summary.followupInvited +
                  " invited",
              },
              { label: "Missing values", value: "Not zero and not imputed; baseline n differs from paired n" },
              {
                label: "Public reporting",
                value: "Suppress small cells and all identities; reported reach remains separate from verified reach",
              },
            ]}
          />
          {!aggregateOnly && !ownPersonId && (
            <Button
              variant="outline"
              onClick={() =>
                run(
                  "voidOutcome",
                  { personId: "P01", stage: "post" },
                  "Eligible response voided with evidence retained. Paired denominator and mean were recomputed.",
                )
              }
            >
              Void P01 paired response
            </Button>
          )}
        </Stack>
      </Panel>
    </Stack>
  );
}

function ContributionWorkspace({
  state,
  run,
  canReview,
}: {
  state: CommunityState;
  run: (command: CommunityCommand, input: CommunityInput, success: string) => void;
  canReview: boolean;
}) {
  const [hours, setHours] = useState("2");
  const [reach, setReach] = useState("10");
  const contribution = state.contributions.find((item) => item.personId === "P07");
  const trainer = state.trainer;
  const contributor = state.contributor;
  return (
    <Stack>
      <Grid columns={2}>
        <Panel
          title="Participant → contributor"
          description="Interest is not an appointment. Approval is scoped, assignment requires acceptance and revocation affects only future access."
        >
          <Stack>
            <RecordFacts
              items={[
                { label: "Identity", value: "P07 · same learner and contribution history" },
                { label: "Status", value: statusLabel(contributor.status) },
                { label: "Assignment", value: contributor.assignment },
                {
                  label: "Scope",
                  value: contributor.scope + " · unpaid volunteer role; no staff access before acceptance",
                },
              ]}
            />
            <Inline>
              {contributor.status === "none" && (
                <Button
                  onClick={() =>
                    run(
                      "contributor",
                      { status: "pending" },
                      "Volunteer interest recorded. No staff permission or paid engagement was created.",
                    )
                  }
                >
                  Express volunteer interest
                </Button>
              )}
              {contributor.status === "pending" && canReview && (
                <Button
                  onClick={() =>
                    run(
                      "contributor",
                      { status: "approved" },
                      "Scoped helper assignment approved. P07 must still accept before accessing assigned work.",
                    )
                  }
                >
                  Approve scoped assignment
                </Button>
              )}
              {contributor.status === "approved" && (
                <Button
                  onClick={() =>
                    run(
                      "contributor",
                      { status: "accepted" },
                      "Assignment accepted on the same identity. Only the assigned practice lab is available.",
                    )
                  }
                >
                  Accept assignment
                </Button>
              )}
              {contributor.status === "accepted" && (
                <Button
                  variant="outline"
                  onClick={() =>
                    run(
                      "contributor",
                      { status: "declined" },
                      "Next assignment declined. Learner and contribution history remain intact.",
                    )
                  }
                >
                  Decline next assignment
                </Button>
              )}
              {canReview && contributor.status !== "none" && (
                <Button
                  variant="ghost"
                  onClick={() =>
                    run(
                      "contributor",
                      { status: "revoked" },
                      "Prospective contributor access revoked; coordinator may reassign and history is retained.",
                    )
                  }
                >
                  Revoke future access
                </Button>
              )}
            </Inline>
          </Stack>
        </Panel>
        <Panel
          title="Train-the-trainer authorization"
          description="Recognition, competence and delivery authority are separate. Scope: approved version 1 and Hayward site only."
        >
          <Stack>
            <RecordFacts
              items={[
                { label: "Learning", value: "P07 attended Emergency Preparedness" },
                {
                  label: "Competence / recognition",
                  value: trainer.competenceReviewed
                    ? "Reviewed · noncredit recognition recorded; not professional certification"
                    : "Unreviewed · restricted kit and workshop unavailable",
                },
                { label: "Delivery authority", value: statusLabel(trainer.status) },
                {
                  label: "Reach",
                  value:
                    "Direct verified 1 · downstream verified " +
                    (state.downstreamWorkshop?.attendance ?? 0) +
                    " · reported estimates excluded",
                },
              ]}
            />
            <Inline>
              {canReview && !trainer.competenceReviewed && (
                <Button
                  onClick={() =>
                    run(
                      "trainer",
                      { status: "review" },
                      "Competence reviewed and noncredit recognition issued. No delivery permission was granted.",
                    )
                  }
                >
                  Review competence
                </Button>
              )}
              {canReview && trainer.competenceReviewed && trainer.status === "none" && (
                <Button
                  onClick={() =>
                    run(
                      "trainer",
                      { status: "approved" },
                      "Scoped trainer delivery authorized for version 1 at the Hayward site only.",
                    )
                  }
                >
                  Authorize scoped delivery
                </Button>
              )}
              {trainer.status === "approved" && !state.downstreamWorkshop && (
                <Button
                  variant="outline"
                  onClick={() =>
                    run(
                      "downstream",
                      { offeringId: "preparedness", version: 1, site: trainer.site },
                      "Scoped downstream workshop created from approved version 1 at the Hayward site. Six downstream attendances remain distinct from direct training.",
                    )
                  }
                >
                  Create downstream workshop
                </Button>
              )}
              {trainer.status === "approved" && (
                <Button
                  variant="ghost"
                  onClick={() =>
                    run(
                      "trainer",
                      { status: "revoked" },
                      "Trainer authorization revoked. Historical delivery and reach remain, future restricted delivery is blocked.",
                    )
                  }
                >
                  Revoke trainer authorization
                </Button>
              )}
            </Inline>
            {state.downstreamWorkshop && (
              <RecordFacts
                items={[
                  { label: "Workshop", value: state.downstreamWorkshop.id },
                  {
                    label: "Source / version",
                    value: state.downstreamWorkshop.sourceOfferingId + " · version " + state.downstreamWorkshop.version,
                  },
                  {
                    label: "Trainer / site",
                    value: state.downstreamWorkshop.trainerId + " · " + state.downstreamWorkshop.site,
                  },
                  {
                    label: "Historical attendance",
                    value: state.downstreamWorkshop.attendance + " downstream participants · no public roster",
                  },
                ]}
              />
            )}
          </Stack>
        </Panel>
      </Grid>
      <Grid columns={2}>
        <Panel
          title="Air Health supervised contribution"
          description="Log aggregate activity only. Never add resident names, private addresses or health details. Service recognition is not academic credit."
        >
          <Stack>
            <Grid columns={2}>
              <Field label="Hours">
                <Input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={hours}
                  onChange={(event) => setHours(event.target.value)}
                />
              </Field>
              <Field label="Reported residents">
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={reach}
                  onChange={(event) => setReach(event.target.value)}
                />
              </Field>
            </Grid>
            <Button
              onClick={() =>
                run(
                  "contribution",
                  { personId: "P07", hours: Number(hours), reach: Number(reach) },
                  "Self-reported service submitted. No measure is verified and no award was created.",
                )
              }
            >
              {contribution?.status === "returned" ? "Submit corrected evidence" : "Submit service evidence"}
            </Button>
            {contribution && (
              <RecordFacts
                items={[
                  { label: "Current state", value: statusLabel(contribution.status) },
                  {
                    label: "Self-reported",
                    value: contribution.hours + " hours · " + contribution.reportedReach + " residents",
                  },
                  {
                    label: "Verified",
                    value:
                      contribution.verifiedReach === undefined
                        ? "No verified reach"
                        : "1.5 hours · " + contribution.verifiedReach + " evidence-supported residents",
                  },
                  { label: "History", value: contribution.history.join(" · ") },
                ]}
              />
            )}
          </Stack>
        </Panel>
        <Panel
          title="Supervisor review & public aggregate"
          description="Returned evidence keeps its history; verification can support a smaller measure without converting the rest to verified."
        >
          {canReview ? (
            <Inline>
              <Button
                variant="outline"
                disabled={!contribution}
                onClick={() =>
                  run(
                    "reviewContribution",
                    { personId: "P07", status: "returned" },
                    "Evidence returned with a correction reason; reported measures remain unverified.",
                  )
                }
              >
                Return for correction
              </Button>
              <Button
                disabled={!contribution}
                onClick={() =>
                  run(
                    "reviewContribution",
                    { personId: "P07", status: "verified" },
                    "Evidence-supported measure verified. Remaining reach stays self-reported and public identities stay private.",
                  )
                }
              >
                Verify supported measure
              </Button>
            </Inline>
          ) : (
            <Notice>Only the assigned supervisor can return or verify this evidence.</Notice>
          )}
          <RecordFacts
            items={[
              { label: "Public display", value: "Small-cell and identity suppression applied" },
              {
                label: "Reported reach",
                value: String(state.contributions.reduce((sum, item) => sum + item.reportedReach, 0)),
              },
              {
                label: "Verified reach",
                value: String(state.contributions.reduce((sum, item) => sum + (item.verifiedReach ?? 0), 0)),
              },
              {
                label: "Double counting",
                value:
                  "Direct and downstream participation reported separately; estimates never added to unique people",
              },
            ]}
          />
        </Panel>
      </Grid>
    </Stack>
  );
}

const titles: Record<CommunityView, { title: string; description: string }> = {
  demand: {
    title: "Community demand",
    description: "Turn consented interest and unmet topics into deliberate programming—not automatic enrollment.",
  },
  participation: {
    title: "Assisted participation",
    description: "One registration and attendance workflow for digital, phone, walk-in and companion access.",
  },
  support: {
    title: "Practical support",
    description: "Private requests, confirmed arrangements and tightly delegated partner tasks.",
  },
  schedule: {
    title: "Flexible learning & recovery",
    description: "Independent policies, occurrence capacity and interruption recovery without rewritten history.",
  },
  delivery: {
    title: "Trusted content & facilitator delivery",
    description: "Approved versions, role-scoped kits and nonclinical educational safeguards.",
  },
  outcomes: {
    title: "Nonacademic outcomes & next steps",
    description: "Optional feedback with honest denominators, missing data and useful choices.",
  },
  contribution: {
    title: "Contribution & knowledge multiplication",
    description: "Separately authorized trainer, volunteer and supervised community-service journeys.",
  },
};

export function CommunityEducationOperations({
  state,
  update,
  view,
  persona,
}: {
  state: PilotState;
  update: (state: PilotState) => void;
  view: CommunityView;
  persona: Persona;
}) {
  const [feedback, setFeedback] = useState("");
  const [feedbackTone, setFeedbackTone] = useState<"success" | "attention" | "info">("success");
  const community = state.communityEducation;
  const coordinator = persona === "siteHome";
  const registrar = persona === "registrar";
  const partner = persona === "shcuExecutive";
  const facilitator = persona === "teaching" || persona === "facilitation";
  const learner = persona === "adult" || persona === "olderAdult";
  const unrelated = !coordinator && !registrar && !partner && !facilitator && !learner;
  function run(command: CommunityCommand, input: CommunityInput, success: string) {
    const allowed =
      !unrelated &&
      (!partner || view === "support" || view === "outcomes") &&
      (coordinator ||
        registrar ||
        (facilitator && view === "delivery") ||
        (learner && (view === "schedule" || view === "outcomes" || view === "contribution")) ||
        (partner && (view === "support" || view === "outcomes")));
    if (!allowed) {
      setFeedback("This fictional role and scope cannot perform that action. No private record was changed.");
      setFeedbackTone("attention");
      return;
    }
    const result = runCommunityCommand(community, command, input);
    setFeedback(
      result.status === "applied" ? success : result.status === "unchanged" ? result.reason : result.error.message,
    );
    setFeedbackTone(result.status === "applied" ? "success" : result.status === "unchanged" ? "info" : "attention");
    if (result.status === "applied") update({ ...state, communityEducation: result.state });
  }
  return (
    <PageFrame width="wide">
      <Stack>
        <CommunityNavigation active={view} />
        <PageHeader
          title={titles[view].title}
          subtitle={titles[view].description}
          actions={
            <StatusBadge tone={unrelated ? "danger" : "neutral"}>
              {unrelated
                ? "Restricted fictional actor"
                : partner
                  ? "Scoped G01 partner"
                  : facilitator
                    ? "Assigned delivery role"
                    : registrar
                      ? "Assigned registrar"
                      : coordinator
                        ? "Program coordinator"
                        : "Adult learner"}
            </StatusBadge>
          }
        />
        {unrelated && (
          <Notice tone="attention">
            Access denied for this unrelated actor. Only public offering information remains available; no private
            roster, support, outcome response or delivery content is rendered.
          </Notice>
        )}
        {partner && !state.communityEducation.partnerGrant.active && (
          <Notice tone="attention">
            Partner grant revoked. Aggregate historical reporting remains policy-limited; private tasks are unavailable.
          </Notice>
        )}
        {!unrelated &&
          view === "demand" &&
          (coordinator ? (
            <DemandWorkspace state={community} run={run} />
          ) : (
            <Notice>
              Demand details are restricted to the program coordinator. Public offering pages remain available.
            </Notice>
          ))}
        {!unrelated &&
          view === "participation" &&
          (coordinator || registrar ? (
            <ParticipationWorkspace state={community} run={run} />
          ) : (
            <Notice>Private roster and identity-claim tools are restricted to assigned registration staff.</Notice>
          ))}
        {!unrelated &&
          view === "support" &&
          (coordinator || partner ? (
            <SupportWorkspace state={community} run={run} partner={partner} />
          ) : (
            <Notice>
              Only the participant, assigned support staff and explicitly delegated G01 task can access support.
              Ordinary faculty see no request details.
            </Notice>
          ))}
        {!unrelated &&
          view === "schedule" &&
          (coordinator || registrar || learner ? (
            <ScheduleWorkspace
              state={community}
              run={run}
              role={coordinator ? "coordinator" : registrar ? "registrar" : "learner"}
              ownPersonId={learner ? (persona === "olderAdult" ? "P01" : "P02") : undefined}
            />
          ) : (
            <Notice>
              Schedule management and personal recovery are limited to the authorized staff or learner scope.
            </Notice>
          ))}
        {!unrelated && view === "delivery" && (
          <DeliveryWorkspace state={community} run={run} canFacilitate={facilitator} canReview={coordinator} />
        )}
        {!unrelated &&
          view === "outcomes" &&
          (coordinator || registrar || partner || learner ? (
            <OutcomesWorkspace
              state={community}
              run={run}
              aggregateOnly={partner || registrar}
              ownPersonId={learner ? (persona === "olderAdult" ? "P01" : "P02") : undefined}
            />
          ) : (
            <Notice>Outcome responses and aggregates are restricted to authorized scopes.</Notice>
          ))}
        {!unrelated &&
          view === "contribution" &&
          (coordinator || learner || facilitator ? (
            <ContributionWorkspace state={community} run={run} canReview={coordinator} />
          ) : (
            <Notice>Contributor and service evidence are limited to the same learner and assigned reviewer.</Notice>
          ))}
        {feedback && (
          <Notice tone={feedbackTone}>
            <Typography as="p" role="status">
              {feedback}
            </Typography>
          </Notice>
        )}
        <Panel
          title="Simulation & contract boundary"
          description="Every mutation is browser-local and replay-aware. Production authorization, delivery and persistence are not claimed."
        >
          <Typography as="p" tone="muted">
            {
              communityContracts[
                view === "demand"
                  ? "interest"
                  : view === "participation"
                    ? "register"
                    : view === "support"
                      ? "support"
                      : view === "schedule"
                        ? "makeup"
                        : view === "delivery"
                          ? "resourceRevision"
                          : view === "outcomes"
                            ? "outcome"
                            : "contribution"
              ].summary
            }{" "}
            Unsupported semantics are recorded for the API reconciliation owner.
          </Typography>
        </Panel>
      </Stack>
    </PageFrame>
  );
}
