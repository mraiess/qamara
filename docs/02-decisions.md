# Decision register

This file is authoritative for decision status. Suggestions elsewhere do not imply approval.

## Confirmed

| ID | Decision | Reason/source |
|---|---|---|
| D01 | React with JavaScript (JSX) + Laravel/PHP; no TypeScript application source | Explicit user instruction and clarification |
| D02 | Preserve current project and append alternatives | User requested alternatives at the end |
| D03 | Reject the giant spreadsheet as final interactive Avancement UI | User: too big, disorganized, uncomfortable to look at |
| D04 | Remove Croquis | Explicit earlier instruction |
| D05 | Grues and Autres équipements are distinct groups | Explicit earlier instruction |
| D06 | Maintain a documentation/design/prototype workspace; no production application scaffold yet | Initial docs-only scope expanded by subsequent explicit browser/FigCraft requests |
| D07 | SuperAdmin is the website's highest-privilege role | Latest user instruction supersedes the two-actor scope in V1.1/backlog |
| D08 | SuperAdmin can select and act as a user without knowing their login/password, including actions allowed to that user | User clarification: “play the person he chooses”; Admin actions remain editable, Responsable remains read-only; safeguards pending |
| D09 | PDF and Excel exports are required for the current release; CSV and editable Word are deferred | Latest user confirmation: “pdf and excel for now”; supersedes complementary/unconfirmed Excel status in V1.1 |
| D10 | Add a dashboard showing each bloc/villa's progress over time | User explicitly selected “progress over time”; present separate phase series, not an unapproved global average |
| D11 | Keep explicit desktop and phone preview URLs | User reported desktop appearing as phone; desktop preview now stays a minimum 1200px-wide canvas, phone preview remains phone-sized |
| D12 | Deliver a new report-preview version using the supplied Word report's presentation | User requested the generated report look like `Rapport_Journalier QAMARA.docx`; V2 reconstructs the layout while keeping six sections/no Croquis and retains V1 |
| D13 | Start the React/JavaScript frontend in `qamara-main/app/` using Vite, with the existing desktop preview as the visual reference; Dev A owns frontend, Dev B owns Laravel/data | User approval on 2026-12-12: “alors commance”; add explanatory comments for the other developer. This supersedes D06's no-scaffold boundary for frontend only; O01 and the Laravel transport/deployment decisions remain open |
| D14 | The deliverable is the production application, not a demo; fixtures and role simulations are development tools only | User clarification on 2026-12-13. Keep production builds free of fictitious accounts/reports and the private reference PDF; do not present local state as persistence. D13's frontend/backend ownership remains unchanged; transport O02 still needs confirmation |
| D15 | Finish Dev A's page structures even when data is missing, explicitly identifying missing fields/data and unavailable server actions | User instruction on 2026-12-13. Build reusable screens with empty states and proposed fields clearly marked, without waiting for backend transport. This does not select Avancement A/B/C or approve open business/security rules |
| D16 | Select Avancement B: building list with a detail/editor panel; O01 resolved | User: “b will be better”. Stop asking A/B/C; preserve A/C as historical alternatives |
| D17 | Final decision: block Avancement phases extend through R+3, not R+1; exports must include R+2/R+3 | Reconfirmed by the user on 2026-12-18: “r+3 is the final decision”. Phase list remains D18; legacy template limits cannot reduce the approved scope |
| D18 | Current block phases: Fondation; Élévation RDC; Plancher RDC; Élévation R+1; Plancher R+1; Élévation R+2; Plancher R+2; Élévation R+3; Plancher R+3. Villas retain the existing phases through R+1. O20 resolved | User approved the proposed list: “that's good for now but we may have changes later”. This is the current baseline, not an immutable schema; keep phases configurable per unit/type rather than assuming five or nine everywhere |
| D19 | Use the supplied `SBTH Construction Logo.png` on the login page and shared app header | User supplied the actual file. Preserve the original and artwork proportions; a margin-trimmed local asset is allowed for legibility. Do not modify the exact reference PDF |
| D20 | Use a full-viewport website shell directly under React's mount root; remove the `.phone.desktop-preview` wrapper, preview framing and top preview strips. Place an accessible eye toggle inside the password field | Explicit user correction: the deliverable is a real website, not a preview. Keep the React mount point, brand tokens and preserved reference prototypes; prototype frame geometry is no longer an app acceptance criterion |
| D21 | Effectifs: add teams with freely named categories and nonnegative integer headcounts; derive team totals and the site total. Add cranes and engines independently using their existing fields | User described team → categories → team total → chantier total and confirmed “saisie librement”. O07 resolved. Preserve legacy aggregate counts without inventing their breakdown |
| D22 | Login is standalone on desktop and phone: no sidebar, bottom navigation or account header. Use 55% forest-green branding (`#103C27`) / 45% off-white authentication (`#F7F8F7`) on desktop, stacked on mobile; retain the original green/white logo, French messages and authentication behavior | Explicit review correction and approved visual redesign. Later instruction kept the original logo, not a white recoloring. Form widened to 440px on desktop; no new authentication controls |
| D23 | Refine Home cards, typography and spacing; show summary figures before sections on mobile; missing completion data displays “Statut non renseigné”. Enhance list hover/keyboard focus without changing actions/permissions | User approved the three Home refinements and list-card styling. Reduced-motion handling and no row layout shift are tested; full human acceptance remains open |
| D24 | Photos show import on desktop and additionally “Prendre une photo” on identified phone browsers, using native `capture="environment"` and the same accepted-file flow | User confirmed desktop resizing is not phone detection. Browser/OS controls the native picker; simulated phone-agent checks pass, physical iPhone/Android camera acceptance is still pending |
| D25 | Preserve the Product Owner's exact PDF and Excel templates: layout, section/sheet names and order, columns, branding, formatting and formulas. Populate dynamic values/photos only; do not redesign. Excel source supplied 2026-12-18: `JOURNAL DU CHANTIER QAMARA.xlsx`. | User explicitly confirmed both source structures are mandatory. Missing template fields require Product Owner decision, not invented columns/sheets. |
| D26 | Only Admin and SuperAdmin may generate, preview for export, or download PDF/Excel; only the current validated revision of one daily report per request. Responsable can consult reports within authorized scope but cannot export/download files. | User answered export permissions, eligibility, single-report scope. Supersedes US47 and draft-export proposals. Normal report consultation remains distinct from export preview. |
| D27 | Direct official export and personalized export copy are both required. Preview is optional. Personalization affects only content in a separate copy within the fixed template; never silently rewrites the report or represents a modified copy as official. Photos are included automatically according to the model. | User confirmed both modes and optional preview, automatic photo inclusion; prior agreed distinction between official reports and customized copies. |
| D28 | Admin and SuperAdmin can correct a validated report, including old dates without a date limit. Keep its original site/date, create a traced correction, and require new validation before any further export. Validated revisions are immutable. | User explicitly chose revalidation, both roles and unrestricted historical correction dates. No reliance on physical printing detection. |
| D29 | Do not keep generated PDF/XLSX files permanently or as database blobs. Generate on demand using the versioned templates and saved data, use private temporary artifacts if needed and keep only export action history. | User agreed to store generation code/data rather than every output file; retention of temporary jobs/metadata to specify operationally. |
| D30 | Associate photos with one report/date explicitly; never auto-copy yesterday's photo associations. Admin/SuperAdmin may manually select an authorized older image for a new report; reuse the asset without duplicating bytes, retain its original date/provenance. | User confirmed earlier photos remain with earlier reports and both roles can reuse them. |
| D31 | SuperAdmin is reserved for the owner, not advertised in ordinary users' UI, never assignable by ordinary Admin. Enforce server authorization, protect account provisioning/recovery, and maintain restricted action audit. | User confirmed sole confidential SuperAdmin role; this is not a hidden authentication bypass. O15/O17 safeguards still open. |
| D32 | PDF follows V1.1 §4.1 order: cover, contents (no Croquis), Effectifs, Grues, Engins, Béton et armature, Avancement, then daily chantier photographs at the end. Equipment images stay in their corresponding tables according to the official model. Use A4 and automatic pagination, with one or two site photographs per page according to their proportions/space. | User confirmed PDF follows supplied cahier des charges and photos come at the end; D25 template fidelity remains mandatory. |

