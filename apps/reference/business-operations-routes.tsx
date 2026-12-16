import { Billing } from "../../src/reference/fixtures/billing-example";
import { PlatformAdministration, ProfessionalServices } from "../../src/reference/fixtures/operational-examples";
import { Purchase } from "../../src/reference/fixtures/purchase-example";
import { CampaignExperience } from "./campaigns";
import { CurriculumExperience } from "./curriculum";
import { CommunityEventsExperience } from "./events";
import type { Workspace } from "./persona";
import { navigate } from "./reference-navigation";
import type { resolveRoute } from "./routes";
import type { PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;

const kinds = new Set([
  "campaigns",
  "campaignDetail",
  "curriculum",
  "curriculumDetail",
  "purchase",
  "procurement",
  "billing",
  "services",
  "platform",
  "events",
  "communityEvents",
  "communityEvent",
  "publicEvent",
]);

export function ownsBusinessOperationsRoute(route: Route) {
  return kinds.has(route.kind);
}

export function BusinessOperationsRoute({
  route,
  state,
  update,
  path,
  epoch,
  dataKey,
  paneSize,
  onPaneSizeChange,
  manages,
}: {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  path: string;
  epoch: number;
  dataKey: Workspace;
  paneSize: "compact" | "standard" | "wide";
  onPaneSizeChange: (size: "compact" | "standard" | "wide") => void;
  manages: (organizationId: string) => boolean;
}) {
  if (route.kind === "campaigns" || route.kind === "campaignDetail") {
    return (
      <CampaignExperience
        state={state}
        update={update}
        go={navigate}
        id={route.kind === "campaignDetail" ? route.campaignId : undefined}
        setup={route.kind === "campaigns" && route.setup}
      />
    );
  } else if (route.kind === "curriculum" || route.kind === "curriculumDetail") {
    return (
      <CurriculumExperience
        paneSize={paneSize}
        onPaneSizeChange={onPaneSizeChange}
        state={state}
        update={update}
        go={navigate}
        id={route.kind === "curriculumDetail" ? route.courseId : undefined}
        organizationId={route.kind === "curriculum" && "organizationId" in route ? route.organizationId : undefined}
        manages={manages}
      />
    );
  } else if (route.kind === "purchase" || route.kind === "procurement") {
    const kind = route.kind;
    return (
      <Purchase
        key={kind + epoch}
        organization={kind === "procurement"}
        record={state.commerce[kind]}
        onChange={(record) => update({ ...state, commerce: { ...state.commerce, [kind]: record } })}
      />
    );
  } else if (route.kind === "billing") {
    return (
      <Billing
        key={epoch}
        status={state.commerce.billing}
        onChange={(billing) => update({ ...state, commerce: { ...state.commerce, billing } })}
      />
    );
  } else if (route.kind === "services") {
    return (
      <ProfessionalServices
        key={epoch}
        record={state.engagement}
        onChange={(engagement) => update({ ...state, engagement })}
      />
    );
  } else if (route.kind === "platform") {
    return (
      <PlatformAdministration
        key={epoch}
        registry={state.grantRegistry}
        onChange={(grantRegistry) => update({ ...state, grantRegistry })}
      />
    );
  } else if (
    route.kind === "events" ||
    route.kind === "communityEvents" ||
    route.kind === "communityEvent" ||
    route.kind === "publicEvent"
  ) {
    return (
      <CommunityEventsExperience
        key={path + epoch}
        id={route.kind === "communityEvent" || route.kind === "publicEvent" ? route.id : undefined}
        publicOnly={route.kind === "publicEvent"}
        scope={route.kind === "communityEvent" && "scope" in route ? route.scope : undefined}
        state={state}
        persona={dataKey}
        update={update}
        go={navigate}
      />
    );
  }
  return null;
}
