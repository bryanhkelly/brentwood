import type { Meta, StoryObj } from "@storybook/react-vite";
import { composeStory } from "@storybook/react-vite";
import * as Assessment from "./assessment.stories";
import * as Collection from "./administrative-collection.stories";
import * as Discovery from "./discovery-page.stories";
import * as Guided from "./guided-configuration.stories";
import * as Instructional from "./learner-class-page.stories";
import * as Landing from "./launch-studio.stories";
import * as LearnerHome from "./learner-home.stories";
import * as Record from "./organization-record-page.stories";
import * as Reporting from "./institutional-reporting.stories";
import * as Resources from "./resource-workspace.stories";
import * as Settings from "./settings-page.stories";

/**
 * Page Pattern Gallery: one representative page for each functional page pattern (docs/PAGE-ARCHETYPES.md),
 * composed from the existing reference story with its real exported page component and fictional data, so the
 * gallery cannot drift from the page it shows. Width follows pattern and geometry:
 *
 * | Pattern        | Geometry      | Width      |
 * | -------------- | ------------- | ---------- |
 * | Dashboard      | two-column    | dashboard  |
 * | Analytical     | single        | dashboard  |
 * | Collection     | single        | wide       |
 * | Record detail  | single / two  | wide       |
 * | Discovery      | single        | wide       |
 * | Instructional  | two-column    | wide       |
 * | Landing        | two-column    | wide       |
 * | Document       | three-column  | wide       |
 * | Form           | single        | standard   |
 * | Guided         | single        | standard   |
 * | Questionnaire  | single        | reading    |
 * | Editorial      | single        | reading    |
 *
 * The reference application records every route's pattern in apps/reference/page-patterns.ts and its
 * page-patterns journey fails when a route renders another width. Editorial has no product page yet; the
 * Section Gallery shows its section.
 */
const meta = {
  title: "06 Page archetypes/Page Pattern Gallery",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

type ComposeArgs = Parameters<typeof composeStory>;
/** Each source keeps its own args type; the gallery only renders the composed result. */
function gallery(story: object, source: object): Story {
  const Composed = composeStory(story as ComposeArgs[0], source as ComposeArgs[1]);
  return { render: () => <Composed /> };
}

export const DashboardPattern = gallery(LearnerHome.VisualReview, LearnerHome.default);
export const DiscoveryPattern = gallery(Discovery.Reference, Discovery.default);
export const CollectionPattern = gallery(Collection.VisualReview, Collection.default);
export const RecordDetailPattern = gallery(Record.VisualReview, Record.default);
export const FormPattern = gallery(Settings.Reference, Settings.default);
export const QuestionnairePattern = gallery(Assessment.VisualReview, Assessment.default);
export const InstructionalPattern = gallery(Instructional.PhaseOneWorkshop, Instructional.default);
export const AnalyticalPattern = gallery(Reporting.CommunityImpact, Reporting.default);
export const DocumentPattern = gallery(Resources.VisualReview, Resources.default);
export const LandingPattern = gallery(Landing.Overview, Landing.default);
export const GuidedPattern = gallery(Guided.VisualReview, Guided.default);
