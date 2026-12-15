import { useEffect, useRef, useState, type ComponentType } from "react";
import { AccountAccessPage, Button, Field, Notice, NotFoundPage, Select } from "@becomuna/brentwood";
import { referenceStorage } from "./reference-storage";
import { readState, writeReferenceState } from "./reference-snapshot";
import { currentPath, navigate } from "./reference-navigation";
import { returnToVisitedPage, useManualRouteScrollRestoration, usePageArrival } from "./page-arrival";
import { createLearnerAccount } from "./learner-account-state";
import { homeFor, nextProfileTrail, personas, type Persona } from "./persona";
import { resolveRoute, routes } from "./routes";
import {
  PublicCommunityRelatedProfile,
  PublicEventDetails,
  PublicInstitutionProfile,
  PublicLearningDetails,
} from "./learning-discovery";
import { publicLearningOffering } from "./ecosystem-state";
import { referenceOfferings } from "./reference-offerings";
import { ReferenceEnvironmentNotice } from "./system-announcements";

const sessionKey = "brentwood-reference:active-session";
const demoLabels: Record<Persona, string> = {
  dashboard: "Learner",
  adult: "Adult learner · Danielle Mitchell",
  olderAdult: "Older adult learner · Evelyn Brooks",
  family: "Guardian",
  teaching: "Classroom instructor · Jordan Williams",
  practice: "Independent educator · Marcus Johnson",
  facilitation: "Room facilitator",
  registrar: "Registrar",
  siteHome: "Site leader",
  shcuExecutive: "Bishop Macklin · SHCU executive sponsor",
  intelligence: "National executive",
  platform: "Platform administrator",
};

function demoEmail(persona: Persona) {
  return persona.toLowerCase() + "@example.test";
}

type AccessView = "sign-in" | "registration" | "verification";

