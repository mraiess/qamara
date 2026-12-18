# QAMARA platform — development handoff

Dev A status reviewed 2026-12-15. **The production-target React frontend exists in
`qamara-main/app/`. Laravel authentication, persistence, uploads and dynamic exports
are not integrated; this is not a production-ready authenticated application.**

Product: SBTH Construction’s QAMARA BEACHE journal de chantier.
Confirmed technology choice: **React with JavaScript (JSX) frontend and Laravel/PHP backend**.
Use JavaScript, not TypeScript, for application frontend source.
Documentation is in English; user-facing copy is French.

## Start here

For current frontend work, start with [Dev A's status](qamara-main/TODO_DEV_A.md),
[development guide](qamara-main/app/DEVELOPMENT.md) and
[React integration handoff](qamara-main/app/FRONTEND_HANDOFF.md).
The prototype folders below are preserved references, not the application source.

1. Read [product scope](docs/01-product.md).
2. Resolve the blocking items in [decisions](docs/02-decisions.md).
3. Follow [design tokens](docs/03-design-tokens.md) and [UX requirements](docs/04-ux.md).
4. Review the proposed [architecture](docs/05-architecture.md), [domain model](docs/06-domain-model.md), and [contracts](docs/07-contracts.md).
5. Implement against [security](docs/08-security.md), [media/export](docs/09-media-and-export.md), and [acceptance tests](docs/10-testing.md).
6. Use [delivery phases](docs/11-delivery.md) to keep the first release small.

[Design/source inventory](docs/12-design-inventory.md) records the existing FigCraft files.
[Skills and official sources](docs/13-skills-and-sources.md) records tooling recommendations.
[AGENTS.md](AGENTS.md) is the compact entry point for future coding agents.
[Project structure](docs/14-project-structure.md) separates the actual workspace from
the proposed production layout.

## Workspace

```text
docs/                      Product rules, decisions and implementation guidance
qamara-main/
  app/                     Vite + React/JSX frontend, tests and integration handoff
  styles/                  Shared tokens and preserved visual primitives
  docs/                    Synchronized working copies of project guidance
  previews/desktop/        Preserved reference; private media are not in Git
  TODO_DEV_A.md             Current frontend progress and remaining acceptance work
design/
  figcraft/                Native phone prototype and desktop V2 study
    legacy/                Original desktop/phone/export design snapshots
  exports/                 Landscape PDF reference
  previews/phone-figcraft/  Generated design PNGs
  tools/                   Phone FigCraft generator
prototypes/
  phone-browser/           Phone entry page and screenshots
  desktop-browser/         Desktop entry page, layout overrides and screenshots
  shared/                  Shared demo styles, state/forms and dashboard
  checks/                  Browser smoke checks
  README.md                Run instructions and demo limitations
```

The phone and desktop demos share their form/state code; each browser tab still has
independent in-memory data. This is not a shared database or production application.

## Run the frontend

From `qamara-main/app/`, using Node `^22.12.0 || >=24.0.0`:

```bash
npm ci
npm run dev -- --port 5173 --strictPort
```

Open [the frontend](http://localhost:5173/#home) or
[standalone Login](http://localhost:5173/#login). Without Laravel, data are absent
and server actions remain unavailable; no fictitious account is connected.

For the separate, private fixture workshop, run in another terminal:

```bash
npm run dev:fixtures -- --port 5174 --strictPort
```

Open [the fixture workshop](http://localhost:5174/#home). Changes reset on reload.
`npm run build` produces `dist/` without fixtures/private PDF; `npm run build:fixtures`
produces private `dist-fixtures/`, which must not be published.

Current verification: 41 Node tests and the Chromium workflow suite pass.
Native camera behavior still needs a physical iPhone/Android check; resizing a
desktop window does not enable the phone-only capture control. Full user acceptance
and Laravel integration remain pending.

## Open the preserved prototypes

```bash
python3 -m http.server 8766 --bind 127.0.0.1 --directory prototypes
```

- [Phone](http://localhost:8766/phone-browser/)
- [Desktop](http://localhost:8766/desktop-browser/)
- [Progress-over-time dashboard](http://localhost:8766/desktop-browser/#dashboard)
- [Word-style report V2](http://localhost:8766/report-v2/)

The desktop URL stays desktop-sized (minimum 1200px canvas); the phone URL fits the
phone viewport. This preview distinction is **not** a decision to build two apps.
The implemented React frontend is one responsive website, not a device-preview frame.
See [prototype notes](prototypes/README.md) for same-Wi-Fi access and checks.

Native phone design:
[QAMARA_Phone_Browser_Preview.figcraft](design/figcraft/QAMARA_Phone_Browser_Preview.figcraft).
Its 73 frames include Foundation graph studies for 22 units in both role flows.
These preserved browser graphs support five phases. The current React editor
uses nine bloc phases through R+3 and five villa phases through R+1, configurable
per unit/type; earlier fixture dates are synthetic.

## Status labels

- **Confirmed**: explicitly requested by the user or retained product requirements.
- **Observed**: found in the supplied documents/design files; not necessarily approved.
- **Proposed**: implementation recommendation, awaiting adoption.
- **Open**: an answer is needed before the affected feature can be finalized.

Avancement **B (building list + detail/editor)** is selected and implemented (D16–D18).
The A/B/C mockups remain historical comparison references.
Do not rebuild the rejected giant table merely because the older screen still exists.
UI layouts and printable layouts may differ while using the same report data.

## What remains outside the frontend delivery

React/JSX source, its package manifest and tests are in `qamara-main/app/`.
The Laravel backend, database integration and real authorization/persistence are
not delivered. Role switching and impersonation exist only as development simulations.
Report V2 is a preserved paginated Word-style browser print view with a generated
example PDF, not a server export service; Excel generation is not implemented.
Both remain required production deliverables. CSV and Word are deferred.
Supplied QAMARA DOCX/Markdown sources are now bundled under
[docs/sources](docs/sources/README.md), and legacy designs/export references under
`design/`. Downloads originals remain untouched. The original Excel journal is
supplied privately outside Git; see [media/export](docs/09-media-and-export.md)
for its verified location and inventory. R+3 is final for blocs (D17); the legacy
workbook's R+1 limit must be resolved through export mapping, not omitted phases.

Folder placement: `/home` is owned by root and is not writable by the current
account; this handoff lives under the writable user home at
`/home/is4ko/qamara-platform/`.
