import { useState } from "react";
import { PersonalActivityPage, type PageCommandState, type PersonalRecordedActivity } from "@becomuna/brentwood";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { classPath, routes } from "./routes";
import type { PilotState } from "./state";

const recordedPages: PersonalRecordedActivity[] = [
  {
    id: "learning",
    label: "Opened My Learning",
    recordedAt: { dateTime: "2026-12-18T15:00:00Z", label: "This session" },
  },
  {
    id: "activity",
    label: "Opened My activity",
    recordedAt: { dateTime: "2026-12-18T15:02:00Z", label: "This session" },
  },
];

/** My activity: the pilot class's completion evidence and the person's fictional participation history. */
export function PersonalActivityRoute({ state, go }: { state: PilotState; go: (path: string) => void }) {
  const [recorded, setRecorded] = useState(recordedPages);
  const [confirming, setConfirming] = useState(false);
  const [clear, setClear] = useState<PageCommandState>({ kind: "idle" });
  return (
    <PersonalActivityPage
      offering="AI & Digital Skills"
      items={pilotLessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        complete: state.completed.includes(lesson.id),
      }))}
      completionConfirmed={state.completionAwarded}
      onReturn={() => go(routes.learning.path)}
      classHistory={{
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
        paging: { hasPrevious: false, hasNext: false, onPrevious: () => {}, onNext: () => {}, pageLabel: "Page 1" },
      }}
      sessionActivity={{
        state: { kind: "ready", isEmpty: recorded.length === 0 },
        items: recorded,
        clear: {
          command: clear,
          confirming,
          onRequest: () => setConfirming(true),
          onCancel: () => setConfirming(false),
          onConfirm: () => {
            setConfirming(false);
            setClear({
              kind: "accepted",
              detail:
                recorded.length === 0
                  ? "There was no recorded activity to clear."
                  : `Cleared ${recorded.length} recorded ${recorded.length === 1 ? "entry" : "entries"}.`,
            });
            setRecorded([]);
          },
        },
      }}
    />
  );
}
