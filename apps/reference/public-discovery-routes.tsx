import { executeObservedCommand } from "./observed-command";
import { Button, Inline, Notice, NotFoundPage, Stack } from "@becomuna/brentwood";
import { classFull, classSeatOffers, classWaitlist } from "./class-instruction-state";
import { seatOperations } from "./seat-operations";
import { demoRegistrationPath, personalLearningPath, publicLearningOffering } from "./ecosystem-state";
import { enrollmentOperations } from "./enrollment-operations";
import { type CommandContract } from "./interaction-contract";
import {
  LearningActions,
  PublicCommunityRelatedProfile,
  PublicInstitutionProfile,
  PublicLearningDetails,
  type InternalLearningShare,
} from "./learning-discovery";
import { LearningPreferenceRegistration } from "./learning-preference-fields";
import { saveParticipantProfile, type ParticipantProfile } from "./participant-intelligence";
import type { AccountValues } from "./personal-account";
import { isStaffWorkspace, type Persona, type Workspace } from "./persona";
import { navigate } from "./reference-navigation";
import { programSeatsTaken, type personalReferenceOfferings, type referenceOfferings } from "./reference-offerings";
import { routes, type resolveRoute } from "./routes";
import type { PilotState } from "./state";

type Route = ReturnType<typeof resolveRoute>;

export function ownsPublicDiscoveryRoute(route: Route) {
  return (
    route.kind === "publicInstitution" ||
    route.kind === "publicLearningSite" ||
    route.kind === "publicFaculty" ||
    route.kind === "publicProgram" ||
    route.kind === "publicLearning"
  );
}

