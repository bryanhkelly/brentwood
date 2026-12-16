import {
  Button,
  EntityCard,
  Inline,
  Link,
  Panel,
  PersonProfilePage,
  ProductIcon,
  Stack,
  Typography,
} from "@becomuna/brentwood";
import { demoPortrait, exampleClassArtwork, examplePortrait } from "../../src/reference/fixtures/example-record-images";
import { pilotClass, pilotLessons } from "../../src/reference/fixtures/pilot-learning";
import { ProfessionalExample } from "../../src/reference/fixtures/professional-profile-page-example";
import { affiliationAt } from "./educator-state";
import type { InstitutionAuthority } from "./institution-state";
import { LearnerRecord } from "./learner-record";
import { homeFor, type Persona } from "./persona";
import { navigate } from "./reference-navigation";
import {
  calendarPath,
  classPath,
  educatorClassPath,
  recordTabPath,
  routes,
  staffClassPath,
  type resolveRoute,
} from "./routes";
import {
  enrolledPeople,
  instructorFor,
  invitedStaffProjection,
  launchTeamProjection,
  learnerRecordSites,
  publishEducatorProfile,
  publishProfile,
  saveEducatorProfile,
  saveProfile,
  siteLabel,
  siteProjection,
  siteRecordPath,
  type PilotState,
} from "./state";

type Route = ReturnType<typeof resolveRoute>;

export function ownsPersonProfileRoute(route: Route) {
  return route.kind === "personRecord" || route.kind === "teacher" || route.kind === "publicEducator";
}

