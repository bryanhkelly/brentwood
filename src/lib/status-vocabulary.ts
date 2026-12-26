import type { StatusTone } from "../components/ui/status-appearance";

/**
 * One meaning for each status word, so a word has the same colour and icon on every page.
 * neutral: not started, or over. info: under way. attention: someone must act or it is limited.
 * success: done or usable. danger: refused, failed or taken away.
 */
const words: Record<StatusTone, readonly string[]> = {
  neutral: [
    "draft",
    "not started",
    "not published",
    "unpublished",
    "archived",
    "retired",
    "superseded",
    "replaced",
    "withdrawn",
    "cancelled",
    "canceled",
    "closed",
    "ended",
    "inactive",
    "deferred",
    "queued",
    "refunded",
    "not scheduled",
    "no longer valid",
  ],
  info: [
    "scheduled",
    "planned",
    "preparing",
    "submitted",
    "in progress",
    "open",
    "seat held",
    "requested",
    "registered",
    "assigned",
    "booked",
    "offered",
    "corrected",
    "sending",
  ],
  attention: [
    "pending",
    "request pending",
    "proposed",
    "awaiting review",
    "awaiting approval",
    "needs review",
    "waiting",
    "waitlisted",
    "at capacity",
    "full",
    "expired",
    "overdue",
    "due",
    "missing",
    "not received",
    "triaged",
    "partially paid",
    "revision requested",
  ],
  success: [
    "active",
    "accepted",
    "approved",
    "available",
    "completed",
    "complete",
    "configured",
    "confirmed",
    "current",
    "enrolled",
    "issued",
    "paid",
    "published",
    "ready",
    "recorded",
    "released",
    "reviewed",
    "sent",
    "settled",
    "verified",
  ],
  danger: ["blocked", "failed", "rejected", "revoked", "denied", "not approved", "suspended"],
};

const tones = new Map(
  Object.entries(words).flatMap(([tone, list]) => list.map((word) => [word, tone as StatusTone] as const)),
);

/** A status as people read it: `safeguarding_case` and `draft` become "Safeguarding case" and "Draft". */
export function statusText(value: string) {
  const text = value.replaceAll("_", " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** The agreed tone for a status word, or undefined for any other text. */
export const statusTone = (value: string) => tones.get(value.replaceAll("_", " ").trim().toLowerCase());
