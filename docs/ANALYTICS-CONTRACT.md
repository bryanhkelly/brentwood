# Becomuna intelligence presentation contract

Inspired by Hadalian Atlas's dashboard contract; adapted to Becomuna's learning and institutional reporting needs. The design system renders caller-owned evidence and does not calculate business measures or authorize disclosure.

## Every displayed metric

| Field | Required meaning |
| --- | --- |
| Definition and unit | What is measured; counts, rate, currency, duration; rounding and display format |
| Population | Eligible learners, sites, programs or records; explicit inclusion and exclusion |
| Aggregation | Distinct count, sum, average, ratio, or other owner-defined method |
| Scope | Authorized organization, geography, site, program and audience |
| Time | Reporting window, time basis and timezone |
| Freshness | As-of time or refresh cadence, including stale or incomplete data |
| Evidence | Source definition, provenance and verification state where available |
| Missing values | Unavailable is distinct from measured zero and excluded records |
| Comparison | Comparable baseline, unit and direction; rate changes in percentage points when appropriate |
| Target | Explicit source-defined target, period and units; never implied by a bar |
| Drilldown | Owner-provided authorized destination or exact-value disclosure |

## Dashboard composition

Keep the page frame stable: title and scope; reporting period and freshness; three to six primary measures; trends and breakdowns; geographic or operational drilldown; definitions and evidence. Use existing PageHeader, FilterBar, StatCard and ReportChart. Use a hero metric selectively. Exact values are always available in the analytical and print views, and may be disclosed on an executive overview. Use semantic colors only when an actual state or interpretation warrants them; a numerical increase is not inherently positive. No real evidence is claimed in Storybook examples.

## Boundaries

Business definitions, aggregation, role visibility, evidence lineage, access enforcement and export authorization belong to the application/database/API. The design system supplies consistent visual representations and interaction contracts only.


## Typed shared measure context

The public type-only ReportMeasureContext identifies a measure, definition, unit, population, aggregation, scope, period, time basis, as-of date, source, verification and missing-value meaning, with optional comparison/target basis. StatCard, ReportChart and GeographicEvidence accept this same optional context. Headline cards display a compact scope/period/freshness summary (no nested interactive elements); detailed charts, geographic views and print presentation use the same internal facts renderer. This additive contract preserves existing simple metrics and caller-owned formatting and does not silently derive or validate business values. When a measure varies by period/scope, provide the matching context and values together. The document composition can use the same chart print presentation. Use owner-supplied record destinations and evidence references for drilldown; the design system must never invent a join or source identity. No new public runtime export.


## Institutional families and evidence progression

Use the existing national executive and geographic opportunity compositions plus the institutional reporting reference for national partnerships/funding and community impact. Shared presentation contracts apply across all four. An observation leads to a trend or regional breakdown, then scoped underlying records and source definitions. The funding and impact references demonstrate this path with reconciled fictional evidence rows, owner-supplied IDs and distinct financial/outcome semantics. The impact document reuses the same data and definitions with the chart's exact-table print presentation. Source access, real identifiers, pagination, suppression, signed report versioning and authorization remain application responsibilities. Never infer financial disbursement from a commitment or unique learner reach from completed engagements.


Compact interactive views disclose full measure definitions and evidence on demand. Print always includes the independently rendered definitions, irrespective of the screen disclosure state. Detailed definitions retain label/value grouping across pages.

## Comparative time series

The existing trend chart accepts up to three optional comparison series. The primary and comparison series must use identical ordered period IDs and labels and the same measure units. Supply stable comparison order across views; do not silently reorder a series. The chart validates every observation against its value format and explicit shared axis, including comparison observations. Null observations remain gaps. Color plus line dash distinguishes the series; the exact-value table has a separate named column per series, including in print. Dates are still caller-supplied aligned category periods, not a continuous temporal axis. No query, period alignment or interpolation is performed in V7.

## Signed measures and comparable metric trends

Use explicit signed-count, signed-decimal, signed-usd or percentage-points formats for signed variance and change measures; ordinary count, USD, rate and duration retain their nonnegative validation. Percentage points are bounded to ±100. Signed observations are accepted only for comparison and trend charts, not additive partitions, funnels or attainment ratios. Signed chart domains include zero and all observations, including comparison-series values; a supplied upper bound must be nonnegative and contain every value. A zero reference line is shown; sign is numerical, not automatic business severity. Negative and missing values remain distinct in exact tables and print.

