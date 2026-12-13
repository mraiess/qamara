# qamara-main

Dossier de travail pour commencer le développement QAMARA à partir des aperçus/styles existants.

Objectif : **application de production**, frontend React (Dev A) et Laravel (Dev B).
Les fixtures et sélecteurs de rôle sont des outils de développement uniquement.
`app/dist/` exclut ces simulations et permet de consulter les pages sans données ;
`app/dist-fixtures/` permet la revue locale et ne doit pas être publié.
Depuis `app/`, `npm run dev` ouvre maintenant les pages sans fixtures ;
`npm run dev:fixtures` ouvre l'atelier de référence préservé.
Les données manquantes et le raccordement React pour Dev B sont listés dans
`app/FRONTEND_HANDOFF.md`.

## Règle principale
- Toute page/style ajouté ici doit respecter l'aperçu de référence: `previews/desktop/index.html`.
- Les sources prototypes d'origine restent dans `../prototypes/` (ne pas les écraser).
- Les décisions produit/tech ouvertes restent dans `docs/` (ne pas inventer de règle métier).

## Contenu
- `app/` : frontend Vite + React JSX ; accueil, saisie locale, historique, photos, tableau de bord, aperçu/PDF fourni et Mon espace avec parcours de démonstration par rôle.
- `app/DEVELOPMENT.md` : lancement, chemin des données, commentaires et raccordement Laravel pour les deux développeurs.
- `previews/desktop/` : copie du preview desktop à respecter (référence visuelle/comportement démo).
- `styles/tokens.css` : tokens de base (couleurs/typo/rayons/focus) à réutiliser.
- `styles/preview-base.css` : copie du CSS de base du prototype (référence).
- `docs/` : docs projet utiles au dev (produit, décisions, UX, tokens, archi, domaine, contrats, sécurité, media/export, tests, livraison, structure).
- `database/` : MCD/MLD/dictionnaire de données (PDF) à consulter pendant la modélisation/implémentation.
- `pages/` : futures pages/écrans de dev (à créer en respectant le preview).
- `checks/` : notes/scripts de vérification liés au respect du preview.

## Vérification "respect du preview"
1. Ouvrir le preview référence: `previews/desktop/index.html`.
2. Ouvrir la page en cours de dev et comparer visuellement (layout, couleurs, typo, composants, états).
3. Vérifier desktop/mobile selon le cas (le preview desktop est la base desktop).
4. Noter les écarts dans `checks/preview-checklist.md` avant de valider.

## Docs à consulter en priorité
- `docs/02-decisions.md` (règles bloquantes / décisions ouvertes)
- `docs/03-design-tokens.md` (tokens visuels)
- `docs/04-ux.md` (UX/écrans)
- `docs/05-architecture.md` + `docs/06-domain-model.md` + `docs/07-contracts.md`
- `docs/09-media-and-export.md` (photos/PDF/Excel)
- `database/*.pdf` (MCD/MLD/dictionnaire)