/** The shell supplies effective authority; individual record permissions remain explicit. */
export function PersonProfileRoute({
  route,
  state,
  update,
  epoch,
  authority,
  activeRole,
  openInstructorMessage,
  open,
}: {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  epoch: number;
  authority: InstitutionAuthority;
  activeRole: Persona;
  openInstructorMessage: () => void;
  open: (id: string) => void;
}) {
  if (route.kind === "personRecord" && state.learnerAccounts.some((row) => row.id === route.personId)) {
    // A learner record created in the application: its own Classes and certificates.
    return (
      <LearnerRecord
        key={route.personId + epoch}
        state={state}
        update={update}
        account={state.learnerAccounts.find((row) => row.id === route.personId)!}
        // Staff of the learner's sites: those who register there correct the record; instructors view it.
        permitted={{
          view: learnerRecordSites(state, route.personId).some(
            (site) => authority.can(site, "register") || authority.can(site, "instruct"),
          ),
          edit: learnerRecordSites(state, route.personId).some((site) => authority.can(site, "register")),
        }}
        homeHref={"#" + homeFor(activeRole)}
      />
    );
  } else if (
    route.kind === "personRecord" &&
    !(
      (activeRole === "siteHome" || activeRole === "registrar") &&
      (route.personId === "teacher" ||
        (route.personId === "independent-educator" && affiliationAt(state.practice, "center") === "active"))
    )
  ) {
    const learner = enrolledPeople(state).find((person) => person.id === route.personId);
    const invited = invitedStaffProjection(state).find((person) => person.id === route.personId);
    const staff = launchTeamProjection(state).find((person) => person.id === route.personId) ?? invited;
    const administrator = activeRole === "siteHome" || activeRole === "registrar";
    const permitted =
      administrator || (Boolean(learner) && (activeRole === "teaching" || activeRole === "facilitation"));
    const fromRoster = activeRole === "siteHome" && "from" in route && route.from === "class-roster";
    const relatedClass = administrator
      ? recordTabPath(routes.classRecord.path, "roster")
      : staffClassPath(pilotClass.id, activeRole === "facilitation" ? "facilitator" : "instructor");
    return (
      <PersonProfilePage
        breadcrumbs={
          <Link
            href={
              "#" +
              (activeRole === "registrar"
                ? routes.enrollment.path
                : fromRoster
                  ? relatedClass
                  : administrator
                    ? routes.people.path
                    : permitted
                      ? relatedClass
                      : homeFor(activeRole))
            }
          >
            {activeRole === "registrar"
              ? "Enrollment"
              : fromRoster
                ? "Class roster"
                : administrator
                  ? "People"
                  : permitted
                    ? "Class"
                    : "Workspace home"}
          </Link>
        }
        state={
          permitted && (learner || staff)
            ? {
                kind: "ready",
                profile: {
                  name: learner?.label ?? staff?.name ?? "",
                  subtitle: learner ? "Learner" : (staff?.role ?? ""),
                  headerMetadata: [
                    {
                      label: "Learning site",
                      value: invited ? siteLabel(state, invited.site) : siteProjection(state).site,
                    },
                    ...(invited ? [{ label: "Access", value: invited.status.label }] : []),
                    ...(learner?.detail ? [{ label: "Learning context", value: learner.detail }] : []),
                  ],
                  biography: staff?.responsibility,
                  portfolio: learner
                    ? [
                        {
                          id: pilotClass.id,
                          title: pilotClass.title,
                          detail: pilotClass.delivery,
                          description: pilotClass.description,
                          imageSrc: exampleClassArtwork,
                          facts: [{ label: "Sessions", value: String(pilotLessons.length) }],
                          href: activeRole === "registrar" ? undefined : "#" + relatedClass,
                          openAllowed: activeRole !== "registrar",
                        },
                      ]
                    : undefined,
                  facts: [
                    {
                      label: "Site",
                      value:
                        activeRole === "siteHome" ? (
                          <Link variant="entity" href={"#" + siteRecordPath(state, invited?.site ?? "center")}>
                            {siteLabel(state, invited?.site ?? "center")}
                          </Link>
                        ) : (
                          siteLabel(state, invited?.site ?? "center")
                        ),
                    },
                    ...(learner
                      ? [
                          {
                            label: "Class",
                            value: pilotClass.title,
                          },
                        ]
                      : []),
                    ...(staff ? [{ label: "Assignment", value: staff.role }] : []),
                  ],
                },
              }
            : { kind: "restricted", message: "This person profile is unavailable in your workspace." }
        }
      />
    );
  } else if (route.kind === "teacher" || (route.kind === "personRecord" && route.personId === "teacher")) {
    const classHref =
      activeRole === "teaching"
        ? "#" + staffClassPath(pilotClass.id, "instructor")
        : activeRole === "siteHome"
          ? "#" + routes.classRecord.path
          : activeRole === "dashboard"
            ? "#" + classPath(pilotClass.id)
            : undefined;
    return (
      <PersonProfilePage
        state={{
          kind: "ready",
          profile: {
            name: instructorFor(state).name,
            subtitle: instructorFor(state).detail,
            photoSrc: examplePortrait,
            biography: state.publicProfile.biography,
            expertise: state.publicProfile.expertise.split("\n").filter(Boolean),
            headerMetadata: [
              { label: "Teaching area", value: "Digital skills and responsible AI" },
              { label: "Learning format", value: pilotClass.delivery },
            ],
            summary: [
              { id: "programs", label: "Current teaching program", value: "1", detail: "Pilot program" },
              { id: "sessions", label: "Learning sessions", value: String(pilotLessons.length) },
            ],
            background: [
              {
                label: "Teaching approach",
                value: "Practical demonstrations, guided exercises, independent source checking and reflection.",
              },
              {
                label: "Instructional focus",
                value: "Applying digital tools to everyday tasks while protecting sensitive information.",
              },
            ],
            portfolio: [
              {
                id: pilotClass.id,
                title: pilotClass.title,
                detail: pilotClass.delivery,
                description:
                  pilotClass.description +
                  ". Learn to use AI responsibly, evaluate information and improve everyday workflows.",
                imageSrc: exampleClassArtwork,
                facts: [
                  { label: "Schedule", value: pilotClass.dates },
                  { label: "Sessions", value: String(pilotLessons.length) },
                ],
                openAllowed: Boolean(classHref),
                href: classHref,
              },
            ],
          },
        }}
        breadcrumbs={
          route.kind === "personRecord" && (
            <Link href={"#" + (activeRole === "registrar" ? routes.enrollment.path : routes.people.path)}>
              {activeRole === "registrar" ? "Enrollment" : "People"}
            </Link>
          )
        }
        actions={
          <Inline>
            {activeRole === "dashboard" && <Button onClick={openInstructorMessage}>Message instructor</Button>}
            <Button asChild variant="outline">
              <Link href={"#" + calendarPath(undefined, undefined, "faculty")}>View faculty schedule</Link>
            </Button>
          </Inline>
        }
        rail={
          <Panel title="Current teaching">
            <Stack>
              <Typography as="p" variant="subheading">
                {pilotClass.title}
              </Typography>
              <Typography as="p" variant="caption" tone="muted">
                {pilotClass.dates} · {pilotClass.delivery}
              </Typography>
              <Stack gap="compact">
                {pilotLessons.map((lesson) => (
                  <Inline key={lesson.id} align="start" wrap={false}>
                    <ProductIcon name="class" size="compact" />
                    <Stack gap="none">
                      <Typography as="p" variant="caption" tone="muted">
                        {lesson.detail}
                      </Typography>
                      <Typography as="p">{lesson.title}</Typography>
                    </Stack>
                  </Inline>
                ))}
              </Stack>
              {classHref && (
                <Button asChild>
                  <Link href={classHref}>View class</Link>
                </Button>
              )}
            </Stack>
          </Panel>
        }
        onOpenPortfolioItem={open}
      />
    );
  } else if (
    route.kind === "publicEducator" ||
    (route.kind === "personRecord" && route.personId === "independent-educator")
  ) {
    const publishedOfferings = state.practice.offerings.filter((item) => item.status === "published");
    const publishedServices = state.professional.services.filter((item) => item.status === "published");
    const affiliations = Object.entries(state.practice.affiliations)
      .filter(([, status]) => status === "active")
      .map(([id]) => siteLabel(state, id));
    return (
      <PersonProfilePage
        state={{
          kind: "ready",
          profile: {
            name: state.educatorPublicProfile.displayName,
            subtitle: state.educatorPublicProfile.title,
            photoSrc: demoPortrait("independent-educator"),
            biography: state.educatorPublicProfile.biography,
            expertise: state.educatorPublicProfile.expertise.split("\n").filter(Boolean),
            headerMetadata: [{ label: "Practice", value: "Independent educator" }],
            summary: [
              { id: "offerings", label: "Published classes", value: String(publishedOfferings.length) },
              { id: "services", label: "Published services", value: String(publishedServices.length) },
            ],
            facts: affiliations.length ? [{ label: "Faculty affiliations", value: affiliations.join(" · ") }] : [],
            portfolio: publishedOfferings.map((item) => ({
              id: item.id,
              title: item.title,
              detail: siteLabel(state, item.site),
              facts: [
                { label: "Starts", value: item.start },
                { label: "Tuition", value: item.tuition === 0 ? "Free" : "$" + item.tuition.toLocaleString("en-US") },
              ],
              openAllowed: true,
              href: "#" + educatorClassPath(item.id, "registration"),
            })),
          },
        }}
        breadcrumbs={
          route.kind === "personRecord" && (
            <Link href={"#" + (activeRole === "registrar" ? routes.enrollment.path : routes.people.path)}>
              {activeRole === "registrar" ? "Enrollment" : "People"}
            </Link>
          )
        }
        actions={<Button onClick={() => navigate(routes.serviceDiscovery.path)}>Explore professional services</Button>}
        rail={
          publishedServices.length > 0 && (
            <Panel title="Professional services">
              <Stack>
                {publishedServices.slice(0, 4).map((service) => (
                  <EntityCard
                    key={service.id}
                    size="sm"
                    title={service.title}
                    subtitle={service.category}
                    facts={[{ label: "Fee", value: "$" + service.fee.toLocaleString("en-US") }]}
                  >
                    {service.description}
                  </EntityCard>
                ))}
              </Stack>
            </Panel>
          )
        }
        onOpenPortfolioItem={(id) => navigate(educatorClassPath(id, "registration"))}
      />
    );
  }
  return null;
}

