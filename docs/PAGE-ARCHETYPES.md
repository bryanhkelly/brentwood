# Brentwood V1 canonical page archetypes

Status: composition specification, not an additional application framework. Foundation candidate verified; archetype sources exist; flagship capture is curated (see FOUNDATION-READINESS.md). Keep design system implementation independent of routes, services, permissions and persistence. The application owns data and business actions. Do not add archetype screens solely to grow the capture matrix.

## Common anatomy

- ProductShell provides fixed product identity and navigation where appropriate.
- Exactly one PageFrame main landmark per full page. Name it from its primary heading when practical; use one h1 via PageHeader or RecordHeader. Embedded content is not another main or full page.
- PageHeader/RecordHeader supplies context, title, supporting copy and a single primary action where one exists. Use semantic landmarks and heading order.
- Use Stack, Inline, Grid and Surface for composition. Local navigation is separate from global navigation. Context rail is optional; collapse into normal reading order at narrow widths.
- Adaptive workspace: use `reading` for focused prose (48rem), `standard` for routine forms (64rem), `wide` for operational workspaces (112rem), and `dashboard` for role dashboards and analytical canvases (128rem). Wide and dashboard frames fill available space up to their cap, then center; standard frames remain start-aligned. Do not override geometry in consumers.
- Workspace preferences use `data-workspace-width` and `data-density` on the application root. The application owns persistence; narrow reading and form widths are not expanded by preference.
- DashboardLayout and RecordLayout dock their contextual rail at 56rem of allocated container width, not viewport width; at 80rem the rail uses its bounded 24rem maximum. Preserve primary-first reading order and use the existing StudioLayout for editor panes.
- QueryState and EmptyState represent loading, error and empty states. Button, Field, Input, Select, Textarea, ActionFooter, Drawer, ActionDialog and Notice supply common interaction behavior.
- Keep wide matrices and tables inside named scroll regions. Do not horizontally scroll the document at 320px. Retain readable labels, visible focus, accessible names, keyboard access and usable mobile controls.
- Record and action state is supplied by the owning feature. Do not infer permission, completion or success from visual decoration.

## Archetype inventory

| Archetype                   | Use                                                                   | Composition / next capability                                                         | Evidence                                                                                        |
| --------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Collection                  | Search/filter/sort/select/paginate people, sites, classes or programs | PageFrame + PageHeader + FilterBar + DirectoryTable; Drawer for small edits           | Existing administrative reference; responsive capture passed                                    |
| Record                      | Entity summary, related facts, history and allowed actions            | PageFrame + RecordHeader + RecordLayout + RecordFacts + DetailNavigation              | Existing applicant record; responsive capture passed                                            |
| Dashboard                   | Role-specific operational or executive overview                       | ProductShell + PageFrame + PageHeader + Grid + MetricCard + ReportChart               | Existing executive reference; responsive capture passed                                         |
| Master-detail               | Queue, conversations, review work                                     | Named list and detail regions; explicit selection and narrow-screen return navigation | Interactive + flagship queue/selected captures                                                  |
| Form                        | Create/edit a record or configure a setting                           | PageFrame + PageHeader + Field + Stack + ActionFooter; context tray for short edits   | Interactive + flagship capture                                                                  |
| Guided workflow             | Establish a site, onboard, configure an offering                      | PageFrame + progress + step content + actions; draft and navigation supplied by owner | Interactive + flagship capture; GuidedSetupShell remains experimental                           |
| Schedule                    | Appointments, class sessions, events and availability                 | Date range controls + calendar/list + contextual record surface                       | WeeklyAgenda + month/appointment stories; week/time-axis booking remain gaps                    |
| Instructional workspace     | Credit or noncredit class experience; lesson and activity delivery    | Class context, lesson navigation, media/content, activity tabs and progress           | Interactive + overview/activity/recorded captures; live meeting/provider gaps remain            |
| Assessment                  | Author, take, submit, review assessment or assignment                 | Prompt/content, answer controls, progress, submission and review                      | Learner attempt + submission review + authoring captures; app scoring policy remains outside V7 |
| Matrix                      | Attendance, grading, scores, scheduling                               | Named scroll region, semantic row/column headers, editable or read-only cells         | Score and attendance captures; spreadsheet engine not in scope                                  |
| Analytical report           | Evidence and metric exploration                                       | PageFrame + filters + ReportChart + exact-value tables, definitions                   | Interactive + flagship report/funding/print captures; owner intelligence pass remains           |
| Resource/document workspace | Curriculum, evidence and files                                        | Collection/record composition + document preview and resource actions                 | Library + preview captures; real upload/download remain app-owned                               |
| Conversation                | Messages, announcements and notifications                             | Collection/master-detail + conversation content + composer                            | Interactive + selected-thread capture; real transport remains app-owned                         |
| Editor studio               | Curriculum and assessment content, configuration and blueprints       | PageFrame + PageHeader + StudioLayout + Field + preview + ActionFooter                | Editor + assessment-authoring captures                                                          |

These are 13 initial page composition families, not a fixed ceiling. The source comparison identified editor studio as an additional family and split review as a specialized master-detail variant. Use credit-neutral terminology. Noncredit learning can have assessment, scores, attendance and progress. Avoid embedding academic policy in primitives.

## Delivery sequence

1. Reuse the existing collection, record and dashboard examples as the comparison baseline. Align the master-detail and form patterns with direct canonical composition. Exercise actual selection, edit, pending, validation, save and cancellation interactions using fictional data.
2. Prove guided configuration without requiring experimental wrappers. Introduce scheduling and instructional composition only where a capability cannot be expressed with the current public API.
3. Add assessment and matrix interaction patterns, then reporting/drilldown, resource and conversation patterns. Reuse canonical primitives instead of duplicating page-specific controls.
4. Expand flagship references only after their archetype is supported. Maintain one canonical component implementation and documented public maturity. No SDK, routes, database, partner branding or business-service integration.

## Acceptance per archetype

Record source revision, intended components, actual rendered evidence at 320/390/768/1280/1440px, keyboard and focus behavior, normal/loading/error/empty states where applicable, and the interactions executed. Review any new component against existing capabilities before adding exports. Maintain green clean-install/package/Storybook checks. Keep gaps explicit; a planned archetype is not a delivered implementation.
