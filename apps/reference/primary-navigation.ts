import type { Persona } from "./persona.ts";
import { routes } from "./routes.ts";

type Entry = (typeof routes)[keyof typeof routes];
type NavigationEntry = { path: string; label: string; icon: Entry["icon"] };
const named = (entry: Entry, label: string): NavigationEntry => ({ path: entry.path, icon: entry.icon, label });

/** Stable task-oriented destinations. The complete route catalog remains separate. */
export function primaryNavigation(role: Persona): readonly NavigationEntry[] {
  const home = named(routes[role], "Home");
  switch (role) {
    case "dashboard":
      return [home, routes.learning, routes.assignments, routes.calendar, routes.messages, routes.discovery];
    case "adult":
    case "olderAdult":
      return [home, routes.learning, routes.calendar, routes.messages];
    case "family":
      return [home, named(routes.familyRecords, "My Family"), routes.calendar, routes.messages];
    case "teaching":
      return [home, routes.myTeaching, routes.teachingQueue, routes.calendar, routes.messages];
    case "practice":
      return [home, routes.practiceTeaching, named(routes.offerings, "My offerings"), routes.calendar, routes.messages];
    case "facilitation":
      return [home, named(routes.liveRoom, "My Sessions"), routes.calendar, routes.messages];
    case "registrar":
      return [home, routes.enrollment, routes.calendar];
    case "siteHome":
      return [home, routes.people, routes.programs, named(routes.site, "Operations"), routes.calendar, named(routes.campaigns, "Communications")];
    case "intelligence":
      return [home, named(routes.scopedReporting, "Intelligence"), routes.geography, routes.impact, routes.calendar];
    case "platform":
      return [home, routes.calendar, named(routes.scopedReporting, "Intelligence")];
  }
}