For comparisons between metric sparklines, pass the same explicit domain tuple in source units. Bounds must be valid, increasing and contain all observations; invalid scale or data is not plotted. The shared scale is visible and included in the accessible summary. The default independent observed-range behavior remains compatible for standalone trend metrics.

## Column comparisons and reference marks

Comparison charts accept an optional vertical orientation for short, ordered sets of up to twelve categories; the existing horizontal default remains appropriate for rankings and long labels. Use zero-based bar geometry. Trend and comparison charts accept up to two caller-owned references, at most one target and one benchmark, in the same source units as the plotted measure. Reference values are validated against the format and any explicit axis maximum. Signed domains include references; other automatic domains expand to include them. Target and benchmark styles are distinct in both line pattern and color, and their names and exact values remain available in text and print. References are not observations, do not replace missing data and never imply automatic business severity. All-zero observations may still be plotted against a nonzero reference. When no observations exist, retain the unavailable state. The chart does not calculate targets or benchmarks.

## Grouped comparison and normalized composition

Comparison charts accept the same aligned comparison-series contract as trends: identical ordered category IDs and labels, same source units, up to three comparison series, and null distinct from zero. Grouped bars do not stack unrelated measures or imply an additive total. Horizontal grouping uses more row space as series count increases; vertical grouping remains intended for short category sets. Stable owner-supplied series order controls visual identity.

Stacked charts may opt into normalization="share" for reconciled nonnegative additive partitions. Each nonempty row is rendered against a fixed 0–100% axis; plotted values are presentation-only shares of the supplied total, not new business aggregation. Source amounts and rounded shares remain visible in the exact-value table and print. Zero-population shares are unavailable, not zero. Do not normalize rates or ratios, signed data or unreconciled partitions. The owner must attest that the categories are mutually exclusive and collectively exhaustive.

## Bullet metrics and chart narrative

StatCard's optional target.bullet accepts a zero-based shared maximum and optional benchmark. Actual, target and benchmark must use the same nonnegative units and fit within the scale. The actual bar is proportional to the shared maximum, not capped at the target; a solid target marker and dashed benchmark marker remain distinct. Missing actuals retain the reference context without rendering a measured zero. All values and scale endpoints are readable without color or interaction. Do not infer favorable or unfavorable performance from the direction of the measure.

Trend milestones are limited to four unique existing period IDs. Their numbered vertical marks correspond to an ordered textual list with the period, event and optional detail, visible in print. Milestones show timing, not attribution; all event descriptions and analytical observations are owner supplied. The optional ReportChart observation is a concise, evidence-supported statement, not a business calculation. No new analysis engine or duplicated rendering adapter is introduced.

## Analytical correctness and comparable presentation

Use seriesOrder for stable slots in comparative trends and grouped charts as well as partitions. Reserve "primary" in slot zero, then supply the complete family order, including series absent from a filtered view. Legends, line patterns and bar marks use the same reserved slot. Explicit axisDomain=[minimum,maximum] is supported for comparison and trend charts; it must include zero, every observation and every reference, and cannot coexist with axisMax. Percent domains remain 0–100. Both bounds are shown in text. The source measure context unit must exactly match the chart format (default count); normalized views retain the source unit even when the plot displays shares. Normalized hover details expose both source amount and share. Measured zero can be plotted with a nondegenerate baseline in bar and trend charts; zero-total composition has no share and is described as such. Missing values still do not constitute observations.

## Signature headline metrics

StatCard retains the original label/value and free-text comparison contract. For a structured comparison, supply current, prior, basis and format in the same units as the headline value. The design system displays prior value, absolute change and, for eligible positive-baseline non-rate measures, relative change. Relative change is rounded to one decimal and is unavailable for a zero or negative baseline; percentage rates use percentage-point change rather than relative change. Missing prior or current values produce an unavailable comparison. Caller supplies the meaning/tone; direction alone does not imply success. Target presentations include a numerical gap (above, below or at target), separately from attainment. Compact emphasis uses the existing metric typography role with a smaller token and panel inset. No separate KPI component, business aggregation or authorization is introduced.

## Controlled analytical exploration

