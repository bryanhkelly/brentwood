import { useState } from "react";
import type {
  LaunchApprovalDecisionDraft,
  LaunchApprovalItem,
  LaunchApprovalPanelProps,
  LaunchApprovalState,
  LaunchApprovalStatus,
  LaunchApprovalWithdrawalDraft,
  LaunchApprovalsFilter,
  LaunchApprovalsPageProps,
  PageCommandState,
  QueryViewState,
} from "../../index";
import { DashboardPanel, RecordList, RecordRow } from "../../index";

/** Fictional sites and people. Timestamps carry an offset so they render in the reader's time zone. */
const riverside: Omit<LaunchApprovalStatus, "state"> = {
  siteName: "Riverside Learning Center",
  organizationName: "Northwind Learning Cooperative",
  siteKind: "In person",
  timezone: "America/Chicago",
  requestedAt: null,
  requestedBy: null,
  decidedAt: null,
  decidedBy: null,
  note: null,
  authorization: null,
};

/** One fictional site's approval in each state. */
export const launchApprovalExamples: Record<LaunchApprovalState, LaunchApprovalStatus> = {
  not_requested: { ...riverside, state: "not_requested" },
  pending: {
    ...riverside,
    state: "pending",
    requestedAt: "2026-12-18T15:20:00Z",
    requestedBy: "Maya Okafor",
  },
  approved: {
    ...riverside,
    state: "approved",
    requestedAt: "2026-12-18T15:20:00Z",
    requestedBy: "Maya Okafor",
    decidedAt: "2026-12-19T17:05:00Z",
    decidedBy: "Jordan Lee",
    authorization: { issuer: "Becomuna Platform", validFrom: "2026-12-19T17:05:00Z", validTo: "2027-12-19T17:05:00Z" },
  },
  declined: {
    ...riverside,
    state: "declined",
    requestedAt: "2026-12-18T15:20:00Z",
    requestedBy: "Maya Okafor",
    decidedAt: "2026-12-19T17:05:00Z",
    decidedBy: "Jordan Lee",
    note: "Add the site's physical address and public contact email, then ask again.",
  },
  expired: {
    ...riverside,
    state: "expired",
    requestedAt: "2025-11-03T14:00:00Z",
    requestedBy: "Maya Okafor",
    decidedAt: "2025-11-04T16:30:00Z",
    decidedBy: "Jordan Lee",
    authorization: { issuer: "Becomuna Platform", validFrom: "2025-11-04T16:30:00Z", validTo: "2026-11-04T16:30:00Z" },
  },
  withdrawn: {
    ...riverside,
    state: "withdrawn",
    requestedAt: "2026-12-10T15:20:00Z",
    requestedBy: "Maya Okafor",
    decidedAt: "2026-12-20T17:05:00Z",
    decidedBy: "Jordan Lee",
    note: "The fire inspection failed on December 19. Record a passed one, then ask again.",
  },
};

/**
 * A site's approval panel kept in story state: asking moves it to waiting for review, or the request is refused
 * when `refuse` is set.
 */
export function useLaunchApprovalPanelProps({
  initial = "not_requested",
  canRequest = true,
  refuse,
  endsSoon,
  state = { kind: "ready" },
}: {
  initial?: LaunchApprovalState;
  endsSoon?: boolean;
  canRequest?: boolean;
  refuse?: string;
  state?: QueryViewState;
} = {}): LaunchApprovalPanelProps {
  const [status, setStatus] = useState<LaunchApprovalStatus>({
    ...launchApprovalExamples[initial],
    endsSoon,
  });
  const [request, setRequest] = useState<PageCommandState>({ kind: "idle" });
  return {
    state,
    onRetry: () => undefined,
    status,
    canRequest,
    request,
    onRequest: () => {
      if (refuse) {
        setRequest({ kind: "failed", detail: refuse });
        return;
      }
      setStatus({
        ...launchApprovalExamples.pending,
        requestedAt: "2026-12-22T16:00:00Z",
        requestedBy: "Maya Okafor",
      });
      setRequest({ kind: "accepted", detail: "Your request was sent. A Becomuna administrator will review it." });
    },
  };
}

const queue: LaunchApprovalItem[] = [
  {
    applicationId: "app-harbor",
    siteName: "Harbor Adult Learning",
    organizationName: "Harbor County Schools",
    siteKind: "Hybrid",
    timezone: "America/New_York",
    state: "pending",
    requestedAt: "2026-12-21T13:45:00Z",
    requestedBy: "Ana Ruiz",
    decidedAt: null,
    decidedBy: null,
    note: null,
    authorization: null,
  },
  { ...launchApprovalExamples.pending, applicationId: "app-riverside" },
  {
    applicationId: "app-mesa",
    siteName: "Mesa Online Academy",
    organizationName: "Mesa Learning Network",
    siteKind: "Online",
    timezone: "America/Phoenix",
    state: "pending",
    requestedAt: "2026-12-20T19:10:00Z",
    requestedBy: "Sam Whitehorse",
    decidedAt: null,
    decidedBy: null,
    note: null,
    authorization: null,
  },
  {
    applicationId: "app-cedar",
    siteName: "Cedar Grove Center",
    organizationName: "Cedar Grove Community Trust",
    siteKind: "In person",
    timezone: "America/Denver",
    state: "approved",
    requestedAt: "2026-12-10T15:00:00Z",
    requestedBy: "Lena Park",
    decidedAt: "2026-12-11T18:20:00Z",
    decidedBy: "Jordan Lee",
    note: "Welcome aboard.",
    authorization: { issuer: "Becomuna Platform", validFrom: "2026-12-11T18:20:00Z", validTo: null },
  },
  {
    applicationId: "app-lakeside",
    siteName: "Lakeside Studio",
    organizationName: "Lakeside Arts Collective",
    siteKind: "In person",
    timezone: "America/Chicago",
    state: "declined",
    requestedAt: "2026-12-08T16:30:00Z",
    requestedBy: "Priya Shah",
    decidedAt: "2026-12-09T14:00:00Z",
    decidedBy: "Jordan Lee",
    note: "The certificate of occupancy has expired. Record a current one in Documents and compliance, then ask again.",
    authorization: null,
  },
  {
    applicationId: "app-hillcrest",
    siteName: "Hillcrest Tutoring",
    organizationName: "Hillcrest Family Services",
    siteKind: "In person",
    timezone: "America/Los_Angeles",
    state: "expired",
    requestedAt: "2025-10-01T17:00:00Z",
    requestedBy: "Chris Moreno",
    decidedAt: "2025-10-02T18:00:00Z",
    decidedBy: "Jordan Lee",
    note: null,
    authorization: {
      issuer: "Becomuna Platform",
      validFrom: "2025-10-02T18:00:00Z",
      validTo: "2026-10-02T18:00:00Z",
    },
  },
];