export function ReferenceGate({ App }: { App: ComponentType<{ onSignOut: () => void }> }) {
  const [signedIn, setSignedIn] = useState(() => {
    try {
      return referenceStorage.session.getItem(sessionKey) === "active";
    } catch {
      return false;
    }
  });
  const [publicPath, setPublicPath] = useState(currentPath);
  const publicTrail = useRef<string[]>([]);
  const [showSignIn, setShowSignIn] = useState(false);
  const [accessView, setAccessView] = useState<AccessView>("sign-in");
  const [email, setEmail] = useState(demoEmail("dashboard"));
  const [code, setCode] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [verificationAvailable, setVerificationAvailable] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [feedback, setFeedback] = useState<{
    text: string;
    tone?: "success" | "attention";
  } | null>(null);
  useManualRouteScrollRestoration();
  usePageArrival(publicPath, !signedIn, showSignIn ? "sign-in-" + accessView : "public");
  useEffect(() => {
    function onHashChange() {
      const next = currentPath();
      publicTrail.current = nextProfileTrail(publicTrail.current, publicPath, next);
      setPublicPath(next);
      setShowSignIn(false);
      setAccessView("sign-in");
      setVerificationAvailable(false);
      setRegistered(false);
      setFeedback(null);
      setInvalid(false);
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [publicPath]);
  const normalizedEmail = email.trim().toLowerCase();
  const emailValid = /^[^@\s]+@example\.test$/.test(normalizedEmail);
  const identity = personas.find((item) => demoEmail(item) === normalizedEmail);
  /** A learner record created in the application that this email belongs to, if any. */
  const learnerSignIn = readState().learnerAccounts.find((row) => row.email === normalizedEmail);
  function clearOutcome() {
    setInvalid(false);
    setFeedback(null);
  }
  function updateEmail(value: string) {
    setEmail(value);
    setCode("");
    setRegistered(false);
    setVerificationAvailable(false);
    clearOutcome();
  }
  function beginSession() {
    // A new personal account is its own learner record in the adult learner workspace, not a renamed seed.
    let learnerId = learnerSignIn?.id ?? null;
    if (registered) {
      const current = readState();
      const accounts = createLearnerAccount(current.learnerAccounts, {
        firstName,
        lastName,
        email: normalizedEmail,
      });
      learnerId = accounts.at(-1)?.email === normalizedEmail ? accounts.at(-1)!.id : null;
      try {
        writeReferenceState({ ...current, learnerAccounts: accounts });
      } catch {
        // The fictional account remains available for this session.
      }
    }
    const nextIdentity = learnerId ? "adult" : (identity ?? "dashboard");
    try {
      if (learnerId) referenceStorage.session.setItem("brentwood-reference:acting-learner", learnerId);
      else referenceStorage.session.removeItem("brentwood-reference:acting-learner");
    } catch {
      // The acting learner applies for this session in memory.
    }
    const intended = currentPath();
    try {
      referenceStorage.session.setItem(sessionKey, "active");
      referenceStorage.session.setItem("brentwood-reference:persona", nextIdentity);
    } catch {
      // The fictional session works until refresh.
    }
    if (intended === "/") navigate(homeFor(nextIdentity));
    setCode("");
    setAccessView("sign-in");
    setRegistered(false);
    setVerificationAvailable(false);
    clearOutcome();
    setSignedIn(true);
  }
  function submitAccess() {
    if (accessView === "verification") {
      if (verificationAvailable) beginSession();
      return;
    }
    if (accessView === "registration") {
      if (!firstName.trim() || !lastName.trim()) {
        setFeedback({ text: "Enter both fictional names.", tone: "attention" });
        return;
      }
      if (!emailValid) {
        setInvalid(true);
        setFeedback(null);
        return;
      }
      if (learnerSignIn) {
        setFeedback({ text: "An account with this email already exists. Sign in instead.", tone: "attention" });
        return;
      }
      setRegistered(true);
      setVerificationAvailable(true);
      setAccessView("verification");
      setInvalid(false);
      setFeedback({
        text: "Fictional registration accepted. Confirm access to enter the demo; no email was sent.",
        tone: "success",
      });
      return;
    }
    if (identity || learnerSignIn) {
      if (code !== "000000") {
        setInvalid(true);
        return;
      }
      beginSession();
      return;
    }
    if (!emailValid) {
      setInvalid(true);
      setFeedback(null);
      return;
    }
    setRegistered(false);
    setVerificationAvailable(true);
    setAccessView("verification");
    setInvalid(false);
    setFeedback({
      text: "If this fictional address is eligible, its access link is ready for this demonstration. No email was sent.",
    });
  }
  function signOut() {
    try {
      referenceStorage.session.removeItem(sessionKey);
      referenceStorage.session.removeItem("brentwood-reference:persona");
    } catch {
      // In-memory session still ends.
    }
    navigate("/");
    setEmail(demoEmail("dashboard"));
    setCode("");
    setFirstName("");
    setLastName("");
    setAdultConfirmed(false);
    setAccessView("sign-in");
    setRegistered(false);
    setVerificationAvailable(false);
    clearOutcome();
    setSignedIn(false);
  }
  if (signedIn) return <App onSignOut={signOut} />;
  function renderPublicRoute() {
    const publicRoute = resolveRoute(publicPath);
    if ((publicRoute.kind === "publicInstitution" || publicRoute.kind === "publicLearningSite") && !showSignIn) {
      return (
        <PublicInstitutionProfile
          key={publicRoute.kind + publicRoute.id}
          id={publicRoute.id}
          events={readState().communityEvents}
          website={readState().website}
          kind={publicRoute.kind === "publicLearningSite" ? "site" : "institution"}
          onReturn={() => returnToVisitedPage(publicTrail.current.at(-1) ?? "/")}
        />
      );
    }
    if ((publicRoute.kind === "publicFaculty" || publicRoute.kind === "publicProgram") && !showSignIn) {
      return (
        <PublicCommunityRelatedProfile
          key={publicRoute.kind + publicRoute.id}
          id={publicRoute.id}
          kind={publicRoute.kind === "publicFaculty" ? "faculty" : "program"}
          onReturn={() => returnToVisitedPage(publicTrail.current.at(-1) ?? "/")}
        />
      );
    }
    if (publicRoute.kind === "publicEvent" && !showSignIn) {
      return (
        <PublicEventDetails
          id={publicRoute.id}
          events={readState().communityEvents}
          onReturn={() => returnToVisitedPage(publicTrail.current.at(-1) ?? "/")}
          onContinue={() => {
            updateEmail(demoEmail("adult"));
            setShowSignIn(true);
          }}
        />
      );
    }
    if (publicRoute.kind === "publicLearning" && !showSignIn) {
      const snapshot = readState();
      const offering = publicLearningOffering(publicRoute.offeringId, referenceOfferings(snapshot));
      return offering ? (
        <PublicLearningDetails
          offering={offering}
          website={snapshot.website}
          onReturn={() => returnToVisitedPage(publicTrail.current.at(-1) ?? "/")}
          registrationUnavailable={offering.registrationOpen === false}
          actionLabel={offering.registrationOpen === false ? "Registration closed" : "Sign in to register"}
          onContinue={() => {
            updateEmail(demoEmail("adult"));
            setShowSignIn(true);
          }}
        />
      ) : (
        <NotFoundPage
          message="Public offering unavailable."
          onReturn={() => returnToVisitedPage(publicTrail.current.at(-1) ?? "/")}
        />
      );
    }
    return (
      <AccountAccessPage
        title={
          accessView === "registration"
            ? "Create a personal account"
            : accessView === "verification"
              ? "Confirm access"
              : "Sign in to Becomuna"
        }
        subtitle={
          accessView === "registration"
            ? "Create a fictional adult learner identity. Joining a school or program is a separate step."
            : accessView === "verification"
              ? "Complete the fictional one-time access journey. No credentials or email leave this browser."
              : "Choose a fictional account or request an access link. Do not enter real credentials."
        }
        method={accessView === "sign-in" ? (identity || learnerSignIn ? "access-code" : "access-link") : accessView}
        email={email}
        onEmailChange={updateEmail}
        credential={code}
        onCredentialChange={(value) => {
          setCode(value);
          setInvalid(false);
        }}
        registration={{
          firstName,
          lastName,
          adultConfirmed,
          onFirstNameChange: (value) => {
            setFirstName(value);
            setFeedback(null);
          },
          onLastNameChange: (value) => {
            setLastName(value);
            setFeedback(null);
          },
          onAdultConfirmedChange: setAdultConfirmed,
        }}
        verificationAvailable={verificationAvailable}
        emailError={invalid && !emailValid ? "Use a fictional example.test email address." : undefined}
        credentialError={
          accessView === "sign-in" && (identity || learnerSignIn) && invalid && code !== "000000"
            ? "Enter access code 000000."
            : undefined
        }
        onSubmit={submitAccess}
        feedback={
          <>
            {accessView === "sign-in" && (identity || learnerSignIn) && <Notice>Access code: 000000.</Notice>}
            {feedback && <Notice tone={feedback.tone}>{feedback.text}</Notice>}
          </>
        }
        secondaryActions={
          accessView === "sign-in" ? (
            <>
              <Field label="Account">
                <Select
                  value={identity ?? ""}
                  onChange={(event) => {
                    const next = personas.find((item) => item === event.target.value);
                    if (next) updateEmail(demoEmail(next));
                  }}
                >
                  <option value="" disabled>
                    Select an account
                  </option>
                  {personas.map((item) => (
                    <option key={item} value={item}>
                      {demoLabels[item]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Button
                variant="outline"
                onClick={() => {
                  setFirstName("");
                  setLastName("");
                  setAdultConfirmed(false);
                  setEmail("");
                  setRegistered(false);
                  setVerificationAvailable(false);
                  setAccessView("registration");
                  setShowSignIn(true);
                  clearOutcome();
                }}
              >
                Create a personal account
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  updateEmail(demoEmail("siteHome"));
                  setAccessView("sign-in");
                  setShowSignIn(true);
                  navigate(routes.organizations.path + "?create=organization");
                }}
              >
                Create a site
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setAccessView("sign-in");
                  setShowSignIn(false);
                  navigate("/community/institutions/shcu");
                }}
              >
                Explore programs and locations
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setRegistered(false);
                  setVerificationAvailable(false);
                  setAccessView("verification");
                  setShowSignIn(true);
                  clearOutcome();
                }}
              >
                Preview missing access link
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                setAccessView("sign-in");
                setRegistered(false);
                setVerificationAvailable(false);
                setFirstName("");
                setLastName("");
                setAdultConfirmed(false);
                clearOutcome();
              }}
            >
              {accessView === "verification" ? "Request a new access link" : "Return to sign in"}
            </Button>
          )
        }
      />
    );
  }
  return (
    <>
      <ReferenceEnvironmentNotice />
      {renderPublicRoute()}
    </>
  );
}
