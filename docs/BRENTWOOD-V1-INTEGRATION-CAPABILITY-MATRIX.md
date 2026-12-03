# Brentwood V1 capability-to-integration matrix

This is the authoritative design-system capability map for Brentwood V1. It records what is represented and verified here; it does not claim database, API or application execution parity.

**Current reconciled revisions**

| Repository | Revision | Verification level |
|---|---|---|
| Brentwood implementation source | `29797e38c58f81c1e6745aa8be3a9573401099a8` | Brentwood V1 rename/reset implementation; candidate package verified |
| Becomuna database | `ca29d6aa910d0d4276d6af3e840a8da66192b0c1` | Latest `new-db` main; V0.4.7 candidate schema and CI, not production lock |

## Stable scenarios

| ID | Actor and scope | Canonical DB relationships and states | Brentwood composition | Evidence and remaining gap |
|---|---|---|---|---|
| COM-01 | Adult learner; published offering and valid price | Offering/version, price, payer, beneficiary, invoice, allocation, payment, entitlement | `commerce-enrollment.stories.tsx` purchase, marketplace and billing references | Composed and interaction-tested; payment lineage and durable purchase order linkage remain DB gaps |
| COM-02 | Guardian; authorized dependent | Payer, beneficiary, learner, guardian authority, invoice, entitlement | Dependent purchase and billing references | Composed; guardian authority is not blanket learner/finance access; server verification required |
| COM-03 | Institution/site operator; curriculum procurement | Organization payer, offering/license, content rights, adoption/deployment | Institutional purchase and subscription/license references | Composed; effective rights and adoption are separate; purchase-to-license linkage remains open |
| COM-04 | Payer/finance operator; invoice and refund | Invoice draft/issued/void, allocation, payment/refund settlement, derived balance | Billing/refund and transaction-history references | Composed and visually captured; canonical authorization and refund effects remain application/DB-owned |
| COM-05 | Organization payer; recurring offering | Subscription, price, entitlements, renewal/past-due/pause/cancel lifecycle | Subscription/license reference | Composed; renewal and billing policy must be owner-supplied |
| ENR-01 | Adult learner; free noncredit registration | Registration availability, deployment, enrollment, Class enrollment, participation, completion | Learner, instructional, assessment and registration references | Composed; free registration is distinct from payment and from credit evidence |
| ENR-02 | Guardian/registrar; formal admission | Application, document/eligibility, admission offer, enrollment, Class placement | Admissions and registrar references | Composed; documents, offer authority and formal academic policy remain server-owned |
| ENR-03 | Learner/registrar; waitlist/seat hold | Waitlist, held seat, Class, enrollment, entitlement | Registration and registrar-enrollment references | Composed; atomic hold claim and seat entitlement work is a DB verification gap |
| ENR-04 | Registrar; transfer/withdrawal | Enrollment, Class enrollment, destination, capacity, history | Registrar enrollment transfer/withdrawal references | Composed; same-deployment command exists; cross-deployment behavior is deferred |
| ENR-05 | Sponsor/learner; funded benefit | Award, eligibility, disbursement, learner benefit, reservation/consume/release/reverse ledger | Funding and benefit-allocation references | Composed; cross-benefit caps, adjudication and full sponsor reporting remain open |
| INT-01 | National executive; authorized network | Metric definition/version, observation, period, scope, source, reporting grant | Executive dashboard and analytical report | Component, composition and interaction coverage exists; final reporting acceptance and live evidence remain external |
| INT-02 | National/regional analyst; geography | Geographic area/version/relationship, site assignments, observation, market scope | Geographic Evidence and opportunity reporting | Fictional schematic only; real geometry/vintage/demand and G12 geography remain DB gaps |
| INT-03 | Partnerships/funding operator | Award/commitment, disbursement, allocation, benefit, evidence, attribution | Institutional partnerships/funding reference | Composed; commitment, received, reconciled and utilized are distinct; no live financial evidence |
| INT-04 | Community impact issuer | Report issuance, observation pins, sources, disclosure grant, historical period | Community impact document and issued-report history | Composed and print-oriented; immutable issuance/export authorization remains application/DB-owned |
| AUTH-01 | Visitor/member; identity and context | Person, account grant, auth session, challenge, context, individual access grant | ProductShell and account-context references | Available/composed locally; provider authentication and account recovery are out of scope |
| LMS-01 | Learner; assigned, purchased or sponsored learning | Offering/deployment, entitlement, registration, Class, participation, attempt, outcome | Learner home, instructional workspace, assessment | Composed and interaction-tested; practice, release and completion calculation remain caller-owned |
| LMS-02 | Guardian; dependent progress and communications | Guardian authority, consent, enrollment, attendance, score, conference | Guardian home and communication/appointment references | Composed; custody/consent and blanket-access boundaries require server enforcement |
| LMS-03 | Teacher; class planning/delivery/review | Class/session, roster, attendance, assignment, rubric, grade checkpoint, release | Teaching workspace and submission review | Composed and interaction-tested; grade policy and released-grade visibility remain caller-owned |
| LMS-04 | Room facilitator; scheduled duty and presence | Supervision, duty event, physical presence, session/device context | Teaching/facilitator reference and device-sensitive states | Composed; safety and cross-duty authority require server verification |
| REG-01 | Registrar; applications/admission/transfer | Applicant, application, offer, enrollment, academic issuance, correction | Registrar home and enrollment references | Composed; full academic and cross-deployment commands remain DB gaps |
| SITE-01 | Site leader; establishment and operation | Site/profile, program/audience, publication, enrollment enablement | Site leader, Launch Studio and administration references | Composed; full Launch Studio lifecycle is product-direction deferred |
| CUR-01 | Curriculum provider; authoring/adoption/licensing | Curriculum version, program version, publication, adoption, rights, asset manifest | Editor Studio and program administration | Composed; rights and publication enforcement remain external |
| OPS-01 | Platform administrator; directory/governance | Organization/site/person, role assignment, scope grant, audit | Collection, record and ProductShell references | Composed; cross-tenant authorization and audit execution require server implementation |
| COMMS-01 | Communications operator; campaign and notifications | Campaign, recipient consent/audience, notification/delivery event, Go Link | Recipient distribution, notification, conversation and assistant references | Composed; delivery, bounce, consent and scheduled execution remain external |

## Readiness levels

- **Available:** canonical component or presentation primitive exists.
- **Composed:** a reference journey exercises a representative state.
- **Interaction-tested:** browser/play coverage executes the demonstrated behavior.
- **Visual/accessibility-reviewed:** only reported after actual review evidence is inspected for the exact candidate.
- **Consumer-verified:** only reported after a fresh packed external consumer build and browser run.
- **Database-executed:** kept separate; this repository may reference scenario evidence but cannot establish it.