export function ProfessionalProfileRoute({
  route,
  state,
  update,
  epoch,
}: {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  epoch: number;
}) {
  if (route.kind === "educatorProfile") {
    return (
      <ProfessionalExample
        key={"educator-" + epoch}
        version={{ profile: state.educatorPrivateProfile, revision: state.educatorProfileRevision }}
        onSaveVersion={(profile) => update(saveEducatorProfile(state, profile))}
        publication={
          <Panel title="Profile publication" description="Publish the independent educator's saved profile.">
            <Stack>
              <Typography as="p">Published name: {state.educatorPublicProfile.displayName}</Typography>
              <Button
                disabled={JSON.stringify(state.educatorPrivateProfile) === JSON.stringify(state.educatorPublicProfile)}
                onClick={() => update(publishEducatorProfile(state))}
              >
                Publish saved profile
              </Button>
              <Button variant="outline" onClick={() => navigate(routes.publicEducator.path)}>
                View published profile
              </Button>
            </Stack>
          </Panel>
        }
      />
    );
  } else if (route.kind === "professional") {
    return (
      <ProfessionalExample
        key={epoch}
        version={{ profile: state.privateProfile, revision: state.profileRevision }}
        onSaveVersion={(profile) => update(saveProfile(state, profile))}
        publication={
          <Panel title="Profile publication" description="Publish the saved private version to your community.">
            <Stack>
              <Typography as="p">Published name: {state.publicProfile.displayName}</Typography>
              <Button
                disabled={JSON.stringify(state.privateProfile) === JSON.stringify(state.publicProfile)}
                onClick={() => update(publishProfile(state))}
              >
                Publish saved profile
              </Button>
              <Button variant="outline" onClick={() => navigate("/people/teacher")}>
                View published profile
              </Button>
            </Stack>
          </Panel>
        }
      />
    );
  }
  return null;
}
