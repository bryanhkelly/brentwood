import { useCallback, useEffect, useState } from "react";
import { PersonalActivityPage, type PageCommandState, type PersonalRecordedActivity } from "@becomuna/brentwood";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { classPath, routes } from "./routes";
import type { PilotState } from "./state";
import type { Workspace } from "./persona";
import { activityChangedEvent, referenceActivity, type ReferenceActivityEvent } from "./reference-activity";
import { referenceSession } from "./reference-session";

const pageName = (kind: string) =>
  kind === "activity" ? "My activity" : kind.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
const actionNames: Record<string, string> = {
  "calendar.appointment.create": "Requested appointment creation",
  "launch.approval.request": "Requested launch approval",
  "launch.approval.decide": "Submitted launch approval decision",
  "credential.download": "Requested credential download",
  "resource.preview": "Opened a resource preview",
  "me.activity.refresh": "Refreshed activity history",
  "me.activity.export": "Requested activity download",
  "me.activity.clear": "Requested activity deletion",
  "me.activity.previous": "Requested previous history page",
  "me.activity.next": "Requested next history page",
};
function actionName(id: string) {
  return (
    actionNames[id] ??
    (id.startsWith("command.") ? "Requested " + id.slice("command.".length).replace(/[.-]/g, " ") : "Action: " + id)
  );
}
function display(row: ReferenceActivityEvent): PersonalRecordedActivity {
  return {
    id: row.id,
    label: row.actionId ? actionName(row.actionId) : "Opened " + pageName(row.pageId),
    recordedAt: { dateTime: row.recordedAt, label: new Date(row.recordedAt).toLocaleString() },
  };
}

function readHistory(workspace: Workspace): { recorded: PersonalRecordedActivity[]; failed: boolean } {
  try {
    const session = referenceSession.id();
    return {
      recorded: referenceActivity
        .read(workspace)
        .filter((row) => row.sessionId === session)
        .map(display),
      failed: false,
    };
  } catch {
    return { recorded: [], failed: true };
  }
}

/** The real browser-local observation history, isolated to the currently acting synthetic workspace. */
export function PersonalActivityRoute({
  state,
  go,
  workspace,
}: {
  state: PilotState;
  go: (path: string) => void;
  workspace: Workspace;
}) {
  const [history, setHistory] = useState(() => readHistory(workspace));
  const { recorded, failed } = history;
  const [confirming, setConfirming] = useState(false);
  const [clear, setClear] = useState<PageCommandState>({ kind: "idle" });
  const refresh = useCallback(() => setHistory(readHistory(workspace)), [workspace]);
  useEffect(() => {
    window.addEventListener(activityChangedEvent, refresh);
    return () => window.removeEventListener(activityChangedEvent, refresh);
  }, [refresh]);
  return (
    <PersonalActivityPage
      subtitle="Browser-local reference activity"
      offering={workspace === "dashboard" ? "AI & Digital Skills" : undefined}
      items={
        workspace === "dashboard"
          ? pilotLessons.map((lesson) => ({
              id: lesson.id,
              title: lesson.title,
              complete: state.completed.includes(lesson.id),
            }))
          : undefined
      }
      completionConfirmed={workspace === "dashboard" && state.completionAwarded}
      onReturn={workspace === "dashboard" ? () => go(routes.learning.path) : undefined}
      classHistory={
        workspace === "dashboard"
          ? {
              state: { kind: "ready" },
              items: [
                {
                  id: pilotClass.id,
                  title: pilotClass.title,
                  href: "#" + classPath(pilotClass.id),
                  stateLabel: state.completionAwarded ? "completed" : "active",
                  modeLabel: "Non-credit · " + pilotClass.delivery,
                },
              ],
              supportHref: "#" + routes.studentCare.path,
            }
          : undefined
      }
      sessionActivity={{
        state: failed
          ? { kind: "error", message: "This browser could not read the activity history." }
          : { kind: "ready", isEmpty: recorded.length === 0 },
        items: recorded,
        onRetry: refresh,
        onRefresh: refresh,
        clear: {
          command: clear,
          confirming,
          onRequest: () => setConfirming(true),
          onCancel: () => setConfirming(false),
          onConfirm: () => {
            setConfirming(false);
            try {
              const count = referenceActivity.clear(workspace);
              setClear({ kind: "accepted", detail: `Cleared ${count} recorded ${count === 1 ? "entry" : "entries"}.` });
              refresh();
            } catch {
              setClear({ kind: "failed", detail: "This browser could not clear recorded activity." });
            }
          },
        },
      }}
    />
  );
}