/** Signed-in discovery composition. The shell owns the acting identity and route grants. */
export function renderPublicDiscoveryRoute({
  route,
  state,
  update,
  activeRole,
  dataKey,
  demoOfferings,
  personalOfferings,
  personalPlacements,
  institutionFollows,
  changeFollow,
  learningPreferences,
  accountValues,
  savedLearning,
  toggleSaved,
  internalShare,
  onReturn,
}: {
  route: Route;
  state: PilotState;
  update: (next: PilotState) => void;
  activeRole: Persona;
  dataKey: Workspace;
  demoOfferings: ReturnType<typeof referenceOfferings>;
  personalOfferings: ReturnType<typeof personalReferenceOfferings>;
  personalPlacements: PilotState["personalLearning"][string];
  institutionFollows: NonNullable<PilotState["institutionFollows"]>[string];
  changeFollow: NonNullable<Parameters<typeof PublicInstitutionProfile>[0]["onFollowChange"]>;
  learningPreferences?: ParticipantProfile;
  accountValues: AccountValues;
  savedLearning: readonly string[];
  toggleSaved: (id: string) => void;
  internalShare: InternalLearningShare;
  onReturn: () => void;
}) {
  if (route.kind === "publicInstitution" || route.kind === "publicLearningSite") {
    return (
      <PublicInstitutionProfile
        key={route.kind + route.id}
        id={route.id}
        events={state.communityEvents}
        website={state.website}
        follows={institutionFollows}
        onFollowChange={changeFollow}
        kind={route.kind === "publicLearningSite" ? "site" : "institution"}
        onReturn={onReturn}
      />
    );
  } else if (route.kind === "publicFaculty" || route.kind === "publicProgram") {
    return (
      <PublicCommunityRelatedProfile
        key={route.kind + route.id}
        id={route.id}
        kind={route.kind === "publicFaculty" ? "faculty" : "program"}
        onReturn={onReturn}
      />
    );
  } else if (route.kind === "publicLearning") {
    const offering = publicLearningOffering(route.offeringId, demoOfferings);
    // Personal learning belongs to persona learners and created learners; created staff act only in their role.
    const personal = ["adult", "olderAdult", "teaching"].includes(activeRole) && !isStaffWorkspace(dataKey);
    const registered = personal && Object.hasOwn(personalPlacements, route.offeringId);
    function changeSeat(contract: CommandContract<PilotState, { classId: string; learnerId: string }, void>) {
      if (!offering) return;
      const result = executeObservedCommand(contract, state, { classId: offering.id, learnerId: dataKey }, undefined);
      if (result.status === "applied") update(result.state);
    }
    function registerPersonal(profile?: ParticipantProfile) {
      if (!offering) return;
      if (!registered) {
        const result = executeObservedCommand(
          enrollmentOperations.registerDirect,
          personalPlacements,
          { offeringId: offering.id },
          { offerings: personalOfferings, registeredCount: (id) => programSeatsTaken(state, id) },
        );
        if (result.status !== "applied") return;
        const placements = result.state;
        const personalLearning = {
          ...state.personalLearning,
          [dataKey]: placements,
        };
        update({
          ...state,
          personalLearning,
          participantIntelligence: profile
            ? saveParticipantProfile(state.participantIntelligence, personalLearning, activeRole, profile)
            : state.participantIntelligence,
        });
      }
      navigate(personalLearningPath(offering.id));
    }
    return offering ? (
      <PublicLearningDetails
        offering={offering}
        website={state.website}
        onReturn={onReturn}
        registered={registered}
        registrationUnavailable={
          (!personal && activeRole !== "dashboard") || (!registered && offering.registrationOpen === false)
        }
        actionLabel={
          offering.registrationOpen === false && !registered
            ? "Registration closed"
            : registered
              ? "Open my class"
              : personal
                ? "Confirm free registration"
                : "View registration"
        }
        onContinue={() => {
          if (personal) registerPersonal();
          else if (activeRole === "dashboard") navigate(demoRegistrationPath(offering.id));
        }}
        registrationAction={
          !personal && activeRole !== "dashboard" ? (
            <Notice>Registration is unavailable for this account.</Notice>
          ) : personal && !registered && offering.registrationOpen === false ? (
            <Notice>Registration is closed. Existing registrations are not affected.</Notice>
          ) : personal && !registered && classSeatOffers(state, offering.id).includes(dataKey) ? (
            <Stack>
              <Notice tone="success">
                A seat is held for you. Accept it to register, or decline it for the next learner.
              </Notice>
              <Inline>
                <Button onClick={() => changeSeat(seatOperations.accept)}>Accept seat</Button>
                <Button variant="outline" onClick={() => changeSeat(seatOperations.decline)}>
                  Decline seat
                </Button>
              </Inline>
            </Stack>
          ) : personal && !registered && classFull(state, offering.id) ? (
            classWaitlist(state, offering.id).includes(dataKey) ? (
              <Stack>
                <Notice>
                  {"You are number " +
                    (classWaitlist(state, offering.id).indexOf(dataKey) + 1) +
                    " on the waitlist. When a seat opens, it is held for you to accept."}
                </Notice>
                <Button variant="outline" onClick={() => changeSeat(seatOperations.leave)}>
                  Leave waitlist
                </Button>
              </Stack>
            ) : (
              <Stack>
                <Notice tone="attention">This Class is full.</Notice>
                <Button onClick={() => changeSeat(seatOperations.join)}>Join waitlist</Button>
              </Stack>
            )
          ) : personal && !registered ? (
            <LearningPreferenceRegistration
              key={activeRole + offering.id}
              profile={learningPreferences}
              legacy={accountValues}
              onRegister={registerPersonal}
            />
          ) : undefined
        }
        actions={
          personal || activeRole === "dashboard" ? (
            <LearningActions
              id={offering.id}
              offering={offering}
              saved={savedLearning.includes(offering.id)}
              onToggle={toggleSaved}
              internal={internalShare}
              iconOnly
              outlined
              showDetails={false}
            />
          ) : undefined
        }
      />
    ) : (
      <NotFoundPage message="Public offering unavailable." onReturn={() => navigate(routes.learning.path)} />
    );
  }
  return undefined;
}
