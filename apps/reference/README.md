# Brentwood reference application

This private app is a thin, static consumer of the same exported React pages that Storybook and Becomuna use. The Vite alias resolves the public root export to its source for hot reload; it is not an alternate component entrypoint. The library's package-consumption tests remain independent. No runtime server, database, live API, credentials or real users. The demo only changes browser-local fictional data.

## Run

From the repository root with the pinned Node version and installed dependencies:

- npm run reference:dev
- npm run reference:test
- npm run reference:build
- npm run reference:preview
- npm run reference:browser (after build; launches its own preview). It runs twelve independent journeys, each in a fresh browser context with its own fixture setup; a failure is reported without stopping the rest, with evidence in `artifacts/reference-application/failure-<journey>.png`. `BRENTWOOD_REFERENCE_JOURNEYS=ask-integration,administration-routes` runs a subset.
- npm run reference:deploy (requires configured Cloudflare deployment authorization)

The static output is apps/reference/dist. Hash destinations preserve refresh and back/forward on a static host. The separate Wrangler target is not the Storybook worker. No deployed URL is claimed until verified.

## Social sharing

Public class links use the existing hash route. Copy, email, SMS, QR and native sharing remain available. Branded crawler-facing PNG cards and their deployment pipeline are deferred on `deferred/social-card-build-deployment` because the hosted build lacks Chromium system libraries. The normal reference build is browser-independent; Cloudflare Git builds deploy it directly. Browser acceptance remains in GitHub CI.

## Permanent fictional ecosystem

The existing organization directory/record, Discover, registration, My Learning, Class, site class directory/record, registrar placements/capacity, website program projection and national home intelligence now consume shared fictional records. The existing digital-skills Class is the Phase 2 initiative, not a duplicate offering. National Denomination is intentionally generic. Use grades 6–12, not K–12. Direct free noncredit enrollment, guardian consent and institutional application review are interactive synthetic workflows. National leadership completion requires a separate knowledge check, review and issuance through the existing completion and credential views. Public digital-skills registration honors launch enrollment availability; existing registrar application placement remains an explicit separate simulation. This initial extension does not replace the existing launch-controlled pilot, independent educator workflows or formal school experience. Do not infer institutional partnership, actual attendance, credential issuance or production authorization from local state.

## Initial reconciliation

