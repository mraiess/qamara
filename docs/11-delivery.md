# Suggested development sequence

This is a roadmap, not authorization to scaffold or deploy.

## Current Dev A baseline

The React frontend is implemented in `qamara-main/app/`, with separate normal and
fixture builds. Pages, configurable Avancement B, free-category staffing, equipment
additions, standalone split Login, refined Home and phone-only camera selection
are built. Current evidence: 41 Node tests and Chromium workflows pass.
This does not complete the real-data exit criteria below: human acceptance,
physical phone-camera checks and Laravel integration remain open.
See `qamara-main/TODO_DEV_A.md`; backend roadmap decisions are unchanged.

## Phase 0 — settle the small set of blockers

- Avancement B is selected (D16); use configurable phase profiles from D18.
- Adopt architecture and compatible runtime/database versions.
- D25–D31 confirm export eligibility/roles, correction/revalidation and photo reuse. Confirm validation authority/prerequisites, draft visibility, report date/timezone rules.
- Effectifs grouping is confirmed (D21); equipment fields/states remain open. Keep global progress absent unless an
  approved calculation is supplied; it is not needed for per-phase history charts.
- PDF and Excel source templates are supplied/identified and must be preserved (D25). Resolve missing R+2/R+3, Béton and daily-photo mapping, variable rows and fidelity/limits (O10/O18).
- Agree the chart's source-revision/draft policy and impersonation safeguards.

Exit: decision register updated with answers or explicit feature deferrals.

## Phase 1 — secure vertical slice

Scaffold only after requested. Establish auth, active accounts, role policies, one
project, report date creation and draft/validated lifecycle with tests.
Keep registration off; define SuperAdmin bootstrap/recovery and the three-role policies.

Exit: direct unauthorized requests fail; duplicate reports and stale writes handled;
one real report can be saved and read back.

## Phase 2 — daily data entry

Build staffing/equipment and chosen Avancement composition.
Use server-acknowledged saves, optimistic concurrency and derived totals.
Implement Responsable as a clean read-only layout.
Connect the time-series dashboard to dated report observations after O19 is settled;
retain missing-value gaps and exact point/table values.

Exit: real values persist across sessions; phone workflow and server locks verified.

## Phase 3 — photos

Private storage, validated uploads, processing, progress/retry, gallery/viewer,
caption/unit/selection/order. State online/offline limitations honestly.

Exit: no duplicate photo on retry; private access and late-upload locking tested.

## Phase 4 — history and exports

History/filtering; same-date correction and revalidation; freeze report revisions; exact Product Owner PDF and real workbook export with direct/custom mode and optional preview. Use a queue if expensive, transient private files and action logs only; reauthorize downloads.

Exit: PDF/Excel match approved revision, unit order and totals; no clipping.

## Phase 5 — administration and hardening

Protected account management, audited structural changes, retention, restore test,
performance/accessibility review, real iPhone acceptance.
Implement the requested SuperAdmin support-session feature with approved safeguards,
effective-user restrictions and dual-identity audit; client simulation is not a release.
Implement Béton only when defined; keep Croquis removed.

## Practical recommendations

- Favor one deployable Laravel application over a split frontend/backend initially.
- Use JavaScript/JSX with documented payload shapes, Laravel validation and frontend
  contract tests to catch report payload mistakes. Optional JSDoc is welcome;
  TypeScript application source is not part of the chosen stack.
- Pilot with one complete report and a few real photos before building every setting.
- Avoid “full offline” in the first release unless it is a genuine requirement.
- Keep exports separate from interactive UI; preserve both existing Product Owner layouts.
- Freeze accepted fixtures before relying on screenshot-regression tests.
- Keep production secrets and data out of the documentation repository.

## Hosting checklist to answer before choosing infrastructure

PHP/extensions, Node build environment, database engine/version, queue worker/scheduler,
private writable storage, PDF renderer dependencies, backup destination, HTTPS/domain,
upload/body limits, memory/timeouts and expected photo volume.
Choose retention, RPO/RTO and monitoring ownership with the product owner.
