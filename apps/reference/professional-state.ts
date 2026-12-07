import type { EngagementStatus } from "../../src/components/workspace/operational-administration-pages";

export type Service = {
  id: string;
  title: string;
  category: "Consulting" | "Private instruction" | "Advisory engagement";
  description: string;
  deliverable: string;
  fee: number;
  status: "published" | "withdrawn";
};
export const serviceClients = [
  { id: "alex", label: "Alex Morgan", detail: "Individual learner" },
  { id: "bakery", label: "Williams Family Bakery", detail: "Small business" },
  { id: "landscaping", label: "East Bay Landscaping", detail: "Small business" },
] as const;
export const serviceSlots = [
  "January 11, 2027 · 9:00–11:00 AM Pacific",
  "January 12, 2027 · 1:00–3:00 PM Pacific",
  "January 14, 2027 · 10:00 AM–noon Pacific",
  "January 19, 2027 · 9:00–11:00 AM Pacific",
] as const;
export type Engagement = {
  id: string;
  serviceId: string;
  clientId: string;
  status: EngagementStatus;
  slot: string;
  agreedSlot: string;
};
export type ProfessionalState = { services: Service[]; engagements: Engagement[] };
const categories: Service["category"][] = ["Consulting", "Private instruction", "Advisory engagement"];

export function initialProfessional(): ProfessionalState {
  return {
    services: [
      {
        id: "service-1",
        title: "AI business consultation",
        category: "Consulting",
        description:
          "Explore an existing business workflow and identify practical, responsible AI improvements in a two-hour virtual session.",
        deliverable: "Prioritized AI adoption recommendations",
        fee: 250,
        status: "published",
      },
      {
        id: "service-2",
        title: "Private AI coaching",
        category: "Private instruction",
        description: "Individual hands-on coaching for a selected AI tool or workflow in a two-hour virtual session.",
        deliverable: "Personal learning plan and practice exercise",
        fee: 150,
        status: "published",
      },
      {
        id: "service-3",
        title: "Small business automation advisory",
        category: "Advisory engagement",
        description:
          "Review a business process, identify automation options and agree a practical next step in a two-hour virtual session.",
        deliverable: "Workflow assessment and implementation roadmap",
        fee: 500,
        status: "published",
      },
    ],
    engagements: [],
  };
}

function nextId(prefix: string, items: readonly { id: string }[]) {
  return prefix + (Math.max(0, ...items.map((item) => Number(item.id.slice(prefix.length)) || 0)) + 1);
}

function validService(draft: Omit<Service, "id" | "status">) {
  return (
    [draft.title, draft.description, draft.deliverable].every((value) => typeof value === "string" && value.trim()) &&
    categories.includes(draft.category) &&
    Number.isSafeInteger(draft.fee) &&
    draft.fee >= 0 &&
    draft.fee <= 10000
  );
}

export function publishService(state: ProfessionalState, draft: Omit<Service, "id" | "status">): ProfessionalState {
  if (!validService(draft)) return state;
  return {
    ...state,
    services: [
      ...state.services,
      {
        ...draft,
        id: nextId("service-", state.services),
        title: draft.title.trim().slice(0, 120),
        description: draft.description.trim().slice(0, 1200),
        deliverable: draft.deliverable.trim().slice(0, 200),
        status: "published",
      },
    ],
  };
}

export function withdrawService(state: ProfessionalState, id: string): ProfessionalState {
  return {
    ...state,
    services: state.services.map((item) => (item.id === id ? { ...item, status: "withdrawn" } : item)),
  };
}

export function beginEngagement(state: ProfessionalState, serviceId: string, clientId: string): ProfessionalState {
  if (
    !state.services.some((item) => item.id === serviceId && item.status === "published") ||
    !serviceClients.some((item) => item.id === clientId)
  )
    return state;
  const existing = state.engagements.find(
    (item) =>
      item.serviceId === serviceId && item.clientId === clientId && !["settled", "cancelled"].includes(item.status),
  );
  if (existing) return state;
  return {
    ...state,
    engagements: [
      ...state.engagements,
      {
        id: nextId("engagement-", state.engagements),
        serviceId,
        clientId,
        status: "none",
        slot: serviceSlots[0],
        agreedSlot: "",
      },
    ],
  };
}

export function availableSlots(state: ProfessionalState, id: string) {
  return serviceSlots.filter(
    (slot) =>
      !state.engagements.some(
        (item) =>
          item.id !== id &&
          ["scheduled", "delivered", "reviewed", "settled"].includes(item.status) &&
          item.agreedSlot === slot,
      ),
  );
}

