import { manageNotification } from "./notification-state";
import type { AccountValues } from "./personal-account";
import type { Persona, Workspace } from "./persona";
import { navigate } from "./reference-navigation";
import type { resolveRoute } from "./routes";
import { SharedExperience, type SharedKind } from "./shared";
import type { PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;

const sharedKinds = [
  "assignments",
  "grades",
  "attendance",
  "records",
  "reportCards",
  "credentials",
  "familyRecords",
  "messages",
  "notifications",
  "calendar",
  "event",
] as const;

export function ownsSharedRoute(route: Route) {
  return sharedKinds.some((kind) => kind === route.kind);
}

/** Shared workspace composition; state, identity and preference ownership remain in the shell. */
export function renderSharedRoute({
  route,
  state,
  update,
  path,
  epoch,
  activeRole,
  dataKey,
  accountValues,
  saveAccountValues,
  notificationClock,
  storageFailed,
  focusMode,
  setFocusMode,
  queueSize,
  messagesPresentation,
}: {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  path: string;
  epoch: number;
  activeRole: Persona;
  dataKey: Workspace;
  accountValues: AccountValues;
  saveAccountValues: (values: AccountValues) => void;
  notificationClock: string;
  storageFailed: boolean;
  focusMode: boolean;
  setFocusMode: (value: boolean) => void;
  queueSize: "compact" | "standard" | "wide";
  /** `embedded` slots the inbox into InternalMessagesPage, which owns the page frame and title. */
  messagesPresentation?: "page" | "embedded";
}) {
  return (
    <SharedExperience
      queueSize={queueSize}
      messagesPresentation={messagesPresentation}
      onQueueSizeChange={(size) => saveAccountValues({ ...accountValues, messageQueueSize: size })}
      notificationValues={accountValues}
      notificationClock={notificationClock}
      onManageNotification={(item, action) =>
        saveAccountValues(manageNotification(accountValues, item, action, new Date().toISOString()))
      }
      key={route.kind + activeRole + epoch + (route.kind === "messages" || route.kind === "assignments" ? path : "")}
      kind={route.kind as SharedKind}
      calendarDate={route.kind === "calendar" && "date" in route ? route.date : undefined}
      calendarScope={"scope" in route ? route.scope : undefined}
      eventId={(route.kind === "calendar" || route.kind === "event") && "eventId" in route ? route.eventId : undefined}
      assignmentId={route.kind === "assignments" && "assignmentId" in route ? route.assignmentId : undefined}
      assignmentLearnerId={route.kind === "assignments" && "learnerId" in route ? route.learnerId : undefined}
      learnerRecordId={"learnerRecordId" in route ? route.learnerRecordId : undefined}
      threadId={route.kind === "messages" && "threadId" in route ? route.threadId : undefined}
      fromLesson={"fromLesson" in route ? route.fromLesson : undefined}
      storageFailed={storageFailed}
      focusMode={focusMode}
      onFocusModeChange={setFocusMode}
      persona={dataKey}
      state={state}
      update={update}
      go={navigate}
    />
  );
}
