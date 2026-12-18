# Security and access

## Provisional permission matrix

V1.1 / user stories define Admin and Responsable only. The latest user instruction
restores **SuperAdmin as the most powerful website role**, superseding that scope.
Exact administrative boundaries and validation authority remain open.

| Capability | SuperAdmin | Admin | Responsable |
|---|---|---|---|
| View authorized reports/photos/history charts | Highest role; scoped access | Yes | Yes; draft visibility open |
| Edit draft report | Yes, through report rules | Yes | No |
| Capture/import/delete/reorder photos | Draft only | Draft only | No |
| Validate report | Within approved validation policy | Proposed yes | No pending approval |
| Correct validated report | Yes, traced correction, any date, revalidate | Yes, traced correction, any date, revalidate | No |
| Generate/preview for export/download validated PDF | Yes | Yes | No (D26 supersedes US47) |
| Generate/preview for export/download validated Excel | Yes within scope | Yes within scope | No |
| Explicitly reuse earlier authorized photos | Yes, editable target | Yes, editable target | No |
| Create/manage accounts | Privileged management; protect final SuperAdmin | Approved scope only; cannot assume SuperAdmin promotion | No |
| Start impersonation | Yes, subject to approved safeguards | No | No |
| Project configuration/backups/audit access | Highest role; exact operations open | Limited; pending approval | No |

SuperAdmin is the highest role: privileged account administration and access to
administrative functions belong to it. Exact configuration, backup and audit actions
remain to specify. Even this role must use the traced correction/version flow rather
than silently changing validated reports. Ordinary Admin promotion to SuperAdmin
must not be implied by generic role editing. D31 reserves SuperAdmin for the owner; no ordinary UI role promotion, disclosure or public registration. Authenticate using the normal secured mechanism, with owner-only provisioning/recovery and restricted audit; do not create a hidden access bypass.

## SuperAdmin impersonation — requested, details pending

Select a permitted target in account management and start a separate, temporary
impersonation session; no target username/password is required and no password is
revealed, reset or decrypted. This feature does not bypass the SuperAdmin's own login.

Proposed safeguards, not yet approved:

- Recent SuperAdmin reauthentication, preferably MFA, and a recorded support reason.
- Server-side authorization at start and on each request; protected target-account
  exclusions remain to confirm.
- Effective permissions limited to the target account; no inherited SuperAdmin powers.
- Visible identity/banner and an explicit “Return to SuperAdmin” action.
- Short expiry, no nested impersonation and no other SuperAdmin targets by default.
- Audit start/end and sensitive actions with both actor and effective-user IDs;
  never attribute impersonated edits solely to the target user.
- Block password, MFA, role and account-security changes during impersonation;
  perform privileged administration in the original session instead.
- Recheck disabled accounts/session revocation, including queued jobs and downloads.

Confirmed action scope: SuperAdmin acts as the selected user, including edits that
user can perform. Impersonating a Responsable remains read-only; impersonating an
Admin allows its authorized report-management actions.
User consent/notification and exact duration remain open.
Do not implement an undocumented login URL, shared master password or permanent token.

Laravel policies are authoritative. Client capability flags control visibility, not
authorization. Never accept role, project membership, report status, or actor fields
from ordinary mass-assigned request data.

## Authentication

Use Laravel-supported password hashing and session management. Regenerate the session
on login; invalidate on logout. Require HTTPS, secure/HttpOnly cookies, appropriate
SameSite policy and CSRF protection for browser writes.
Throttle login attempts without leaking whether a username exists.

Disable registration/password-reset routes and links that the product does not expose;
hiding links is insufficient. Define administrator-assisted reset securely, with
short-lived delivery and forced change if adopted. Never display stored passwords.

Disabling a user must stop existing access: check active status on requests, revoke
relevant sessions/tokens, and recheck before job artifacts are downloaded.
Long-lived signed URLs alone must not bypass revocation.
Propose MFA for administrators; configure only after the recovery plan is agreed.

## Account safeguards

- Protect own role/account deletion and the last active SuperAdmin from lockout.
- Define first-SuperAdmin bootstrap/recovery before production; V1.1 does not specify it.
- Scope account management to approved roles/accounts.
- Protect last-SuperAdmin checks against concurrency with a transaction/lock.
- Confirm destructive changes; audit privileged operations.
- Prefer disable/soft delete where records reference the user historically.

## Media and exports

D26/D28: authorize current validated revision and effective Admin/SuperAdmin on
request, preview, job and download. A correction transitions the working report
back to a non-exportable state until revalidation; no date or printing exception.
Responsable may consult authorized reports but export/download routes are denied
even if called directly. Personalized copies must remain separate from official
report state and preserve the template; reject arbitrary formulas/markup/files.
Retain audit actions, not permanent output files; revoke temporary artifacts on
expiry, correction or authorization loss. D30 manual reuse checks authorization
of both asset and editable destination while preserving source provenance.

Private disks/buckets; authorize originals, thumbnails and downloads.
Validate decoded media, size, dimensions and MIME; original filenames are untrusted.
Use random storage paths; block executable uploads and arbitrary remote URL fetching.
Constrain rendering/file access in export workers. Sanitize spreadsheet cells that
could be interpreted as formulas.
Escape captions/user labels in HTML and export templates.

## Operational baseline

Separate local/test/production settings. No real secrets in docs, `.env.example`,
logs, browser bundles, issue screenshots or prompts. Production debug off.
Least-privilege database/storage accounts; dependency/security updates reviewed.
Audit metadata should be useful without logging passwords, session values or raw photos.
Back up database and private files together; test restoration, not just backup creation.
Define retention, deletion, recovery objectives and incident contacts before launch.