ReportChart optionally accepts interaction={selectedId,onSelectionChange,onInvestigate,selectableIds}. The owner controls focus, scope, investigation and permissions. IDs refer to categories, periods or stacked rows already supplied to the chart. Optional selectableIds restricts actions to authorized rows. Native exact-value table buttons expose pressed state, keyboard activation, clear focus and explicit investigation. A focused ID outside the visible/allowed data is described as unavailable; the chart never silently changes scope. Focus changes visual emphasis without altering values, ordering, domains or population totals; trend charts mark the selected period. Focus and investigation are separate actions. Print preserves all authorized source rows without interaction controls. The owner must provide equivalent query context and return navigation for investigations, including preserving period and segment filters. The analytical report reference demonstrates synchronized scope controls, a focused comparison, scoped headline measure and an illustrative source-record investigation with a return path.

## Ranked comparisons and coordinated panels

Optional comparison ranking is ascending or descending by the primary measure, within the supplied authorized categories only. It reorders the plot and native exact-value table together, including aligned comparison series. Equal primary values share competition rank (1, 1, 3); measured zero is ranked, unavailable values are placed last and unranked. The source order is retained for ties. The order is explicit and announced through aria-sort and a visible description; applications control the requested order. No cross-population ranking or new business computation is inferred. The analytical report reference shares one selected region, period and comparison order across a count comparison, a completion-rate comparison and scoped headline metrics. Focus retains peer context, and completion uses the sum of completed participants divided by the sum of participants, not a mean of regional rates.

## Analytical tables and small multiples

Comparison specs may opt into tableDetail.bars, tableDetail.changeFrom (an existing comparison-series ID), and tableDetail.targetGap (requires an existing target reference). Bars require a fixed complete domain, a nonnegative explicit axisMax, or the inherent 0–100 percent scale. Signed bars require axisDomain and draw from the zero baseline. Null has no bar; measured zero retains the track and baseline. All delta columns display current minus reference, use source-unit changes (percentage points for percent), and remain neutral unless the application provides separate business interpretation. Values and ranks remain available in print; supplemental marks are hidden. ReportChart visualization="table" suppresses the plot, retains the canonical native table and interactive actions, and always exposes exact values. The analytical report reference demonstrates table-first completion performance alongside participation, and a separate comparable regional trend composition reuses ReportChart with a shared 0–150 scale and aligned periods. These are presentation options, not a new table component or aggregation engine.

## Geographic intelligence and fixed analytical color bands

GeographicEvidence accepts an optional colorScale with a sequential four-break scale (measured zero plus four increasing positive bands), or diverging two-break scale (two negative bands, zero, two positive bands). Supply a declared source-unit format, meaningful normalized measure or signed difference, fixed bounds and basis. Percent coverage and percentage-point gap are the reference examples. Do not use area shading for raw counts where geographic area would bias interpretation; the market scorecard separately ranks absolute counts. Bounds must include every measured observation; incompatible metadata, invalid bounds or out-of-range values disable quantitative coloring with a visible notice. Stable palette colors are derived from existing analytical tokens, not semantic success/danger colors. Missing values have a distinct hatch and exact textual state; measured zero has its own band. Selection is an outline independent of quantitative color. Geometry is supplied by the owner; areas without supplied paths remain in the accessible table. Pointer activation of mapped regions and native table selection request the same controlled scope, and the reference synchronizes map measure, geography, scoped metrics and ranked market opportunity. The schematic fixture is not real geography, a demand model or production evidence. Print keeps exact values and bands while hiding selection controls.

## Analytical heatmaps

ReportHeatmap displays an owner-supplied rectangular matrix with stable row and column IDs, aligned exact values, one measure definition and one shared ReportColorScale. The same fixed-band validation and label calculation serve geographic evidence and heatmaps. Sequential bins represent nonnegative measures; diverging bins represent signed differences. A heatmap supports up to 30 rows and 12 columns; larger datasets must be segmented by the application. Invalid dimensions, duplicate axis IDs, incompatible units and out-of-range values are rejected rather than rescaled. Measured zero and missing observations have distinct bands and exact visible text; the native table retains semantic headers and contained horizontal scrolling. Optional controlled cell selection exposes native button names, pressed state and clear focus. Selection changes the outline rather than the encoded value. Print retains source values and textual band definitions without interactive controls. Stories cover a sequential completion matrix, signed gap matrix, invalid input and print. Applications own aggregation, authorization, filter state and evidence retrieval.

## Versioned institutional reporting and disclosure