## Open decisions

| ID | Question | Recommended next action |
|---|---|---|
| O02 | Inertia monolith or separate React SPA/API? | Prefer Laravel’s React/Inertia starter for this small internal app; confirm deployment needs |
| O03 | Which supported PHP/Laravel/React versions and database? | Check hosting/runtime constraints at scaffold time; lock compatible versions |
| O04 | Who validates/revalidates and sees drafts? Which prerequisites apply? | Reopening/correction and export roles resolved by D26/D28; confirm validation authority, prerequisites and draft visibility before server writes. |
| O05 | How is global Avancement calculated? | Obtain weights, missing-value rules and rounding; do not assume average |
| O06 | Is progress cumulative, can it decrease, may stages be out of order? | Confirm before copy-forward or validation rules |
| O08 | Exact equipment fields and statuses? | Confirm whether “Bon/Non utilisé” maps to “En marche/Maintenance/En panne” |
| O09 | Actual Béton/armature fields and units? | Obtain original pages; retain placeholder meanwhile |
| O10 | Template compatibility and output limits? | Both official models supplied/identified; preserve them (D25). Evaluate formatting fidelity and approve handling of overflow/rows that do not fit existing slots. |
| O11 | Arabic/RTL, number glyphs and final project spelling? | French first; keep future RTL possible |
| O12 | Site timezone, report cutoff, corrections and retention? | Confirm IANA timezone; do not infer from computer clock |
| O13 | Offline requirement and upload resume across reloads? | Start online-first; scope durable offline separately |
| O14 | One site or multiple projects/users with different memberships? | Model project ownership; defer full tenancy framework until needed |
| O15 | Password reset delivery, mandatory change, MFA and admin recovery? | Define secure administrator-assisted flow |
| O16 | Photo privacy, GPS/EXIF retention, deletion policy and consent? | Strip unnecessary metadata in derivatives; define original retention |
| O17 | Impersonation: user consent/notification, duration and protected target accounts? | Actions follow the selected user's permissions; propose short, visibly marked, audited sessions with recent reauthentication/MFA |
| O18 | How should the mandatory R+2/R+3 phases, Béton and daily site photos map to the supplied workbook, which has four sheets and phases up to R+1? | R+3 is final (D17), not an open scope decision. Obtain Product Owner mapping or an approved template revision compatible with D25; do not invent columns/sheets, omit phases or revert blocs to R+1. |
| O19 | Which daily records feed the time-series dashboard: validated only, drafts, corrected revision, date range? | Agree before production queries; prototype history is explicitly synthetic; preserve gaps for missing observations |

