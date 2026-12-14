# Product scope

## Confirmed intent

A small internal construction-site journal for SBTH Construction, QAMARA BEACHE.
The original brief describes roughly five users and a two-person development team;
these are planning context, not hard scalability limits. Phone use outdoors matters.
The user explicitly chose React with JavaScript (JSX), not TypeScript, and Laravel/PHP.

Current interface language: French. Arabic/RTL remains open.
Use “QAMARA BEACHE” provisionally; confirm spelling before final branding.
Official SBTH logo artwork has not been supplied.

## Screens and capabilities

| Area | Required behavior |
|---|---|
| Login | Username/password; administrator-created accounts; no public registration; contact administrator for access problems |
| Home | Today’s report, section checklist, continue/view CTA, previous reports, camera shortcut for writers |
| Dashboard | Progress over time for each of the 22 blocs/villas, with a phase selector; missing observations are gaps, not zero; no unapproved combined percentage |
| Effectifs | Teams and roles, nonnegative counts, totals derived from entries; readable view for Responsable |
| État matériel | Separate Grues and Autres équipements; status labels; machine, operator, entry date and photo fields subject to confirmation |
| Avancement | 22 units; layout B (list/detail); current phases: nine through R+3 for blocs, five through R+1 for villas; configurable per unit/type (D16–D18) |
| Béton et armature | Honest placeholder until actual fields and rules are supplied |
| Photos | Capture/import, upload states, gallery, viewer, optional caption/unit, export selection/order |
| Historique | Date browsing, filters, report status and access to authorized reports |
| Export | Full PDF and Excel are required for the current release (latest user confirmation); CSV and editable Word are deferred |
| Comptes | Create/manage permitted accounts, reset password, disable, protected self/last-SuperAdmin cases |
| Administration | Super-admin functions: structure, audit, backups and advanced settings |

SuperAdmin is the most powerful website role (latest user requirement, superseding
the two-actor V1.1/backlog scope). The newly requested impersonation feature lets
SuperAdmin select a user without knowing their login/password and act with that
user's permissions, including allowed edits. Responsable impersonation stays
read-only. Detailed safeguards remain open; see [security](08-security.md).

**Croquis / Croquis de repérage was explicitly removed.** It must not reappear
because the original brief includes it.

Five progress stages, in order:

1. Fondation
2. Élévation RDC
3. Plancher RDC
4. Élévation R+1
5. Plancher R+1

Responsable is a clean read-only experience, not a disabled editing form.
See the provisional permission matrix in [security](08-security.md).

## Lifecycle baseline and open rules

Effectifs (D21): users add teams and freely named categories with headcounts.
Each team's total is the sum of its categories; the chantier total sums teams.
Grues and Engins remain separate, independently extensible collections.

Reports have draft and validated/locked states. Successful saves must be acknowledged
by the backend. Validation requires explicit confirmation and server enforcement.
Exact validation prerequisites and who may reopen a report are open.

V1.1 RG01 / US07 specify one current report per site-local date for the chantier.
Proposed implementation: enforce a unique site/date constraint. Users collaborate
on that report rather than creating per-user duplicates; timezone/multi-site scope
still require confirmation.

RG07 / US54 require an authorized, traced correction and a new version/PDF for
the same date. Proposed storage: an immutable revision for each published export.
Keeping every previous version available indefinitely (US48) remains open.

## Prototype status

Phone/desktop browser previews and the native phone companion are available under
[the project structure](14-project-structure.md). Earlier chart dates are synthetic;
the dashboard is a requested feature, not an implemented production query.
Forms, history, role switching and impersonation use demo state. Do not treat their
client-side checks as server security. PDF/Excel remain production work.

## Boundaries

- No invented Béton fields, croquis module, public account signup, native mobile app,
  microservices, AI feature, billing, or public sharing.
- Offline editing is not promised by an upload queue or “saved” label.
- Full dark mode and Arabic support need separate acceptance, not accidental partial support.
- Real counts and weighted completion must come from approved definitions, never screenshots.