Decision-grade compositions supply the shared measure context including an owner-assigned immutable definitionVersion. The version is optional on generic metrics, but required on every measure block of ReportDocumentView. A report snapshot identifies its schema version, report ID, revision, scope, period and as-of date. The canonical document renderer composes StatCard (including targets), ReportChart and narrative blocks; duplicate block IDs, unsupported versions, absent definition versions and mismatched scope/period/freshness are rejected. The renderer neither issues nor persists reports. A caller must supply authorized data and must not put withheld numeric values in the view model.

The institutional funding reference distinguishes commitments, disbursements, benefit allocations, utilization and partner delivery rates. Delivery evidence names accepted and due deliverables; portfolio rates must use summed numerators and denominators, not an unweighted average. The impact reference distinguishes engagement completions, deduplicated reach, outcome records and feedback responses. All example data is fictional. An unavailable selected scope withholds the results until the owner supplies a valid scope or the user explicitly clears the selection. No authorization inference occurs in the renderer.

In the institutional reference, measured zero, unavailable observations and withheld disclosure are distinct in evidence tables. Suppressed observations carry no numeric value and cannot be investigated. The chart renders null without plotting a value and discloses the limitation; this is a composition-level pattern, not yet a universal per-point disclosure-state contract for every chart or geographic renderer. Applications own suppression, complementary suppression, authorization, aggregation and evidence retrieval.

Legacy reconciliation: CAN OS report-target-attainment and report-ranked-comparison consolidate into StatCard and ReportChart respectively; report-metric-definitions maps to shared versioned measure context; report-site-filter and provider-report-filter-bar map to controlled filters and explicit unavailable-scope recovery; report-document maps to ReportDocumentView. The former standalone period comparison name was not located; the existing aligned comparison-series and structured metric comparison contracts cover the presentation pattern. No claim of full legacy route parity is made.


## Intelligence workspace composition

ReportWorkspace composes the existing metric, chart, table and drawer primitives into one presentation-only report shell. The owner supplies the permitted sections, measures, period, scope, visual specifications, filter controls and callbacks. A focused visual uses the same specification and interaction contract; returning to the report retains the caller's selection. Definitions and source lineage are disclosed on demand. ReportMatrix supports supplied hierarchical rows, independent expansion, typed measure formatting and optional shared selection; owners provide aggregate and subtotal values rather than summing rates or distinct counts. Chart pointer selection uses the same authorized category IDs as exact-value keyboard controls. No new query engine, history, permissions or business aggregation is implemented by the library. The reference snapshot uses offering and site comparisons backed by fictional operational records; historical examples remain explicitly separate. The SHCU executive and participant work in PR 41 is intentionally not overwritten. Further work includes coordinated role adoption, historical evidence, context-preserving record drill-through, advanced slicers, export, additional visual types and visual/browser acceptance. Ask integration is excluded by owner direction.

ReportMatrix supports local sibling sorting by a supplied measure, with unavailable or invalid observations always last and owner-supplied totals pinned after the groups. Sorting changes neither group membership nor aggregate values. The current reference national report retains its offering and funding-site filters when switching report families; aggregate investigation uses an in-place drawer, not a new authorization or fabricated record query. Closing a drawer returns to the same analytical state.

### Historical reference evidence

The reference archive contains 12 closed cohort months (December 2025–November 2026), two national initiative program families, dated fictional registrations and activities, and reviewed completion decisions. It is independent of mutable current pilot records; no actual institutional result or live activity is inferred. The selected period recomputes distinct person IDs, not summed monthly distinct counts. Comparison requires a complete adjacent equal-length prior period, and completion rates are withheld below five distinct participants. The workspace supports multi-program slicing, monthly visual focus, evidence inspection and explicit-domain matrix data bars; period totals do not silently change on visual focus. The library only presents owner-supplied values, comparisons and trends. Do not treat a generated archive as production history or as evidence of SHCU activity.

### SHCU institutional scope

The reference executive sponsor is a distinct fictional workspace. Current SHCU placement evidence is separate from the national archive and independent institutions. Participation stages are nested for a funnel and mutually exclusive for a distribution; activity completion is not reviewed completion. Goals/reflections are personal, opt-in, eligibility-validated and suppressed below five consenting contributors. No real SHCU data, attendance, credentials, official outcomes, retention or funding are inferred. Existing browser-local placements are not overwritten when restoring old sessions. Use the common ReportWorkspace and ReportMatrix, with no new presentation component or local styling override.