## Suggested, not yet approved

One Laravel repository with React/JavaScript (JSX) via Inertia and Vite; Laravel session
authentication; database-backed queue initially; private media storage; queued exports;
explicit action classes for validation/copy/export; PostgreSQL or MySQL selected to
match hosting. Avoid adding Redis, SSR, permission packages or a separate API by default.

## Known design contradictions

- Original Markdown proposed gradients/green at 100%. Later grid requirements:
  white at 0%, flat cyan at any positive value including 100%, dark text.
  That later rule governs legacy printed grids, not a mandate to retain the rejected UI.
- Original brief included Croquis; it is now removed.
- V1.1/backlog exclude SuperAdmin. D07/D08 are newer user requirements, not claims
  about the original documents. Formal DOCX/backlog updates remain outstanding.
- Original “same screen/same print” preference evolved into separate UI/export exploration.
  Same **data** is mandatory; identical layout is not a settled requirement.
- Mockups contain conflicting totals (e.g. 38/56/86), photo counts versus visible samples,
  and sample global 34%. They are not fixtures for production arithmetic.
- Desktop alternatives are static composition studies; search, tabs, editing, pagination
  and save controls are not implemented behaviors.
- New browser demos have in-memory interactions and a shared source, not Laravel
  authentication, durable data, real chart history or completed PDF/Excel exports.
  Native phone hotspots navigate frames; they do not execute the browser's form logic.

## Recording a choice

Move an accepted item to Confirmed with date, user rationale, affected screens/docs,
and test implications. For important architecture changes, add an ADR rather than
silently rewriting the history.