const shown = (filter: LaunchApprovalsFilter, item: LaunchApprovalItem) => filter === "all" || item.state === filter;

/**
 * The platform administrators' review queue kept in story state. A decision is checked as the host checks it
 * (a decision is chosen; a note is required when declining) and moves the request out of the waiting list.
 */
export function useLaunchApprovalsProps({
  available = true,
  list = { kind: "ready" },
  initialFilter = "pending",
  empty = false,
  refuse,
  frameId,
}: {
  available?: boolean;
  list?: QueryViewState;
  initialFilter?: LaunchApprovalsFilter;
  empty?: boolean;
  refuse?: string;
  frameId?: string;
} = {}): LaunchApprovalsPageProps {
  const [items, setItems] = useState<LaunchApprovalItem[]>(empty ? [] : queue);
  const [filter, setFilter] = useState<LaunchApprovalsFilter>(initialFilter);
  const [selectedId, setSelectedId] = useState<string>();
  const [draft, setDraft] = useState<LaunchApprovalDecisionDraft>({ decision: "", note: "", validUntil: "" });
  const [command, setCommand] = useState<PageCommandState>({ kind: "idle" });
  const [withdrawal, setWithdrawal] = useState<LaunchApprovalWithdrawalDraft>({ reason: "" });
  const [withdrawing, setWithdrawing] = useState<PageCommandState>({ kind: "idle" });
  const selected = items.find((item) => item.applicationId === selectedId);
  const errors: Partial<Record<keyof LaunchApprovalDecisionDraft, string>> = {
    ...(draft.decision ? {} : { decision: "Choose approve or decline." }),
    ...(draft.decision === "denied" && !draft.note.trim()
      ? { note: "Say what the site's leaders should change before they ask again." }
      : {}),
  };
  return {
    frameId,
    available,
    filter,
    onFilterChange: setFilter,
    list,
    onRetry: () => undefined,
    items: items.filter((item) => shown(filter, item)),
    selectedId,
    onSelect: (id) => {
      setSelectedId(id);
      setDraft({ decision: "", note: "", validUntil: "" });
      setCommand({ kind: "idle" });
      setWithdrawal({ reason: "" });
      setWithdrawing({ kind: "idle" });
    },
    documents: selected ? (
      <DashboardPanel title="Documents">
        <RecordList label="Documents" presentation="plain">
          <RecordRow title="Fire inspection" detail="Valid until June 30, 2027" />
        </RecordList>
      </DashboardPanel>
    ) : undefined,
    withdrawal:
      selected?.state === "approved"
        ? {
            draft: withdrawal,
            onDraftChange: setWithdrawal,
            errors: withdrawal.reason.trim() ? {} : { reason: "Say why the approval ends." },
            dirty: withdrawal.reason !== "",
            command: withdrawing,
            onSubmit: () => {
              setItems((current) =>
                current.map((item) =>
                  item.applicationId === selected.applicationId
                    ? {
                        ...item,
                        state: "withdrawn",
                        decidedAt: "2026-12-22T16:00:00Z",
                        decidedBy: "Jordan Lee",
                        note: withdrawal.reason.trim(),
                        authorization: null,
                      }
                    : item,
                ),
              );
              setCommand({ kind: "accepted", detail: "Approval withdrawn." });
            },
          }
        : undefined,
    decision: selected
      ? {
          draft,
          onDraftChange: (next) => {
            setDraft(next);
            if (command.kind !== "pending") setCommand({ kind: "idle" });
          },
          errors,
          dirty: draft.decision !== "" || draft.note !== "",
          command,
          onSubmit: () => {
            if (refuse) {
              setCommand({ kind: "failed", detail: refuse });
              return;
            }
            const approved = draft.decision === "approved";
            const decidedAt = "2026-12-22T16:00:00Z";
            setItems((current) =>
              current.map((item) =>
                item.applicationId === selected.applicationId
                  ? {
                      ...item,
                      state: approved ? "approved" : "declined",
                      decidedAt,
                      decidedBy: "Jordan Lee",
                      note: draft.note.trim() || null,
                      authorization: approved
                        ? {
                            issuer: "Becomuna Platform",
                            validFrom: decidedAt,
                            validTo: draft.validUntil ? draft.validUntil + "T23:59:59Z" : null,
                          }
                        : null,
                    }
                  : item,
              ),
            );
            setDraft({ decision: "", note: "", validUntil: "" });
            setCommand({
              kind: "accepted",
              detail: approved
                ? selected.siteName + " is approved and can place Classes."
                : selected.siteName + "'s leaders can read your note and ask again.",
            });
          },
        }
      : undefined,
  };
}
