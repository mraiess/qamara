# Product scope

## Confirmed intent

A small internal construction-site journal for SBTH Construction, QAMARA BEACHE.
The original brief describes roughly five users and a two-person development team;
these are planning context, not hard scalability limits. Phone use outdoors matters.
The user explicitly chose React with JavaScript (JSX), not TypeScript, and Laravel/PHP.

Current interface language: French. Arabic/RTL remains open.
Use “QAMARA BEACHE” provisionally; confirm spelling before final branding.
The SBTH logo has been supplied and is used unchanged in the React frontend.
The Product Owner Excel workbook was supplied on 2026-12-18: `JOURNAL DU CHANTIER QAMARA.xlsx` (private original, preserved unchanged; see [media/export](09-media-and-export.md)).

Dev A status reviewed 2026-12-15: React/JSX pages exist in `qamara-main/app/`,
with a normal no-fixture entry and a separate fixture workshop. Laravel transport,
real authentication/persistence/uploads and dynamic PDF/Excel remain unintegrated.
See `qamara-main/TODO_DEV_A.md` for current acceptance work.

## Screens and capabilities

| Area | Required behavior |
|---|---|
| Login | Standalone French form, no sidebar/bottom navigation; desktop 55/45 branding/auth split, mobile stacked; original logo and existing auth messages; no public registration or invented recovery link |
| Home | Report, derived figures before sections on mobile, continue/view CTA, previous reports and photo link for writers; unknown completion is not “À compléter”; accessible hover/focus |
| Dashboard | Progress over time for each of the 22 blocs/villas, with a phase selector; missing observations are gaps, not zero; no unapproved combined percentage |
| Effectifs | Teams and roles, nonnegative counts, totals derived from entries; readable view for Responsable |
| État matériel | Separate Grues and Autres équipements; status labels; machine, operator, entry date and photo fields subject to confirmation |
| Avancement | 22 units; layout B (list/detail); current phases: nine through R+3 for blocs, five through R+1 for villas; configurable per unit/type (D16–D18) |
| Béton et armature | Honest placeholder until actual fields and rules are supplied |
| Photos | Desktop import; phone-browser import + native capture request; gallery, viewer, captions/order. Real upload processing and additional metadata await backend/product integration |
| Historique | Date browsing, filters, report status and access to authorized reports |
| Export | D25–D29: Admin/SuperAdmin only, current validated revision, one daily report, PDF/XLSX in exact Product Owner templates, direct or personalized copy, optional preview, automatic template photos, action history only; Responsable consults without file download |
| Comptes | Create/manage permitted accounts, reset password, disable, protected self/last-SuperAdmin cases |
| Administration | Super-admin functions: structure, audit, backups and advanced settings |

SuperAdmin is the most powerful website role (latest user requirement, superseding
the two-actor V1.1/backlog scope). The newly requested impersonation feature lets
SuperAdmin select a user without knowing their login/password and act with that
user's permissions, including allowed edits. Responsable impersonation stays
read-only. The owner-only SuperAdmin role is not advertised to ordinary users (D31). Detailed support safeguards remain open; see [security](08-security.md).

**Croquis / Croquis de repérage was explicitly removed.** It must not reappear
because the original brief includes it.

Villa baseline (five stages); blocs additionally extend through R+3 (D18):

1. Fondation
2. Élévation RDC
3. Plancher RDC
4. Élévation R+1
5. Plancher R+1

Bloc additions: Élévation R+2, Plancher R+2, Élévation R+3, Plancher R+3.
These are configurable phase profiles, not fixed counts in the rendering code.

Responsable is a clean read-only experience, not a disabled editing form.
See the provisional permission matrix in [security](08-security.md).

## Lifecycle baseline and open rules

Effectifs (D21): users add teams and freely named categories with headcounts.
Each team's total is the sum of its categories; the chantier total sums teams.
Grues and Engins remain separate, independently extensible collections.

Reports have draft and validated/locked states. Successful saves must be acknowledged
by the backend. Validation requires explicit confirmation and server enforcement.
Admin/SuperAdmin can reopen a validated report for a traced correction on any date; the original date is unchanged and a new validation is mandatory before export (D28). Exact validation authority/prerequisites and draft visibility remain open.

V1.1 RG01 / US07 specify one current report per site-local date for the chantier.
Proposed implementation: enforce a unique site/date constraint. Users collaborate
on that report rather than creating per-user duplicates; timezone/multi-site scope
still require confirmation.

RG07 / US54 require an authorized, traced correction and a new version/PDF for
the same date. Store immutable validated revision data (not a permanent PDF/XLSX per export).
Long-term retention of old revision data remains open. Generated document files are temporary, with export action history retained (D29). Explicit reuse of earlier photos is authorized for Admin/SuperAdmin, without changing the source report (D30).

## Prototype status

Phone/desktop browser previews and the native phone companion are available under
[the project structure](14-project-structure.md). Earlier chart dates are synthetic;
the dashboard is a requested feature, not an implemented production query.
In the fixture workshop, forms/history/role switching/impersonation use demo state.
The normal React entry uses supplied props/callbacks and explicit missing-data
states, not fallback fixtures. Client checks are not server security. Physical
phone-camera acceptance, full visual review and real PDF/Excel remain pending.

## Boundaries

- No invented Béton fields, croquis module, public account signup, native mobile app,
  microservices, AI feature, billing, or public sharing.
- Offline editing is not promised by an upload queue or “saved” label.
- Full dark mode and Arabic support need separate acceptance, not accidental partial support.
- Real counts and weighted completion must come from approved definitions, never screenshots.
