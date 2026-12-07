import type { PracticeSite, PracticeState } from "./educator-state.ts";

export type Opportunity = {
  id: string;
  title: string;
  sponsor: string;
  description: string;
  eligibility: string;
  benefit: string;
  method: "external" | "native";
  externalUrl: string | null;
  status: "draft" | "published" | "closed";
  sites: PracticeSite[];
};
export const candidateStages = [
  "nominated",
  "interested",
  "submitted",
  "endorsed",
  "referred",
  "external-submitted",
  "selected",
  "deployed",
  "not-selected",
] as const;
export type CandidateStage = (typeof candidateStages)[number];
export type Candidate = {
  id: string;
  opportunityId: string;
  site: PracticeSite;
  stage: CandidateStage;
  statement: string;
  review: string;
  classId: string | null;
};
export type OpportunityState = { opportunities: Opportunity[]; candidates: Candidate[] };
export const stageLabels: Record<CandidateStage, string> = {
  nominated: "Nominated",
  interested: "Interest received",
  submitted: "Local application submitted",
  endorsed: "Locally endorsed",
  referred: "External referral recorded",
  "external-submitted": "External submission reported",
  selected: "Selected (simulated)",
  deployed: "Deployed (simulated)",
  "not-selected": "Not selected (simulated)",
};
export const officialOpenWorksUrl = "https://openai.com/openworks/";

export function initialOpportunities(): OpportunityState {
  return {
    opportunities: [
      {
        id: "openworks",
        title: "Community AI entrepreneurship",
        sponsor: "OpenAI OpenWorks (illustrative reference)",
        description:
          "Explore an external AI adoption opportunity. A host learning center may recruit a qualified educator, provide space and support application preparation. The sponsor independently determines eligibility and selection.",
        eligibility:
          "Local technology expertise, community relationships and ability to assist small businesses. Refer to the external sponsor for actual requirements.",
        benefit: "Potential external support; no award or amount is confirmed.",
        method: "external",
        externalUrl: officialOpenWorksUrl,
        status: "draft",
        sites: [],
      },
      {
        id: "community-skills",
        title: "Community digital skills fellowship",
        sponsor: "Fictional Community Skills Fund",
        description:
          "Illustrative sponsored instruction opportunity for an educator to develop accessible adult digital literacy classes at a community learning center.",
        eligibility: "Experience facilitating adult learning and a proposed local class.",
        benefit: "Illustrative instructional support, conditional on selection and a separate agreement.",
        method: "native",
        externalUrl: null,
        status: "draft",
        sites: [],
      },
    ],
    candidates: [],
  };
}

function validSite(site: unknown): site is PracticeSite {
  return site === "center" || site === "east-bay";
}

function nextId(prefix: string, rows: readonly { id: string }[]) {
  return prefix + (Math.max(0, ...rows.map((row) => Number(row.id.slice(prefix.length)) || 0)) + 1);
}

export function createOpportunity(
  state: OpportunityState,
  draft: Pick<Opportunity, "title" | "sponsor" | "description" | "eligibility" | "benefit">,
): OpportunityState {
  if (![draft.title, draft.sponsor, draft.description, draft.eligibility, draft.benefit].every((value) => value.trim()))
    return state;
  return {
    ...state,
    opportunities: [
      ...state.opportunities,
      {
        id: nextId("opportunity-", state.opportunities),
        title: draft.title.trim().slice(0, 120),
        sponsor: draft.sponsor.trim().slice(0, 120),
        description: draft.description.trim().slice(0, 1500),
        eligibility: draft.eligibility.trim().slice(0, 1000),
        benefit: draft.benefit.trim().slice(0, 500),
        method: "native",
        externalUrl: null,
        status: "draft",
        sites: [],
      },
    ],
  };
}

export function publishOpportunity(state: OpportunityState, id: string): OpportunityState {
  return {
    ...state,
    opportunities: state.opportunities.map((row) =>
      row.id === id && row.status === "draft" ? { ...row, status: "published" } : row,
    ),
  };
}

export function distributeOpportunity(state: OpportunityState, id: string, site: PracticeSite): OpportunityState {
  return {
    ...state,
    opportunities: state.opportunities.map((row) =>
      row.id === id && row.status === "published" && validSite(site) && !row.sites.includes(site)
        ? { ...row, sites: [...row.sites, site] }
        : row,
    ),
  };
}

export function closeOpportunity(state: OpportunityState, id: string): OpportunityState {
  return {
    ...state,
    opportunities: state.opportunities.map((row) =>
      row.id === id && row.status === "published" ? { ...row, status: "closed" } : row,
    ),
  };
}

export function findCandidate(state: OpportunityState, id: string, site: PracticeSite) {
  return state.candidates.find((row) => row.opportunityId === id && row.site === site);
}

export function startCandidate(
  state: OpportunityState,
  id: string,
  site: PracticeSite,
  stage: "nominated" | "interested",
): OpportunityState {
  const opportunity = state.opportunities.find((row) => row.id === id);
  if (!opportunity || opportunity.status !== "published" || !opportunity.sites.includes(site)) return state;
  const existing = findCandidate(state, id, site);
  if (existing) {
    return existing.stage === "nominated" && stage === "interested"
      ? { ...state, candidates: state.candidates.map((row) => (row.id === existing.id ? { ...row, stage } : row)) }
      : state;
  }
  return {
    ...state,
    candidates: [
      ...state.candidates,
      {
        id: nextId("candidate-", state.candidates),
        opportunityId: id,
        site,
        stage,
        statement: "",
        review: "",
        classId: null,
      },
    ],
  };
}

