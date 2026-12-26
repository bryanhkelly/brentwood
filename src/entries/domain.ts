/** Domain: education-specific compositions. Imports core, patterns and domain.
 * `scripts/check-component-boundaries.mjs` enforces that every statement here exports a module of this layer. */
import { registerDomainStrings } from "../components/ui/domain-strings";
registerDomainStrings();
export * from "../components/workspace/rubric-score-fields";
export * from "../components/workspace/instructional-media";
export * from "../components/workspace/learner-class-page";
export * from "../components/workspace/education-records";
export * from "../components/workspace/facilitated-learning";
export * from "../components/workspace/room-supervision";
export * from "../components/workspace/instructional-knowledge-check";
export * from "../components/workspace/staff-instruction-pages";
