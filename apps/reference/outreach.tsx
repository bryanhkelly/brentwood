import { useState } from "react";
import { OutreachWorkspace, type OutreachDraft } from "@becomuna/brentwood";
import {
  composeOutreach,
  initialOutreachDraft,
  normalizeOutreachDraft,
  saveOutreach,
  validOutreachDraft,
} from "../../src/reference/fixtures/outreach-state";
import { launchInterests } from "../../src/reference/fixtures/site-launch-state";
import type { PilotState } from "./state";
import { routes } from "./routes";

export function OutreachExperience({
  state,
  update,
  go,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
}) {
  const [draft, setDraft] = useState<OutreachDraft>(initialOutreachDraft);
  const [selectedId, setSelectedId] = useState(state.outreachPlans.at(-1)?.id);
  const selected = state.outreachPlans.find((item) => item.id === selectedId);
  const brandRevision = state.website.revisions.at(-1);
  const brand = brandRevision ? "Website revision " + brandRevision.id : "Unbranded example preview";
  function changeRecord(id: number, patch: { reviewed?: boolean; archived?: boolean }) {
    update({
      ...state,
      outreachPlans: state.outreachPlans.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      outreachHandoff: patch.archived && state.outreachHandoff === id ? null : state.outreachHandoff,
    });
  }
  return (
    <OutreachWorkspace
      draft={draft}
      onDraftChange={setDraft}
      records={state.outreachPlans}
      selected={selected}
      onSelect={setSelectedId}
      brand={brand}
      onCompose={() =>
        setDraft(
          composeOutreach(
            draft,
            state.launch.savedName || "Community Learning Center",
            launchInterests
              .filter((item) => state.launch.planning.program.interests.includes(item.id))
              .map((item) => item.label.toLowerCase())
              .join(", "),
          ),
        )
      }
      canSave={!!state.launch.savedName && validOutreachDraft(normalizeOutreachDraft(draft))}
      onSave={() => {
        const outreachPlans = saveOutreach(state.outreachPlans, draft, brand);
        update({ ...state, outreachPlans });
        setSelectedId(outreachPlans.at(-1)?.id);
      }}
      onReview={(id) => changeRecord(id, { reviewed: true })}
      onDuplicate={(id) => {
        const item = state.outreachPlans.find((record) => record.id === id);
        if (item) setDraft({ ...item.content, title: (item.content.title + " copy").slice(0, 160) });
      }}
      onArchive={(id) => changeRecord(id, { archived: true })}
      onPrepareCampaign={(id) => {
        update({ ...state, outreachHandoff: id });
        go(routes.campaigns.path);
      }}
      onOpenEvents={() => go(routes.events.path)}
    />
  );
}
