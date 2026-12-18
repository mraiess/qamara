# Verification and acceptance

## Implemented Dev A verification

Run from `qamara-main/app/`:

```bash
npm test
npm run test:browser
```

Last verified frontend baseline: **41 Node tests pass**. The Chromium suite builds
both entries, tests 320/390/768/1440px and 200% zoom, checks production fixture/PDF
isolation, standalone/split Login, Home summary order and hover/keyboard focus,
teams/categories/totals, independent equipment additions, configurable Avancement,
draft retention/read-only states and controlled callback errors/acknowledgements.
Phone user-agent simulation verifies capture visibility and accepted-file routing
through both photo pages; it does not test a real device camera or Safari.

The runner is `node --test`; browser workflows use Python 3, Chromium and
ChromeDriver via WebDriver, not an installed Playwright dependency.
Screenshots: `/tmp/opencode/qamara-frontend-checks/` (not committed).
From the repository root: `python3 qamara-main/checks/check_structure.py`.
Full human visual acceptance, physical iPhone/Android capture and Laravel
end-to-end/security/export checks remain pending.

## Remaining full-stack layers (proposed)

- Laravel feature tests for authenticated routes, policies, writes, locks and exports.
- Unit tests for approved calculations, date handling and transformations.
- React component tests for form errors, focus and save-state transitions.
- Playwright-style browser tests for real workflows at desktop/phone widths.
- Export fixture checks and manual physical-size print review.

Laravel's runner remains to be chosen with its scaffold. Do not replace the
implemented frontend suite or introduce a parallel runner without a need.

## Critical scenarios

| Area | Required checks |
|---|---|
| Access | Each role, disabled user, direct URL/write attempt, cross-project IDs |
| Report | Duplicate date creation; validation prerequisite failure; successful lock; rejected direct write; Admin/SuperAdmin traced correction of old date, same report/date; export denied until revalidation |
| Concurrency | Two writers with same version; validation racing save/upload; stale response after newer input |
| Staffing | Zero, negative, decimal, huge value, invalid text; totals derived correctly |
| Progress | 0, 100, out-of-range, empty/unknown, malformed value; correct unit/stage mapping |
| Progress history | Applicable phases per unit (current baseline: nine blocs / five villas); sorted dated values; unknown/gaps vs zero; corrected-version selection; draft visibility; no synthetic production data; point/table parity |
| Copy-forward | Selected source fields only; no validation/photos copied; partial failure rolls back |
| Photos | Unsupported MIME, spoofed extension, huge dimensions, HEIC, orientation, retry deduplication; explicit old-photo reuse without duplicate bytes or alteration of source association; deny unauthorized reuse |
| Upload lifecycle | Offline/reconnect, reload policy, late completion after validation, expired session |
| Accounts | Own role/deletion, last-active-SuperAdmin race/bootstrap safeguard, escalation, disabled-session behavior |
| Impersonation | Only SuperAdmin may start; eligible targets; effective-user permissions; actor/effective-user audit; expiry/return; no nesting; blocked security changes; revocation; approved edit scope |
| Export | Admin/SuperAdmin only, Responsable denied direct request/preview/status/download, one current validated revision, optional preview, direct/custom separation, no writeback, reopen blocks generation/delivery, revalidate restores eligibility, failed/retried job, revoked permissions, expiry and temporary file cleanup with audit retained |
| PDF/Excel | Exact source template structure, sheets/order/columns/merges/formulas/images/print formatting; matching values/totals, no clipping, safe formulas; reject unresolved phase/slot mapping rather than omit or redesign (O18); D32 exact PDF order and final chantier photographic pages, correct contents/page numbers, equipment images in designated tables, 1–2 site photos/page without distortion |

## UI checks

Test 320, 390, 768 and 1440px widths; portrait and landscape; 200% zoom/text enlargement.
Use long French labels and actual device keyboards. Check touch targets, sunlight
contrast, visible focus, labels, keyboard order and reduced motion.
Verify selected building/stage survives navigation and save failure.
Check empty/error/read-only/loading states, not just the happy-path mockup.

For the chosen Avancement direction, preserve the context without showing a huge
matrix again. Ensure phone users can view every unit/stage without unreadably small text.
Responsable must be unable to mutate through network requests, not just hidden buttons.

## Review evidence

Current prototype checks (not production tests):

```bash
python3 prototypes/checks/check_qamara_phone.py
python3 prototypes/checks/check_qamara_desktop.py
python3 prototypes/checks/check_workspace.py
python3 prototypes/checks/check_report_v2.py
```

Run the prototype server on port 8766 first for browser checks; these require installed
Chromium and ChromeDriver and use isolated headless sessions, not the user's profile.
The workspace check needs only Python and no server.
They test local controls, role simulations, charts and explicit desktop/phone layout.
They do not verify real authorization, persistence, uploads, PDF/XLSX or a database.
The report V2 check additionally renders and inspects a browser-generated A4 PDF,
including page count, contents, source photos, all progress values and live-value
updates; it requires `pdfinfo` and `pdftotext`. It does not test a server PDF/XLSX job
or prove pixel-identical output to Microsoft Word.
See [prototype guide](../../prototypes/README.md).

For every delivered change, report:

1. Files changed and decision/requirement addressed.
2. Exact verification commands and pass/fail output.
3. Screenshots for affected roles/viewports.
4. Known limitations/open decisions.

Design-file ZIP integrity, coordinate checks and PNG exports are useful design QA;
they are not proof of application persistence, keyboard behavior or security.
Never claim tests passed if only a generated file was inspected.

## Release gate

All critical scenarios pass; no known role bypass or silent data loss; selected
Avancement approved; calculations approved; export templates verified; restore tested;
production secrets/debug/private-media settings reviewed; user acceptance recorded.
