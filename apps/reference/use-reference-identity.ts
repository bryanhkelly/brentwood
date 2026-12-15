import { useEffect, useState } from "react";
import { readPersona, routePersona, type Persona } from "./persona";
import { resolveRoute } from "./routes";
import { currentPath } from "./reference-navigation";
import { referenceSession } from "./reference-session";

/** Selected fictional identity and its session-local continuity. Not an authorization grant. */
export function useReferenceIdentity() {
  const [persona, setPersona] = useState<Persona>(() => {
    try {
      return routePersona(resolveRoute(currentPath())) ?? readPersona(referenceSession.readPersona());
    } catch {
      return "dashboard";
    }
  });
  /** Test-persona selection of a specific staff member in the instructor workspace; not an authorization grant. */
  const [actingStaff, setActingStaff] = useState<string | null>(() => {
    try {
      return referenceSession.readStaff();
    } catch {
      return null;
    }
  });
  /** A created learner signed in to the adult learner workspace; their own data is shown. */
  const [actingLearner, setActingLearner] = useState<string | null>(() => {
    try {
      return referenceSession.readLearner();
    } catch {
      return null;
    }
  });
  useEffect(() => {
    try {
      referenceSession.writePersona(persona);
    } catch {
      // Persona continuity remains available in memory.
    }
  }, [persona]);
  useEffect(() => {
    try {
      referenceSession.writeLearner(actingLearner);
    } catch {
      // Acting identity remains available in memory.
    }
  }, [actingLearner]);
  useEffect(() => {
    try {
      referenceSession.writeStaff(actingStaff);
    } catch {
      // Acting identity remains available in memory.
    }
  }, [actingStaff]);
  return { persona, setPersona, actingStaff, setActingStaff, actingLearner, setActingLearner };
}
