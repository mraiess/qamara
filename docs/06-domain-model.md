# Proposed domain model

**Status: design proposal, not a migration/schema already implemented.**
Use the smallest model that supports approved product rules.

## Vocabulary

- **Project/site**: construction project, currently QAMARA BEACHE.
- **Report**: journal for a site-local date; draft or validated.
- **Unit/building**: a bloc or villa whose progress is tracked.
- **Stage**: a configurable construction step applicable to a unit/type; current
  profiles have nine phases for blocs and five for villas (D18).
- **Team**: staffing group, not a Laravel starter-kit authentication “team”.
- **Staffing category**: freely named row within a team, with a nonnegative
  integer headcount (D21). Team/site totals derive from these rows. Legacy
  aggregate-only teams remain supported without a fabricated category.
- **Revision**: immutable report version used for validation/export reproducibility.
- **Photo asset**: stored image and processing metadata.
- **Report photo**: a photo’s association, caption, selection and order in a report.

## Entity sketch

| Entity | Suggested key fields / constraints |
|---|---|
| users | username unique, display_name, password hash, role, active, timestamps |
| projects | name, timezone (confirmed IANA value), active |
| project memberships | user/project access only if multiple project assignments are needed |
| reports | project_id, report_date DATE, status, version, created_by, validated_by/at |
| staffing teams / roles | stable IDs, human labels, sort order, active |
| report staffing entries | report_id, team/role references, nonnegative integer count; unique approved grouping |
| equipment | project_id, category, name, optional reference/operator |
| report equipment entries | report_id, equipment_id, state, approved daily fields/snapshot |
| building units | project_id, stable code, display label, group, sort order |
| construction stages | stable code, display label, sort order |
| progress entries | report_id, unit_id, stage_id, percentage; unique triple |
| photo assets | project_id, private path, media type, size, dimensions, checksum, processing state |
| report photos | report_id, asset_id, unit_id optional, caption, included, sort order; preserve capture/source date and explicit reuse provenance |
| report revisions | report_id, revision, immutable canonical snapshot, schema_version |
| export jobs (temporary) | requested_by, exactly one current validated report revision, template version, format, direct/custom mode, temporary state/path/expiry; delete outputs after delivery/expiry, no permanent blob |
| audit events | actor, effective user when applicable, action, subject/report date/revision, export format/mode/template version, result, timestamp, request correlation ID; no generated file blobs |

RG01 requires one current report per chantier/date. Proposed storage: unique
`(project_id, report_date)`; timezone and multi-project scope remain O12/O14.
Enforce cross-project ownership as well as foreign-key existence.
Never allow a unit from project B to be written into project A’s report.

## Value rules to settle

- The React editor accepts exact decimal strings in 0–100, normalized without
  float rounding; blank writes `null`. Final database precision/storage policy
  remains open. Do not infer an integer-only restriction from older mockups.
- Unknown/not entered must remain distinct from explicit 0%; choose nullable value
  or explicit entry state consistently. Never silently coerce missing input to zero.
- Entry count depends on unit/phase assignments, not a fixed 22 × 5 matrix.
  The current observed inventory has 10 blocs × 9 phases + 12 villas × 5 = 150
  potential entries. This is not a validation-completeness rule; drafts may be partial.
  Authorize the phase assignment for each unit on server writes.
- Totals derive from entries. Approved global progress formula/weights are still open.
- Do not infer “completed stage required before next stage” or prohibit decreases
  without product approval.
- Project timezone determines report date; UTC timestamps record events.

## Historical integrity

Renaming equipment, roles or buildings must not rewrite old validated report labels.
Proposed: snapshot display names, units and approved calculations into the revision.
Soft-deactivate catalog records that old reports reference.

Copy-forward is a business operation, not duplication of all rows indiscriminately.
Proposed: copy approved staffing/equipment/progress fields with explicit user review;
do not copy photo associations, validation signatures, audit actors or save statuses.
Progress carry-forward requires O06 to be answered. D30 permits a separate explicit old-photo selection: create a new report association with original asset/date provenance; source association is unchanged. Asset cleanup must protect existing report/revision references.

D28: a correction is a new editable working version of the same report/date, not a duplicate report or mutation of a frozen revision. Block export during correction; revalidation creates a new immutable revision. Old revision metadata is available for audit; long-term retention remains open.

## Time-series dashboard

Read observations by site, unit, phase and report date from the approved report
revision/source (O19). Return the source report/revision with every point so a
correction can be explained. Sort by site-local date; define one selected observation
per date instead of plotting several corrections as separate days.

Missing reports/values remain gaps, not zero. Do not interpolate, average the applicable
phases or silently reject decreasing values. Authorize all source reports before
returning a series. The synthetic browser fixtures must never become production
seed data. A separate analytics database/materialized history is not needed by default.

## Support-session attribution

Audit events during impersonation need both the real SuperAdmin actor and effective
user IDs, plus the support-session reference. Exports/jobs must retain this attribution
and recheck authorization. Exact session storage and retention follow the approved
security design; user passwords are not involved.

## Progress unit inventory (observed)

Group 1: BLOC A, BLOC BG, BLOC BD, BLOC C, BLOC C1, BLOC C2, BLOC D, BLOC D1, BLOC TW G.

Group 2: BLOC TW D; VILLA JU 1–6; VILLA ISO 1–6.

Keep this order for legacy exports unless the product owner changes it.
Do not derive database identity from translated labels.