### Advanced historical analysis

Scatter observations require two valid source measurements with separate axis units; incomplete pairs are retained in exact values and never plotted as zero. A count waterfall is a reconciled bridge with explicit opening/closing totals and signed changes; invalid, missing or negative running balances are rejected. Both use the existing lazy ReportChart adapter. Cohort repeat registration uses first observed archived registration across the selected program families, not first lifetime enrollment. Elapsed months outside the archive and small groups are unavailable. The historical investigation drawer pages through the selected fictional registration records without exposing person identifiers. No archive data is used for SHCU actuals.

### Report canvas presentation

The canonical workspace uses compact chart panels with one contextual overflow menu in each visual header. The transient chart/table view and visual expansion preserve report-owned scope and selection; returning from expansion restores focus to the originating visual menu. Chart/table display is not dashboard personalization or a persistent report definition. Full-width visual prominence is owner-authored. Hover context includes scope and period, aligned trend/comparison values include unavailable observations, and distribution tooltips disclose share. Exact accessible tables remain available independently of hover.

### Comparative report views

Historical reports group trends, program comparison and repeat participation into controlled report sections. Program completion small multiples share a fixed 0–100 percent axis and identical period IDs. Program/month decomposition supplies separately computed parent and period totals; never sum distinct counts. Program-month evidence investigation restricts source records and the drawer subtotal to that program. Matrix conditional bands use the existing fixed analytical color scale, retain exact numbers, include a legend and do not color totals. SHCU executive home reads the same current institutional projection as Intelligence and exposes evidence availability without treating missing values as zero.

### Reference acceptance

The existing reference browser suite exercises Intelligence before unrelated mutable workflow scenarios. It verifies role-preserved scopes, learner isolation, SHCU executive home and unavailable evidence, archive period selection, chart/table focus retention, program-scoped record investigation and responsive screenshots. Matrix totals are visually separated and read-only matrices omit an empty action column. Section navigation closes expanded visual/evidence presentation without changing report-owned filters. These checks are browser acceptance coverage, not production authorization or a visual approval until screenshots and CI have been reviewed.

### Executive information hierarchy

National executive home now summarizes the explicitly fictional closed-cohort archive, with the current pilot isolated as a separate operational panel. The primary Intelligence destination opens longitudinal reporting directly. Current pilot values are still derived from unchanged browser-local state. Canonical report controls use a bounded inline toolbar, left-aligned prominent KPI values, collapsed data provenance and no empty zero-only comparison plots in compact views. Geography, funding and operations remain accessible within Intelligence; legacy routes are retained. This is a source implementation, not a rendered visual sign-off.

### Analytical explorer

ReportWorkspace owns a responsive, collapsible contextual explorer with Filters, Reports and Details modes. On sufficiently wide available canvases it opens alongside the report; on narrower canvases it opens in flow above the report. Filter state, sections, selection and evidence are owned by the caller; opening or closing the explorer never changes the underlying dataset. Headline measures, chart selection and selected breakdown records use nonmodal evidence. Large source-record tables use a deliberately requested drawer. Report sections, scope and period remain distinguishable; expanding a visual temporarily hides the explorer and restores the existing report context on return. Full-width primary visuals and responsive secondary visuals are owner-authored, not dashboard personalization. Current pilot and archive records are unchanged. Compact no-data and measured-zero states remain truthful; no synthetic records may be added to improve visual density.

For a compact unsigned comparison with up to four categories and no benchmark or comparative series, ReportChart shows directly labeled bars with a disclosed common zero-based scale. Measured zero is labeled zero and missing evidence is unavailable without a fabricated bar. Larger, signed and multi-series charts retain the canonical plot adapter. The owner supplies any visible provenance label; production consumers are not implicitly labeled fictional.

### Shared supplemental panel

Explore uses the existing ProductShell supplemental dock, not an embedded report-side grid. Ask and Explore occupy the same slot; opening a contextual explorer requests release of the caller-owned support tool. The single Explore header control exposes filters, reports and evidence. Reset is in Filters; design fixtures are retained in Storybook, not user-facing navigation. Current participation remains a report destination; the fictional archive and current records remain separate and unchanged. On small screens the shell retains its existing responsive dock behavior. Source-only implementation, pending verification.
