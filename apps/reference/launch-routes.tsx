import { Link, NotFoundPage, PageFrame, PageHeader, Panel, Stack, Typography } from "@becomuna/brentwood";
import { LaunchExample } from "../../src/reference/fixtures/launch-example";
import { WebsiteBrandExample, PublishedWebsiteExample } from "../../src/reference/fixtures/website-brand-example";
import { communityZoneName } from "./community-schedule";
import { eventCounts, publicEvents } from "./event-state";
import { demoRegistrationPath } from "./ecosystem-state";
import { LaunchAudienceReview, LaunchOnboarding } from "./launch-onboarding";
import { LaunchQualification } from "./launch-qualification";
import { LaunchConversation } from "./launch-conversation";
import { OutreachExperience } from "./outreach";
import { navigate } from "./reference-navigation";
import { educatorClassPath, onboardingPaths, publicEventPath, routes, siteTabPath, type resolveRoute } from "./routes";
import { launchPreparationEvidence, recordLaunchPreparation, siteProjection, websiteProgramProjection } from "./state";
import type { PilotState } from "./state";

function LaunchDestinations({ items }: { items: readonly { label: string; path: string; detail: string }[] }) {
  return (
    <Panel title="Related launch workspaces" description="Continue planning in the existing product workspace.">
      <Stack gap="relaxed">
        {items.map((item) => (
          <Stack key={item.path} gap="compact">
            <Link href={"#" + item.path}>{item.label}</Link>
            <Typography as="p" tone="muted" variant="caption">
              {item.detail}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Panel>
  );
}

/** Render only launch-owned routes; the application shell remains responsible for route access. */
export function renderLaunchRoute({
  route,
  state,
  update,
  path,
  epoch,
  launchSite,
}: {
  route: ReturnType<typeof resolveRoute>;
  state: PilotState;
  update: (next: PilotState) => void;
  path: string;
  epoch: number;
  launchSite?: { siteId: string; organizationId: string };
}) {
  if (route.kind === "onboardingReview") {
    return (
      <PageFrame width="reading">
        <PageHeader title={route.staff ? "Staff onboarding review" : "Enrollment onboarding review"} />
        <Stack gap="relaxed">
          <LaunchAudienceReview
            key={path + epoch}
            include={route.staff ? ["staff"] : ["family", "student"]}
            drafts={state.launch.audienceDrafts ?? {}}
            update={(audienceDrafts) => update({ ...state, launch: { ...state.launch, audienceDrafts } })}
          />
          <Link href={"#" + (route.staff ? routes.people.path : routes.enrollment.path)}>Return to operations</Link>
        </Stack>
      </PageFrame>
    );
  } else if (route.kind === "launchOnboarding") {
    return (
      <LaunchOnboarding
        key={route.audience + epoch}
        audience={route.audience}
        drafts={state.launch.audienceDrafts ?? {}}
        update={(audienceDrafts) => update({ ...state, launch: { ...state.launch, audienceDrafts } })}
      />
    );
  } else if (
    route.kind === "launch" &&
    launchSite &&
    !state.institutions.sites.some(
      (row) =>
        row.id === launchSite.siteId && row.organizationId === launchSite.organizationId && row.status === "active",
    )
  ) {
    return <NotFoundPage message="Site unavailable." onReturn={() => navigate(routes.site.path)} />;
  } else if (route.kind === "launch" && (!("legacy" in route) || !route.legacy)) {
    return (
      <LaunchConversation
        key={
          epoch +
          ":" +
          ("siteId" in route ? route.siteId : "center") +
          ":" +
          (("section" in route ? route.section : undefined) ?? "overview")
        }
        section={("section" in route ? route.section : undefined) ?? "overview"}
        siteId={"siteId" in route ? route.siteId : "center"}
        state={state}
        update={update}
      />
    );
  } else if (route.kind === "launch") {
    return (
      <LaunchExample
        key={epoch}
        snapshot={state.launch}
        onSnapshotChange={(launch) => update({ ...state, launch })}
        websitePublished={state.website.published !== null}
        instructorName={state.publicProfile.displayName}
        instructorHref="#/people/teacher"
        classHref={"#" + routes.classRecord.path}
        scheduleSummary={
          siteProjection(state).capacity +
          " seats · " +
          siteProjection(state).available +
          " available. Review dates and sessions in the existing Class record."
        }
        onOpenWebsite={() => navigate(routes.websiteBrand.path)}
        outreachMaterialsReady={state.outreachPlans.some((item) => item.reviewed && !item.archived)}
        readiness={launchPreparationEvidence(state).map((item) => ({
          ...item,
          href:
            "#" +
            {
              catalog: routes.catalog.path,
              facilities: routes.site.path,
              team: routes.people.path,
              schedule: routes.classes.path,
              funding: routes.enrollment.path,
              safety: routes.safeguarding.path,
            }[item.id],
          onReview: () => update(recordLaunchPreparation(state, item.id)),
        }))}
        onReadinessReview={() => update({ ...state, launch: { ...state.launch, review: true } })}
        stageContent={{
          Overview: (
            <Stack gap="relaxed">
              <LaunchDestinations
                items={[
                  {
                    label: "Family onboarding",
                    path: onboardingPaths.family,
                    detail: "Application and document preparation.",
                  },
                  {
                    label: "Student onboarding",
                    path: onboardingPaths.student,
                    detail: "Profile and learning choices.",
                  },
                  {
                    label: "Staff onboarding",
                    path: onboardingPaths.staff,
                    detail: "Responsibilities and qualifications.",
                  },
                ]}
              />
              <LaunchAudienceReview
                drafts={state.launch.audienceDrafts ?? {}}
                update={(audienceDrafts) => update({ ...state, launch: { ...state.launch, audienceDrafts } })}
              />
            </Stack>
          ),
          Establish: (
            <LaunchDestinations
              items={[
                {
                  label: "Site profile and spaces",
                  path: routes.site.path,
                  detail: "Review site identity and spaces.",
                },
                { label: "Programs and audiences", path: routes.programs.path, detail: "Review available programs." },
                {
                  label: "Website & Brand",
                  path: routes.websiteBrand.path,
                  detail: "Prepare the site's public identity.",
                },
              ]}
            />
          ),
          Introduce: <OutreachExperience state={state} update={update} go={navigate} />,
          Prepare: (
            <LaunchQualification
              key={state.deploymentPlan?.delivery ?? state.launch.planning.site.delivery}
              delivery={state.deploymentPlan?.delivery ?? state.launch.planning.site.delivery}
              saved={state.launch.qualification}
              update={(qualification) => update({ ...state, launch: { ...state.launch, qualification } })}
            />
          ),
          Open: (
            <LaunchDestinations
              items={[
                ...(state.launch.enrollment
                  ? [
                      {
                        label: "Continue to site operations",
                        path: routes.siteHome.path,
                        detail: "Run the operating site using the existing site leader dashboard.",
                      },
                    ]
                  : []),
                {
                  label: "Published website preview",
                  path: routes.websitePreview.path,
                  detail: "Inspect the published revision.",
                },
                { label: "Managed Go Links", path: routes.goLinks.path, detail: "Review the site's friendly links." },
              ]}
            />
          ),
        }}
      />
    );
  } else if (route.kind === "websiteBrand") {
    return (
      <WebsiteBrandExample
        key={epoch}
        state={state.website}
        update={(website) =>
          update({
            ...state,
            website,
            goLinkActive: website.published !== null && state.goLinkActive,
            launch: website.published === null ? { ...state.launch, enrollment: false } : state.launch,
          })
        }
        siteName={siteProjection(state).site}
        faculty={state.publicProfile.displayName}
        siteStory={state.launch.planning.site}
        programs={websiteProgramProjection(state)}
        events={publicEvents(state.communityEvents).map((event) => ({
          id: event.id,
          title: event.title,
          detail: event.description,
          schedule: event.date + " · " + event.start + "–" + event.end + " " + communityZoneName(),
          location: event.location,
          registrationLabel: eventCounts(event).available ? "Registration available" : "Waitlist available",
        }))}
        onReturn={() => navigate(state.launch.opened ? siteTabPath() : routes.launch.path)}
        onPublicPreview={() => navigate(routes.websitePreview.path)}
      />
    );
  } else if (route.kind === "websitePreview") {
    return (
      <PublishedWebsiteExample
        state={state.website}
        programs={websiteProgramProjection(state)}
        events={publicEvents(state.communityEvents).map((event) => ({
          id: event.id,
          title: event.title,
          detail: event.description,
          schedule: event.date + " · " + event.start + "–" + event.end + " " + communityZoneName(),
          location: event.location,
          registrationLabel: eventCounts(event).available
            ? "Preview registration as learner"
            : "Preview waitlist as learner",
          href: "#" + publicEventPath(event.id) + "?preview=learner",
        }))}
        onReturn={() => navigate(routes.websiteBrand.path)}
        onRegistration={(id) =>
          navigate(
            id === "digital"
              ? routes.registration.path
              : id.startsWith("demo-")
                ? demoRegistrationPath(id)
                : educatorClassPath(id, "registration"),
          )
        }
      />
    );

  }
  return undefined;
}
