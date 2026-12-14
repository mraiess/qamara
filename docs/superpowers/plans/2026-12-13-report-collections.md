# Report Collections Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add freely named staffing categories within teams and add actions for cranes and engines.

**Architecture:** Extend existing draft models and reuse a shared staffing form in both frontend entry points. Keep equipment groups separate and route server writes through existing callbacks.

**Tech Stack:** React, JavaScript/JSX, Vite, Node tests, existing Chromium checks.

**Spec:** `docs/superpowers/specs/2026-12-13-report-collections-design.md`

## Global Constraints

- No dependencies, README changes, invented Laravel endpoints, commits or pushes.
- Preserve existing uncommitted work, prototypes and exact reference PDF.
- Free-text category names; nonnegative safe-integer counts; blank is not zero.
- Permission checks, locked states, explicit acknowledgement and draft versions remain.

## Review Focus

- Legacy aggregate-only staffing data must not lose headcounts.
- Invalid/blank category counts must not produce misleading complete totals.
- Initially empty editable groups must allow additions.
- Switching routes must retain nested drafts without leaking into saved previews.
- Pending or denied operations must not permit additions or lose drafts.

### Task 1: Staffing data and shared editor

**Files:** `qamara-main/app/src/features/reports/staffing.js`,
`qamara-main/app/src/components/StaffingEditor.jsx` (new),
`qamara-main/app/src/pages/StaffingPage.jsx`,
`qamara-main/app/src/pages/ServerReportPage.jsx`,
`qamara-main/app/src/app/App.jsx`,
`qamara-main/app/src/styles/app.css`,
`qamara-main/app/tests/staffing.test.js`.

**Interfaces:** Extend `createStaffDraft(staff)` and `validateStaffDraft(draft)`,
retaining `{ errors, staff }`. Shared editor consumes `draft`, `errors`,
`onChange(nextDraft)` and `disabled`; derived totals come from one staffing helper.

- [x] Add failing tests for nested category names/counts, totals 7/5/12,
  blank/negative/fraction/overflow rejection, no mutation, and legacy preservation.
- [x] Run `node --test tests/staffing.test.js` from the app and confirm expected failures.
- [x] Implement nested drafts, immutable additions and shared team/category controls.
- [x] Connect normal and fixture editors, including empty editable sections and reset.
- [x] Run staffing and page tests; verify disabled controls and retained drafts.

### Task 2: Add cranes and engines

**Files:** `qamara-main/app/src/features/equipment/equipment.js`,
`qamara-main/app/src/features/equipment/useEquipmentEditor.js`,
`qamara-main/app/src/pages/EquipmentPage.jsx`,
`qamara-main/app/src/pages/ServerReportPage.jsx`,
`qamara-main/app/tests/equipment.test.js`.

**Interfaces:** Add a blank equipment factory and reducer `add` action; expose
`editor.add(group)` with the same access/pending guards as existing changes.
Normal route adds blank items to its existing cached draft.

- [x] Add failing tests for unique blank additions, group isolation, save/reset
  and rejected unknown groups.
- [x] Run equipment tests and confirm expected failures.
- [x] Implement “Ajouter une grue” and “Ajouter un engin” without default dates/status.
- [x] Verify additions cannot bypass read-only, pending or locked states.

### Task 3: Reading models, integration checks and handoff

**Files:** `qamara-main/app/src/features/reports/report-summary.js`,
`qamara-main/app/src/features/reports/session-report.js`,
`qamara-main/app/src/components/SessionReport.jsx`,
`qamara-main/app/src/pages/ServerPreviewPage.jsx`,
`qamara-main/app/tests/check_browser.py`,
relevant summary/preview tests, `qamara-main/app/FRONTEND_HANDOFF.md`,
`qamara-main/TODO_DEV_A.md`, mirrored product/domain/decision docs.

**Interfaces:** All summaries/previews use the staffing totals helper from Task 1.
Nested categories are supplied in the existing section-save `values` payload.

- [x] Add regression tests for saved nested categories, legacy totals and exclusion
  of unsaved drafts.
- [x] Update reading models and previews; record the category contract and resolved O07.
- [x] Extend Chromium tests for 7/5/12 totals, free labels, equipment additions,
  navigation/reset, server refusal/acknowledgement, read-only and mobile layout.
- [x] Run `npm test`, `npm run test:browser`,
  `python3 qamara-main/checks/check_structure.py` (repository root) and
  `git diff --check`; inspect refreshed desktop/mobile captures.
- [x] Record actual results and leave all changes uncommitted/unpushed.
