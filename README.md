# QAMARA platform — development handoff

Updated 2026-12-09. **Product documentation, clickable prototypes and native designs;
no production React/Laravel application has been scaffolded.**

Product: SBTH Construction’s QAMARA BEACHE journal de chantier.
Confirmed technology choice: **React with JavaScript (JSX) frontend and Laravel/PHP backend**.
Use JavaScript, not TypeScript, for application frontend source.
Documentation is in English; user-facing copy is French.

## Start here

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

## Open the previews

```bash
python3 -m http.server 8766 --bind 127.0.0.1 --directory prototypes
```

- [Phone](http://localhost:8766/phone-browser/)
- [Desktop](http://localhost:8766/desktop-browser/)
- [Progress-over-time dashboard](http://localhost:8766/desktop-browser/#dashboard)
- [Word-style report V2](http://localhost:8766/report-v2/)

The desktop URL stays desktop-sized (minimum 1200px canvas); the phone URL fits the
phone viewport. This preview distinction is **not** a decision to build two apps.
Production recommendation: one responsive React/JSX interface backed by Laravel.
See [prototype notes](prototypes/README.md) for same-Wi-Fi access and checks.

Native phone design:
[QAMARA_Phone_Browser_Preview.figcraft](design/figcraft/QAMARA_Phone_Browser_Preview.figcraft).
Its 73 frames include Foundation graph studies for 22 units in both role flows.
Browser graphs support five phases; earlier dated values are explicitly synthetic.

## Status labels

- **Confirmed**: explicitly requested by the user or retained product requirements.
- **Observed**: found in the supplied documents/design files; not necessarily approved.
- **Proposed**: implementation recommendation, awaiting adoption.
- **Open**: an answer is needed before the affected feature can be finalized.

The three Avancement alternatives are **comparison mockups, not a selected design**.
Do not rebuild the rejected giant table merely because the older screen still exists.
UI layouts and printable layouts may differ while using the same report data.

## What is not in this folder

No production PHP/React code, package manifests, environment files, credentials,
database, or Git repository. Browser prototypes are plain HTML/CSS/JavaScript.
Role switching and impersonation are simulations; no real authorization or persistence
exists. Report V2 is a paginated Word-style browser print view with a generated
example PDF, not a server export service; Excel generation is not implemented.
Both remain required production deliverables. CSV and Word are deferred.
Supplied QAMARA DOCX/Markdown sources are now bundled under
[docs/sources](docs/sources/README.md), and legacy designs/export references under
`design/`. Downloads originals remain untouched. The original Excel journal is
still missing; see the inventory before transferring the project.

Folder placement: `/home` is owned by root and is not writable by the current
account; this handoff lives under the writable user home at
`/home/is4ko/qamara-platform/`.
