import { useState } from "react";
import { Button, CampaignsPage, PageFrame, PageHeader, Notice } from "@becomuna/brentwood";
import { CampaignOperations } from "../../src/reference/fixtures/operational-examples";
import { newCampaign } from "../../src/reference/fixtures/campaign-state";
import type { PilotState } from "./state";
import { campaignPath, routes } from "./routes";

export function CampaignExperience({
  state,
  update,
  go,
  id,
}: {
  state: PilotState;
  update: (next: PilotState) => void;
  go: (path: string) => void;
  id?: number;
}) {
  const [query, setQuery] = useState("");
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
      onCreate={() => {
        const record = newCampaign((state.campaigns.at(-1)?.id ?? 0) + 1);
        update({ ...state, campaigns: [...state.campaigns, record] });
        go(campaignPath(record.id));
      }}
    />
  );
}
