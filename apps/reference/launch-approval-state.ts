/** Synthetic request and decision data shared by the reference site and platform workspaces.
 * The existing site authorization commands continue to own readiness and registration gating. */
export type ReferenceLaunchApproval = {
  siteId: string;
  requestedAt: string;
  requestedBy: string;
  state: "pending" | "approved" | "declined";
  decidedAt: string | null;
  decidedBy: string | null;
  note: string | null;
  authorizationId?: number;
};

export function restoreLaunchApprovals(raw: unknown): Record<string, ReferenceLaunchApproval> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).flatMap(([siteId, value]) => {
      if (!value || typeof value !== "object") return [];
      const row = value as Partial<ReferenceLaunchApproval>;
      if (
        row.siteId !== siteId ||
        !/^(center|east-bay|site-[1-9]\d*)$/.test(siteId) ||
        typeof row.requestedAt !== "string" ||
        !Number.isFinite(Date.parse(row.requestedAt)) ||
        typeof row.requestedBy !== "string" ||
        !row.requestedBy.trim() ||
        !["pending", "approved", "declined"].includes(row.state ?? "")
      )
        return [];
      if (
        row.state !== "pending" &&
        (typeof row.decidedAt !== "string" ||
          !Number.isFinite(Date.parse(row.decidedAt)) ||
          typeof row.decidedBy !== "string" ||
          !row.decidedBy.trim())
      )
        return [];
      if (row.state === "declined" && (typeof row.note !== "string" || !row.note.trim())) return [];
      return [
        [
          siteId,
          {
            siteId,
            requestedAt: row.requestedAt,
            requestedBy: row.requestedBy.slice(0, 120),
            state: row.state!,
            decidedAt: row.state === "pending" ? null : row.decidedAt!,
            decidedBy: row.state === "pending" ? null : row.decidedBy!.slice(0, 120),
            note: row.state === "pending" ? null : typeof row.note === "string" ? row.note.slice(0, 500) : null,
            ...(row.state === "approved" &&
            typeof row.authorizationId === "number" &&
            Number.isSafeInteger(row.authorizationId) &&
            row.authorizationId > 0
              ? { authorizationId: row.authorizationId }
              : {}),
          },
        ],
      ];
    }),
  );
}
export function requestLaunchApproval(siteId: string, actor: string, at: string): ReferenceLaunchApproval {
  return {
    siteId,
    requestedAt: at,
    requestedBy: actor,
    state: "pending",
    decidedAt: null,
    decidedBy: null,
    note: null,
  };
}

export function decideLaunchApproval(
  row: ReferenceLaunchApproval,
  decision: "approved" | "denied" | "",
  note: string,
  actor: string,
  at: string,
): ReferenceLaunchApproval {
  if (row.state !== "pending" || !decision || note.trim().length > 500 || (decision === "denied" && !note.trim()))
    return row;
  return {
    ...row,
    state: decision === "approved" ? "approved" : "declined",
    note: note.trim() || null,
    decidedAt: at,
    decidedBy: actor,
  };
}
