# Project structure and development boundary

Dev A status reviewed 2026-12-16. The React frontend is implemented in
`qamara-main/app/`. The future Laravel tree below remains a recommendation,
not scaffolded backend code or an approved Inertia decision.

## Current workspace

Desktop portability update: `prototypes/desktop-browser/` is self-contained.
Its CSS/JS files sit beside `index.html`; assets and PDF downloads live in local
subfolders. Copy the whole directory for private static hosting. Shared sources
remain maintained under `prototypes/shared/` and `prototypes/report-v2/`;
`prototypes/checks/sync_desktop_bundle.py` refreshes the desktop copies.

```text
qamara-platform/
├── AGENTS.md
├── README.md
├── qamara-main/
│   ├── app/                      Actual Vite + React/JSX frontend
│   │   ├── src/                  Pages, components, layouts, features and fixtures
│   │   ├── tests/                Node tests, isolated browser workflows and harness
│   │   ├── DEVELOPMENT.md
│   │   └── FRONTEND_HANDOFF.md
│   ├── styles/                   Shared tokens and visual primitives
│   ├── docs/                     Working copies of project guidance
│   ├── previews/desktop/         Preserved reference, not application source
│   └── TODO_DEV_A.md              Current frontend progress and acceptance gaps
├── docs/                         Requirements, decisions and implementation guidance
│   └── sources/                  Imported DOCX/Markdown and checksum manifest
├── design/
│   ├── README.md
│   ├── figcraft/
│   │   ├── QAMARA_Phone_Browser_Preview.figcraft
│   │   ├── QAMARA_Web_V2.figcraft
│   │   └── legacy/               Original desktop/phone/export snapshots
│   ├── exports/                  Landscape PDF reference
│   ├── previews/
│   │   ├── phone-figcraft/        Generated PNGs, not editable source
│   │   └── web-v2/               Four desktop reference PNGs
│   └── tools/build_phone_figcraft.py
└── prototypes/
    ├── README.md
    ├── phone-browser/index.html
    ├── desktop-browser/
    │   ├── index.html
    │   ├── desktop.css
    │   └── desktop.js
    ├── shared/
    │   ├── app.css
    │   ├── app.js
    │   ├── dashboard.css
    │   └── dashboard.js
    ├── report-v2/                 Word-style A4 renderer, reference assets and sample PDF
    └── checks/
        ├── check_qamara_phone.py
        ├── check_qamara_desktop.py
        ├── check_workspace.py
        └── check_report_v2.py
```

Screenshots live beside the browser entry pages. Native frame renders live under
`design/previews/phone-figcraft/`. The former `prototypes/` FigCraft file and PNG
directory paths are compatibility symlinks, not second editable sources.

## Source-of-truth rules

- Product approval: `docs/02-decisions.md`. A prototype does not approve an open rule.
- Current React frontend: `qamara-main/app/src/`; do not edit the preserved
  prototypes to change a production-target page.
- Dev A progress: `qamara-main/TODO_DEV_A.md`; props/callback contracts:
  `qamara-main/app/FRONTEND_HANDOFF.md`. Normal build and fixture workshop are distinct.
- Browser demo logic/forms: `prototypes/shared/app.js`; only one copy is maintained.
- Browser dashboard: `prototypes/shared/dashboard.js`; earlier dates are fake fixtures.
- Word-style generated-report study: `prototypes/report-v2/report-v2.js` and `.css`;
  both browser layouts use the same renderer. V1 remains in shared demo code.
- Desktop-only composition: `prototypes/desktop-browser/desktop.js` and `.css`.
- Editable phone design: `design/figcraft/QAMARA_Phone_Browser_Preview.figcraft`.
- `design/tools/build_phone_figcraft.py` is a generator, not the native source of truth
  after manual FigCraft edits. It backs up the native file before replacing it.
  Review before regenerating so manual edits can be retained or translated.
- Desktop V2 is a copied study; original Downloads files remain unchanged.
- Original DOCX/Markdown sources are bundled in `docs/sources/`; legacy native designs
  are in `design/figcraft/legacy/`. They are reference snapshots; the decision register
  governs later scope changes. The official Excel workbook was supplied 2026-12-18; its private original is ignored by Git. See D25/O18 and media/export.
- Generated screenshots are evidence/reference, not application source or fixtures
  for production arithmetic.

## Recommended production layout — not created

Use Laravel's conventional root when scaffolding is explicitly requested. Keep docs
and designs; leave throwaway demos outside production routes/build entries.

```text
app/
  Actions/Reports/                Validate, copy, correct and export a report
  Actions/Impersonation/          Start/stop protected support sessions
  Http/Controllers/
  Http/Requests/
  Models/
  Policies/
  Jobs/                          Photo processing and document generation
database/
  migrations/
  seeders/                       Approved catalog data, not synthetic chart history
resources/
  js/
    pages/                       Dashboard, reports, history, photos and administration
    components/                  Shared fields, navigation and feedback
    features/reports/
    features/photos/
    features/dashboard/
  views/exports/                 Print templates, separate from interactive pages
routes/
tests/
  Feature/
  Unit/
```

One responsive React/JavaScript (JSX) interface, one Laravel authorization boundary,
one database and one canonical report model. Phone/desktop are layouts, not separate
backend services. Inertia versus separate SPA/API remains O02. Do not generate both.

## Database and reporting boundary

MySQL is the V1.1 proposal and practical recommendation if hosting supports it;
PostgreSQL remains an alternative. The engine/version is still open (O03).
Store report data, roles, completeness states, revision metadata, export references
and audit events relationally. Keep photos/PDF/XLSX files in private storage.

Charts read approved dated observations from daily reports; they do not invent or
store a separate calculated “overall progress” history. Agree draft access and
corrected-version selection (O19) before implementing queries. See the
[domain model](06-domain-model.md) and [contracts](07-contracts.md).

## Next development steps

1. Continue human review of implemented pages; Avancement B and phase profiles are
   already approved and implemented (D16–D18). Verify native camera on real phones.
2. Confirm database/hosting, architecture, report visibility, chart-history source,
   impersonation safeguards and Béton/armature fields.
3. Preserve the Product Owner PDF/Excel structures (D25); resolve missing phase/slot mapping with SBTH (O18).
4. Build a tested report create/edit/save/read slice, then corrections and real history.
5. Connect the time-series dashboard to authorized report observations.
6. Add private photos and queued PDF/Excel generation; test on a real iPhone and
   verify a complete backup restore before release.
