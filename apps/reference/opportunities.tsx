import { useState } from "react";
import {
  ActionDialog,
  Button,
  DirectoryPage,
  DirectoryTable,
  Field,
  Grid,
  Inline,
  Input,
  Link,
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
  useFormValidation,
} from "@becomuna/brentwood";
import { money, type PracticeSite, affiliationAt, practiceSitesIn } from "./educator-state";
import {
  advanceCandidate,
  awardFunding,
  fundingBalance,
  submitFundingClaim,
  reconcileFundingClaim,
  closeOpportunity,
  createOpportunity,
  deployCandidate,
  distributeOpportunity,
  endorseCandidate,
  findCandidate,
  publishOpportunity,
  stageLabels,
  startCandidate,
  submitCandidate,
  type CandidateStage,
  type Opportunity,
  type OpportunityState,
} from "./opportunity-state";
import { educatorClassPath, opportunityPath, routes } from "./routes";
import { siteLabel, type PilotState } from "./state";

type Kind = "networkOpportunities" | "siteOpportunities" | "educatorOpportunities" | "opportunityDetail";
const emptyDraft = { title: "", sponsor: "", description: "", eligibility: "", benefit: "" };

export function OpportunityExperience({
  kind,
  id,
  initialSite,
  state,
  update,
  go,
}: {
  kind: Kind;
  id?: string;
  initialSite?: PracticeSite;
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const [site, setSite] = useState<PracticeSite>(initialSite ?? "center");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(id ?? "openworks");
  const [draft, setDraft] = useState(emptyDraft);
  const [statement, setStatement] = useState("");
  const [review, setReview] = useState("");
  const draftLabels = {
    title: "Opportunity title",
    sponsor: "Sponsor",
    description: "Description",
    eligibility: "Eligibility",
    benefit: "Potential benefit",
  } as const;
  const draftCheck = useFormValidation(
    (Object.keys(draftLabels) as (keyof typeof draftLabels)[])
      .filter((key) => !draft[key].trim())
      .map((key) => ({
        id: "opportunity-" + key,
        label: draftLabels[key],
        message: "Enter the " + draftLabels[key].toLowerCase() + ".",
      })),
  );
  const reviewCheck = useFormValidation(
    review.trim()
      ? []
      : [
          {
            id: "candidate-review",
            label: "Local assessment and endorsement",
            message: "Enter your assessment before endorsing.",
          },
        ],
  );
  const statementCheck = useFormValidation(
    statement.trim()
      ? []
      : [
          {
            id: "candidate-statement",
            label: "Experience and proposed community impact",
            message: "Describe your experience and proposed impact.",
          },
        ],
  );
  const [classId, setClassId] = useState("");
  const [fundingAmount, setFundingAmount] = useState("1000");
  const [fundingEvidence, setFundingEvidence] = useState("");
  const [confirm, setConfirm] = useState<"selected" | "not-selected" | "deployed" | "closed" | null>(null);
  const data = state.opportunities;
  const network = kind === "networkOpportunities";
  const operator = kind === "siteOpportunities";
  const detail = kind === "opportunityDetail";
  const practiceSiteLabel = (key: PracticeSite) => siteLabel(state, key);
  const set = (next: OpportunityState) => update({ ...state, opportunities: next });
  const candidates = data.candidates.filter((row) => network || row.site === site);
  const accessible = data.opportunities.filter(
    (row) =>
      network || (row.sites.includes(site) && (row.status === "published" || !!findCandidate(data, row.id, site))),
  );
  const opportunity = accessible.find((row) => row.id === (id ?? selected));
  const candidate = opportunity && findCandidate(data, opportunity.id, site);
  const publishedClasses = state.practice.offerings.filter((row) => row.site === site && row.status === "published");
  const selectedClass = publishedClasses.find((row) => row.id === classId);
  const notice = (
    <Notice>
      Actions here do not submit an external application, establish a sponsor relationship, or confirm funding.
    </Notice>
  );
  const siteFilter = (
    <Field label="Host site">
      <Select
        value={site}
        onChange={(event) => {
          setSite(event.target.value);
          setStatement("");
          setReview("");
          setClassId("");
        }}
      >
        {practiceSitesIn(state.institutions).map((key) => (
          <option key={key} value={key}>
            {practiceSiteLabel(key)}
          </option>
        ))}
      </Select>
    </Field>
  );
  const statusLabel = { draft: "Draft", published: "Published", closed: "Closed" } as const;
  const affiliationLabel = { none: "Not affiliated", invited: "Invitation pending", active: "Active" } as const;
  const recordName = (id: string) => id.replace(/^award-/, "Award ").replace(/^claim-/, "Claim ");
  const stage = (value: CandidateStage) => (
    <StatusBadge
      tone={value === "deployed" || value === "selected" ? "success" : value === "not-selected" ? "neutral" : "info"}
    >
      {stageLabels[value]}
    </StatusBadge>
  );
  const open = (row: Opportunity) => {
    setSelected(row.id);
    setStatement("");
    setReview("");
    setClassId("");
  };
  const record = (next: CandidateStage) => candidate && set(advanceCandidate(data, candidate.id, next));
  const dialog = (
    <ActionDialog
      open={confirm !== null}
      title={
        confirm === "closed"
          ? "Close opportunity"
          : confirm === "deployed"
            ? "Record simulated deployment"
            : "Record selection outcome"
      }
      description={
        confirm === "closed"
          ? "Stop new applications. Existing applications remain available for review."
          : confirm === "deployed"
            ? "Associate the selected candidate with the existing published Class. No external funding is confirmed."
            : "Record the sponsor decision. This does not establish external approval or rejection."
      }
      confirmLabel={confirm === "closed" ? "Close opportunity" : "Confirm simulation"}
      onClose={() => setConfirm(null)}
      onConfirm={() => {
        if (confirm === "closed" && opportunity) set(closeOpportunity(data, opportunity.id));
        else if (confirm === "deployed" && candidate && selectedClass)
          set(deployCandidate(data, state.practice, candidate.id, selectedClass.id));
        else if (confirm === "selected" || confirm === "not-selected") record(confirm);
        setConfirm(null);
      }}
    />
  );
  const facts = opportunity && (
    <Stack gap="relaxed">
      <Panel title="Opportunity overview">
        <Stack>
          <Typography as="p">{opportunity.description}</Typography>
          <RecordFacts
            items={[
              { label: "Sponsor", value: opportunity.sponsor },
              {
                label: "Application method",
                value:
                  opportunity.method === "external" ? "Local preparation + external application" : "Local application",
              },
              { label: "Potential benefit", value: opportunity.benefit },
              { label: "Status", value: statusLabel[opportunity.status] },
            ]}
          />
          <Panel title="Candidate readiness">
            <Typography as="p">{opportunity.eligibility}</Typography>
          </Panel>
          {opportunity.externalUrl && (
            <Panel title="External sponsor">
              <Stack>
                <Typography as="p">
                  The sponsor owns the official application and selection. This reference does not reproduce or submit
                  that form.
                </Typography>
                <Link href={opportunity.externalUrl} external>
                  Visit official OpenWorks website
                </Link>
              </Stack>
            </Panel>
          )}
        </Stack>
      </Panel>
    </Stack>
  );
  if (detail) {
    if (!opportunity)
      return (
        <PageFrame>
          <PageHeader title="Opportunity unavailable" />
          <Notice>This opportunity is not available at the selected site.</Notice>
          <Button onClick={() => go(routes.educatorOpportunities.path)}>My opportunities</Button>
        </PageFrame>
      );
    return (
      <PageFrame width="wide">
        <PageHeader
          title={opportunity.title}
          subtitle={opportunity.sponsor + " · " + practiceSiteLabel(site)}
          actions={
            <Button variant="outline" onClick={() => go(routes.educatorOpportunities.path)}>
              My opportunities
            </Button>
          }
        />
        <Stack gap="relaxed">
          {notice}
          <Grid columns={2}>
            {facts}
            <Panel
              title="My application"
              description={state.educatorPublicProfile.displayName + " · " + practiceSiteLabel(site)}
            >
              <Stack>
                {candidate ? stage(candidate.stage) : <Typography as="p">You have not expressed interest.</Typography>}
                {(!candidate || candidate.stage === "nominated") && (
                  <Button
                    disabled={opportunity.status !== "published"}
                    onClick={() => set(startCandidate(data, opportunity.id, site, "interested"))}
                  >
                    {candidate ? "Accept nomination" : "Express interest"}
                  </Button>
                )}
                {candidate?.stage === "interested" && (
                  <>
                    <Field
                      label="Experience and proposed community impact"
                      required
                      error={statementCheck.error("candidate-statement")}
                    >
                      <Textarea
                        id="candidate-statement"
                        value={statement}
                        maxLength={1500}
                        onChange={(event) => setStatement(event.target.value)}
                      />
                    </Field>
                    <Button
                      disabled={opportunity.status !== "published"}
                      onClick={() => statementCheck.check() && set(submitCandidate(data, candidate.id, statement))}
                    >
                      Submit local application
                    </Button>
                  </>
                )}
                {candidate?.statement && (
                  <RecordFacts
                    columns={1}
                    items={[
                      { label: "Application statement", value: candidate.statement },
                      { label: "Local review", value: candidate.review || "Awaiting review" },
                    ]}
                  />
                )}
                {candidate?.stage === "endorsed" && opportunity.method === "external" && (
                  <Notice>Local endorsement is complete. The site coordinator can record an external referral.</Notice>
                )}
                {candidate?.stage === "referred" && opportunity.externalUrl && (
                  <>
                    <Link href={opportunity.externalUrl} external>
                      Open sponsor website
                    </Link>
                    <Button onClick={() => record("external-submitted")}>Record simulated external submission</Button>
                    <Notice>This records a self-reported submission, not an application receipt.</Notice>
                  </>
                )}
                {candidate?.stage === "selected" && (
                  <>
                    <Notice>
                      Selection recorded. Establish site affiliation and publish a Class before the coordinator records
                      deployment.
                    </Notice>
                    <Button variant="outline" onClick={() => go(routes.affiliations.path)}>
                      Manage affiliations
                    </Button>
                    <Button variant="outline" onClick={() => go(routes.offerings.path)}>
                      Manage offerings
                    </Button>
                  </>
                )}
                {candidate?.classId && (
                  <Button onClick={() => go(educatorClassPath(candidate.classId!, "delivery"))}>
                    Open deployed class
                  </Button>
                )}
                <Button variant="outline" onClick={() => go(routes.siteOpportunities.path)}>
                  Open coordinator workspace
                </Button>
              </Stack>
            </Panel>
          </Grid>
        </Stack>
      </PageFrame>
    );
  }
  return (
    <DirectoryPage
      width="wide"
      title={network ? "Sponsored opportunities" : operator ? "Opportunity recruitment" : "My opportunities"}
      subtitle={
        network
          ? "Curate and distribute economic development opportunities across sites."
          : operator
            ? "Recruit candidates, review applications and coordinate deployment."
            : "Discover opportunities and track your application progress."
      }
      query={query}
      onQueryChange={setQuery}
      filters={siteFilter}
      actions={
        <Inline>
          <Button
            variant="outline"
            onClick={() =>
              go(
                network
                  ? routes.siteOpportunities.path
                  : operator
                    ? routes.networkOpportunities.path
                    : routes.practice.path,
              )
            }
          >
            {network ? "Site recruitment" : operator ? "Network opportunities" : "My practice"}
          </Button>
          {(network || operator) && (
            <Button variant="outline" onClick={() => go(routes.educatorOpportunities.path)}>
              Educator view
            </Button>
          )}
        </Inline>
      }
    >
      <Stack gap="relaxed">
        {notice}
        <Grid columns={4}>
          {[
            ["Published opportunities", String(accessible.filter((row) => row.status === "published").length)],
            [
              network ? "Site distributions" : "Local opportunities",
              String(network ? accessible.reduce((sum, row) => sum + row.sites.length, 0) : accessible.length),
            ],
            [
              "Local applications",
              String(candidates.filter((row) => !["nominated", "interested"].includes(row.stage)).length),
            ],
            ["Simulated deployments", String(candidates.filter((row) => row.stage === "deployed").length)],
          ].map(([label, value]) => (
            <Panel key={label} title={label}>
              <Typography variant="metric">{value}</Typography>
            </Panel>
          ))}
        </Grid>
        <DirectoryTable
          label="Sponsored opportunities"
          caption="Opportunity distribution and local application status"
          rows={accessible.filter((row) => (row.title + " " + row.sponsor).toLowerCase().includes(query.toLowerCase()))}
          rowKey={(row) => row.id}
          rowLabel={(row) => row.title}
          columns={[
            {
              id: "title",
              title: "Opportunity",
              render: (row) => (
                <Button
                  variant="ghost"
                  onClick={() => (network || operator ? open(row) : go(opportunityPath(row.id, site)))}
                >
                  {row.title}
                </Button>
              ),
            },
            { id: "sponsor", title: "Sponsor", render: (row) => row.sponsor },
            {
              id: "method",
              title: "Application",
              render: (row) => (row.method === "external" ? "Hybrid / external" : "Local"),
            },
            {
              id: "status",
              title: "Status",
              render: (row) =>
                network ? (
                  <StatusBadge tone={row.status === "published" ? "success" : "neutral"}>
                    {statusLabel[row.status]}
                  </StatusBadge>
                ) : findCandidate(data, row.id, site) ? (
                  stage(findCandidate(data, row.id, site)!.stage)
                ) : (
                  "Available"
                ),
            },
            {
              id: "sites",
              title: "Sites",
              render: (row) => row.sites.map(practiceSiteLabel).join(", ") || "Not distributed",
            },
          ]}
          rowActionsPresentation="menu"
          rowActions={[
            {
              id: "open",
              label: "View opportunity",
              allowed: () => true,
              onClick: (row) => (network || operator ? open(row) : go(opportunityPath(row.id, site))),
            },
          ]}
        />
        {network && (
          <Panel title="Create opportunity" description="Add an application opportunity and its sponsor destination.">
            <Stack>
              <Grid columns={2}>
                <Field label="Opportunity title" required error={draftCheck.error("opportunity-title")}>
                  <Input
                    id="opportunity-title"
                    value={draft.title}
                    maxLength={120}
                    onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                  />
                </Field>
                <Field label="Sponsor" required error={draftCheck.error("opportunity-sponsor")}>
                  <Input
                    id="opportunity-sponsor"
                    value={draft.sponsor}
                    maxLength={120}
                    onChange={(event) => setDraft({ ...draft, sponsor: event.target.value })}
                  />
                </Field>
              </Grid>
              <Field label="Description" required error={draftCheck.error("opportunity-description")}>
                <Textarea
                  id="opportunity-description"
                  value={draft.description}
                  onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                />
              </Field>
              <Field label="Eligibility" required error={draftCheck.error("opportunity-eligibility")}>
                <Textarea
                  id="opportunity-eligibility"
                  value={draft.eligibility}
                  onChange={(event) => setDraft({ ...draft, eligibility: event.target.value })}
                />
              </Field>
              <Field label="Potential benefit" required error={draftCheck.error("opportunity-benefit")}>
                <Input
                  id="opportunity-benefit"
                  value={draft.benefit}
                  onChange={(event) => setDraft({ ...draft, benefit: event.target.value })}
                />
              </Field>
              <Button
                onClick={() => {
                  if (!draftCheck.check()) return;
                  const next = createOpportunity(data, draft);
                  if (next !== data) {
                    set(next);
                    setSelected(next.opportunities.at(-1)!.id);
                    setDraft(emptyDraft);
                  }
                }}
              >
                Create draft opportunity
              </Button>
            </Stack>
          </Panel>
        )}
        {opportunity && (network || operator) && (
          <Grid columns={2}>
            {facts}
            <Panel
              title={network ? "Publication and distribution" : "Candidate management"}
              description={opportunity.title}
            >
              <Stack>
                {network ? (
                  <>
                    <RecordFacts
                      items={[
                        { label: "Status", value: statusLabel[opportunity.status] },
                        {
                          label: "Distributed to",
                          value: opportunity.sites.map(practiceSiteLabel).join(", ") || "None",
                        },
                      ]}
                    />
                    {opportunity.status === "draft" && (
                      <Button onClick={() => set(publishOpportunity(data, opportunity.id))}>Publish opportunity</Button>
                    )}
                    {opportunity.status === "published" && (
                      <Inline>
                        <Button
                          disabled={opportunity.sites.includes(site)}
                          onClick={() => set(distributeOpportunity(data, opportunity.id, site))}
                        >
                          Distribute to selected site
                        </Button>
                        <Button variant="outline" onClick={() => setConfirm("closed")}>
                          Close opportunity
                        </Button>
                      </Inline>
                    )}
                  </>
                ) : (
                  <>
                    <RecordFacts
                      items={[
                        { label: "Candidate", value: state.educatorPublicProfile.displayName },
                        { label: "Host site", value: practiceSiteLabel(site) },
                        { label: "Faculty affiliation", value: affiliationLabel[affiliationAt(state.practice, site)] },
                      ]}
                    />
                    {candidate ? (
                      stage(candidate.stage)
                    ) : (
                      <Button
                        disabled={opportunity.status !== "published"}
                        onClick={() => set(startCandidate(data, opportunity.id, site, "nominated"))}
                      >
                        Nominate educator
                      </Button>
                    )}
                    {candidate?.statement && (
                      <RecordFacts
                        columns={1}
                        items={[
                          { label: "Application statement", value: candidate.statement },
                          { label: "Local review", value: candidate.review || "Awaiting review" },
                        ]}
                      />
                    )}
                    {candidate?.stage === "submitted" && (
                      <>
                        <Field
                          label="Local assessment and endorsement"
                          required
                          error={reviewCheck.error("candidate-review")}
                        >
                          <Textarea
                            id="candidate-review"
                            value={review}
                            maxLength={1000}
                            onChange={(event) => setReview(event.target.value)}
                          />
                        </Field>
                        <Button
                          onClick={() => reviewCheck.check() && set(endorseCandidate(data, candidate.id, review))}
                        >
                          Endorse candidate
                        </Button>
                      </>
                    )}
                    {candidate?.stage === "endorsed" && opportunity.method === "external" && (
                      <Button onClick={() => record("referred")}>Record external referral</Button>
                    )}
                    {candidate &&
                      (candidate.stage === "external-submitted" ||
                        (candidate.stage === "endorsed" && opportunity.method === "native")) && (
                        <Inline>
                          <Button onClick={() => setConfirm("selected")}>Simulate selection</Button>
                          <Button variant="outline" onClick={() => setConfirm("not-selected")}>
                            Simulate not selected
                          </Button>
                        </Inline>
                      )}
                    {candidate?.stage === "selected" && (
                      <>
                        <Field label="Published class for deployment">
                          <Select value={classId} onChange={(event) => setClassId(event.target.value)}>
                            <option value="">Select published class</option>
                            {publishedClasses.map((row) => (
                              <option key={row.id} value={row.id}>
                                {row.title}
                              </option>
                            ))}
                          </Select>
                        </Field>
                        {(affiliationAt(state.practice, site) !== "active" || !publishedClasses.length) && (
                          <Notice tone="attention">
                            Deployment needs an active faculty affiliation at {practiceSiteLabel(site)} and a published
                            class taught by the candidate. Invite the educator, then approve and publish their class
                            proposal.
                          </Notice>
                        )}
                        <Button
                          disabled={!selectedClass || affiliationAt(state.practice, site) !== "active"}
                          onClick={() => setConfirm("deployed")}
                        >
                          Record deployment
                        </Button>
                        <Button variant="outline" onClick={() => go(routes.faculty.path)}>
                          Manage faculty
                        </Button>
                        <Button variant="outline" onClick={() => go(routes.siteAgreements.path)}>
                          Manage commercial terms
                        </Button>
                        <Button variant="outline" onClick={() => go(routes.facultyReview.path)}>
                          Review class proposals
                        </Button>
                      </>
                    )}
                    {candidate?.classId && (
                      <Button onClick={() => go(educatorClassPath(candidate.classId!, "record"))}>
                        View deployed class
                      </Button>
                    )}
                    <Button variant="outline" onClick={() => go(opportunityPath(opportunity.id, site))}>
                      Open educator application
                    </Button>
                  </>
                )}
              </Stack>
            </Panel>
          </Grid>
        )}
        {(network || operator) &&
          opportunity?.method === "native" &&
          candidate?.stage === "deployed" &&
          (() => {
            const award = data.fundingAwards?.find((row) => row.candidateId === candidate.id);
            const amountCents = /^\d+(?:\.\d{1,2})?$/.test(fundingAmount) ? Math.round(Number(fundingAmount) * 100) : 0;
            const balance = award ? fundingBalance(data, award.id) : undefined;
            const next = network
              ? awardFunding(data, candidate.id, amountCents, fundingEvidence, "sponsor")
              : award
                ? submitFundingClaim(data, award.id, site, amountCents, fundingEvidence)
                : data;
            return (
              <Panel
                title="Sponsored funding"
                description="Award, expense claims and reconciled disbursements are independent records. No external sponsor decision or cash transfer."
              >
                <Stack>
                  {award && balance ? (
                    <>
                      <RecordFacts
                        items={[
                          { label: "Award", value: recordName(award.id) + " · " + opportunity.sponsor },
                          { label: "Committed funding", value: money(balance.awarded) },
                          { label: "Claims submitted", value: money(balance.claimed) },
                          { label: "Reconciled disbursements", value: money(balance.reconciled) },
                          { label: "Unclaimed commitment", value: money(balance.available) },
                        ]}
                      />
                      {(data.fundingClaims ?? [])
                        .filter((row) => row.awardId === award.id)
                        .map((row) => (
                          <Stack key={row.id}>
                            <RecordFacts
                              items={[
                                { label: "Claim", value: recordName(row.id) },
                                { label: "Amount", value: money(row.amountCents) },
                                { label: "Evidence", value: row.evidence },
                                {
                                  label: "Settlement",
                                  value: row.disbursement ? "Reconciled (simulated)" : "Unreconciled",
                                },
                              ]}
                            />
                            {network && !row.disbursement && (
                              <Button
                                variant="outline"
                                onClick={() =>
                                  set(reconcileFundingClaim(data, row.id, "sponsor", "demo-disbursement-" + row.id))
                                }
                              >
                                Reconcile simulated disbursement for {recordName(row.id).toLowerCase()}
                              </Button>
                            )}
                          </Stack>
                        ))}
                    </>
                  ) : (
                    <Notice>No award has been recorded for this deployment.</Notice>
                  )}
                  {((network && !award) || (operator && award)) && (
                    <>
                      <Field label={network ? "Award amount (USD)" : "Claim amount (USD)"}>
                        <Input value={fundingAmount} onChange={(event) => setFundingAmount(event.target.value)} />
                      </Field>
                      <Field label={network ? "Award decision evidence" : "Expense evidence"}>
                        <Textarea
                          value={fundingEvidence}
                          maxLength={1000}
                          onChange={(event) => setFundingEvidence(event.target.value)}
                        />
                      </Field>
                      <Button
                        disabled={next === data}
                        onClick={() => {
                          set(next);
                          setFundingEvidence("");
                        }}
                      >
                        {network ? "Record simulated funding award" : "Submit funding claim"}
                      </Button>
                    </>
                  )}
                </Stack>
              </Panel>
            );
          })()}
        <Panel
          title={network ? "Network application pipeline" : operator ? "Local candidate pipeline" : "My applications"}
        >
          <DirectoryTable
            label="Opportunity applications"
            caption="Local application, external referral and deployment progress"
            rows={candidates}
            rowKey={(row) => row.id}
            rowLabel={(row) =>
              state.educatorPublicProfile.displayName +
              ", " +
              (data.opportunities.find((item) => item.id === row.opportunityId)?.title ?? row.opportunityId)
            }
            columns={[
              { id: "candidate", title: "Candidate", render: () => state.educatorPublicProfile.displayName },
              {
                id: "opportunity",
                title: "Opportunity",
                render: (row) =>
                  data.opportunities.find((item) => item.id === row.opportunityId)?.title ?? row.opportunityId,
              },
              { id: "site", title: "Host site", render: (row) => practiceSiteLabel(row.site) },
              { id: "status", title: "Stage", render: (row) => stage(row.stage) },
              {
                id: "class",
                title: "Deployed class",
                render: (row) =>
                  state.practice.offerings.find((item) => item.id === row.classId)?.title ?? "Not deployed",
              },
            ]}
            rowActionsPresentation="menu"
            rowActions={[
              {
                id: "open",
                label: "View application",
                allowed: () => true,
                onClick: (row) => {
                  if (operator) {
                    setSite(row.site);
                    setSelected(row.opportunityId);
                    setStatement("");
                    setReview("");
                    setClassId("");
                  } else if (network) {
                    setSite(row.site);
                    setSelected(row.opportunityId);
                  } else go(opportunityPath(row.opportunityId, row.site));
                },
              },
            ]}
          />
        </Panel>
      </Stack>
      {dialog}
    </DirectoryPage>
  );
}
