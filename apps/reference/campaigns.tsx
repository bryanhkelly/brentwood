import { useState } from "react";
import { Button, CampaignsPage, PageFrame, PageHeader, Notice } from "@becomuna/brentwood";
import { CampaignOperations } from "../../src/reference/fixtures/operational-examples";
import { CampaignSetup } from "./campaign-setup";
import type { PilotState } from "./state";
import { campaignPath, routes } from "./routes";

export function CampaignExperience({
  state,
  update,
  go,
  id,
  setup = false,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  id?: number;
  setup?: boolean;
}) {
  const [query, setQuery] = useState("");
  if (setup) return <CampaignSetup state={state} update={update} go={go} />;
  if (id !== undefined) {
    const record = state.campaigns.find((item) => item.id === id);
    return record ? (
      <CampaignOperations
        key={record.id}
        record={record}
        onRecordChange={(next) =>
          update({ ...state, campaigns: state.campaigns.map((item) => (item.id === next.id ? next : item)) })
        }
        onBack={() => go(routes.campaigns.path)}
      />
    ) : (
      <PageFrame>
        <PageHeader
          title="Campaign unavailable"
          actions={<Button onClick={() => go(routes.campaigns.path)}>All campaigns</Button>}
        />
        <Notice>That fictional campaign does not exist.</Notice>
      </PageFrame>
    );
  }
  const rows = state.campaigns.map((record) => ({
    id: String(record.id),
    name: record.draft.name || "Untitled campaign",
    audience: record.draft.audience,
    status: record.status,
    schedule: record.snapshot
      ? record.snapshot.date + " " + record.snapshot.time + " " + record.snapshot.zone
      : "Not scheduled",
    source:
      (record.sourcePlanId ? "Outreach plan " + record.sourcePlanId : "Manual") +
      (record.draft.placement === "dashboard" ? " · Dashboard hero" : ""),
  }));
  return (
    <CampaignsPage
      rows={rows.filter((row) =>
        (row.name + " " + row.audience + " " + row.status).toLowerCase().includes(query.toLowerCase()),
      )}
      query={query}
      onQueryChange={setQuery}
      onOpen={(value) => go(campaignPath(Number(value)))}
      onCreate={() => go(routes.campaigns.path + "/setup")}
    />
  );
}