- Brentwood: page-consolidation revision e80b2ec8ccec2754382f78909cfef932814f6858; reuse ProductShell, LearnerDashboardPage, MyLearningPage and LearnerClassPage. Extract the existing pilot lesson fixture from learner-class-page.stories.tsx; do not create competing page implementations.
- CAN OS: src/routes/learn.my-courses.tsx retains noncredit activity and registration management; src/routes/class_.$classId.tsx and src/routes/home.tsx are retained catalog sources. This slice uses native Class; no separate credit/noncredit application.
- Becomuna: apps/web/src/app.tsx consumes the canonical Brentwood shell, uses production React Router and authentication; do not import its runtime. The route map is limited to three existing catalog entries.
- Launch Studio: CAN OS src/routes/launch.index.tsx uses authorized Site selection; Becomuna apps/web/src/app.tsx lazy-loads launch and website brand/template routes. Recover these in the next slice, not a new wizard.
- CAN OS Demo: recovered the exact deployed source via Netlify, [academy-union-core at 61ae3ab](https://github.com/bryanhkelly/academy-union-core/tree/61ae3ab632ccf44b69470f560a971f1c7dcbcab9). Use src/lib/portals.ts (19 portal definitions and navigation), src/lib/portal-context.tsx and portal-session.ts (operator versus simulated persona and session state), src/lib/learning-data.ts (course/teacher/student relations), src/lib/prototype-workflow-store.ts (cross-module workflow events), and src/routes/_shell (connected route family including teacher detail, student detail, learning, teacher studio, reports, communications, launch center). Recover navigation and scenario behavior, not the legacy Sidebar or competing UI. Its server-rendered TanStack harness is not suitable for verbatim static reuse; adapt the route and data definitions to the existing Brentwood shell. Reconcile old course/section semantics to native Class and do not treat fictional mastery or permission labels as production facts.
- Newer CAN OS Demo deployment: [can-os at 04a9361](https://github.com/bryanhkelly/can-os/commit/04a93612ef9ae2013695798194641882e9a33446), the deployed Launch Studio with saved drafts and workspace updates. Inspect this exact revision alongside current CAN OS and Becomuna before wiring Launch Studio.

## Status

The current implementation candidate connects learner, staff, guardian, registrar, institutional, independent-educator, marketplace, communications, Launch Studio and intelligence experiences through browser-local fictional state. The browser suite exercises the major operational transitions and their downstream projections. This is not yet accepted product completion: every retained capability and page identity still requires explicit disposition, exceptional-state and adaptation review, production API/SDK reconciliation, independent exact-revision review and integration-owner acceptance. No actual API coverage, production persistence integrity or authorization is verified by this simulation. Production contracts must be reconciled with the generated SDK before declaring integration readiness.

## Interaction contracts (simulation adapters)

Becomuna is the sole authority for business contracts: entities, queries, commands, permissions, validation and invariants. The reference operation modules do not define them. Each simulated command (`interaction-contract.ts`) records the Becomuna OpenAPI operation it simulates, or the exact gap, plus simulation-only roles, typed outcomes (`applied`, `unchanged`, `rejected`) and the workspaces whose projections change. Pages execute the adapter and derive availability from it, so a production SDK adapter can replace the simulated `apply` without redesigning pages. Where an adapter disagrees with Becomuna, Becomuna is correct.

Migrated families: distributed Class (`distributed-class-operations.ts`), Program Class and pilot curriculum (`program-class-operations.ts`) and enrollment (`enrollment-operations.ts`). `reference-contracts.ts` registers them.

### Reconciliation with Becomuna

Run `npm run reference:sdk` with a Becomuna checkout at `../becomuna` or `BECOMUNA_REPO` (fetch it first). It reads `packages/contracts/openapi/openapi.json` read-only at the pinned `sdkReconciliationRevision` and at `origin/main` (or `--current <ref>`):

- Reference → Becomuna: fails if a bound operation is missing, or its method or path differs at the pin or has drifted on current main.
- Becomuna → Reference: reports every operation without a reference binding, grouped by tag (`--list` for detail). Each needs a disposition: bound, intentionally not user-facing, or a missing product experience.
- Without a checkout it exits non-zero and reports that reconciliation was not performed.

Not yet covered: request/response schema conformance (Becomuna's generated `@becomuna/sdk` types are in a private, unpublished package), queries, and behavioral equivalence through shared acceptance scenarios. Those need owner decisions on how the reference app consumes Becomuna contracts.

Recorded gaps for the API reconciliation owner:

| Adapter                               | Binding                           | Gap                                                                          |
| ------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------- |
| `distributed-class.release-to-region` | partial `deployOffering`          | No operation releases a curriculum version to a regional jurisdiction.       |
| `distributed-class.adopt-locally`     | gap                               | No local adoption of a regional release; `adoptCurriculum` is Class-scoped.  |
| `distributed-class.confirm-site`      | partial `getLaunchReadiness`      | Readiness is readable; no command confirms a Class delivery site.            |
| `distributed-class.record-assessment` | partial `scoreAssessmentResponse` | Scores are per response within an attempt; no direct Class assessment total. |
| `pilot-deployment.adopt-curriculum`   | gap                               | No deployment-level curriculum adoption.                                     |
| `pilot-enrollment.leave-waitlist`     | gap                               | No operation withdraws a waitlist entry.                                     |
| `after-school.approve-placement`      | partial `enrollInClass`           | No decision operation approves a guardian-consented placement.               |

## Acceptance

Run existing Brentwood checks without relaxing gates, then reference build and tests. The browser journey test checks single shell/main, navigation, completion, dashboard progress, persisted notes, reload, reset and external-network isolation; it captures full application PNGs. A passing test run is required before claiming acceptance. Compare each new route with actual source and the canonical catalog before adding it. Preserve Storybook sections and product-page ownership. Changes to tokens, components and page exports must appear in both consumers without copies.

## Connected role expansion

Reuse the existing staff Class story fixtures (`pilot-teaching.ts`) and canonical staff Class, teaching and family dashboards. The reference switcher follows the recovered demo portal model with explicit learner, instructor, facilitator and guardian views. Class attendance and draft scoring use the same local state across routes; guardian summary shows session attendance, not official daily attendance. Instructor profiles reuse PersonProfilePage. These are limited synthetic role projections, not a permission system. Other legacy personas remain to be reconciled against the canonical catalog.

## Product assembly expansion

The route catalog now connects administrative and shared experience families using their existing exports; registration and registrar capacity share state, as do class records and rosters. Launch Studio uses the extracted existing Storybook composition, not a newly designed wizard. Its fixture-local lifecycle is not yet linked to site state. Empty official learner records are intentional in the initial noncredit pilot. Scope remains a synthetic pilot; additional ecosystems, remaining catalog routes, mature Launch Studio and intelligence integration are outstanding. No live API or database connections.

## Extended existing experiences

Promoted existing Storybook compositions into shared reference fixtures (not production library exports), preserving their test stories. Executive, geographic, funding, community impact, analytical and operational reports; platform administration, professional services, campaigns, assistant, curriculum, instructional media, scoring, profile editing and collaboration are routed from the same shell. Report fixtures retain illustrative aggregate datasets separate from the pilot; the promoted interactions are not yet synchronized with the pilot ecosystem. Classroom Connect uses the existing instructional media archetype and is not proof of live meeting integration. Dedicated web/brand workflow and remaining catalog capabilities still require recovery. No runtime network dependencies or production credentials.

## Website and Launch Studio reconciliation

Recovered source: CAN OS deployed revision `04a9361`, `src/routes/site-website.tsx`, `src/domain/site-local-content.ts`, `src/domain/site-theme.ts`; Becomuna `apps/web/src/pages/website-brand-page.tsx` and `apps/web/src/components/website-content.tsx`. Adapted the existing draft/preview/approval/publication sequence using Brentwood controls; legacy theme identifiers are retained as selections, not styling overrides. The local public preview displays pinned faculty content, and website publication is separate from enrollment. Launch milestones and site name use shared browser state. This is not full template rendering, media consent, domains or preview grants, nor real publishing. Existing Storybook launch fixture continues to work independently.

The same WebsiteBrandExample is now a Storybook story, preserving the single implementation and making the editor independently inspectable. The browser journey exercises Launch Studio readiness, saved website approval, publication, reload, separate enrollment activation and registration navigation.

The template picker recovers the seven structural layouts from CAN OS `src/domain/public-site-templates.ts` and `src/components/launch-studio/WebsiteTemplateGallery.tsx`. The separate seven site-type template contracts are from Becomuna `packages/database/schema/forward/0015-ws06-launch.sql`. Both selections are pinned in each local revision; the existing Brentwood SelectionCard renders the recovered geometry. This is a structural selection and saved content preview, not yet the production themed renderer.

## Level 0 login entry

A fresh tab begins at the canonical account page. Select a fictional persona and use the displayed demo access code, or use an example.test address to exercise the fictional access-link and verification journey. Personal registration validates an adult acknowledgement and fictional identity, then enters the existing learner workspace with browser-local preferred-name and sign-in-email preferences; it does not enroll the learner or create a production identity. Site creation opens **Create organization** after site-leader sign-in; created organizations add their own sites, and each site has its own Launch Studio. Created organizations can be corrected and archived once their sites are archived, then reopened; any site except the Community Learning Center, whose name comes from its launch, can be renamed and retyped while active. Its time zone stays fixed because Class schedules are pinned to it. Public discovery opens the existing institutional profile. Session storage preserves the simulation on reload; sign-out clears the simulated session. Deep destinations remain behind the entry gate. The persona switcher remains an explicit test-persona selector, distinct from simulated authorization. Organization administration (correcting and archiving organizations and sites, People directories, staff invitations, Launch Studio and faculty host sites) derives from records: the actor that established an organization, active Site leader grants, and the platform administrator. Active created Site leaders appear in the switcher and work only within their grants; deactivating their access removes it. A created staff member acting in a workspace keeps their own per-person data under a role-qualified key (`teaching:staff-N`, `siteHome:staff-N`): their name, initials or uploaded photo, account settings, notifications and conversations, never the seeded persona's. This is simulated, not production authorization. Browser assertions cover entry, invalid input, missing-link recovery, registration and verification, session reload, public discovery, site creation, mobile layout, sign-out and deep-link reentry. Independent review and deployment acceptance remain separate.

## Program and Class setup

Creating a program now leads to a persistent planning record with its own guided curriculum and Class setup at `/catalog/setup?program=<id>`. The setup adopts a published institutional or authored curriculum version, pins the Class version, and saves delivery, capacity, instructor and notes through the existing shared state. Program-scoped drafts survive reload; a missing program deep link has an explicit recovery state. A configured Class appears in the Programs, Classes and Deployments projections without changing the existing pilot’s curriculum adoption, pin or delivery plan. Later curriculum adoption retains the existing Class pin. Configuration alone does not publish the program, open registration or grant operating authorization.

For a direct-registration Program with a valid schedule, the setup now supports explicit publication and separately opening registration. Published records join the shared offering projection for adult discovery, public details, personal registration and Classes, account records, home measures, exports, calendars and reporting. Registration creates a fictional personal placement with a working personal-Class route; its scheduled calendar entry and the teacher portfolio retain the pinned curriculum version. Closing registration preserves existing learners’ access while preventing new personal registration. Registration counts combine institutional placements with distinct fictional personal workspaces.

Only direct-registration Programs can publish through this setup; guardian-managed and application-based profiles continue through their existing journeys. Published Program save/share actions use the same shared offering projection across discovery, public and personal Classes, calendars and operational views. Public links contain only class metadata; recipient-scoped in-app recommendations and saved IDs survive browser-local restoration. All publication, enrollment and operational state is fictional and browser-local, not production authorization, persistence or deployment.

## Independent educator reference journey

Jordan Williams remains the classroom instructor. Marcus Johnson is a separate independent educator persona with his own practice, affiliations, profile, curriculum, offerings and earnings. The site leader can invite Marcus to an independent faculty agreement; Marcus accepts, publishes his own curriculum using the existing editor, submits a Class proposal, obtains site approval and publishes the Class. The version is pinned, and the published Class is projected into the existing directory and instructor profile. All state is fictional and browser-local; the existing pilot teaching assignment remains separate. Faculty relationships, agreements, proposals, licensing orders and opportunity distribution now work at any registry site, including sites created in the application (December 14); they are not a commercial marketplace, payment integration or sponsor application.

The independent practice dashboard now uses the shared dashboard layout, shortcuts, preview list and timeline. The faculty directory uses the canonical people directory. A published class exposes native registration, class administration and instructor workspace views, with independent browser-local enrollment and attendance. No custom styling or external UI components are used.

Marcus has a separate curriculum library and can create, search, edit and publish additional courses with the same Brentwood page and authoring composition used by institutional operators. His authored courses and versions are independent of the institutional library. Institutional courses and Programs belong to an organization: each organization has its own curriculum library (the community keeps `/curriculum`; created organizations use `/organizations/:org/curriculum`), a Program is created for one organization the actor administers, and its Class uses only that organization's curriculum and sites.

Independent educator offerings now form a portfolio with separate host site, curriculum version, schedule, capacity, tuition, registration and attendance per Class. The site leader can switch between two fictional host sites and review proposals independently. Paid checkout and production settlements are not yet implemented.

Faculty commercial agreements are versioned fictional offers with explicit educator acceptance. Community, revenue share, facility rental, contracted and sponsored terms are supported. Each newly proposed Class pins its accepted agreement. Paid registration simulates collection and enrollment, and the site can simulate settlement when the allocation is nonnegative. The earnings and site views distinguish potential tuition, conditional compensation, collected tuition and settled allocations. No money, payment details, external sponsorship or real contract is involved.

The curriculum marketplace demonstrates publisher listings of immutable course versions, one-time site-specific fictional licenses, withdrawal without revocation, and publisher settlement history. A center license may be pinned as supplemental curriculum to the existing institutional Class, where Jordan can view the read-only version through Resources. Any other registry site can acquire licenses; pinning to a Class remains with the center's pilot Class. All licensing and fee activity is synthetic and browser-local; no live checkout, legal rights, or backend enforcement is implied.

Marketplace purchases use the existing InstitutionalPurchasingPage composition with the selected site and version, rather than a second custom checkout. The reference simulates acquisition and entitlement together; the canonical production integration is still separate.

## Reference design compliance

Run `npm run reference:design` to reject direct application-owned style overrides, private component imports, local stylesheets and native presentation controls that bypass Brentwood. The audit traverses imported fictional fixtures and reports inherited findings in `artifacts/reference-design-compliance.json`. Both direct violations and inherited findings now fail the CI gate. The prior 18 findings were addressed using canonical components and removal of a shadowed legacy route fallback. Standalone Storybook-only fixtures are outside this reference-app audit. Semantic markup inside the owning canonical components remains legitimate. This gate does not replace rendered visual or accessibility review.

Sponsored opportunities connect network curation, site distribution, local nomination, educator application, local endorsement, explicit external referral, fictional sponsor outcome and deployment to an existing published Class. The OpenWorks example links to the external sponsor website without submitting data or implying a real partnership. The second fixture and newly created opportunities are synthetic native-application scenarios. One fictional educator can apply through each participating site; no production sponsor integration, funding allocation or legal commitment is represented.

Independent professional services reuse ProfessionalServicesPage with caller-supplied service options, scope, deliverable and fee. Marcus can publish/withdraw fixed-fee virtual services, and three fictional clients can request, schedule, review and simulate settlement of independent engagements. Marcus accepts and records delivery in the provider view. Scheduling prevents duplicate reservations of the same synthetic appointment slot. Earnings distinguish service pipeline and simulated settlement from class and licensing revenue. No live booking, payment, contract or production role enforcement is implied. Site-specific facilities, real calendar conflict checks and external business CRM integration remain outside the fixture.

Pilot verification: reference-application CI run 47777021788 passed the reference design audit, state tests, build and browser suite at 64a7258. This is not full SC-01/02 acceptance. The follow-up corrects the public enrollment gate and adds a synthetic leadership knowledge check, reviewed completion and award to the existing completion workflow. Regional local enrollment work is preserved. The distributed Local Congregation scenario now separates confirming site readiness from assigning a facilitator (the seeded instructor or any active Instructor or Room facilitator, replaceable after assignment); either guarded action may persist first, but registration remains closed until both are complete and a site leader explicitly opens registration. Closing registration blocks new enrollment without removing the represented learner’s Class access or evidence. The scenario records each registered learner’s attendance and 0–5 assessment after the pinned activities are complete, reviews completion per learner, and reconciles readiness, attendance, assessment and reviewed completion across national, regional and local reporting. Additional distributed Classes and independent acceptance remain outstanding.
