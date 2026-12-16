# Proposed transport and write contracts

These are design examples, **not existing endpoints**. Adopt/rename them alongside
the architecture decision. Inertia page payloads and JSON writes have different
response semantics; do not force every navigation through a REST API.

Dev A has implemented a **React props/callback boundary**, documented in
`qamara-main/app/FRONTEND_HANDOFF.md`, not these HTTP endpoints.
`saveReportSection` receives `{ reportId, expectedVersion, section, values }`;
staffing values contain freely named nested categories, equipment values contain
the selected independent group. `saveProgress` receives one unit and its applicable
`entries: [{ stageId, percentage }]`, with exact decimal strings or `null`.
Callbacks must explicitly acknowledge `{ ok: true }`; the adapter then refreshes
the supplied values/version. The numeric per-entry JSON below is an older
transport proposal, not the implemented React payload or an adopted route.

## Route sketch

| Operation | Proposed route | Important conditions |
|---|---|---|
| View report | GET `/reports/{report}` | Authenticated and scoped |
| Create/get daily draft | POST `/reports` | Idempotent date/site handling; approved writer |
| Save progress entry | PATCH `/reports/{report}/progress/{unit}/{stage}` | Version check; draft lock; ownership |
| Save staffing | PATCH `/reports/{report}/staffing` | Validate full grouping; transaction |
| Save equipment | PATCH `/reports/{report}/equipment/{equipment}` | Validate allowed fields/status |
| Validate | POST `/reports/{report}/validate` | Authorized actor, exact version, prerequisites |
| Correct generated report | POST `/reports/{report}/corrections` | Authorized writer, expected source revision, traced same-date correction; RG07/US54 |
| Copy source data | POST `/reports/{report}/copy-from` | Explicit source, selected fields, conflict protection |
| Upload photo | POST `/reports/{report}/photos` | Scoped draft, idempotency key, upload validation |
| Edit report photo | PATCH `/reports/{report}/photos/{photo}` | Caption, included, order; exact ownership |
| Request export | POST `/exports` | Authorized scope, immutable revision, selected options |
| Export status/download | GET `/exports/{export}` / `/exports/{export}/download` | Recheck access; expiry |
| Progress history | GET `/projects/{project}/progress-history` | Authorized unit/phase, bounded date range, approved report/revision policy (O19); null/gaps retained |
| Start support session | POST `/impersonations` | Authenticated SuperAdmin, approved target and safeguards; server supplies actor attribution |
| End support session | DELETE `/impersonations/current` | End the support context safely; restore original identity only if still authorized |

## Example progress request

```json
{
  "percentage": 30,
  "expected_version": 12
}
```

Unit and stage identities in the route are stable IDs/codes, not arbitrary labels.
Proposed successful JSON response:

```json
{
  "entry": {"unit_code": "BLOC_A", "stage_code": "foundation", "percentage": 30},
  "report_version": 13,
  "saved_at": "2026-12-08T10:00:00Z"
}
```

Omit global percentage until an approved formula exists. Do not send a fabricated 34%.
Client associates each save acknowledgement with its request/version, so an old
response cannot overwrite a newer edit or mark unsent data saved.

## History and impersonation contracts

Suggested history point fields: `report_date`, nullable `percentage`, `report_id`
and `revision`. Unknown/missing dates must not be synthesized as zero observations.
Agree whether and how missing dates are enumerated (O19) before finalizing the payload.

PDF and Excel are the accepted export formats for V1; reject/defer CSV and Word
until explicitly approved. Jobs use a coherent saved revision, not current screen state.

An impersonation start request identifies the target account by internal ID, never
by password. The server derives the real actor from the authenticated session.
Keep write authorization at the effective user's privilege level; preserve both
identities in audit and jobs. The browser prototype's role selector is not this API.

## Error semantics

| Outcome | Suggested JSON status / behavior |
|---|---|
| Unauthenticated | 401 for JSON; framework login redirect for page visits |
| Unauthorized | 403, or scoped 404 when hiding record existence is appropriate |
| Bad field values | 422 with per-field errors |
| Stale version | 409 with current version and safe reload/merge path |
| Report validated/locked | 409 with stable code `report_locked` |
| Upload too large | 413, with useful configured limit |
| Rate limited | 429 plus retry guidance |
| Long-running export accepted | 202 with job/status reference |

Use Laravel-native validation/error serialization where possible.
Never return stack traces or private storage paths to the client.

## Atomic validation

1. Authorize the user against the report/project.
2. Start transaction and lock report row.
3. Recheck status and expected version inside the lock.
4. Verify approved prerequisites against committed entries and ready photos.
5. Create immutable snapshot/revision and audit event.
6. Mark validated, increment version, commit.
7. Dispatch any export job after commit.

Every mutation, including late photo processing associations, must honor the same
lock/version boundary. UI read-only state alone cannot enforce it.

## Idempotency and precision

Photo uploads and export requests carry a client-generated operation ID.
Server returns the prior result for a replay with the same actor/scope/key/payload;
reject key reuse with a different payload. Expire keys under a documented policy.
Use integers or fixed-precision decimals for percentages, not binary float arithmetic.
List filters, sorting and page sizes must be bounded and validated server-side.
