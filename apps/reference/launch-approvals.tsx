import { useState } from "react";
import { reportReferenceAction } from "./reference-activity";
import {
  LaunchApprovalsPage,
  type LaunchApprovalDecisionDraft,
  type LaunchApprovalPanelProps,
  type LaunchApprovalStatus,
  type LaunchApprovalsFilter,
  type PageCommandState,
} from "@becomuna/brentwood";
import { currentSiteAuthorization, findOrganization, findSite } from "./institution-state";
import {
  currentOperatingAuthorization,
  grantOperatingAuthorization,
} from "../../src/reference/fixtures/site-launch-state";
import { authorizeSiteOpening, siteOpeningBlocker, type PilotState } from "./state";
import { decideLaunchApproval, requestLaunchApproval } from "./launch-approval-state";

type Props = { state: PilotState; update: (next: PilotState) => void };
const idle: PageCommandState = { kind: "idle" };
const emptyDecision: LaunchApprovalDecisionDraft = { decision: "", note: "" };
function currentAuthorization(state: PilotState, siteId: string) {
  if (findSite(state.institutions, siteId)?.status !== "active") return undefined;
  if (siteId === "center") {
    const record = currentOperatingAuthorization(state.launch);
    return record && { id: record.id, actor: record.issuer, reason: record.reason };
  }
  const record = currentSiteAuthorization(state.institutions, siteId);
  return record && { id: record.id, actor: record.actorKey, reason: record.reason };
}
function authorized(state: PilotState, siteId: string) {
  return !!currentAuthorization(state, siteId);
}
function approvalStatus(state: PilotState, siteId: string): LaunchApprovalStatus | undefined {
  const site = findSite(state.institutions, siteId);
  if (!site) return undefined;
  const row = state.launchApprovalRequests?.[siteId];
  const authorization = currentAuthorization(state, siteId);
  const status = authorization ? "approved" : row?.state === "approved" ? "expired" : (row?.state ?? "not_requested");
  // The pre-existing opening commands may authorize a site without an approval request, or issue a
  // replacement authorization. Reflect that real state without inventing a timestamp or a decision.
  const matchingDecision = row?.state === "approved" && row.authorizationId === authorization?.id;
  return {
    siteName: siteId === "center" ? state.launch.savedName || site.name : site.name,
    organizationName: findOrganization(state.institutions, site.organizationId)?.name ?? "",
    siteKind: site.kind,
    timezone: site.timezone,
    state: status,
    requestedAt: row?.requestedAt ?? null,
    requestedBy: row?.requestedBy ?? null,
    decidedAt: authorization && !matchingDecision ? null : (row?.decidedAt ?? null),
    decidedBy: authorization && !matchingDecision ? authorization.actor : (row?.decidedBy ?? null),
    note: authorization && !matchingDecision ? authorization.reason : (row?.note ?? null),
    authorization:
      status === "approved" && matchingDecision && row?.decidedAt
        ? { issuer: "Reference platform administrator", validFrom: row.decidedAt, validTo: null }
        : null,
  };
}

export function useReferenceLaunchApproval({
  state,
  update,
  siteId,
  actor,
  canRequest,
}: Props & {
  siteId: string;
  actor: string;
  canRequest: boolean;
}): LaunchApprovalPanelProps {
  const [command, setCommand] = useState<PageCommandState>(idle);
  const status = approvalStatus(state, siteId);
  return {
    state: status ? { kind: "ready" } : { kind: "unavailable", message: "Site unavailable." },
    status,
    canRequest: canRequest && !!status && findSite(state.institutions, siteId)?.status === "active",
    request: command,
    onRequest: () => {
      if (!canRequest || !status || !["not_requested", "declined", "expired"].includes(status.state)) return;
      reportReferenceAction("launch.approval.request");
      if (findSite(state.institutions, siteId)?.status !== "active") {
        setCommand({ kind: "failed", detail: "Reopen the site before requesting approval." });
        return;
      }
      update({
        ...state,
        launchApprovalRequests: {
          ...state.launchApprovalRequests,
          [siteId]: requestLaunchApproval(siteId, actor, new Date().toISOString()),
        },
      });
      setCommand({ kind: "accepted", detail: "Your request is waiting for review." });
    },
  };
}

export function ReferenceLaunchApprovals({ state, update, available }: Props & { available: boolean }) {
  const [filter, setFilter] = useState<LaunchApprovalsFilter>("pending");
  const [selectedId, setSelectedId] = useState<string>();
  const [draft, setDraft] = useState<LaunchApprovalDecisionDraft>(emptyDecision);
  const [command, setCommand] = useState<PageCommandState>(idle);
  const rows = Object.keys(state.launchApprovalRequests ?? {}).flatMap((siteId) => {
    const status = approvalStatus(state, siteId);
    return status ? [{ applicationId: siteId, ...status }] : [];
  });
  const selected = selectedId && state.launchApprovalRequests?.[selectedId];
  return (
    <LaunchApprovalsPage
      frameId="main-content"
      available={available}
      list={{ kind: "ready" }}
      filter={filter}
      onFilterChange={setFilter}
      items={rows.filter((row) => filter === "all" || row.state === filter)}
      selectedId={selectedId}
      onSelect={(id) => {
        setSelectedId(id);
        setDraft(emptyDecision);
        setCommand(idle);
      }}
      decision={
        selected
          ? {
              draft,
              onDraftChange: (next) => {
                setDraft(next);
                setCommand(idle);
              },
              errors: {
                ...(!draft.decision ? { decision: "Choose approve or decline." } : {}),
                ...(draft.decision === "denied" && !draft.note.trim()
                  ? { note: "Explain what the site needs to change." }
                  : draft.note.trim().length > 500
                    ? { note: "Use 500 characters or fewer." }
                    : {}),
              },
              dirty: !!draft.decision || !!draft.note,
              command,
              onSubmit: () => {
                if (!available) return;
                reportReferenceAction("launch.approval.decide");
                const next = decideLaunchApproval(
                  selected,
                  draft.decision,
                  draft.note,
                  "Platform administrator",
                  new Date().toISOString(),
                );
                if (next === selected) return setCommand({ kind: "failed", detail: "Check the decision and note." });
                let changed = state;
                if (next.state === "approved" && !authorized(state, selected.siteId)) {
                  if (selected.siteId === "center") {
                    const launch = grantOperatingAuthorization(
                      state.launch,
                      draft.note.trim() || "Approved the site's launch request.",
                    );
                    changed = { ...state, launch };
                  } else {
                    const reason = siteOpeningBlocker(state, selected.siteId);
                    if (reason) return setCommand({ kind: "failed", detail: reason });
                    changed = authorizeSiteOpening(
                      state,
                      selected.siteId,
                      draft.note.trim() || "Approved the site's launch request.",
                      "platform",
                    );
                  }
                  if (!authorized(changed, selected.siteId))
                    return setCommand({
                      kind: "failed",
                      detail:
                        "Complete the site's existing launch readiness and qualification requirements before approving.",
                    });
                }
                update({
                  ...changed,
                  launchApprovalRequests: {
                    ...changed.launchApprovalRequests,
                    [selected.siteId]: {
                      ...next,
                      ...(next.state === "approved"
                        ? { authorizationId: currentAuthorization(changed, selected.siteId)?.id }
                        : {}),
                    },
                  },
                });
                setDraft(emptyDecision);
                setCommand({
                  kind: "accepted",
                  detail:
                    next.state === "approved"
                      ? "Launch approved."
                      : "Decision recorded. The site's leaders can read your note.",
                });
              },
            }
          : undefined
      }
    />
  );
}
