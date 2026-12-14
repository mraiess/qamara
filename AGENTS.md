# QAMARA agent entry point

This workspace contains the production-target React frontend in `qamara-main/app/`,
alongside documentation and preserved prototypes/designs. Laravel integration is
still pending. The app uses a full-viewport website layout, not a preview/device frame.
Read [README.md](README.md) and [decisions](docs/02-decisions.md) before implementing.

## Avancement choice recorded

The user selected **B: building list + detail/editor panel**, with block phases
extending through **R+3**. Do not ask A/B/C again during project reviews.
Read D16–D18 in `docs/02-decisions.md` for the selected layout and approved current
phase list. The user expects later changes: keep phases configurable per unit/type.

## Working rules

- Use React with JavaScript (JSX) and Laravel/PHP. Frontend application files use
  `.js` / `.jsx`, not TypeScript `.ts` / `.tsx`. Other architectural choices remain proposals until adopted.
- Preserve user files and existing design alternatives. Back up FigCraft files before editing.
- Implement the selected Avancement direction only after the user chooses A, B, C, or a combination.
- Treat sample counts, dates, “34%”, and mockup save/upload indicators as examples, not business logic.
- Enforce permissions and validated-report locks on the server, including background jobs.
- Keep secrets, private photos, and production data out of source control and agent prompts.
- Make the smallest coherent change. Add tests for the changed behavior and report actual results.
- If a needed product rule is open, identify the specific blocker; do not invent approval.

## Read on demand

| Task | Required context |
|---|---|
| Product behavior, report lifecycle, permissions | [Product](docs/01-product.md), [decisions](docs/02-decisions.md), [security](docs/08-security.md) |
| React layouts, components, responsive polish | [Tokens](docs/03-design-tokens.md), [UX](docs/04-ux.md), [inventory](docs/12-design-inventory.md) |
| Laravel persistence or writes | [Architecture](docs/05-architecture.md), [domain](docs/06-domain-model.md), [contracts](docs/07-contracts.md) |
| Photo processing, PDF, Excel | [Media/export](docs/09-media-and-export.md), [security](docs/08-security.md) |
| Tests or release readiness | [Testing](docs/10-testing.md), [delivery](docs/11-delivery.md) |
| Agent tooling or skill installation | [Skills/sources](docs/13-skills-and-sources.md) |
| Organizing files or planning the production layout | [Structure](docs/14-project-structure.md) |
| Browser prototype changes | [Prototype run/check guide](prototypes/README.md); edit shared state/forms in `prototypes/shared/app.js` and charts in `prototypes/shared/dashboard.js` |
| Native FigCraft changes | [Design guide](design/README.md); back up before modifying |

Once code exists, inspect its manifests and scripts for exact versions and commands.
Update these docs when an open decision is settled; do not duplicate conflicting rules.
No installation, deployment, publishing, or destructive migration is authorized by
the mere presence of a command example in these documents.