export function submitCandidate(state: OpportunityState, id: string, statement: string): OpportunityState {
  if (!statement.trim()) return state;
  return {
    ...state,
    candidates: state.candidates.map((row) =>
      row.id === id &&
      row.stage === "interested" &&
      state.opportunities.some((op) => op.id === row.opportunityId && op.status === "published")
        ? { ...row, stage: "submitted", statement: statement.trim().slice(0, 1500) }
        : row,
    ),
  };
}

export function endorseCandidate(state: OpportunityState, id: string, review: string): OpportunityState {
  if (!review.trim()) return state;
  return {
    ...state,
    candidates: state.candidates.map((row) =>
      row.id === id && row.stage === "submitted"
        ? { ...row, stage: "endorsed", review: review.trim().slice(0, 1000) }
        : row,
    ),
  };
}

export function advanceCandidate(state: OpportunityState, id: string, next: CandidateStage): OpportunityState {
  const row = state.candidates.find((item) => item.id === id);
  const opportunity = state.opportunities.find((item) => item.id === row?.opportunityId);
  if (!row || !opportunity) return state;
  const allowed =
    opportunity.method === "external"
      ? (row.stage === "endorsed" && next === "referred") ||
        (row.stage === "referred" && next === "external-submitted") ||
        (row.stage === "external-submitted" && (next === "selected" || next === "not-selected"))
      : row.stage === "endorsed" && (next === "selected" || next === "not-selected");
  if (!allowed) return state;
  return { ...state, candidates: state.candidates.map((item) => (item.id === id ? { ...item, stage: next } : item)) };
}

export function deployCandidate(
  state: OpportunityState,
  practice: PracticeState,
  id: string,
  classId: string,
): OpportunityState {
  const row = state.candidates.find((item) => item.id === id);
  if (
    !row ||
    row.stage !== "selected" ||
    practice.affiliations[row.site] !== "active" ||
    !practice.offerings.some((item) => item.id === classId && item.site === row.site && item.status === "published")
  )
    return state;
  return {
    ...state,
    candidates: state.candidates.map((item) => (item.id === id ? { ...item, stage: "deployed", classId } : item)),
  };
}

export function restoreOpportunities(raw: unknown, practice: PracticeState): OpportunityState {
  if (!raw || typeof raw !== "object") return initialOpportunities();
  const value = raw as Partial<OpportunityState>;
  const opportunities: Opportunity[] = [];
  for (const row of Array.isArray(value.opportunities) ? value.opportunities : []) {
    if (
      !row ||
      typeof row.id !== "string" ||
      !/^(openworks|community-skills|opportunity-[1-9]\d*)$/.test(row.id) ||
      opportunities.some((item) => item.id === row.id) ||
      ![row.title, row.sponsor, row.description, row.eligibility, row.benefit].every(
        (item) => typeof item === "string" && item.trim(),
      ) ||
      !["draft", "published", "closed"].includes(row.status)
    )
      continue;
    opportunities.push({
      id: row.id,
      title: row.title.slice(0, 120),
      sponsor: row.sponsor.slice(0, 120),
      description: row.description.slice(0, 1500),
      eligibility: row.eligibility.slice(0, 1000),
      benefit: row.benefit.slice(0, 500),
      method: row.id === "openworks" ? "external" : "native",
      externalUrl: row.id === "openworks" ? officialOpenWorksUrl : null,
      status: row.status,
      sites: row.status === "draft" ? [] : [...new Set(Array.isArray(row.sites) ? row.sites.filter(validSite) : [])],
    });
  }
  if (!opportunities.length) return initialOpportunities();
  const candidates: Candidate[] = [];
  for (const row of Array.isArray(value.candidates) ? value.candidates : []) {
    const opportunity = opportunities.find((item) => item.id === row?.opportunityId);
    if (
      !row ||
      !opportunity ||
      !validSite(row.site) ||
      !opportunity.sites.includes(row.site) ||
      typeof row.id !== "string" ||
      !/^candidate-[1-9]\d*$/.test(row.id) ||
      candidates.some(
        (item) => item.id === row.id || (item.opportunityId === row.opportunityId && item.site === row.site),
      ) ||
      !candidateStages.includes(row.stage) ||
      typeof row.statement !== "string" ||
      typeof row.review !== "string"
    )
      continue;
    if (!["nominated", "interested"].includes(row.stage) && !row.statement.trim()) continue;
    if (!["nominated", "interested", "submitted"].includes(row.stage) && !row.review.trim()) continue;
    if (opportunity.method === "native" && ["referred", "external-submitted"].includes(row.stage)) continue;
    const deployed =
      row.stage === "deployed" &&
      practice.offerings.some(
        (item) => item.id === row.classId && item.site === row.site && item.status === "published",
      );
    candidates.push({
      id: row.id,
      opportunityId: row.opportunityId,
      site: row.site,
      stage: row.stage === "deployed" && !deployed ? "selected" : row.stage,
      statement: row.statement.slice(0, 1500),
      review: row.review.slice(0, 1000),
      classId: deployed ? row.classId : null,
    });
  }
  return { opportunities, candidates };
}
