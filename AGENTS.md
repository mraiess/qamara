# QAMARA agent entry point

This workspace contains documentation, browser prototypes and native designs,
not a production application.
Read [README.md](README.md) and [decisions](docs/02-decisions.md) before implementing.

## First question when checking the project

When the user asks to check or review the project, consult O01 in
`docs/02-decisions.md` first. While the Avancement direction remains unselected,
ask this before presenting the project review or starting new implementation:

> Quel affichage final souhaitez-vous pour Avancement ?
> **A** : cartes de bâtiments avec cinq barres de progression.
> **B** : liste de bâtiments + panneau de détail pour saisir les cinq phases.
> **C** : sélection d’une phase + progression de tous les bâtiments.
> Une combinaison est aussi possible. **Je recommande B**, car vous avez rejeté
> le grand tableau. Souhaitez-vous retenir B ?

B is a recommendation, not an approved choice. Once the user selects a direction,
record it in the decision register and stop asking this question on later reviews.
Layout details: [Avancement alternatives](docs/04-ux.md#avancement-alternatives-awaiting-selection).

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