export function changeSlot(state: ProfessionalState, id: string, slot: string): ProfessionalState {
  if (!availableSlots(state, id).some((item) => item === slot)) return state;
  return {
    ...state,
    engagements: state.engagements.map((item) =>
      item.id === id && item.status === "accepted" ? { ...item, slot } : item,
    ),
  };
}

const transitions: Record<EngagementStatus, readonly EngagementStatus[]> = {
  none: ["requested"],
  requested: ["accepted", "cancelled"],
  accepted: ["scheduled", "cancelled"],
  scheduled: ["delivered", "cancelled"],
  delivered: ["reviewed"],
  reviewed: ["settled"],
  settled: [],
  cancelled: [],
};
export const engagementLabels: Record<EngagementStatus, string> = {
  none: "Draft request",
  requested: "Awaiting acceptance",
  accepted: "Accepted",
  scheduled: "Scheduled",
  delivered: "Delivered",
  reviewed: "Accepted deliverables",
  settled: "Settled (simulated)",
  cancelled: "Cancelled",
};

export function advanceProfessional(
  state: ProfessionalState,
  id: string,
  next: EngagementStatus,
  actor: "organization" | "provider",
): ProfessionalState {
  const item = state.engagements.find((row) => row.id === id);
  if (!item || !transitions[item.status].includes(next)) return state;
  if (
    (["accepted", "delivered"].includes(next) && actor !== "provider") ||
    (["requested", "scheduled", "reviewed", "settled"].includes(next) && actor !== "organization")
  )
    return state;
  if (next === "requested" && !state.services.some((row) => row.id === item.serviceId && row.status === "published"))
    return state;
  if (next === "scheduled" && !availableSlots(state, id).some((slot) => slot === item.slot)) return state;
  return {
    ...state,
    engagements: state.engagements.map((row) =>
      row.id === id ? { ...row, status: next, agreedSlot: next === "scheduled" ? row.slot : row.agreedSlot } : row,
    ),
  };
}

export function professionalTotals(state: ProfessionalState) {
  const fee = (item: Engagement) => (state.services.find((row) => row.id === item.serviceId)?.fee ?? 0) * 100;
  return {
    active: state.engagements.filter((item) => !["none", "settled", "cancelled"].includes(item.status)).length,
    delivered: state.engagements.filter((item) => ["delivered", "reviewed", "settled"].includes(item.status)).length,
    settled: state.engagements
      .filter((item) => item.status === "settled")
      .reduce((total, item) => total + fee(item), 0),
    pipeline: state.engagements
      .filter((item) => !["none", "settled", "cancelled"].includes(item.status))
      .reduce((total, item) => total + fee(item), 0),
  };
}

export function restoreProfessional(raw: unknown): ProfessionalState {
  if (!raw || typeof raw !== "object") return initialProfessional();
  const value = raw as Partial<ProfessionalState>;
  const services: Service[] = [];
  for (const row of Array.isArray(value.services) ? value.services : []) {
    if (
      !row ||
      typeof row.id !== "string" ||
      !/^service-[1-9]\d*$/.test(row.id) ||
      services.some((item) => item.id === row.id) ||
      !validService(row) ||
      !["published", "withdrawn"].includes(row.status)
    )
      continue;
    services.push({
      id: row.id,
      title: row.title.slice(0, 120),
      category: row.category,
      description: row.description.slice(0, 1200),
      deliverable: row.deliverable.slice(0, 200),
      fee: row.fee,
      status: row.status,
    });
  }
  if (!services.length) return initialProfessional();
  const engagements: Engagement[] = [];
  for (const row of Array.isArray(value.engagements) ? value.engagements : []) {
    if (
      !row ||
      typeof row.id !== "string" ||
      !/^engagement-[1-9]\d*$/.test(row.id) ||
      engagements.some((item) => item.id === row.id) ||
      !services.some((item) => item.id === row.serviceId) ||
      !serviceClients.some((item) => item.id === row.clientId) ||
      !Object.hasOwn(transitions, row.status) ||
      !serviceSlots.some((slot) => slot === row.slot)
    )
      continue;
    const booked = ["scheduled", "delivered", "reviewed", "settled"].includes(row.status);
    if (
      booked &&
      (!serviceSlots.some((slot) => slot === row.agreedSlot) ||
        engagements.some(
          (item) =>
            ["scheduled", "delivered", "reviewed", "settled"].includes(item.status) &&
            item.agreedSlot === row.agreedSlot,
        ))
    )
      continue;
    engagements.push({
      id: row.id,
      serviceId: row.serviceId,
      clientId: row.clientId,
      status: row.status,
      slot: row.slot,
      agreedSlot: booked
        ? row.agreedSlot
        : row.status === "cancelled" && serviceSlots.some((slot) => slot === row.agreedSlot)
          ? row.agreedSlot
          : "",
    });
  }
  return { services, engagements };
}
