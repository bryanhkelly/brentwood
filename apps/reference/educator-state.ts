import type { AuthoredCourse, CurriculumSnapshot } from "../../src/reference/fixtures/curriculum-state.ts";

/** A practice site is any site in the institution registry: a seeded site or a created `site-N`. */
export type PracticeSite = string;
export const seededPracticeSites = ["center", "east-bay"] as const;

export function isPracticeSite(site: unknown): site is PracticeSite {
  return typeof site === "string" && /^(center|east-bay|site-[1-9]\d*)$/.test(site);
}

/** Active registry sites an independent educator can affiliate with. */
export function practiceSitesIn(registry: { sites: readonly { id: string; status: string }[] }) {
  return registry.sites.filter((site) => site.status === "active").map((site) => site.id);
}

/** The educator's faculty relationship at a site; sites never invited are `none`. */
export function affiliationAt(state: Pick<PracticeState, "affiliations">, site: PracticeSite): Affiliation {
  return state.affiliations[site] ?? "none";
}
export type AgreementModel = "community" | "revenue-share" | "facility-rental" | "contracted" | "sponsored";
export type Agreement = {
  id: string;
  site: PracticeSite;
  model: AgreementModel;
  amount: number;
  status: "offered" | "accepted";
};
export const agreementModels: readonly { id: AgreementModel; label: string }[] = [
  { id: "community", label: "Community / volunteer" },
  { id: "revenue-share", label: "Tuition revenue share" },
  { id: "facility-rental", label: "Facility rental" },
  { id: "contracted", label: "Contracted instruction" },
  { id: "sponsored", label: "Sponsored instruction" },
];

