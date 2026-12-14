# Execution ledger — 2026-12-13-report-collections.md

- User approved direct execution with “oui”.
- Ruling: work in the existing workspace, without commits/pushes, to preserve and
  extend the current uncommitted frontend that the user is testing. A separate
  clean worktree would omit these required changes.
- Pre-flight: Tasks 1/3 share staffing drafts and totals; nested counts use one
  helper, while legacy aggregate rows stay compatible. Tasks 1/2 both modify
  ServerReportPage; execute sequentially.
- Existing project primitives are reused; 21st CLI is unavailable.
- Task 1: complete — nested staffing and shared editor, legacy counts preserved;
  RED→GREEN staffing/page tests. Explicit confirmation permits replacing a legacy
  aggregate by a real category breakdown; reset restores the saved aggregate.
- Task 2: complete — blank equipment additions and independent snapshot/reset;
  RED→GREEN equipment/page tests.
- Task 3: complete — shared reading table, nested totals, harness and browser checks.
- Ruling: preserve the existing home summary's explicit empty-list count of zero
  for compatibility; the editing/preview totals show unknown for no entries.
  Missing/invalid category values never become zero. Cost if changed later:
  update the empty summary expectation.
- Browser checks exposed old selectors assuming the first output/button in the
  staffing form meant chantier total/reset. Scoped them to the correct controls.
- Existing dashboard wait had a null-element race; optional chaining now waits
  for the element instead of throwing during the route transition.
- Final review will be performed here (user chose direct execution without agents).
- Final review: self-review of the touched models, editors, reading tables and
  connected state. Fixed unknown-section editing (SSR RED→GREEN). Read-only
  rendering uses supplied report values rather than cached unsaved drafts.
- Verification: npm test 40/40; npm run test:browser passed both builds and the
  complete Chromium suite including nested staffing and equipment additions;
  structure check and diff whitespace check passed. Desktop/mobile category
  screenshots inspected. Both local Vite URLs respond HTTP 200.
- No commits/pushes. No deferred minor finding.
