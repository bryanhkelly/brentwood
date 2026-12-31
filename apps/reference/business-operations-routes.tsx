import { Billing } from "../../src/reference/fixtures/billing-example";
import { ProfessionalServices } from "../../src/reference/fixtures/operational-examples";
import { AskSettingsRoute, LaunchApprovalsRoute, PlatformAccountsRoute } from "./administration-pages";
import { Purchase } from "../../src/reference/fixtures/purchase-example";
import { CampaignExperience } from "./campaigns";
import { CurriculumExperience } from "./curriculum";
import { CommunityEventsExperience } from "./events";
import { Inline, Link, Panel } from "@becomuna/brentwood";
import type { Workspace } from "./persona";
import { navigate } from "./reference-navigation";
import { routes, type resolveRoute } from "./routes";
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
  "launchApprovals",
  "askSettings",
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
        details={kind === "purchase" ? <PurchaseLinks status={state.commerce.purchase.status} /> : undefined}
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
      <PlatformAccountsRoute
        key={epoch}
        registry={state.grantRegistry}
        onChange={(grantRegistry) => update({ ...state, grantRegistry })}
      />
    );
  } else if (route.kind === "askSettings") {
    return <AskSettingsRoute key={epoch} available={dataKey === "platform"} />;
  } else if (route.kind === "launchApprovals") {
    return <LaunchApprovalsRoute key={epoch} state={state} update={update} available={dataKey === "platform"} />;
  } else if (route.kind === "communityEvent" || route.kind === "publicEvent") {
    return (
      <CommunityEventsExperience
        key={path + epoch}
        id={route.id}
        publicOnly={route.kind === "publicEvent"}
        scope={route.kind === "communityEvent" && "scope" in route ? route.scope : undefined}
        state={state}
        persona={dataKey}
        update={update}
      />
    );
  }
  return null;
}

/** Where the hosted checkout returns the buyer, and the buyer's receipts. */
function PurchaseLinks({ status }: { status: string }) {
  return (
    <Panel title="Checkout and receipts">
      <Inline>
        {status === "pending" || status === "settled" || status === "fulfilled" ? (
          <Link href={"#" + routes.purchaseReturn.path}>Checkout status</Link>
        ) : status === "failed" ? (
          <Link href={"#/purchases/cancelled"}>Return from the cancelled checkout</Link>
        ) : null}
        <Link href={"#" + routes.myPurchases.path}>My purchases</Link>
      </Inline>
    </Panel>
  );
}