export function money(cents: number) {
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function agreementLabel(model: AgreementModel) {
  return agreementModels.find((entry) => entry.id === model)?.label ?? model;
}

export function agreementTerms(agreement: Agreement) {
  if (agreement.model === "community") return "No tuition or compensation";
  if (agreement.model === "revenue-share") return agreement.amount + "% of collected tuition to the site";
  return (
    money(agreement.amount * 100) +
    " per class · " +
    (agreement.model === "facility-rental" ? "educator pays site" : "educator compensation subject to funding")
  );
}

function validTerms(model: AgreementModel, amount: number) {
  return (
    agreementModels.some((entry) => entry.id === model) &&
    Number.isSafeInteger(amount) &&
    (model === "community"
      ? amount === 0
      : model === "revenue-share"
        ? amount >= 0 && amount <= 100
        : amount > 0 && amount <= 10000)
  );
}

export function activeAgreement(state: PracticeState, site: PracticeSite) {
  return state.agreements.filter((item) => item.site === site && item.status === "accepted").at(-1);
}

export function pinnedAgreement(state: PracticeState, offering: PracticeOffering) {
  return state.agreements.find(
    (item) => item.id === offering.agreementId && item.site === offering.site && item.status === "accepted",
  );
}

export function permitsTuition(agreement: Agreement | undefined, tuition: number) {
  return tuition === 0
    ? !agreement || ["community", "contracted", "sponsored", "facility-rental"].includes(agreement.model)
    : !!agreement && ["revenue-share", "facility-rental"].includes(agreement.model);
}

export function offerAgreement(
  state: PracticeState,
  site: PracticeSite,
  model: AgreementModel,
  amount: number,
): PracticeState {
  if (
    affiliationAt(state, site) !== "active" ||
    !validTerms(model, amount) ||
    state.agreements.some((item) => item.site === site && item.status === "offered")
  )
    return state;
  const id = "agreement-" + (Math.max(0, ...state.agreements.map((item) => Number(item.id.slice(10)) || 0)) + 1);
  return { ...state, agreements: [...state.agreements, { id, site, model, amount, status: "offered" }] };
}

export function acceptAgreement(state: PracticeState, id: string): PracticeState {
  const agreement = state.agreements.find((item) => item.id === id);
  if (!agreement || agreement.status !== "offered" || affiliationAt(state, agreement.site) !== "active") return state;
  return {
    ...state,
    agreements: state.agreements.map((item) => (item.id === id ? { ...item, status: "accepted" } : item)),
  };
}

export function allocation(agreement: Agreement | undefined, grossCents: number) {
  const site =
    agreement?.model === "revenue-share"
      ? Math.round((grossCents * agreement.amount) / 100)
      : agreement?.model === "facility-rental"
        ? agreement.amount * 100
        : 0;
  return { gross: grossCents, site, educator: grossCents - site };
}

export function forecast(state: PracticeState, offering: PracticeOffering) {
  const agreement = pinnedAgreement(state, offering);
  const split = allocation(agreement, offering.capacity * offering.tuition * 100);
  const conditional = agreement && ["contracted", "sponsored"].includes(agreement.model) ? agreement.amount * 100 : 0;
  return { ...split, conditional };
}

export function canSimulatePayment(state: PracticeState, offering: PracticeOffering) {
  return (
    offering.status === "published" &&
    !offering.registered &&
    offering.tuition > 0 &&
    permitsTuition(pinnedAgreement(state, offering), offering.tuition)
  );
}

export function simulatePayment(state: PracticeState, id: string): PracticeState {
  const offering = state.offerings.find((item) => item.id === id);
  if (!offering || !canSimulatePayment(state, offering)) return state;
  return {
    ...state,
    offerings: state.offerings.map((item) =>
      item.id === id ? { ...item, registered: true, payment: "collected" } : item,
    ),
  };
}

export function canSettle(state: PracticeState, offering: PracticeOffering) {
  return (
    offering.payment === "collected" &&
    allocation(pinnedAgreement(state, offering), offering.tuition * 100).educator >= 0
  );
}

export function settlePayment(state: PracticeState, id: string): PracticeState {
  const offering = state.offerings.find((item) => item.id === id);
  if (!offering || !canSettle(state, offering)) return state;
  return {
    ...state,
    offerings: state.offerings.map((item) => (item.id === id ? { ...item, payment: "settled" } : item)),
  };
}
export type Affiliation = "none" | "invited" | "active";
export type PracticeOffering = {
  id: string;
  site: PracticeSite;
  course: string;
  title: string;
  version: number;
  status: "submitted" | "approved" | "published";
  start: string;
  capacity: number;
  tuition: number;
  registered: boolean;
  agreementId: string | null;
  payment: "none" | "collected" | "settled";
  attendance: Record<string, string>;
  completedActivityIds?: string[];
};
export type PracticeState = {
  /** Only invited or active relationships are stored. */
  affiliations: Partial<Record<PracticeSite, Affiliation>>;
  offerings: PracticeOffering[];
  agreements: Agreement[];
};
export type OfferingDraft = Pick<PracticeOffering, "site" | "course" | "title" | "start" | "capacity" | "tuition">;

export function initialPractice(): PracticeState {
  return { affiliations: {}, offerings: [], agreements: [] };
}

function affiliation(value: unknown): Affiliation {
  return value === "active" || value === "invited" ? value : "none";
}

export function validOffering(draft: OfferingDraft) {
  const date = new Date(draft.start + "T12:00:00Z");
  return (
    !!draft.title.trim() &&
    /^20\d\d-\d\d-\d\d$/.test(draft.start) &&
    Number.isFinite(date.valueOf()) &&
    date.toISOString().slice(0, 10) === draft.start &&
    Number.isSafeInteger(draft.capacity) &&
    draft.capacity >= 1 &&
    draft.capacity <= 24 &&
    Number.isSafeInteger(draft.tuition) &&
    draft.tuition >= 0 &&
    draft.tuition <= 10000
  );
}

export function restorePractice(
  raw: unknown,
  curriculum: CurriculumSnapshot,
  authored: readonly AuthoredCourse[] = [],
  sites: readonly string[] = seededPracticeSites,
): PracticeState {
  if (!raw || typeof raw !== "object") return initialPractice();
  const value = raw as Partial<PracticeState> & {
    affiliation?: unknown;
    proposal?: Pick<PracticeOffering, "title" | "version" | "status">;
    registered?: boolean;
    attendance?: Record<string, string>;
  };
  const stored: Record<string, unknown> =
    value.affiliations && typeof value.affiliations === "object" && !Array.isArray(value.affiliations)
      ? { ...value.affiliations }
      : {};
  if (!Object.hasOwn(stored, "center") && value.affiliation !== undefined) stored.center = value.affiliation;
  const affiliations: Partial<Record<PracticeSite, Affiliation>> = Object.fromEntries(
    Object.entries(stored)
      .filter(([site]) => isPracticeSite(site) && sites.includes(site))
      .map(([site, status]) => [site, affiliation(status)] as const)
      .filter(([, status]) => status !== "none"),
  );
  const agreements: Agreement[] = [];
  for (const item of Array.isArray(value.agreements) ? value.agreements : []) {
    if (
      !item ||
      typeof item.id !== "string" ||
      !/^agreement-[1-9]\d*$/.test(item.id) ||
      agreements.some((entry) => entry.id === item.id) ||
      !isPracticeSite(item.site) ||
      affiliations[item.site] !== "active" ||
      !validTerms(item.model, item.amount) ||
      (item.status !== "offered" && item.status !== "accepted")
    )
      continue;
    if (item.status === "offered" && agreements.some((entry) => entry.site === item.site && entry.status === "offered"))
      continue;
    agreements.push({ id: item.id, site: item.site, model: item.model, amount: item.amount, status: item.status });
  }
  const legacy: PracticeOffering[] = value.proposal
    ? [
        {
          ...value.proposal,
          id: "ai-business",
          site: "center",
          course: "ai-business-curriculum",
          start: "2027-01-09",
          capacity: 20,
          tuition: 0,
          registered: value.registered === true,
          attendance: value.attendance ?? {},
          agreementId: null,
          payment: "none",
        },
      ]
    : [];
  const offerings: PracticeOffering[] = [];
  for (const item of Array.isArray(value.offerings) ? value.offerings : legacy) {
    if (
      !item ||
      typeof item.id !== "string" ||
      !/^(ai-business|offering-[1-9]\d*)$/.test(item.id) ||
      offerings.some((existing) => existing.id === item.id) ||
      !isPracticeSite(item.site) ||
      affiliations[item.site] !== "active" ||
      typeof item.title !== "string" ||
      !validOffering(item) ||
      !["submitted", "approved", "published"].includes(item.status)
    )
      continue;
    const snapshot =
      item.course === "ai-business-curriculum"
        ? curriculum
        : authored.find((course) => course.id === item.course)?.curriculum;
    const pinned = snapshot?.versions.find((version) => version.id === item.version);
    if (!pinned) continue;
    const agreement = agreements.find(
      (entry) => entry.id === item.agreementId && entry.site === item.site && entry.status === "accepted",
    );
    const payment =
      item.status === "published" &&
      item.registered === true &&
      item.tuition > 0 &&
      permitsTuition(agreement, item.tuition) &&
      (item.payment === "collected" || item.payment === "settled")
        ? item.payment === "settled" && allocation(agreement, item.tuition * 100).educator < 0
          ? "collected"
          : item.payment
        : "none";
    const registered =
      item.status === "published" && item.registered === true && (item.tuition === 0 || payment !== "none");
    const completedActivityIds =
      registered && Array.isArray(item.completedActivityIds)
        ? pinned.items
            .filter((activity) => item.completedActivityIds?.includes(activity.id))
            .map((activity) => activity.id)
        : [];
    offerings.push({
      id: item.id,
      site: item.site,
      course: item.course,
      title: item.title.slice(0, 120),
      version: item.version,
      status: item.status,
      start: item.start,
      capacity: item.capacity,
      tuition: item.tuition,
      registered,
      agreementId: agreement?.id ?? null,
      payment,
      ...(completedActivityIds.length ? { completedActivityIds } : {}),
      attendance:
        registered && item.attendance
          ? Object.fromEntries(
              Object.entries(item.attendance).filter(
                ([id, status]) =>
                  ["s1", "s2", "s3", "s4"].includes(id) && ["present", "late", "absent"].includes(status),
              ),
            )
          : {},
    });
  }
  return { affiliations, offerings, agreements };
}

export function inviteFaculty(state: PracticeState, site: PracticeSite = "center"): PracticeState {
  return isPracticeSite(site) && affiliationAt(state, site) === "none"
    ? { ...state, affiliations: { ...state.affiliations, [site]: "invited" } }
    : state;
}

export function acceptFaculty(state: PracticeState, site: PracticeSite = "center"): PracticeState {
  return affiliationAt(state, site) === "invited"
    ? { ...state, affiliations: { ...state.affiliations, [site]: "active" } }
    : state;
}

export function submitOffering(
  state: PracticeState,
  curriculum: CurriculumSnapshot,
  draft: OfferingDraft,
): PracticeState {
  const version = curriculum.published;
  const agreement = activeAgreement(state, draft.site);
  if (
    !permitsTuition(agreement, draft.tuition) ||
    affiliationAt(state, draft.site) !== "active" ||
    !validOffering(draft) ||
    version === null ||
    !curriculum.versions.some((item) => item.id === version)
  )
    return state;
  const id =
    state.offerings.length === 0
      ? "ai-business"
      : "offering-" + (Math.max(0, ...state.offerings.map((item) => Number(item.id.slice(9)) || 0)) + 1);
  return {
    ...state,
    offerings: [
      ...state.offerings,
      {
        ...draft,
        title: draft.title.trim().slice(0, 120),
        id,
        version,
        status: "submitted",
        registered: false,
        attendance: {},
        agreementId: agreement?.id ?? null,
        payment: "none",
      },
    ],
  };
}

function transition(
  state: PracticeState,
  id: string,
  from: PracticeOffering["status"],
  to: PracticeOffering["status"],
) {
  const item = state.offerings.find((offering) => offering.id === id);
  if (!item || item.status !== from || affiliationAt(state, item.site) !== "active") return state;
  return {
    ...state,
    offerings: state.offerings.map((offering) => (offering.id === id ? { ...offering, status: to } : offering)),
  };
}

export function approveOffering(state: PracticeState, id: string): PracticeState {
  return transition(state, id, "submitted", "approved");
}

export function publishOffering(state: PracticeState, id: string): PracticeState {
  return transition(state, id, "approved", "published");
}

export function registerPracticeLearner(state: PracticeState, id: string): PracticeState {
  const item = state.offerings.find((offering) => offering.id === id);
  if (!item || item.status !== "published" || item.registered || item.tuition !== 0) return state;
  return {
    ...state,
    offerings: state.offerings.map((offering) => (offering.id === id ? { ...offering, registered: true } : offering)),
  };
}

export function practiceCurriculumVersion(
  offering: PracticeOffering,
  curriculum: CurriculumSnapshot,
  authored: readonly AuthoredCourse[] = [],
) {
  const snapshot =
    offering.course === "ai-business-curriculum"
      ? curriculum
      : authored.find((course) => course.id === offering.course)?.curriculum;
  return snapshot?.versions.find((version) => version.id === offering.version);
}

export function completePracticeActivity(
  state: PracticeState,
  offeringId: string,
  activityId: string,
  curriculum: CurriculumSnapshot,
  authored: readonly AuthoredCourse[] = [],
): PracticeState {
  const offering = state.offerings.find((item) => item.id === offeringId);
  if (!offering?.registered || offering.status !== "published") return state;
  const pinned = practiceCurriculumVersion(offering, curriculum, authored);
  if (!pinned?.items.some((item) => item.id === activityId)) return state;
  const completed = new Set(offering.completedActivityIds ?? []);
  if (completed.has(activityId)) return state;
  completed.add(activityId);
  return {
    ...state,
    offerings: state.offerings.map((item) =>
      item.id === offeringId
        ? { ...item, completedActivityIds: pinned.items.filter((row) => completed.has(row.id)).map((row) => row.id) }
        : item,
    ),
  };
}

export function savePracticeAttendance(
  state: PracticeState,
  id: string,
  attendance: Record<string, string>,
): PracticeState {
  return {
    ...state,
    offerings: state.offerings.map((item) => (item.id === id && item.registered ? { ...item, attendance } : item)),
  };
}

export function practiceMeetings(start: string) {
  return [
    "Foundations and responsible use",
    "Applied techniques",
    "Practical workflows",
    "Demonstration and reflection",
  ].map((detail, index) => {
    const date = new Date(start + "T12:00:00Z");
    date.setUTCDate(date.getUTCDate() + index * 7);
    return {
      id: "s" + (index + 1),
      date: date.toISOString().slice(0, 10),
      label: date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }),
      detail,
    };
  });
}

export function tuitionLabel(tuition: number) {
  return tuition === 0
    ? "Free"
    : tuition.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}
